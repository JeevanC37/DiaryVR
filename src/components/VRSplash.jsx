import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const COLOR = {
  bg: '#04060d',
  card: '#0d1628',
  cardEmissive: '#3a2a14',
  accent: '#f5c77e',
  accentDeep: '#d99a3e',
  textPrimary: '#f7fbff',
  textMuted: '#c4cce0',
  textDim: '#7a8aa6',
}

const SPLASH_DURATION_MS = 2600

export default function VRSplash({ onDone, assetsReady = false, title = 'The Dairy Farm', subtitle = 'A 360° Walkthrough · R V College of Engineering, Bengaluru', onUnmute } = {}) {
  const rootRef = useRef()
  const barFillRef = useRef()
  const accentRef = useRef()
  const startRef = useRef(performance.now())
  const [progress, setProgress] = useState(0)
  const [splashComplete, setSplashComplete] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSplashComplete(true)
    }, SPLASH_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    // Only call onDone when both splash is complete AND assets are ready
    if (splashComplete && assetsReady) {
      onDone?.()
    }
  }, [splashComplete, assetsReady, onDone])

  useFrame((state, delta) => {
    const elapsed = performance.now() - startRef.current
    const nextProgress = Math.min(1, elapsed / SPLASH_DURATION_MS)
    if (nextProgress !== progress) setProgress(nextProgress)

    if (barFillRef.current) {
      const targetWidth = Math.max(0.0001, nextProgress * 0.9)
      barFillRef.current.scale.x = targetWidth / 0.9
      barFillRef.current.position.x = -0.45 + (targetWidth / 2)
    }

    if (accentRef.current) {
      accentRef.current.material.opacity = 0.6 + Math.sin(elapsed * 0.004) * 0.2
    }

    if (!rootRef.current) return
    const camera = state.camera
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
    const target = camera.position.clone().add(forward.multiplyScalar(2.2))

    rootRef.current.position.lerp(target, 1 - Math.exp(-delta * 6))
    rootRef.current.quaternion.slerp(camera.quaternion, 1 - Math.exp(-delta * 6))
  })

  return (
    <>
      <mesh>
        <sphereGeometry args={[400, 32, 16]} />
        <meshBasicMaterial color={COLOR.bg} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      <ambientLight intensity={0.6} />
      <pointLight position={[0, 0.4, -1]} intensity={0.4} color="#a8ddff" />

      <group ref={rootRef}>
        <RoundedBox args={[1.4, 0.72, 0.035]} radius={0.08} smoothness={8}>
          <meshPhysicalMaterial
            color={COLOR.card}
            transparent
            opacity={0.96}
            roughness={0.22}
            metalness={0.12}
            emissive={COLOR.cardEmissive}
            emissiveIntensity={0.22}
          />
        </RoundedBox>

        <mesh ref={accentRef} position={[0, 0.32, 0.02]}>
          <planeGeometry args={[1.28, 0.003]} />
          <meshBasicMaterial color={COLOR.accent} transparent opacity={0.8} />
        </mesh>

        <Text
          position={[0, 0.22, 0.02]}
          fontSize={0.022}
          color={COLOR.accent}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.3}
        >
          360° IMMERSIVE TUTORIAL
        </Text>

        <Text
          position={[0, 0.1, 0.02]}
          fontSize={0.065}
          color={COLOR.textPrimary}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.2}
        >
          {title}
        </Text>

        <Text
          position={[0, -0.02, 0.02]}
          fontSize={0.028}
          color={COLOR.textMuted}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.2}
        >
          {subtitle}
        </Text>

        <group position={[0, -0.15, 0.02]}>
          <mesh>
            <planeGeometry args={[0.9, 0.008]} />
            <meshBasicMaterial color="#1a2540" transparent opacity={0.8} />
          </mesh>
          <mesh ref={barFillRef} position={[-0.45, 0, 0.001]}>
            <planeGeometry args={[0.9, 0.008]} />
            <meshBasicMaterial color={COLOR.accent} />
          </mesh>
        </group>

        <Text
          position={[0, -0.23, 0.02]}
          fontSize={0.02}
          color={COLOR.textDim}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.2}
        >
          {`PREPARING IMMERSIVE EXPERIENCE · ${Math.round(progress * 100)}%`}
        </Text>

        <Text
          position={[0, -0.3, 0.02]}
          fontSize={0.018}
          color={COLOR.textDim}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.2}
        >
          Look around · point and tap to navigate · use the ☰ menu to switch chapters
        </Text>
      </group>
    </>
  )
}
