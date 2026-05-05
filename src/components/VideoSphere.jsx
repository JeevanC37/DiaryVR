import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useVideoTexture } from '../hooks/useVideoTexture'

/**
 * VideoSphere
 * A giant sphere (radius 500) with the video mapped on its INSIDE. The
 * camera sits at the center for a full 360° view.
 *
 * The autoplay-on-ready handshake fires EXACTLY ONCE per ready transition.
 * If the parent re-renders for any reason (state change elsewhere, e.g.
 * opening the menu), the previous implementation would re-fire play()
 * because the inline `onReady` / `autoPlay` props change identity each
 * render — that would unpause the video the moment we'd just paused it.
 */
const VideoSphere = forwardRef(function VideoSphere(
  { src, fallbackSrc, onEnded, onReady, autoPlay },
  ref,
) {
  const { texture, ready, ended, video, isImageTexture, play, pause, seek, setVolume } =
    useVideoTexture(src, fallbackSrc)

  const onReadyRef = useRef(onReady)
  const onEndedRef = useRef(onEnded)
  const autoPlayRef = useRef(autoPlay)
  const playRef = useRef(play)
  const handshakeFiredRef = useRef(false)

  useEffect(() => { onReadyRef.current = onReady }, [onReady])
  useEffect(() => { onEndedRef.current = onEnded }, [onEnded])
  useEffect(() => { autoPlayRef.current = autoPlay }, [autoPlay])
  useEffect(() => { playRef.current = play }, [play])

  // Reset the handshake when the source changes — a fresh load cycle gets
  // a fresh play() once the new src is ready.
  useEffect(() => {
    handshakeFiredRef.current = false
  }, [src])

  useFrame(() => {
    if (!texture) return
    if (isImageTexture) return
    if (!video) return
    // FIX: Only update texture once video has actual frame data (prevents pop)
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    texture.needsUpdate = true
  })

  useEffect(() => {
    if (!ready) return
    if (handshakeFiredRef.current) return
    handshakeFiredRef.current = true
    onReadyRef.current?.()
    if (autoPlayRef.current) {
      playRef.current?.(false)
    }
  }, [ready])

  useEffect(() => {
    if (ended) onEndedRef.current?.()
  }, [ended])

  useImperativeHandle(
    ref,
    () => ({
      play,
      pause,
      seek,
      setVolume,
      isPaused() {
        return !!video?.paused
      },
    }),
    [video, play, pause, seek, setVolume],
  )

  if (!texture) return null

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[500, 64, 32]} />
      <meshBasicMaterial
        map={texture}
        side={2}
        toneMapped={false}
        fog={false}
        depthTest={false}
      />
    </mesh>
  )
})

export default VideoSphere
