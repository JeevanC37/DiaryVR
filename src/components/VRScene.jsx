import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useThree } from '@react-three/fiber'
import VideoSphere from './VideoSphere'
import OverlayScreen from './OverlayScreen'
import LoadingRing from './LoadingRing'
import CompletionScreen from './CompletionScreen'
import MenuButton from './MenuButton'
import ScenePanel from './ScenePanel'
import SubtitlePanel from './SubtitlePanel'
import VRSplash from './VRSplash'
import { VIDEOS } from '../playlist'
import { useAudioPlayer } from '../hooks/useAudioPlayer'
import { useVTTCues } from '../hooks/useVTTCues'
import { useAssetPreloader } from '../hooks/useAssetPreloader'
import { useNetworkQuality } from '../hooks/useNetworkQuality'

/**
 * Resolve the chapter source URL for the current network/device tier.
 *
 * Tier semantics:
 *   - 'high'   -> original full-resolution encode under /videos/
 *   - 'smooth' -> 1440p reduced encode under /videos/quest/<name>-smooth.mp4
 *   - 'low'    -> falls back to 'smooth' (we don't ship a third tier yet)
 *
 * If the resolved tier's file isn't available, we fall through to the
 * highest tier we DO have, which is set as `fallbackSrc` so useVideoTexture
 * can swap to it on a load error without needing a second render pass.
 */
function resolveVideoSource(video, qualityTier) {
  const highSrc = video.sources?.high ?? video.src
  const smoothSrc = video.sources?.smooth ?? null
  const preferSmooth = qualityTier === 'smooth' || qualityTier === 'low'
  const activeSrc = preferSmooth && smoothSrc ? smoothSrc : highSrc
  const fallbackSrc = activeSrc === highSrc ? null : highSrc

  return {
    activeSrc,
    fallbackSrc,
    qualityLabel: activeSrc === smoothSrc ? 'Smooth' : 'High',
  }
}

