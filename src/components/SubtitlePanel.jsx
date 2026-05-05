import { RoundedBox, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const COLOR = {
  glass: '#0c1410',
  glassEmissive: '#3b3a14',
  border: '#f5c77e',
  accent: '#f5c77e',
  textCurrent: '#ffffff',
  textDim: '#8a8d6f',
  textVeryDim: '#52553f',
  textWaiting: '#7a8068',
  closeIdle: '#3a4528',
  closeHover: '#b8502e',
}

const tmpColor = new THREE.Color()

function pulseHaptics(event) {
  const actuator = event?.nativeEvent?.inputSource?.gamepad?.hapticActuators?.[0]
  actuator?.pulse?.(0.4, 28).catch?.(() => {})
}

/**
 * Reliable close button with a generous invisible hit area.
 */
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
        <circleGeometry args={[0.06, 24]} />
        <meshStandardMaterial ref={matRef} color={COLOR.closeIdle} roughness={0.4} metalness={0.1} />
      </mesh>
      <Text position={[0, 0.001, 0.006]} fontSize={0.06} color="#fff8e7" anchorX="center" anchorY="middle">
        ✕
      </Text>
    </group>
  )
}

/**
 * SubtitlePanel — Spotify-lyric style.
 *
 * Shows only what's currently being narrated:
 *   - Previous line (small, faded) above
 *   - Current line (large, bright white) in the centre
 *   - Next line (small, faded) below
 *
 * If no live cue is active yet (e.g. audio hasn't started), shows a brief
 * "waiting" indicator instead of the full chapter narration. This keeps the
 * panel always Spotify-clean — never a wall of text.
 *
 * Props:
 *   visible       — when false, the panel scales to 0 and stops accepting events
 *   current       — current narration line (string | null)
 *   previous      — line just spoken (string | null)
 *   next          — upcoming line (string | null)
 *   fallbackText  — used ONLY for an estimated first line when no live cue yet
 *   onClose       — fires when the user taps the X
 */
