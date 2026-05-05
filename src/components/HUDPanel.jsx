import { useRef } from 'react'
import { Text, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const BTN = {
  width: 0.28,
  height: 0.10,
  radius: 0.02,
  gap: 0.04,
}

// A single 3D button
// FIX: RoundedBox wraps in a <group> so we can't ref the mesh directly.
// Instead we use a separate <mesh> for hover color and overlay RoundedBox on top.
function VRButton({ label, position, onClick, color = '#2a3a22', hoverColor = '#f5c77e', textColor = '#fff8e7', disabled = false, isCloseButton = false }) {
  const matRef = useRef()
  const hovered = useRef(false)
  const isPressed = useRef(false)

  useFrame(() => {
    if (!matRef.current || disabled) return
    const target = hovered.current ? hoverColor : color
    matRef.current.color.lerp(new THREE.Color(target), 0.15)
  })

  return (
    <group
      position={position}
      onPointerDown={(e) => {
        e.stopPropagation()
        isPressed.current = true
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
        if (isPressed.current && !disabled) {
          onClick?.(e)
        }
        isPressed.current = false
      }}
      onPointerOver={() => {
        if (disabled) return
        hovered.current = true
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        hovered.current = false
        document.body.style.cursor = 'default'
        isPressed.current = false
      }}
    >
      {/* Invisible hit-area mesh for reliable raycasting */}
      <mesh>
        <planeGeometry args={[BTN.width, BTN.height]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Visible rounded button */}
      <RoundedBox args={[BTN.width, BTN.height, 0.01]} radius={BTN.radius} smoothness={4}>
        <meshStandardMaterial ref={matRef} color={color} roughness={0.4} metalness={0.1} />
      </RoundedBox>

      <Text
        position={[0, 0, 0.009]}
        fontSize={0.033}
        color={disabled ? '#6a6558' : textColor}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

// Progress dots
function ProgressDots({ total, current }) {
  const spacing = 0.06
  const totalWidth = (total - 1) * spacing
  return (
    <group position={[-totalWidth / 2, 0, 0]}>
      {Array.from({ length: total }).map((_, i) => (
        <mesh key={i} position={[i * spacing, 0, 0]}>
          <circleGeometry args={[i === current ? 0.018 : 0.010, 16]} />
          <meshBasicMaterial color={i === current ? '#f5c77e' : '#6a7550'} />
        </mesh>
      ))}
    </group>
  )
}

export default function HUDPanel({ current, total, title, subtitle, onPrev, onNext, onReplay, isLast, onClose }) {
  const panelW = 0.9
  const panelH = 0.38
  const groupRef = useRef()
  const dragOffset = useRef(new THREE.Vector3())
  const isDragging = useRef(false)

  const handlePointerDown = (e) => {
    // Only allow drag on empty areas of the panel, not on any child element
    if (e.object?.geometry?.type !== 'PlaneGeometry' && e.object?.geometry?.type !== 'RoundedBoxGeometry') {
      return
    }
    isDragging.current = true
    dragOffset.current = new THREE.Vector3().subVectors(groupRef.current.position, e.point)
  }

  const handlePointerMove = (e) => {
    if (!isDragging.current) return
    const newPos = new THREE.Vector3().addVectors(e.point, dragOffset.current)
    groupRef.current.position.copy(newPos)
  }

  const handlePointerUp = () => {
    isDragging.current = false
  }

  return (
    <group
      ref={groupRef}
      position={[0, 0, -1.2]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Background panel */}
      <RoundedBox args={[panelW, panelH, 0.008]} radius={0.025} smoothness={4}>
        <meshStandardMaterial color="#1f2a18" roughness={0.35} opacity={0.58} transparent />
      </RoundedBox>

      {/* Thin top accent bar */}
      <mesh position={[0, panelH / 2 - 0.012, 0.005]}>
        <planeGeometry args={[panelW - 0.04, 0.004]} />
        <meshBasicMaterial color="#f5c77e" />
      </mesh>

      {/* Chapter counter */}
      <Text
        position={[-panelW / 2 + 0.06, panelH / 2 - 0.04, 0.006]}
        fontSize={0.022}
        color="#f5c77e"
        anchorX="left"
        anchorY="middle"
      >
        {`CHAPTER ${current + 1} / ${total}`}
      </Text>

      {/* Title */}
      <Text
        position={[0, 0.07, 0.006]}
        fontSize={0.050}
        color="#fff8e7"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.78}
      >
        {title}
      </Text>

      {/* Subtitle */}
      <Text
        position={[0, 0.02, 0.006]}
        fontSize={0.028}
        color="#e6dcbe"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.78}
      >
        {subtitle}
      </Text>

      {/* Progress dots */}
      <group position={[0, -0.035, 0.006]}>
        <ProgressDots total={total} current={current} />
      </group>

      {/* Divider */}
      <mesh position={[0, -0.065, 0.007]}>
        <planeGeometry args={[panelW - 0.04, 0.002]} />
        <meshBasicMaterial color="#4a5a42" opacity={0.3} transparent />
      </mesh>

      {/* Close button centered */}
      {onClose && (
        <VRButton
          label="✕"
          position={[0, -0.085, 0.006]}
          onClick={onClose}
          color="#3a2a22"
          hoverColor="#b8502e"
          isCloseButton={true}
        />
      )}

      {/* Buttons row */}
      <group position={[0, -0.105, 0.006]}>
        {/* FIX BUG 6: Prev button now has explicit hoverColor and disabled flag */}
        <VRButton
          label="◀  Prev"
          position={[-(BTN.width + BTN.gap), 0, 0]}
          onClick={onPrev}
          color="#2a3a22"
          hoverColor="#6a8a4a"
          disabled={current === 0}
        />

        <VRButton
          label="↺  Replay"
          position={[0, 0, 0]}
          onClick={onReplay}
          color="#2d2a18"
          hoverColor="#a89055"
        />

        <VRButton
          label={isLast ? '✓  Finish' : 'Next  ▶'}
          position={[BTN.width + BTN.gap, 0, 0]}
          onClick={onNext}
          color={isLast ? '#3a2a15' : '#2a3a22'}
          hoverColor={isLast ? '#d99a3e' : '#f5c77e'}
        />
      </group>
    </group>
  )
}