export default function VRScene({ initialLanguage = 'en' } = {}) {
  const videoRef = useRef()
  const { gl } = useThree()
  const currentIndexRef = useRef(0)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState(false)
  const [replayKey, setReplayKey] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(false)
  const [language, setLanguage] = useState(initialLanguage)
  const [splashDone, setSplashDone] = useState(false)

  // Adaptive quality: probes the network and picks 'high' / 'smooth' / 'low'
  // automatically. The user can still override via the menu.
  const probeUrl = VIDEOS[0]?.sources?.smooth ?? VIDEOS[0]?.sources?.high ?? null
  const {
    mode: qualityMode,
    resolved: qualityTier,
    setMode: setQualityMode,
    measuredMbps,
    source: qualitySource,
  } = useNetworkQuality({ probeUrl })
  // eslint-disable-next-line no-unused-vars
  const [isPaused, setIsPaused] = useState(false)
  const [overlayMedia, setOverlayMedia] = useState(null)
  const [bgOverride, setBgOverride] = useState(null)
  const [entranceImageTimer, setEntranceImageTimer] = useState(0)
  const [assetsReady, setAssetsReady] = useState(false)
  const audioStartedRef = useRef(false)

  const { preloadSection } = useAssetPreloader()

  const handleAudioEnded = useCallback(() => {
    const idx = currentIndexRef.current
    if (idx >= VIDEOS.length - 1) {
      setCompleted(true)
    } else {
      setCompleted(false)
      setLoading(true)
      setCurrentIndex(idx + 1)
    }
  }, [])

  const {
    audioRef,
    playAudio,
    pauseAudio,
    resumeAudio,
    setVolume: setAudioVolume,
  } = useAudioPlayer({ onEnded: handleAudioEnded })

  currentIndexRef.current = currentIndex

  const video = VIDEOS[currentIndex]
  const activeVideo = useMemo(
    () => resolveVideoSource(video, qualityTier),
    [video, qualityTier],
  )

  // One-time log so it's obvious in devtools which tier was selected
  // and how — handy for diagnosing slow-network reports from users.
  useEffect(() => {
    console.log('[VRScene] quality tier:', {
      preference: qualityMode,
      resolved: qualityTier,
      source: qualitySource,
      measuredMbps: measuredMbps?.toFixed?.(1),
      using: activeVideo.qualityLabel,
    })
  }, [qualityMode, qualityTier, qualitySource, measuredMbps, activeVideo.qualityLabel])

  // If a VTT BG cue has fired, swap the VideoSphere source to the override
  // (under public/videos/, where all 360 assets live). For .jpg backgrounds
  // we still feed the path through; useVideoTexture's image fallback will
  // pick it up.
  const effectiveVideoSrc = useMemo(() => {
    if (bgOverride?.filename) {
      return `/videos/${bgOverride.filename}`
    }
    return activeVideo.activeSrc
  }, [bgOverride, activeVideo.activeSrc])

  const effectiveVideoFallback = useMemo(() => {
    if (bgOverride?.filename) return null
    return activeVideo.fallbackSrc
  }, [bgOverride, activeVideo.fallbackSrc])

  // Reset the per-section play guard whenever the user toggles language
  // OR jumps to a new chapter. This causes the playAudio effect below to
  // re-fire and load the language-correct MP3 (and re-narrate from the top).
  useEffect(() => {
    audioStartedRef.current = false
  }, [language, currentIndex])

  useEffect(() => {
    if (!splashDone || loading) return

    // Only play audio once per (section, language) pair — the reset effect
    // above clears this when the user changes either.
    if (audioStartedRef.current) {
      return
    }

    // For section 01, delay audio playback until after Welcome1.mp4 (10 seconds)
    // For other sections, play immediately
    const delayMs = currentIndex === 0 && entranceImageTimer >= 0 ? 10000 : 0

    const timeout = window.setTimeout(() => {
      audioStartedRef.current = true
      const audioUrl = video.audio
        ? (language === 'en' ? video.audio.en : video.audio.kn)
        : null
      const narrationText = language === 'en' ? video.narration?.en : video.narration?.kn
      playAudio(audioUrl, {
        narration: narrationText || video.subtitle || '',
        narrationLang: language,
      })
    }, delayMs)

    return () => window.clearTimeout(timeout)
  }, [splashDone, loading, currentIndex, language, video, playAudio, entranceImageTimer])

  useEffect(() => {
    setAudioVolume(1)
  }, [setAudioVolume])

  useEffect(() => {
    const replayInSession = () => {
      videoRef.current?.play?.(false)
      window.setTimeout(() => videoRef.current?.play?.(false), 250)
    }

    gl.xr.addEventListener('sessionstart', replayInSession)

    return () => {
      gl.xr.removeEventListener('sessionstart', replayInSession)
    }
  }, [gl])

  // Preload section 01 assets before allowing splash screen to complete
  useEffect(() => {
    if (splashDone) return // Already done

    const preloadInitial = async () => {
      console.log('[VRScene] Preloading section 01 assets...')
      await preloadSection(VIDEOS[0])
      console.log('[VRScene] Section 01 assets loaded')
      setAssetsReady(true)
    }

    preloadInitial().catch((err) => {
      console.error('[VRScene] Error preloading section 01:', err)
      setAssetsReady(true) // Continue anyway
    })
  }, [splashDone, preloadSection])

  // Preload next section while current section is playing
  useEffect(() => {
    if (!splashDone || loading || currentIndex >= VIDEOS.length - 1) return

    const nextIndex = currentIndex + 1
    if (nextIndex < VIDEOS.length) {
      const preloadNext = async () => {
        console.log(`[VRScene] Preloading section ${nextIndex} assets...`)
        await preloadSection(VIDEOS[nextIndex])
        console.log(`[VRScene] Section ${nextIndex} assets loaded`)
      }

      preloadNext().catch((err) => {
        console.error(`[VRScene] Error preloading section ${nextIndex}:`, err)
      })
    }
  }, [splashDone, loading, currentIndex, preloadSection])

  // Handle entrance video 10-second display for section 01
  useEffect(() => {
    if (!splashDone || currentIndex !== 0) return
    
    // Show entrance video at the start of section 01
    if (entranceImageTimer === 0) {
      console.log('[VRScene] Showing entrance video (Welcome1.mp4)')
      setBgOverride({ filename: 'Welcome1.mp4', loop: false })
      
      // Start 10-second timer
      const timer = window.setTimeout(() => {
        console.log('[VRScene] Entrance video timer expired, clearing override for main video')
        setBgOverride(null)
        setEntranceImageTimer(-1) // Mark as done
      }, 10000)

      return () => window.clearTimeout(timer)
    }
  }, [splashDone, currentIndex, entranceImageTimer])

  // Reset audio ref when entrance image is cleared (to allow audio to replay when main video is ready)
  useEffect(() => {
    if (currentIndex === 0 && bgOverride === null && entranceImageTimer === -1) {
      audioStartedRef.current = false
      console.log('[VRScene] Audio ref reset - ready to play main video audio')
    }
  }, [currentIndex, bgOverride, entranceImageTimer])

  const pauseAll = useCallback(() => {
    console.log('[VRScene] pauseAll')
    try { videoRef.current?.pause?.() } catch (e) { console.warn('video pause failed:', e) }
    try { pauseAudio?.() } catch (e) { console.warn('audio pause failed:', e) }
    setIsPaused(true)
  }, [pauseAudio])

  const resumeAll = useCallback(() => {
    console.log('[VRScene] resumeAll')
    try { videoRef.current?.play?.(false) } catch (e) { console.warn('video play failed:', e) }
    try { resumeAudio?.() } catch (e) { console.warn('audio resume failed:', e) }
    setIsPaused(false)
  }, [resumeAudio])

  const handleBgChange = useCallback((filename, { loop = false } = {}) => {
    if (!filename) {
      setBgOverride(null)
      return
    }
    setBgOverride({ filename, loop })
  }, [])

  const handleOverlayChange = useCallback((filename) => {
    if (!filename) {
      setOverlayMedia(null)
      return
    }
    setOverlayMedia({ filename })
  }, [])

  // Reset BG override + overlay + audio ref whenever we move to a new chapter.
  useEffect(() => {
    setBgOverride(null)
    setOverlayMedia(null)
    audioStartedRef.current = false
    setEntranceImageTimer(0) // Reset entrance timer for new sections
    pauseAudio?.() // CRITICAL: Stop any previous audio when switching chapters
  }, [currentIndex, pauseAudio])

  // Debug: log overlay changes so they can be wired up to a panel later.
  useEffect(() => {
    if (overlayMedia?.filename) {
      console.log('[VRScene] Overlay show:', overlayMedia.filename)
    } else {
      console.log('[VRScene] Overlay hide')
    }
  }, [overlayMedia])

  // Wire WebVTT cues to BG / overlay handlers using the audio element as the
  // timing source. The hook also gives us a live `subtitle` state with the
  // current narration line plus its previous and next neighbours — used by
  // SubtitlePanel for Spotify-style live highlighting.
  const { subtitle: liveSubtitle } = useVTTCues({
    audioRef,
    vttUrl: video.vtt,
    onBgChange: handleBgChange,
    onOverlayChange: handleOverlayChange,
    enabled: !!video.vtt && splashDone && !loading,
    language,
  })

  const goToScene = useCallback((index) => {
    const target = Math.max(0, Math.min(VIDEOS.length - 1, index))
    setCompleted(false)
    setLoading(true)
    setCurrentIndex(target)
    setMenuOpen(false)
    setIsPaused(false)
    pauseAudio?.() // CRITICAL: Stop audio when jumping to new scene
  }, [pauseAudio])

  const restart = useCallback(() => {
    setCompleted(false)
    setLoading(true)
    setCurrentIndex(0)
    currentIndexRef.current = 0
    setReplayKey(key => key + 1)
    pauseAudio?.() // CRITICAL: Stop audio when restarting
  }, [pauseAudio])

  const currentCopy = useMemo(() => ({
    title: video.title,
    subtitle: video.subtitle,
    narration: language === 'en' ? video.narration?.en : video.narration?.kn,
  }), [video, language])

  if (!splashDone) {
    return <VRSplash onDone={() => setSplashDone(true)} assetsReady={assetsReady} />
  }

  if (completed) {
    return <CompletionScreen onRestart={restart} />
  }

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 0.3, -1]} intensity={0.2} color="#a8ddff" />

      <VideoSphere
        ref={videoRef}
        key={`${currentIndex}-${replayKey}-${qualityTier}-${bgOverride?.filename ?? 'main'}`}
        src={effectiveVideoSrc}
        fallbackSrc={effectiveVideoFallback}
        autoPlay
        onReady={() => {
          setLoading(false)
          videoRef.current?.setVolume?.(1, false)
        }}
      />

      {overlayMedia?.filename && (
        <OverlayScreen
          key={`overlay-${currentIndex}-${overlayMedia.filename}`}
          src={`/videos/${overlayMedia.filename}`}
          autoPlay
          onReady={() => {
            console.log('[VRScene] Overlay screen ready:', overlayMedia.filename)
          }}
        />
      )}

      {loading && <LoadingRing />}

      {!loading && (
        <>
          <MenuButton
            isOpen={menuOpen}
            disabled={currentIndex === 0 && entranceImageTimer >= 0}
            onClick={() => {
              // Prevent menu interaction during intro sequence
              if (currentIndex === 0 && entranceImageTimer >= 0) return
              
              if (!menuOpen) {
                pauseAll()
                setMenuOpen(true)
              } else {
                resumeAll()
                setMenuOpen(false)
              }
            }}
          />

          <ScenePanel
            open={menuOpen}
            scenes={VIDEOS}
            currentIndex={currentIndex}
            language={language}
            onLanguageChange={setLanguage}
            subtitlesEnabled={subtitlesEnabled}
            onToggleSubtitles={setSubtitlesEnabled}
            onSelectScene={goToScene}
            qualityMode={qualityMode}
            qualityTier={qualityTier}
            qualityLabel={activeVideo.qualityLabel}
            measuredMbps={measuredMbps}
            onQualityChange={setQualityMode}
            onClose={() => {
              resumeAll()
              setMenuOpen(false)
            }}
          />

          <SubtitlePanel
            visible={subtitlesEnabled && !menuOpen}
            current={liveSubtitle?.current}
            previous={liveSubtitle?.previous}
            next={liveSubtitle?.next}
            currentCue={liveSubtitle?.currentCue}
            progress={liveSubtitle?.progress || 0}
            fallbackText={currentCopy.narration || currentCopy.subtitle}
            onClose={() => setSubtitlesEnabled(false)}
          />
        </>
      )}
    </>
  )
}
