import { useEffect, useState, useCallback } from 'react'

/**
 * useNetworkQuality
 *
 * Picks the best video-quality preset for the current network and device.
 *
 * Decision flow:
 *   1. If the user has a saved preference in localStorage, use it (manual
 *      override always wins).
 *   2. Probe the Network Information API for an effective type / downlink:
 *        - 'slow-2g' / '2g' / '3g'                   -> 'smooth'
 *        - 'saveData' flag set                       -> 'smooth'
 *        - downlink < 5 Mbps                         -> 'smooth'
 *        - effectiveType '4g' AND downlink >= 10 Mbps -> 'high'
 *        - otherwise                                 -> 'smooth'
 *   3. If the browser does not expose Network Information API (Safari, some
 *      Chromiums), fall back to a one-shot byte-range probe of the smooth
 *      sample asset and time it. > 8 Mbps measured -> 'high', else 'smooth'.
 *   4. Quest-class headsets default to 'smooth' to spare GPU+thermals.
 *
 * Returns:
 *   {
 *     mode:      'auto' | 'high' | 'smooth' | 'low'  (the user-facing setting)
 *     resolved:  'high' | 'smooth' | 'low'           (what 'auto' resolved to)
 *     setMode:   (id) => void                        (manual override, persists)
 *     measuredMbps: number | null                    (last measured downlink)
 *     source:    'preference' | 'connection-api' | 'speed-probe' | 'device-default'
 *   }
 */

const STORAGE_KEY = 'dairy-vr-quality-preference'

const VALID_MODES = ['auto', 'high', 'smooth', 'low']

function readStoredMode() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY)
    if (v && VALID_MODES.includes(v)) return v
  } catch {
    /* localStorage may be blocked; ignore */
  }
  return 'auto'
}

function writeStoredMode(mode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    /* ignore */
  }
}

function detectQuestLikeDevice() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  return /OculusBrowser|Meta Quest|Quest|Pico|VR/i.test(ua)
}

/** Read the Network Information API once. Returns null when unsupported. */
function readConnection() {
  if (typeof navigator === 'undefined') return null
  const conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection
  if (!conn) return null
  return {
    effectiveType: conn.effectiveType || null,
    downlink: typeof conn.downlink === 'number' ? conn.downlink : null,
    saveData: !!conn.saveData,
    rtt: typeof conn.rtt === 'number' ? conn.rtt : null,
  }
}

/** Choose a tier from a Network Information API snapshot. */
function tierFromConnection(conn) {
  if (!conn) return null
  if (conn.saveData) return 'smooth'
  if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') return 'low'
  if (conn.effectiveType === '3g') return 'smooth'
  if (typeof conn.downlink === 'number') {
    if (conn.downlink < 1.5) return 'low'
    if (conn.downlink < 5) return 'smooth'
    if (conn.downlink >= 10) return 'high'
  }
  // 4g without a measured downlink — be optimistic but not overly so
  if (conn.effectiveType === '4g') return 'smooth'
  return null
}

/** Time how long it takes to download a small probe asset. */
async function measureDownlinkMbps(probeUrl, timeoutMs = 4000) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  const start = performance.now()
  try {
    const res = await fetch(probeUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: { Range: 'bytes=0-262143' }, // 256 KB
      signal: controller.signal,
    })
    if (!res.ok && res.status !== 206) return null
    const blob = await res.blob()
    const elapsed = (performance.now() - start) / 1000 // seconds
    if (elapsed <= 0.05) return null // suspicious, treat as unknown
    const bytes = blob.size
    const mbps = (bytes * 8) / elapsed / 1_000_000
    return mbps
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

function tierFromMbps(mbps) {
  if (mbps == null) return null
  if (mbps < 1.5) return 'low'
  if (mbps < 5) return 'smooth'
  if (mbps >= 10) return 'high'
  return 'smooth'
}

export function useNetworkQuality({ probeUrl } = {}) {
  const [mode, setModeState] = useState(readStoredMode)
  const [resolved, setResolved] = useState(() => {
    if (mode !== 'auto') return mode
    return detectQuestLikeDevice() ? 'smooth' : 'high'
  })
  const [measuredMbps, setMeasuredMbps] = useState(null)
  const [source, setSource] = useState('device-default')

  const setMode = useCallback((next) => {
    if (!VALID_MODES.includes(next)) return
    writeStoredMode(next)
    setModeState(next)
  }, [])

  // Resolve 'auto' to a concrete tier whenever the user's preference is auto.
  useEffect(() => {
    let cancelled = false

    if (mode !== 'auto') {
      setResolved(mode)
      setSource('preference')
      return
    }

    // 1. Try the Network Information API
    const conn = readConnection()
    const fromConn = tierFromConnection(conn)
    if (fromConn) {
      if (cancelled) return
      setResolved(fromConn)
      setSource('connection-api')
      if (conn?.downlink) setMeasuredMbps(conn.downlink)
      return
    }

    // 2. Fall back to a quick speed probe
    if (probeUrl) {
      measureDownlinkMbps(probeUrl).then((mbps) => {
        if (cancelled) return
        if (mbps == null) {
          // 3. Final fallback — device default
          setResolved(detectQuestLikeDevice() ? 'smooth' : 'high')
          setSource('device-default')
          return
        }
        setMeasuredMbps(mbps)
        const tier = tierFromMbps(mbps) || (detectQuestLikeDevice() ? 'smooth' : 'high')
        setResolved(tier)
        setSource('speed-probe')
      })
    } else {
      setResolved(detectQuestLikeDevice() ? 'smooth' : 'high')
      setSource('device-default')
    }

    // Re-evaluate when the connection changes (effectiveType / downlink)
    const conn2 =
      (typeof navigator !== 'undefined' &&
        (navigator.connection || navigator.mozConnection || navigator.webkitConnection)) ||
      null
    const handleChange = () => {
      const c = readConnection()
      const tier = tierFromConnection(c)
      if (tier && !cancelled) {
        setResolved(tier)
        setSource('connection-api')
        if (c?.downlink) setMeasuredMbps(c.downlink)
      }
    }
    if (conn2 && conn2.addEventListener) {
      conn2.addEventListener('change', handleChange)
    }

    return () => {
      cancelled = true
      if (conn2 && conn2.removeEventListener) {
        conn2.removeEventListener('change', handleChange)
      }
    }
  }, [mode, probeUrl])

  return { mode, resolved, setMode, measuredMbps, source }
}
