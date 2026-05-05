import { Image, RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

const PANEL = { width: 2.3, height: 1.85 }

const CARD = { width: 0.46, height: 0.26 }
const GRID = {
  cols: 4,
  rows: 3,
  colGap: 0.06,
  rowGap: 0.05,
  topY: 0.44,
}

const SECTION = {
  dividerY: -0.58,
  labelY: -0.67,
  controlY: -0.79,
  footerY: -0.9,
}

const COLOR = {
  glass: '#1f2a18',
  glassEmissive: '#6a7a3e',
  accent: '#f5c77e',
  accentDeep: '#d99a3e',
  textPrimary: '#fff8e7',
  textMuted: '#e6dcbe',
  textDim: '#c4b98f',
  textCaption: '#a89e78',
  cardIdle: '#2a3a22',
  cardActive: '#48593a',
  cardBorder: '#7a8a5a',
  divider: '#6a7550',
  closeIdle: '#3a4528',
  closeHover: '#b8502e',
}

const tmpColor = new THREE.Color()

function pulseHaptics(event) {
  const actuator = event?.nativeEvent?.inputSource?.gamepad?.hapticActuators?.[0]
  actuator?.pulse?.(0.4, 28).catch?.(() => {})
}

function SceneCard({ item, index, isActive, position, onSelect }) {
  const groupRef = useRef()
  const matRef = useRef()
  const borderRef = useRef()
  const hoveredRef = useRef(false)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const hover = hoveredRef.current
    const k = 1 - Math.exp(-delta * 12)

    const targetScale = hover || isActive ? 1.035 : 1
    const next = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, k)
    groupRef.current.scale.setScalar(next)

    if (matRef.current) {
      tmpColor.set(isActive ? COLOR.cardActive : COLOR.cardIdle)
      matRef.current.color.lerp(tmpColor, k)
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity ?? 0,
        isActive ? 0.55 : hover ? 0.28 : 0.1,
        k,
      )
    }
    if (borderRef.current) {
      tmpColor.set(isActive ? COLOR.accent : hover ? COLOR.cardBorder : '#1f2d4f')
      borderRef.current.color.lerp(tmpColor, k)
    }
  })

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(event) => {
        pulseHaptics(event)
        onSelect?.(index)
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
      <RoundedBox
        args={[CARD.width + 0.012, CARD.height + 0.012, 0.018]}
        radius={0.035}
        smoothness={6}
        position={[0, 0, -0.006]}
      >
        <meshBasicMaterial ref={borderRef} color={COLOR.cardBorder} />
      </RoundedBox>

      <RoundedBox args={[CARD.width, CARD.height, 0.022]} radius={0.032} smoothness={6}>
        <meshPhysicalMaterial
          ref={matRef}
          color={COLOR.cardIdle}
          transparent
          opacity={0.98}
          roughness={0.3}
          metalness={0.08}
          emissive={COLOR.accent}
          emissiveIntensity={0.1}
        />
      </RoundedBox>

      <Image
        url={item.thumbnail}
        position={[0, 0.055, 0.014]}
        scale={[CARD.width - 0.04, 0.13, 1]}
        radius={0.022}
        transparent
      />

      <mesh position={[0, -0.025, 0.013]}>
        <planeGeometry args={[CARD.width - 0.02, 0.002]} />
        <meshBasicMaterial color={isActive ? COLOR.accent : COLOR.divider} transparent opacity={0.75} />
      </mesh>

      <Text
        position={[-CARD.width / 2 + 0.03, -0.05, 0.016]}
        fontSize={0.02}
        color={COLOR.accent}
        anchorX="left"
        anchorY="middle"
        letterSpacing={0.15}
      >
        {`CHAPTER ${String(index + 1).padStart(2, '0')}`}
      </Text>

      <Text
        position={[-CARD.width / 2 + 0.03, -0.095, 0.016]}
        fontSize={0.021}
        maxWidth={CARD.width - 0.06}
        lineHeight={1.15}
        color={COLOR.textPrimary}
        anchorX="left"
        anchorY="top"
      >
        {item.title}
      </Text>
    </group>
  )
}