export default function SubtitlePanel({
  visible = true,
  current = null,
  previous = null,
  next = null,
  fallbackText = '',
  onClose,
}) {
  const groupRef = useRef()
  const opacityRef = useRef(visible ? 1 : 0)
  const targetOpacityRef = useRef(visible ? 1 : 0)
  const backdropRef = useRef()
  const borderRef = useRef()
  const dragOffset = useRef(new THREE.Vector3())
  const isDragging = useRef(false)
  const isLocked = useRef(false)

  useEffect(() => {
    targetOpacityRef.current = visible ? 1 : 0
  }, [visible])

  // Panel dimensions (metres in the WebXR scene)
  const PANEL_W = 2.6
  const PANEL_H = 0.95

  // ---------- Spotify-style line-picking logic ----------
  //
  // If we have a live VTT cue, show it large and bright with prev/next
  // dimmed. Otherwise (audio not yet playing), pick just the FIRST sentence
  // from fallbackText to display as a "starting" line — never the full
  // narration block.
  const { previousLine, currentLine, nextLine, isWaiting } = useMemo(() => {
    if (current) {
      return {
        previousLine: previous,
        currentLine: current,
        nextLine: next,
        isWaiting: false,
      }
    }
    // No live cue yet — derive a single short opening line from the
    // fallback narration (first sentence, capped at 140 chars).
    if (fallbackText) {
      // Split on sentence-ending punctuation followed by a space + capital.
      const firstSentence = fallbackText.match(/^[^.!?]*[.!?]/)
      const opening = (firstSentence ? firstSentence[0] : fallbackText)
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 140)
      return {
        previousLine: null,
        currentLine: opening,
        nextLine: null,
        isWaiting: true,
      }
    }
    return { previousLine: null, currentLine: null, nextLine: null, isWaiting: true }
  }, [current, previous, next, fallbackText])

  // Wrap a line into multiple visual rows. With the wider panel we can fit
  // ~62 chars per line at the current font size for the live row, ~75 for the
  // dimmed neighbour rows.
  const wrap = (s, max) => {
    if (!s) return []
    const words = s.split(/\s+/).filter(Boolean)
    const rows = []
    let cur = ''
    for (const w of words) {
      if (!cur) cur = w
      else if (cur.length + 1 + w.length <= max) cur += ' ' + w
      else {
        rows.push(cur)
        cur = w
      }
    }
    if (cur) rows.push(cur)
    return rows
  }

  // Limit prev/next to a single visual row each so they read as ghost-lines.
  const lines = useMemo(() => {
    return {
      previous: wrap(previousLine, 78).slice(0, 1),
      current: wrap(currentLine, 62).slice(0, 3), // up to 3 wrap-rows for the live line
      next: wrap(nextLine, 78).slice(0, 1),
    }
  }, [previousLine, currentLine, nextLine])

  const handlePointerDown = (e) => {
    if (
      e.object?.geometry?.type !== 'PlaneGeometry' &&
      e.object?.geometry?.type !== 'RoundedBoxGeometry'
    ) {
      return
    }
    isDragging.current = true
    isLocked.current = true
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

  useFrame((state, delta) => {
    if (!groupRef.current) return

    if (!isDragging.current && !isLocked.current) {
      const camera = state.camera
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
      const target = camera.position.clone().add(forward.multiplyScalar(2.0))
      target.y -= 0.6
      groupRef.current.position.lerp(target, 1 - Math.exp(-delta * 4.8))
      groupRef.current.quaternion.slerp(camera.quaternion, 1 - Math.exp(-delta * 5.4))
    }

    opacityRef.current = THREE.MathUtils.lerp(
      opacityRef.current,
      targetOpacityRef.current,
      1 - Math.exp(-delta * 9),
    )

    const scale = 0.94 + opacityRef.current * 0.06
    groupRef.current.scale.setScalar(opacityRef.current < 0.02 ? 0.0001 : scale)
    groupRef.current.visible = opacityRef.current > 0.01

    if (backdropRef.current) backdropRef.current.opacity = opacityRef.current * 0.95
    if (borderRef.current) borderRef.current.opacity = opacityRef.current * 0.5
  })

  const titleY = PANEL_H / 2 - 0.07
  const closeBtnX = PANEL_W / 2 - 0.12

  // Three rows, anchored around centre. Spotify's pattern:
  //   - the previous line lingers near the top, dim
  //   - current line is anchored centre and bright
  //   - next line peeks at the bottom, dim
  const previousY = 0.22
  const currentY = -0.02
  const nextY = -0.26

  // Adaptive current-row font: smaller as the line wraps to more rows so it
  // always fits without truncation.
  const currentFontSize = lines.current.length >= 3 ? 0.052 : lines.current.length === 2 ? 0.062 : 0.072

  return (
    <group
      ref={groupRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Glow border */}
      <RoundedBox
        args={[PANEL_W + 0.018, PANEL_H + 0.018, 0.026]}
        radius={0.085}
        smoothness={8}
        position={[0, 0, -0.008]}
      >
        <meshBasicMaterial ref={borderRef} color={COLOR.border} transparent opacity={0.5} />
      </RoundedBox>

      {/* Glass panel */}
      <RoundedBox args={[PANEL_W, PANEL_H, 0.03]} radius={0.08} smoothness={8}>
        <meshPhysicalMaterial
          ref={backdropRef}
          color={COLOR.glass}
          transparent
          opacity={0.95}
          roughness={0.25}
          metalness={0.1}
          emissive={COLOR.glassEmissive}
          emissiveIntensity={0.2}
        />
      </RoundedBox>

      {/* Top accent line under title */}
      <mesh position={[0, titleY - 0.04, 0.016]}>
        <planeGeometry args={[PANEL_W - 0.16, 0.003]} />
        <meshBasicMaterial color={COLOR.accent} />
      </mesh>

      {/* Title row */}
      <Text
        position={[-PANEL_W / 2 + 0.12, titleY, 0.018]}
        fontSize={0.026}
        color={COLOR.accent}
        anchorX="left"
        anchorY="middle"
        letterSpacing={0.3}
      >
        SUBTITLES
      </Text>

      <CloseButton position={[closeBtnX, titleY, 0.022]} onClick={onClose} />

      {/* Previous line — single dim row */}
      {lines.previous.length > 0 && !isWaiting && (
        <Text
          position={[0, previousY, 0.018]}
          fontSize={0.03}
          maxWidth={PANEL_W - 0.2}
          textAlign="center"
          lineHeight={1.2}
          color={COLOR.textVeryDim}
          anchorX="center"
          anchorY="middle"
        >
          {lines.previous.join(' ')}
        </Text>
      )}

      {/* Current line — bright, BIG, wraps over 1-3 rows max */}
      {lines.current.length > 0 && (
        <Text
          position={[0, currentY, 0.018]}
          fontSize={currentFontSize}
          maxWidth={PANEL_W - 0.18}
          textAlign="center"
          lineHeight={1.28}
          color={isWaiting ? COLOR.textWaiting : COLOR.textCurrent}
          outlineWidth={isWaiting ? 0 : 0.0022}
          outlineColor="#1a1408"
          anchorX="center"
          anchorY="middle"
          fontWeight={isWaiting ? 400 : 600}
          fillOpacity={isWaiting ? 0.7 : 1}
        >
          {lines.current.join('\n')}
        </Text>
      )}

      {/* Next line — single dim row */}
      {lines.next.length > 0 && !isWaiting && (
        <Text
          position={[0, nextY, 0.018]}
          fontSize={0.03}
          maxWidth={PANEL_W - 0.2}
          textAlign="center"
          lineHeight={1.2}
          color={COLOR.textDim}
          anchorX="center"
          anchorY="middle"
        >
          {lines.next.join(' ')}
        </Text>
      )}

      {/* When waiting (no live cue yet), a tiny hint at the bottom */}
      {isWaiting && (
        <Text
          position={[0, nextY - 0.05, 0.018]}
          fontSize={0.022}
          color={COLOR.accent}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.18}
          fillOpacity={0.6}
        >
          {'· · · NARRATION STARTING · · ·'}
        </Text>
      )}
    </group>
  )
}
