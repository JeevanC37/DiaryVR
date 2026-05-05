import { Image, RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import FloatingDock from './FloatingDock'

const CARD_SIZE = { width: 0.52, height: 0.19 }
const tmpColor = new THREE.Color()

function pulseHaptics(event) {
  const actuator = event?.nativeEvent?.inputSource?.gamepad?.hapticActuators?.[0]
  actuator?.pulse?.(0.5, 30).catch?.(() => {})
}

function useHoverMaterial(materialRef, idle, hover) {
  const hoveredRef = useRef(false)
  const idleColor = useMemo(() => new THREE.Color(idle), [idle])
  const hoverColor = useMemo(() => new THREE.Color(hover), [hover])

  useFrame(() => {
    if (!materialRef.current) return
    tmpColor.copy(hoveredRef.current ? hoverColor : idleColor)
    materialRef.current.color.lerp(tmpColor, 0.12)
  })

  return hoveredRef
}

function InteractiveButton({ label, position, width = 0.32, active = false, onClick }) {
  const materialRef = useRef()
  const hoveredRef = useHoverMaterial(materialRef, active ? '#f4fbff' : '#d8ebff', '#ffffff')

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
      <RoundedBox args={[width, 0.13, 0.03]} radius={0.05} smoothness={6}>
        <meshPhysicalMaterial
          ref={materialRef}
          transparent
          opacity={0.94}
          roughness={0.12}
          metalness={0.08}
          transmission={0.12}
          thickness={0.36}
          emissive={active ? '#6fd0ff' : '#173754'}
          emissiveIntensity={active ? 0.3 : 0.12}
        />
      </RoundedBox>

      <Text
        position={[0, 0, 0.022]}
        fontSize={0.038}
        color={active ? '#051521' : '#0a1723'}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

function ToggleSwitch({ position, value, onChange }) {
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
      <RoundedBox args={[0.26, 0.1, 0.03]} radius={0.05} smoothness={8}>
        <meshPhysicalMaterial
          color={value ? '#eef8ff' : '#b9c7d6'}
          transparent
          opacity={0.94}
          roughness={0.12}
          metalness={0.08}
          transmission={0.14}
          thickness={0.35}
          emissive={value ? '#72d0ff' : '#49637e'}
          emissiveIntensity={value ? 0.32 : 0.08}
        />
      </RoundedBox>

      <mesh position={[value ? 0.06 : -0.06, 0, 0.03]}>
        <sphereGeometry args={[0.042, 24, 24]} />
        <meshPhysicalMaterial
          color={value ? '#113149' : '#eef6ff'}
          roughness={0.12}
          metalness={0.15}
          emissive={value ? '#8fd8ff' : '#000000'}
          emissiveIntensity={value ? 0.14 : 0}
        />
      </mesh>
    </group>
  )
}

function VolumeSlider({ position, value, onChange }) {
  const trackRef = useRef()

  const setFromLocalX = (x) => {
    const next = THREE.MathUtils.clamp((x + 0.24) / 0.48, 0, 1)
    onChange?.(next)
  }

  return (
    <group position={position}>
      <mesh
        ref={trackRef}
        onClick={(event) => {
          pulseHaptics(event)
          const local = trackRef.current.worldToLocal(event.point.clone())
          setFromLocalX(local.x)
        }}
        onPointerMove={(event) => {
          if ((event.buttons ?? 0) > 0) {
            const local = trackRef.current.worldToLocal(event.point.clone())
            setFromLocalX(local.x)
          }
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default'
        }}
      >
        <planeGeometry args={[0.54, 0.12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <RoundedBox args={[0.5, 0.028, 0.02]} radius={0.02} smoothness={6}>
        <meshBasicMaterial color="#284259" transparent opacity={0.8} />
      </RoundedBox>

      <mesh position={[-0.25 + value * 0.5, 0, 0.01]}>
        <planeGeometry args={[Math.max(0.001, value * 0.5), 0.028]} />
        <meshBasicMaterial color="#84d8ff" transparent opacity={0.95} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[-0.25 + value * 0.5, 0, 0.03]}>
        <sphereGeometry args={[0.042, 24, 24]} />
        <meshPhysicalMaterial
          color="#eef8ff"
          roughness={0.12}
          metalness={0.12}
          emissive="#74d0ff"
          emissiveIntensity={0.26}
        />
      </mesh>
    </group>
  )
}

function SceneCard({ item, index, currentIndex, total, position, onSelect }) {
  const groupRef = useRef()
  const materialRef = useRef()
  const hoveredRef = useHoverMaterial(materialRef, currentIndex === index ? '#f5fbff' : '#dcecff', '#ffffff')

  useFrame((_, delta) => {
    if (!materialRef.current) return
    const targetScale = hoveredRef.current ? 1.035 : 1
    materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
      materialRef.current.emissiveIntensity,
      currentIndex === index ? 0.36 : hoveredRef.current ? 0.18 : 0.1,
      1 - Math.exp(-delta * 8),
    )
    if (groupRef.current) {
      const currentScale = groupRef.current.scale.x
      const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, 1 - Math.exp(-delta * 10))
      groupRef.current.scale.setScalar(nextScale)
    }
  })

  const progress = index <= currentIndex ? 1 : Math.max(0.16, currentIndex / Math.max(1, total - 1))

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
      <RoundedBox args={[CARD_SIZE.width, CARD_SIZE.height, 0.03]} radius={0.06} smoothness={8}>
        <meshPhysicalMaterial
          ref={materialRef}
          transparent
          opacity={0.95}
          roughness={0.14}
          metalness={0.06}
          transmission={0.14}
          thickness={0.45}
          emissive={currentIndex === index ? '#70d1ff' : '#1a3654'}
          emissiveIntensity={currentIndex === index ? 0.36 : 0.1}
        />
      </RoundedBox>

      <Image
        url={item.thumbnail}
        position={[-0.145, 0, 0.026]}
        scale={[0.18, 0.12, 1]}
        radius={0.03}
        transparent
      />

      <Text
        position={[-0.025, 0.034, 0.026]}
        fontSize={0.026}
        maxWidth={0.25}
        color="#091723"
        anchorX="left"
        anchorY="middle"
      >
        {item.title}
      </Text>

      <Text
        position={[-0.025, -0.006, 0.026]}
        fontSize={0.018}
        maxWidth={0.25}
        color="#35526a"
        anchorX="left"
        anchorY="middle"
      >
        {`Scene ${String(index + 1).padStart(2, '0')}`}
      </Text>

      <mesh position={[0.085, -0.055, 0.026]}>
        <planeGeometry args={[0.2, 0.012]} />
        <meshBasicMaterial color="#20405c" transparent opacity={0.65} />
      </mesh>

      <mesh position={[-0.015 + progress * 0.1, -0.055, 0.03]}>
        <planeGeometry args={[0.2 * progress, 0.012]} />
        <meshBasicMaterial color={currentIndex === index ? '#8adfff' : '#5db9ff'} transparent opacity={0.95} />
      </mesh>
    </group>
  )
}