function LangPill({ label, active, onClick, position, width = 0.34 }) {
  const matRef = useRef()
  const borderRef = useRef()
  const hoveredRef = useRef(false)

  useFrame((_, delta) => {
    if (!matRef.current) return
    const k = 1 - Math.exp(-delta * 12)
    tmpColor.set(active ? COLOR.accent : hoveredRef.current ? '#2c3f62' : '#172545')
    matRef.current.color.lerp(tmpColor, k)

    if (borderRef.current) {
      tmpColor.set(active ? COLOR.accent : COLOR.cardBorder)
      borderRef.current.color.lerp(tmpColor, k)
    }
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
      <RoundedBox
        args={[width + 0.012, 0.112, 0.018]}
        radius={0.048}
        smoothness={6}
        position={[0, 0, -0.004]}
      >
        <meshBasicMaterial ref={borderRef} color={COLOR.cardBorder} />
      </RoundedBox>

      <RoundedBox args={[width, 0.1, 0.022]} radius={0.045} smoothness={6}>
        <meshStandardMaterial ref={matRef} color="#172545" roughness={0.4} metalness={0.1} />
      </RoundedBox>

      <Text
        position={[0, 0, 0.016]}
        fontSize={0.034}
        color={active ? '#0a1226' : COLOR.textPrimary}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

function SubtitleToggle({ value, onChange, position }) {
  const trackRef = useRef()
  const knobRef = useRef()

  useFrame((_, delta) => {
    if (!trackRef.current || !knobRef.current) return
    const k = 1 - Math.exp(-delta * 14)
    tmpColor.set(value ? COLOR.accent : '#2a3c62')
    trackRef.current.color.lerp(tmpColor, k)

    const targetX = value ? 0.07 : -0.07
    knobRef.current.position.x = THREE.MathUtils.lerp(knobRef.current.position.x, targetX, k)
  })

  return (
    <group
      position={position}
      onClick={(event) => {
        pulseHaptics(event)
        onChange?.(!value)
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default'
      }}
    >
      <mesh>
        <planeGeometry args={[0.38, 0.16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <RoundedBox args={[0.24, 0.108, 0.02]} radius={0.054} smoothness={8}>
        <meshStandardMaterial ref={trackRef} color="#2a3c62" roughness={0.4} metalness={0.1} />
      </RoundedBox>

      <mesh ref={knobRef} position={[-0.07, 0, 0.02]}>
        <sphereGeometry args={[0.04, 24, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.22} metalness={0.15} />
      </mesh>

      <Text
        position={[0.2, 0, 0.016]}
        fontSize={0.032}
        color={value ? COLOR.accent : COLOR.textMuted}
        anchorX="left"
        anchorY="middle"
      >
        {value ? 'ON' : 'OFF'}
      </Text>
    </group>
  )
}

function CloseButton({ position, onClick }) {
  const matRef = useRef()
  const hoveredRef = useRef(false)

  useFrame((_, delta) => {
    if (!matRef.current) return
    tmpColor.set(hoveredRef.current ? COLOR.closeHover : COLOR.closeIdle)
    matRef.current.color.lerp(tmpColor, 1 - Math.exp(-delta * 12))
  })

  const handleClick = (event) => {
    event.stopPropagation()
    pulseHaptics(event)
    onClick?.()
  }

  return (
    <group position={position}>
      {/* Generous transparent hit area — single onClick is the reliable handler */}
      <mesh
        onClick={handleClick}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerOver={() => {
          hoveredRef.current = true
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          hoveredRef.current = false
          document.body.style.cursor = 'default'
        }}
      >
        <circleGeometry args={[0.1, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.058, 24]} />
        <meshStandardMaterial ref={matRef} color={COLOR.closeIdle} roughness={0.4} metalness={0.1} />
      </mesh>
      <Text position={[0, 0.001, 0.005]} fontSize={0.055} color={COLOR.textPrimary} anchorX="center" anchorY="middle">
        ✕
      </Text>
    </group>
  )
}

function SectionLabel({ text, position }) {
  return (
    <Text
      position={position}
      fontSize={0.025}
      color={COLOR.textDim}
      anchorX="left"
      anchorY="middle"
      letterSpacing={0.28}
    >
      {text}
    </Text>
  )
}

export default function ScenePanel({
  open,
  scenes,
  currentIndex,
  language,
  onLanguageChange,
  subtitlesEnabled,
  onToggleSubtitles,
  onSelectScene,
  onClose,
}) {
  const rootRef = useRef()
  const dragOffset = useRef(new THREE.Vector3())
  const isDragging = useRef(false)
  const isLocked = useRef(false)

  const handlePointerDown = (e) => {
    // Only allow drag on empty areas of the panel, not on any child element
    if (e.object?.geometry?.type !== 'PlaneGeometry' && e.object?.geometry?.type !== 'RoundedBoxGeometry') {
      return
    }
    isDragging.current = true
    isLocked.current = true
    dragOffset.current = new THREE.Vector3().subVectors(rootRef.current.position, e.point)
  }

  const handlePointerMove = (e) => {
    if (!isDragging.current) return
    const newPos = new THREE.Vector3().addVectors(e.point, dragOffset.current)
    rootRef.current.position.copy(newPos)
  }

  const handlePointerUp = () => {
    isDragging.current = false
  }

  const cardPositions = useMemo(() => {
    const stepX = CARD.width + GRID.colGap
    const stepY = CARD.height + GRID.rowGap
    const originX = -((GRID.cols - 1) * stepX) / 2
    return scenes.map((_, index) => {
      const col = index % GRID.cols
      const row = Math.floor(index / GRID.cols)
      return [originX + col * stepX, GRID.topY - row * stepY, 0.02]
    })
  }, [scenes])

  useFrame((state, delta) => {
    if (!rootRef.current) return

    // Camera-following only runs when the user isn't dragging / locked.
    // The scale animation MUST run in all cases so the panel can close
    // when the user presses the X button (otherwise an earlier drag-lock
    // would prevent the close animation from ever firing).
    if (!isDragging.current && !isLocked.current) {
      const camera = state.camera
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
      const target = camera.position.clone().add(forward.multiplyScalar(2.5))

      rootRef.current.position.lerp(target, 1 - Math.exp(-delta * 5))
      rootRef.current.quaternion.slerp(camera.quaternion, 1 - Math.exp(-delta * 6))
    }

    const targetScale = open ? 1 : 0.001
    const next = THREE.MathUtils.lerp(
      rootRef.current.scale.x,
      targetScale,
      1 - Math.exp(-delta * 12),
    )
    // Snap to fully closed once we're close enough so the panel can't
    // intercept clicks while invisible.
    const finalScale = next < 0.05 ? 0.0001 : next
    rootRef.current.scale.setScalar(finalScale)
    rootRef.current.visible = finalScale > 0.01

    // Reset the locked-in-position flag once the menu has fully closed so
    // the next time it opens it re-snaps to the camera's gaze direction.
    if (!open && finalScale < 0.05) {
      isLocked.current = false
      isDragging.current = false
    }
  })

  return (
    <group
      ref={rootRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <RoundedBox args={[PANEL.width + 0.02, PANEL.height + 0.02, 0.034]} radius={0.085} smoothness={8} position={[0, 0, -0.006]}>
        <meshBasicMaterial color={COLOR.accent} transparent opacity={0.28} />
      </RoundedBox>

      <RoundedBox args={[PANEL.width, PANEL.height, 0.04]} radius={0.08} smoothness={8}>
        <meshPhysicalMaterial
          color={COLOR.glass}
          transparent
          opacity={0.62}
          roughness={0.3}
          metalness={0.08}
          emissive={COLOR.glassEmissive}
          emissiveIntensity={0.12}
        />
      </RoundedBox>

      <mesh position={[0, PANEL.height / 2 - 0.025, 0.02]}>
        <planeGeometry args={[PANEL.width - 0.14, 0.004]} />
        <meshBasicMaterial color={COLOR.accent} />
      </mesh>

      <Text
        position={[-PANEL.width / 2 + 0.09, PANEL.height / 2 - 0.09, 0.02]}
        fontSize={0.024}
        color={COLOR.accent}
        anchorX="left"
        anchorY="middle"
        letterSpacing={0.3}
      >
        DAIRY FARM TUTORIAL
      </Text>

      <Text
        position={[-PANEL.width / 2 + 0.09, PANEL.height / 2 - 0.16, 0.02]}
        fontSize={0.05}
        color={COLOR.textPrimary}
        anchorX="left"
        anchorY="middle"
      >
        Scene Navigator
      </Text>

      <Text
        position={[PANEL.width / 2 - 0.18, PANEL.height / 2 - 0.09, 0.02]}
        fontSize={0.026}
        color={COLOR.textMuted}
        anchorX="right"
        anchorY="middle"
        letterSpacing={0.2}
      >
        {`${String(currentIndex + 1).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`}
      </Text>

      <CloseButton
        position={[PANEL.width / 2 - 0.08, PANEL.height / 2 - 0.09, 0.025]}
        onClick={onClose}
      />

      {scenes.map((item, index) => (
        <SceneCard
          key={item.id}
          item={item}
          index={index}
          isActive={index === currentIndex}
          position={cardPositions[index]}
          onSelect={onSelectScene}
        />
      ))}

      <mesh position={[0, SECTION.dividerY, 0.02]}>
        <planeGeometry args={[PANEL.width - 0.14, 0.002]} />
        <meshBasicMaterial color={COLOR.divider} transparent opacity={0.7} />
      </mesh>

      <SectionLabel text="AUDIO LANGUAGE" position={[-PANEL.width / 2 + 0.12, SECTION.labelY, 0.02]} />
      <LangPill
        label="English"
        position={[-PANEL.width / 2 + 0.34, SECTION.controlY, 0.02]}
        width={0.34}
        active={language === 'en'}
        onClick={() => onLanguageChange?.('en')}
      />
      <LangPill
        label="ಕನ್ನಡ"
        position={[-PANEL.width / 2 + 0.74, SECTION.controlY, 0.02]}
        width={0.34}
        active={language === 'kn'}
        onClick={() => onLanguageChange?.('kn')}
      />

      <mesh position={[0.04, (SECTION.labelY + SECTION.controlY) / 2, 0.02]}>
        <planeGeometry args={[0.002, 0.22]} />
        <meshBasicMaterial color={COLOR.divider} transparent opacity={0.55} />
      </mesh>

      <SectionLabel text="SUBTITLES" position={[0.2, SECTION.labelY, 0.02]} />
      <SubtitleToggle
        value={subtitlesEnabled}
        onChange={onToggleSubtitles}
        position={[0.36, SECTION.controlY, 0.02]}
      />

      <Text
        position={[0, SECTION.footerY, 0.02]}
        fontSize={0.02}
        color={COLOR.textCaption}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.15}
      >
        Tap any chapter to jump · Tap ☰ or ✕ to close
      </Text>
    </group>
  )
}
