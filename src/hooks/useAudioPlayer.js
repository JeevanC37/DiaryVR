import { useEffect, useRef, useCallback } from 'react'

/**
 * useAudioPlayer
 *
 * Plays the per-section narration audio (MP3 files) while the 360 chapter runs.
 * 
 * Uses pre-recorded audio files from /public/audios/ selected by language preference.
 * Audio playback is tied to chapter duration for auto-advance timing.
 */

export function useAudioPlayer({ onEnded } = {}) {
  const audioRef = useRef(null)
  const onEndedRef = useRef(onEnded)
  const safetyTimerRef = useRef(null)

  useEffect(() => {
    onEndedRef.current = onEnded
  }, [onEnded])

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current) {
      window.clearTimeout(safetyTimerRef.current)
      safetyTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio()
      audio.crossOrigin = 'anonymous'
      audio.volume = 1.0
      audio.addEventListener('ended', () => {
        clearSafetyTimer()
        if (onEndedRef.current) onEndedRef.current()
      })
      audioRef.current = audio
      console.log('[useAudioPlayer] Audio element created')
    }

    return () => {
      console.log('[useAudioPlayer] Cleaning up audio')
      clearSafetyTimer()
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        try {
          audioRef.current.remove()
        } catch (e) {
          // ignore if not in DOM
        }
      }
    }
  }, [clearSafetyTimer])

  const playAudio = useCallback(
    (audioUrl, options) => {
      const opts = options || {}
      const startTime = opts.startTime || 0
      const volume = opts.volume != null ? opts.volume : 1.0

      if (!audioRef.current) return

      clearSafetyTimer()
      audioRef.current.pause()
      audioRef.current.currentTime = 0

      if (!audioUrl) {
        console.warn('[useAudioPlayer] No audio URL provided')
        return
      }

      try {
        audioRef.current.volume = volume
        audioRef.current.src = audioUrl
        audioRef.current.currentTime = startTime

        const playPromise = audioRef.current.play()
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              console.log('[useAudioPlayer] Playing audio:', audioUrl)
            })
            .catch((err) => {
              console.error('[useAudioPlayer] Play failed:', err.message)
            })
        }
      } catch (err) {
        console.error('[useAudioPlayer] Error setting audio src:', err)
      }
    },
    [clearSafetyTimer],
  )

  const pauseAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
  }, [])

  const resumeAudio = useCallback(() => {
    if (!audioRef.current || !audioRef.current.src) return
    try {
      audioRef.current.play().catch(() => {})
    } catch (e) {
      // ignore
    }
  }, [])

  const setVolume = useCallback((v) => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, v))
    }
  }, [])

  return {
    audioRef,
    playAudio,
    pauseAudio,
    resumeAudio,
    setVolume,
  }
}
