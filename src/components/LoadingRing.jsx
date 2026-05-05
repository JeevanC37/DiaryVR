import { useRef } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function LoadingRing({ position = [0, 0, -1.5] }) {
  const ringRef = useRef()

  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.z -= delta * 2
  })

  return (
    <group position={position}>
      <mesh ref={ringRef}>
        <torusGeometry args={[0.08, 0.008, 8, 40, Math.PI * 1.5]} />
        <meshBasicMaterial color="#e8a838" />
      </mesh>
      <Text position={[0, -0.15, 0]} fontSize={0.04} color="#aaaacc" anchorX="center">
        Loading...
      </Text>
    </group>
  )
}
