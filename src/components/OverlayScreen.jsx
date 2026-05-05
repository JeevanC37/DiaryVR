import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { useVideoTexture } from '../hooks/useVideoTexture'

/**
 * OverlayScreen
 * 
 * A rectangular video screen that appears in front of the user, always facing
 * them regardless of head rotation. Positioned at the user's eye level, directly
 * in front of the camera.
 *
 * The screen is a plane that:
 * - Maintains a fixed distance (5 units) in front of the camera
 * - Always faces the user (billboard effect)
 * - Has a 16:9 aspect ratio for typical video content
 * - Appears at eye level
 */
const OverlayScreen = forwardRef(function OverlayScreen(
  { src, fallbackSrc, onEnded, onReady, autoPlay },
  ref,
) {
  const { texture, ready, ended, video, isImageTexture, play, pause, seek, setVolume } =
    useVideoTexture(src, fallbackSrc)
  
  const { camera } = useThree()
  const meshRef = useRef(null)
  const onReadyRef = useRef(onReady)
  const onEndedRef = useRef(onEnded)
  const autoPlayRef = useRef(autoPlay)
  const playRef = useRef(play)
  const handshakeFiredRef = useRef(false)

  useEffect(() => { onReadyRef.current = onReady }, [onReady])
  useEffect(() => { onEndedRef.current = onEnded }, [onEnded])
  useEffect(() => { autoPlayRef.current = autoPlay }, [autoPlay])
  useEffect(() => { playRef.current = play }, [play])

  // Reset the handshake when the source changes
  useEffect(() => {
    handshakeFiredRef.current = false
  }, [src])

  // Update the video texture each frame
  useFrame(() => {
    if (!texture) return
    if (isImageTexture) return
    if (!video) return
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    texture.needsUpdate = true
  })

  // Position the screen always in front of the camera (billboard effect)
  useFrame(() => {
    if (!meshRef.current) return
    
    // Get camera forward direction
    const cameraPos = camera.position
    const forward = new Vector3()
    camera.getWorldDirection(forward)
    
    // Position the screen 5 units in front of camera
    const screenDistance = 5
    meshRef.current.position.copy(cameraPos)
    meshRef.current.position.addScaledVector(forward, screenDistance)
    
    // Make the screen look at the camera's position
    // This ensures the screen always faces toward the camera
    meshRef.current.lookAt(cameraPos)
  })

  // Fire onReady once when texture is ready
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

  // Screen dimensions: 16:9 aspect ratio, scaled to be visible
  // Width: 3 units, Height: 1.69 units (maintaining 16:9)
  const width = 3
  const height = width / (16 / 9)

  return (
    <mesh ref={meshRef} renderOrder={100}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={texture}
        toneMapped={false}
        fog={false}
        depthTest={false}
      />
    </mesh>
  )
})

export default OverlayScreen
