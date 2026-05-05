import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

function pulseHaptics(event) {
  const actuator = event?.nativeEvent?.inputSource?.gamepad?.hapticActuators?.[0]
  actuator?.pulse?.(0.4, 30).catch?.(() => {})
}

function DockButton({ label, position, onClick, active = false }) {
  const materialRef = useRef()
  const hoveredRef = useRef(false)
  const targetColor = new THREE.Color()
  const idle = new THREE.Color(active ? '#dceeff' : '#d7e6ff')
  const hover = new THREE.Color(active ? '#ffffff' : '#f8fbff')

  useFrame(() => {
    if (!materialRef.current) return
    targetColor.copy(hoveredRef.current ? hover : idle)
    materialRef.current.color.lerp(targetColor, 0.12)
  })

  return (
    <group
      position={position}
      onClick={(event) => {
        pulseHaptics(event)
        onClick?.()
      }}
      onPointerOver={() => {
        hoveredRef.current = true
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        hoveredRef.current = false
        document.body.style.cursor = 'default'
      }}
    >
      <RoundedBox args={[0.38, 0.14, 0.03]} radius={0.05} smoothness={6}>
        <meshPhysicalMaterial
          ref={materialRef}
          transparent
          opacity={0.95}
          roughness={0.12}
          metalness={0.06}
          transmission={0.12}
          thickness={0.4}
          emissive={active ? '#7bd1ff' : '#1c3958'}
          emissiveIntensity={active ? 0.35 : 0.12}
        />
      </RoundedBox>

      <Text
        position={[0, 0, 0.024]}
        fontSize={0.036}
        color={active ? '#04131d' : '#0c1722'}
        anchorX="center"
        anchorY="middle"
        maxWidth={0.28}
      >
        {label}
      </Text>
    </group>
  )
}

export default function FloatingDock({ onHome, onNext, onPrev, isHomeActive = false }) {
  return (
    <group position={[0, -0.89, 0.1]}>
      <RoundedBox args={[1.9, 0.22, 0.02]} radius={0.09} smoothness={8}>
        <meshPhysicalMaterial
          color="#ecf6ff"
          transparent
          opacity={0.2}
          roughness={0.18}
          metalness={0.08}
          transmission={0.16}
          thickness={0.45}
          emissive="#7ecfff"
          emissiveIntensity={0.12}
        />
      </RoundedBox>

      <DockButton label="Home" position={[-0.68, 0, 0.02]} onClick={onHome} active={isHomeActive} />
      <DockButton label="Previous" position={[-0.22, 0, 0.02]} onClick={onPrev} />
      <DockButton label="Next Scene" position={[0.24, 0, 0.02]} onClick={onNext} />
    </group>
  )
}
