import { useEffect, useRef, useState } from 'react'

/**
 * useVTTCues
 *
 * Loads a WebVTT file, parses it, and:
 *   1. Fires BG / OVERLAY callbacks on metadata cues
 *   2. Exposes a reactive `subtitle` state with the current subtitle line
 *      plus its previous and next neighbours — for Spotify-style live
 *      subtitle highlighting.
 *
 * Cue text formats supported (one directive per line):
 *   BG:Filename.mp4         -> onBgChange(filename, { loop: false })
 *   BG_LOOP:Filename.mp4    -> onBgChange(filename, { loop: true })
 *   OVERLAY:Filename.mp4    -> onOverlayChange(filename)
 *   OVERLAY:none            -> onOverlayChange(null)
 *   EN: text                -> English narration
 *   KN: text                -> Kannada narration
 *
 * Tolerates a `kind: metadata` pragma on the line after the timestamp,
 * which the WebVTT spec treats as invalid but our authoring style uses.
 *
 * Returns:
 *   {
 *     subtitle: { current: string|null, previous: string|null, next: string|null }
 *   }
 */
export function useVTTCues({ audioRef, vttUrl, onBgChange, onOverlayChange, enabled = true, language = 'en' }) {
  const cuesRef = useRef([])
  const subtitleCuesRef = useRef([])
  const firedRef = useRef(new Set())
  const onBgRef = useRef(onBgChange)
  const onOverlayRef = useRef(onOverlayChange)
  // Latest-language ref so the timeupdate closure (which doesn't include
  // `language` in its deps) always reads the current value.
  const languageRef = useRef(language)
  // Bumped whenever the language flips — the timeupdate handler resets its
  // lastSubtitleIndex when this changes, forcing a fresh re-render with the
  // new language even if the audio is still on the same cue.
  const languageEpochRef = useRef(0)
  const [subtitleState, setSubtitleState] = useState({
    current: null,
    previous: null,
    next: null,
    currentCue: null,
    progress: 0, // 0-1 progress through current cue
  })

  // Keep languageRef in sync EVERY render so timeupdate sees the latest.
  languageRef.current = language

  useEffect(() => {
    onBgRef.current = onBgChange
  }, [onBgChange])

  useEffect(() => {
    onOverlayRef.current = onOverlayChange
  }, [onOverlayChange])

  // Reset when VTT changes.
  useEffect(() => {
    firedRef.current = new Set()
    cuesRef.current = []
    subtitleCuesRef.current = []
    setSubtitleState({ current: null, previous: null, next: null, currentCue: null, progress: 0 })
  }, [vttUrl])

  // Fetch and parse the VTT file.
  useEffect(() => {
    if (!enabled || !vttUrl) return
    let cancelled = false

    fetch(vttUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load VTT: ${res.status}`)
        return res.text()
      })
      .then((text) => {
        if (cancelled) return
        const allCues = parseVTT(text)
        cuesRef.current = allCues
        // Subtitle cues are anything that's not a BG/OVERLAY directive.
        // Pre-compute displayText for the current language IMMEDIATELY so
        // the very first timeupdate event has language-correct text and
        // never leaks the combined "EN: ... KN: ..." source.
        subtitleCuesRef.current = allCues
          .filter((c) => c.kind === 'subtitle')
          .sort((a, b) => a.start - b.start)
          .map((c) => ({ ...c, displayText: extractLanguageText(c.text, language) }))
        firedRef.current = new Set()
      })
      .catch((err) => {
        console.warn('[useVTTCues] Failed to load', vttUrl, err.message)
      })

    return () => {
      cancelled = true
    }
  }, [vttUrl, enabled])

  // Helper function to find subtitle index at a given time
  const findSubtitleAt = (t) => {
    const subs = subtitleCuesRef.current
    // Find the latest cue whose start <= t and end+grace >= t
    for (let i = subs.length - 1; i >= 0; i--) {
      const c = subs[i]
      if (t >= c.start - 0.05 && t <= c.end + 0.5) {
        return i
      }
    }
    // No active cue — return the last cue that ended before t (so the user
    // still sees the most recent line lingering)
    for (let i = subs.length - 1; i >= 0; i--) {
      if (subs[i].end < t) return i
    }
    return -1
  }

  // Re-extract displayText AND immediately push a fresh subtitle state
  // whenever the language changes. Bumping languageEpochRef tells the
  // timeupdate handler to drop its lastSubtitleIndex memo so the next
  // tick re-renders even when we're still mid-cue.
  useEffect(() => {
    subtitleCuesRef.current.forEach((cue) => {
      cue.displayText = extractLanguageText(cue.text, language)
    })
    languageEpochRef.current += 1

    // Push the new language IMMEDIATELY for the currently-active cue so the
    // user sees the switch without waiting for the next timeupdate event.
    const audio = audioRef?.current
    const t = audio ? audio.currentTime : 0
    const idx = findSubtitleAt(t)
    const subs = subtitleCuesRef.current
    if (idx >= 0 && subs.length > 0) {
      const cue = subs[idx]
      const progress = cue ? Math.max(0, Math.min(1, (t - cue.start) / (cue.end - cue.start))) : 0
      setSubtitleState({
        previous: idx > 0 ? subs[idx - 1].displayText : null,
        current: cue.displayText,
        next: idx < subs.length - 1 ? subs[idx + 1].displayText : null,
        currentCue: cue,
        progress,
      })
    }
  }, [language, audioRef])

  // Track active subtitle + dispatch BG/OVERLAY cues from the audio element's currentTime.
  useEffect(() => {
    if (!enabled) return
    const audio = audioRef?.current
    if (!audio) return

    let lastSubtitleIndex = -2 // -2 distinguishes "never set"
    let lastLanguageEpoch = languageEpochRef.current

    const handleTimeUpdate = () => {
      const t = audio.currentTime

      // Fire BG/OVERLAY metadata cues (one-shot)
      const cues = cuesRef.current
      for (const cue of cues) {
        if (cue.kind === 'subtitle') continue
        if (firedRef.current.has(cue.id)) continue
        if (t + 0.05 >= cue.start && t <= cue.end + 0.5) {
          firedRef.current.add(cue.id)
          dispatchCue(cue, onBgRef.current, onOverlayRef.current)
        }
      }

      // Update active subtitle line — re-render whenever EITHER the cue
      // index changes OR the language was just toggled (epoch bumped).
      const idx = findSubtitleAt(t)
      const epoch = languageEpochRef.current
      if (idx !== lastSubtitleIndex || epoch !== lastLanguageEpoch) {
        lastSubtitleIndex = idx
        lastLanguageEpoch = epoch

        const subs = subtitleCuesRef.current
        const cue = idx >= 0 ? subs[idx] : null
        const progress = cue ? Math.max(0, Math.min(1, (t - cue.start) / (cue.end - cue.start))) : 0
        // Always re-extract by the LATEST language (read via ref, not a
        // stale closure) so a language flip immediately changes what's
        // shown on the next timeupdate.
        const lang = languageRef.current
        const pickText = (c) => {
          if (!c) return null
          return extractLanguageText(c.text, lang) || c.displayText
        }
        setSubtitleState({
          previous: idx > 0 ? pickText(subs[idx - 1]) : null,
          current: pickText(cue),
          next: idx >= 0 && idx < subs.length - 1 ? pickText(subs[idx + 1]) : null,
          currentCue: cue,
          progress,
        })
      }
    }

    const handleSeeked = () => {
      const t = audio.currentTime
      const next = new Set()
      cuesRef.current.forEach((cue) => {
        if (cue.end < t) next.add(cue.id)
      })
      firedRef.current = next
      lastSubtitleIndex = -2
    }

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('seeked', handleSeeked)

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('seeked', handleSeeked)
    }
  }, [audioRef, enabled, vttUrl])

  return { subtitle: subtitleState }
}

/* ----------------------------- VTT parser ----------------------------- */

const TIMESTAMP_RE = /^(\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2}\.\d{3})/

function parseTimestamp(s) {
  const [hh, mm, rest] = s.split(':')
  const [ss, ms] = rest.split('.')
  return Number(hh) * 3600 + Number(mm) * 60 + Number(ss) + Number(ms) / 1000
}

function parseVTT(text) {
  const lines = text.replace(/\r/g, '').split('\n')
  const cues = []
  let i = 0
  let counter = 0

  while (i < lines.length) {
    const line = lines[i].trim()
    const match = line.match(TIMESTAMP_RE)
    if (!match) {
      i += 1
      continue
    }

    const start = parseTimestamp(match[1])
    const end = parseTimestamp(match[2])
    i += 1

    const payload = []
    while (i < lines.length && lines[i].trim() !== '') {
      const raw = lines[i].trim()
      if (/^kind\s*[:=]\s*['"]?metadata['"]?$/i.test(raw)) {
        i += 1
        continue
      }
      payload.push(raw)
      i += 1
    }

    if (payload.length === 0) continue

    const directive = payload[0]
    const kind = classifyCue(directive)
    cues.push({
      id: `cue-${counter++}-${start}`,
      start,
      end,
      kind,
      // For subtitle cues, joined payload is the full line(s) of dialog
      text: kind === 'subtitle' ? payload.join(' ') : directive,
      payload: payload.join('\n'),
    })
  }

  return cues
}

function classifyCue(text) {
  if (/^BG_LOOP\s*:/i.test(text)) return 'bg_loop'
  if (/^BG\s*:/i.test(text)) return 'bg'
  if (/^OVERLAY\s*:\s*none\s*$/i.test(text)) return 'overlay_hide'
  if (/^OVERLAY\s*:/i.test(text)) return 'overlay'
  return 'subtitle'
}

function dispatchCue(cue, onBg, onOverlay) {
  switch (cue.kind) {
    case 'bg': {
      const filename = cue.text.replace(/^BG\s*:\s*/i, '').trim()
      if (filename) onBg?.(filename, { loop: false })
      break
    }
    case 'bg_loop': {
      const filename = cue.text.replace(/^BG_LOOP\s*:\s*/i, '').trim()
      if (filename) onBg?.(filename, { loop: true })
      break
    }
    case 'overlay': {
      const filename = cue.text.replace(/^OVERLAY\s*:\s*/i, '').trim()
      if (filename) onOverlay?.(filename)
      break
    }
    case 'overlay_hide': {
      onOverlay?.(null)
      break
    }
    default:
      break
  }
}

/**
 * Extract a language-prefixed line from a multilingual subtitle cue.
 *
 * Cues authored in this project use:
 *   EN: Hello world.
 *   KN: ನಮಸ್ಕಾರ ಜಗತ್ತು.
 *
 * Returns just the requested language, or the unchanged text if the cue
 * doesn't have language prefixes at all.
 */
function extractLanguageText(text, language) {
  if (!text) return text
  const tag = language === 'kn' ? 'KN:' : 'EN:'
  // Split on EN:/KN: prefixes (preserving the prefix on the right side).
  const parts = text.split(/(?=\bEN:|\bKN:)/g)
  for (const part of parts) {
    const trimmed = part.trim()
    if (trimmed.startsWith(tag)) {
      return trimmed.slice(tag.length).trim()
    }
  }
  // No language prefix at all — return the original text untouched.
  return text
}

