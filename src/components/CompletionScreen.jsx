import { Text, RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { VIDEOS } from '../playlist'

const COLOR = {
  glass: '#1f2a18',
  glassEmissive: '#3a2a14',
  accent: '#f5c77e',
  accentDeep: '#d99a3e',
  textPrimary: '#fff8e7',
  textMuted: '#c4b98f',
  buttonIdle: '#2d2a18',
  buttonHover: '#48402a',
}

const tmpColor = new THREE.Color()

function pulseHaptics(event) {
  const actuator = event?.nativeEvent?.inputSource?.gamepad?.hapticActuators?.[0]
  actuator?.pulse?.(0.4, 28).catch?.(() => {})
}

function ActionButton({ position, label, onClick, accent = false }) {
  const matRef = useRef()
  const hoveredRef = useRef(false)
  const isPressedRef = useRef(false)

  useFrame((_, delta) => {
    if (!matRef.current) return
    const target = hoveredRef.current
      ? (accent ? COLOR.accentDeep : COLOR.buttonHover)
      : (accent ? COLOR.accent : COLOR.buttonIdle)
    tmpColor.set(target)
    matRef.current.color.lerp(tmpColor, 1 - Math.exp(-delta * 12))
  })

  return (
    <group
      position={position}
      onPointerDown={(event) => {
        event.stopPropagation()
        isPressedRef.current = true
      }}
      onPointerUp={(event) => {
        event.stopPropagation()
        if (isPressedRef.current) {
          pulseHaptics(event)
          onClick?.()
        }
        isPressedRef.current = false
      }}
      onPointerOver={() => {
        hoveredRef.current = true
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        hoveredRef.current = false
        document.body.style.cursor = 'default'
        isPressedRef.current = false
      }}
    >
      <RoundedBox args={[0.42, 0.1, 0.014]} radius={0.024} smoothness={6}>
        <meshStandardMaterial
          ref={matRef}
          color={accent ? COLOR.accent : COLOR.buttonIdle}
          roughness={0.4}
          metalness={0.12}
        />
      </RoundedBox>
      <Text
        position={[0, 0, 0.008]}
        fontSize={0.034}
        color={accent ? '#1a1408' : COLOR.accent}
        anchorX="center"
        anchorY="middle"
        fontWeight={accent ? 700 : 500}
      >
        {label}
      </Text>
    </group>
  )
}

export default function CompletionScreen({ onRestart }) {
  const groupRef = useRef()
  const { camera } = useThree()

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
    const target = camera.position.clone().add(forward.multiplyScalar(2.0))
    groupRef.current.position.lerp(target, 1 - Math.exp(-delta * 4))
    groupRef.current.quaternion.slerp(camera.quaternion, 1 - Math.exp(-delta * 5))
  })

  return (
    <>
      {/* Warm outdoor tint behind the panel */}
      <mesh>
        <sphereGeometry args={[498, 32, 32]} />
        <meshBasicMaterial color="#1a2410" side={2} transparent opacity={0.55} />
      </mesh>

      <ambientLight intensity={0.55} />
      <pointLight position={[0, 0.4, -1]} intensity={0.25} color="#f5c77e" />

      <group ref={groupRef}>
        {/* Outer glow */}
        <RoundedBox args={[1.32, 0.78, 0.024]} radius={0.082} smoothness={6} position={[0, 0, -0.006]}>
          <meshBasicMaterial color={COLOR.accent} transparent opacity={0.32} />
        </RoundedBox>

        <RoundedBox args={[1.3, 0.76, 0.03]} radius={0.08} smoothness={8}>
          <meshPhysicalMaterial
            color={COLOR.glass}
            transparent
            opacity={0.94}
            roughness={0.28}
            metalness={0.1}
            emissive={COLOR.glassEmissive}
            emissiveIntensity={0.22}
          />
        </RoundedBox>

        {/* Decorative top accent */}
        <mesh position={[0, 0.32, 0.018]}>
          <planeGeometry args={[1.18, 0.004]} />
          <meshBasicMaterial color={COLOR.accent} />
        </mesh>

        <Text
          position={[0, 0.25, 0.02]}
          fontSize={0.022}
          color={COLOR.accent}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.3}
        >
          THANK YOU FOR WATCHING
        </Text>

        <Text
          position={[0, 0.13, 0.02]}
          fontSize={0.075}
          color={COLOR.textPrimary}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.2}
        >
          Walkthrough Complete
        </Text>

        <Text
          position={[0, 0.02, 0.02]}
          fontSize={0.032}
          color={COLOR.textMuted}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.15}
          lineHeight={1.4}
        >
          {`You've explored all ${VIDEOS.length} chapters of the Dairy Farm`}
        </Text>

        <Text
          position={[0, -0.04, 0.02]}
          fontSize={0.032}
          color={COLOR.textMuted}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.15}
          lineHeight={1.4}
        >
          immersive tutorial — from biosecurity to milk collection.
        </Text>

        <Text
          position={[0, -0.13, 0.02]}
          fontSize={0.024}
          color={COLOR.textMuted}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.1}
        >
          R V College of Engineering, Bengaluru
        </Text>

        <ActionButton
          position={[0, -0.26, 0.02]}
          label="↺  Watch Again"
          onClick={onRestart}
          accent
        />
      </group>
    </>
  )
}
