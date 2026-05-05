import { useRef } from 'react'
import { Text, RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function MenuButton({ isOpen, onClick, disabled }) {
  const matRef = useRef()
  const hovered = useRef(false)
  const groupRef = useRef()
  const { camera } = useThree()

  useFrame(() => {
    if (!matRef.current) return
    // If disabled, use a grayed-out color
    if (disabled) {
      const targetColor = new THREE.Color('#666666')
      matRef.current.color.lerp(targetColor, 0.1)
      return
    }
    const targetColor = hovered.current
      ? new THREE.Color(isOpen ? '#d99a3e' : '#8aa058')
      : new THREE.Color(isOpen ? '#b8502e' : '#5a7038')
    matRef.current.color.lerp(targetColor, 0.1)
  })

  useFrame(() => {
    if (!groupRef.current) return
    // Stay low and in front, with minimal movement
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
    const targetPos = camera.position.clone()
      .add(forward.multiplyScalar(1.2))
      .add(new THREE.Vector3(0, -0.95, 0))
    
    groupRef.current.position.lerp(targetPos, 0.08)
    // Keep button facing camera
    groupRef.current.quaternion.copy(camera.quaternion)
  })

  return (
    <group ref={groupRef} position={[0, -0.75, -1.2]}>
      {/* Button background */}
      <RoundedBox args={[0.25, 0.08, 0.01]} radius={0.02} smoothness={4}>
        <meshStandardMaterial
          ref={matRef}
          color={isOpen ? '#b8502e' : '#5a7038'}
          roughness={0.4}
          metalness={0.1}
          transparent
          opacity={0.82}
        />
      </RoundedBox>

      {/* Invisible larger hit area for easier clicking */}
      <mesh
        position={[0, 0, 0.01]}
        onClick={(e) => {
          if (disabled) return // Prevent clicks when disabled
          e.stopPropagation()
          onClick?.(e)
        }}
        onPointerOver={() => {
          if (disabled) return
          hovered.current = true
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          hovered.current = false
          document.body.style.cursor = 'default'
        }}
      >
        <planeGeometry args={[0.3, 0.12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Button text */}
      <Text
        position={[0, 0, 0.02]}
        fontSize={0.036}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        depthTest={false}
      >
        {isOpen ? '✕ Close' : '☰ Menu'}
      </Text>
    </group>
  )
}