function SectionLabel({ text, position }) {
  return (
    <Text
      position={position}
      fontSize={0.026}
      color="#8bb8d9"
      anchorX="left"
      anchorY="middle"
      letterSpacing={0.06}
    >
      {text}
    </Text>
  )
}

export default function VRMenu({
  open,
  scenes,
  currentIndex,
  currentTitle,
  currentSubtitle,
  language,
  onLanguageChange,
  subtitlesEnabled,
  onToggleSubtitles,
  volume,
  onVolumeChange,
  qualityMode,
  qualityLabel,
  onQualityChange,
  isPaused,
  onPauseToggle,
  onRestart,
  onSelectScene,
  onPrev,
  onNext,
  onHome,
  statusLabel,
}) {
  const groupRef = useRef()

  useFrame((state, delta) => {
    if (!groupRef.current) return

    const camera = state.camera
    const forward = new THREE.Vector3(0, 0.06, -1).applyQuaternion(camera.quaternion).normalize()
    const target = camera.position.clone().add(forward.multiplyScalar(2.5))

    groupRef.current.position.lerp(target, 1 - Math.exp(-delta * 4.5))
    groupRef.current.quaternion.slerp(camera.quaternion, 1 - Math.exp(-delta * 5.2))

    const targetScale = open ? 1 : 0.001
    const currentScale = groupRef.current.scale.x
    const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, 1 - Math.exp(-delta * 8))
    groupRef.current.scale.setScalar(nextScale)
    groupRef.current.visible = nextScale > 0.01
  })

  return (
    <group ref={groupRef}>
      <group position={[-0.82, 0.02, 0]}>
        <RoundedBox args={[1.28, 1.72, 0.04]} radius={0.12} smoothness={8}>
          <meshPhysicalMaterial
            color="#eef6ff"
            transparent
            opacity={0.2}
            roughness={0.16}
            metalness={0.06}
            transmission={0.18}
            thickness={0.6}
            emissive="#6ecfff"
            emissiveIntensity={0.1}
          />
        </RoundedBox>

        <Text position={[-0.48, 0.73, 0.026]} fontSize={0.05} color="#f7fbff" anchorX="left" anchorY="middle">
          Scene Navigator
        </Text>

        <Text position={[-0.48, 0.66, 0.026]} fontSize={0.022} color="#88b2cf" anchorX="left" anchorY="middle">
          Curated farm workflow journey
        </Text>

        {scenes.map((item, index) => {
          const column = index % 2
          const row = Math.floor(index / 2)
          return (
            <SceneCard
              key={item.id}
              item={item}
              index={index}
              currentIndex={currentIndex}
              total={scenes.length}
              position={[-0.27 + column * 0.56, 0.44 - row * 0.27, 0.03]}
              onSelect={onSelectScene}
            />
          )
        })}
      </group>

      <group position={[0.86, 0.02, 0]}>
        <RoundedBox args={[1.18, 2.56, 0.04]} radius={0.12} smoothness={8}>
          <meshPhysicalMaterial
            color="#eef6ff"
            transparent
            opacity={0.18}
            roughness={0.14}
            metalness={0.08}
            transmission={0.2}
            thickness={0.55}
            emissive="#6ecfff"
            emissiveIntensity={0.1}
          />
        </RoundedBox>

        <Text position={[-0.42, 0.73, 0.026]} fontSize={0.05} color="#f7fbff" anchorX="left" anchorY="middle">
          Control Center
        </Text>

        <Text position={[-0.42, 0.66, 0.026]} fontSize={0.022} color="#88b2cf" anchorX="left" anchorY="middle">
          Spatial playback management
        </Text>

        <SectionLabel text="LANGUAGE" position={[-0.42, 0.5, 0.03]} />
        <InteractiveButton label="English" position={[-0.24, 0.39, 0.03]} width={0.34} active={language === 'en'} onClick={() => onLanguageChange('en')} />
        <InteractiveButton label="ಕನ್ನಡ" position={[0.16, 0.39, 0.03]} width={0.34} active={language === 'kn'} onClick={() => onLanguageChange('kn')} />

        <SectionLabel text="SUBTITLES" position={[-0.42, 0.22, 0.03]} />
        <ToggleSwitch position={[0.32, 0.22, 0.03]} value={subtitlesEnabled} onChange={onToggleSubtitles} />

        <SectionLabel text="AUDIO" position={[-0.42, 0.04, 0.03]} />
        <VolumeSlider position={[0.03, -0.05, 0.03]} value={volume} onChange={onVolumeChange} />

        <SectionLabel text="VIDEO QUALITY" position={[-0.42, -0.18, 0.03]} />
        <InteractiveButton label="Auto" position={[-0.28, -0.29, 0.03]} width={0.24} active={qualityMode === 'auto'} onClick={() => onQualityChange('auto')} />
        <InteractiveButton label="High" position={[0.02, -0.29, 0.03]} width={0.24} active={qualityMode === 'high'} onClick={() => onQualityChange('high')} />
        <InteractiveButton label="Smooth" position={[0.33, -0.29, 0.03]} width={0.3} active={qualityMode === 'smooth'} onClick={() => onQualityChange('smooth')} />

        <Text position={[-0.42, -0.37, 0.03]} fontSize={0.019} maxWidth={0.84} color="#89b3cf" anchorX="left" anchorY="middle">
          {`Current stream: ${qualityLabel}`}
        </Text>

        <SectionLabel text="PLAYBACK" position={[-0.42, -0.5, 0.03]} />
        <InteractiveButton label={isPaused ? 'Resume' : 'Pause'} position={[-0.22, -0.62, 0.03]} width={0.28} onClick={onPauseToggle} />
        <InteractiveButton label="Restart" position={[0.14, -0.62, 0.03]} width={0.28} onClick={onRestart} />

        <SectionLabel text="CURRENT LOCATION" position={[-0.42, -0.79, 0.03]} />
        <Text position={[-0.42, -0.89, 0.03]} fontSize={0.035} maxWidth={0.84} color="#f7fbff" anchorX="left" anchorY="middle">
          {currentTitle}
        </Text>
        <Text position={[-0.42, -0.96, 0.03]} fontSize={0.021} maxWidth={0.84} color="#89b3cf" anchorX="left" anchorY="middle">
          {currentSubtitle}
        </Text>

        <SectionLabel text="STATUS BADGE" position={[-0.42, -1.1, 0.03]} />
        <group position={[0.04, -1.2, 0.03]}>
          <RoundedBox args={[0.7, 0.12, 0.03]} radius={0.05} smoothness={8}>
            <meshPhysicalMaterial
              color="#eff9ff"
              transparent
              opacity={0.88}
              roughness={0.12}
              transmission={0.12}
              thickness={0.3}
              emissive="#6ad2ff"
              emissiveIntensity={0.24}
            />
          </RoundedBox>
          <mesh position={[-0.28, 0, 0.024]}>
            <sphereGeometry args={[0.018, 18, 18]} />
            <meshBasicMaterial color="#53f4cf" />
          </mesh>
          <Text position={[0.03, 0, 0.024]} fontSize={0.03} color="#071521" anchorX="center" anchorY="middle">
            {statusLabel}
          </Text>
        </group>
      </group>

      <FloatingDock
        onHome={onHome}
        onNext={onNext}
        onPrev={onPrev}
        isHomeActive={currentIndex === 0}
      />
    </group>
  )
}
