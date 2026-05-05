#!/usr/bin/env node
/**
 * encode-all-videos.mjs
 *
 * One-shot Quest re-encoder. Discovers every .mp4 in public/videos/,
 * encodes each to public/videos/quest/<name>-smooth.mp4, skips files
 * that are already encoded, and prints a clean per-file progress line
 * plus a final summary.
 *
 * Cross-platform — uses your system's `ffmpeg` (Windows / macOS / Linux).
 *
 * Usage (from project root):
 *   npm run encode:all
 *   npm run encode:all -- --crf 23           # better quality, bigger file
 *   npm run encode:all -- --scale 3840:1920  # 4K instead of 1440p
 *   npm run encode:all -- --force            # re-encode files that already exist
 *   npm run encode:all -- --only Welcome     # encode only files matching "Welcome"
 *
 * Tips:
 *   - Default: 1440p (2880x1440), CRF 26, libx264 veryfast, 10 Mbps cap.
 *     This typically gives ~85-95% size reduction with no perceptible loss
 *     on a Quest 3 headset.
 *   - To run a single test before doing the full corpus:
 *       npm run encode:all -- --only BreedSelection1
 *   - The encoder is interrupt-safe: if you Ctrl-C mid-run, the partially
 *     written output is deleted and the next run resumes cleanly.
 */
import { spawn } from 'node:child_process'
import { mkdir, readdir, stat, unlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const INPUT_DIR = path.join(ROOT, 'public', 'videos')
const OUTPUT_DIR = path.join(ROOT, 'public', 'videos', 'quest')

// -------- CLI args --------
const args = process.argv.slice(2)
function flag(name, fallback = null) {
  const i = args.indexOf(`--${name}`)
  if (i === -1) return fallback
  const next = args[i + 1]
  if (!next || next.startsWith('--')) return true
  return next
}

const CRF = flag('crf', '26')
const SCALE = flag('scale', '2880:1440')
const PRESET = flag('preset', 'veryfast')
const MAXRATE = flag('maxrate', '10M')
const BUFSIZE = flag('bufsize', '20M')
const AUDIO_BR = flag('audio-bitrate', '96k')
const FORCE = flag('force') === true
const ONLY = flag('only') // substring match
const FFMPEG = flag('ffmpeg', 'ffmpeg')

// -------- Pretty output --------
const COLOR = process.stdout.isTTY
  ? {
      reset: '\x1b[0m',
      bold: '\x1b[1m',
      dim: '\x1b[2m',
      cyan: '\x1b[36m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      red: '\x1b[31m',
      gray: '\x1b[90m',
    }
  : { reset: '', bold: '', dim: '', cyan: '', green: '', yellow: '', red: '', gray: '' }

const fmtMB = (bytes) => (bytes / 1024 / 1024).toFixed(1) + ' MB'
const fmtPct = (a, b) => (b > 0 ? Math.round((1 - a / b) * 100) + '%' : '?')
const fmtTime = (sec) => {
  if (!isFinite(sec) || sec < 0) return '?'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}m${s.toString().padStart(2, '0')}s`
}

// -------- Probe ffmpeg presence --------
async function checkFfmpeg() {
  return new Promise((resolve) => {
    const child = spawn(FFMPEG, ['-version'], { stdio: ['ignore', 'pipe', 'ignore'] })
    let buf = ''
    child.stdout.on('data', (d) => (buf += d.toString()))
    child.on('close', (code) => {
      if (code === 0 && buf) {
        const line = buf.split('\n')[0] || ''
        resolve(line)
      } else {
        resolve(null)
      }
    })
    child.on('error', () => resolve(null))
  })
}

// -------- Encode a single file --------
function encodeOne(inputPath, outputPath, srcDurationSec) {
  return new Promise((resolve, reject) => {
    const ffmpegArgs = [
      '-y',
      '-fflags', '+genpts',           // tolerate broken timestamps
      '-err_detect', 'ignore_err',
      '-i', inputPath,
      '-vf', `scale=${SCALE}:flags=lanczos`,
      '-c:v', 'libx264',
      '-preset', PRESET,
      '-crf', String(CRF),
      '-profile:v', 'high',
      '-level', '5.1',
      '-pix_fmt', 'yuv420p',
      '-maxrate', MAXRATE,
      '-bufsize', BUFSIZE,
      '-movflags', '+faststart',
      '-c:a', 'aac',
      '-b:a', AUDIO_BR,
      outputPath,
    ]
    const child = spawn(FFMPEG, ffmpegArgs, { stdio: ['ignore', 'ignore', 'pipe'] })

    let lastReportedPct = -1
    let resolved = false

    child.stderr.on('data', (chunk) => {
      const text = chunk.toString()
      // ffmpeg writes a line like  time=00:00:14.32 ...  to stderr
      const m = text.match(/time=(\d+):(\d+):(\d+\.\d+)/)
      if (m && srcDurationSec) {
        const t = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])
        const pct = Math.min(99, Math.floor((t / srcDurationSec) * 100))
        if (pct !== lastReportedPct && pct % 5 === 0) {
          lastReportedPct = pct
          process.stdout.write(`\r${COLOR.gray}    progress: ${pct}%${COLOR.reset}    `)
        }
      }
    })

    const cleanup = async () => {
      try { await unlink(outputPath) } catch { /* ignore */ }
    }

    const onExit = async (code, signal) => {
      if (resolved) return
      resolved = true
      process.stdout.write('\r' + ' '.repeat(60) + '\r')
      if (signal || code !== 0) {
        await cleanup()
        reject(new Error(`ffmpeg exited with code ${code} signal ${signal || 'none'}`))
      } else {
        resolve()
      }
    }
    child.on('close', onExit)
    child.on('error', async (err) => {
      if (resolved) return
      resolved = true
      await cleanup()
      reject(err)
    })

    // Forward Ctrl-C to ffmpeg
    process.once('SIGINT', () => {
      child.kill('SIGINT')
    })
  })
}

// -------- Probe video duration via ffprobe-like ffmpeg call --------
function probeDuration(inputPath) {
  return new Promise((resolve) => {
    const child = spawn(FFMPEG, ['-i', inputPath], { stdio: ['ignore', 'ignore', 'pipe'] })
    let buf = ''
    child.stderr.on('data', (d) => (buf += d.toString()))
    child.on('close', () => {
      const m = buf.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/)
      if (m) {
        resolve(Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]))
      } else {
        resolve(null)
      }
    })
    child.on('error', () => resolve(null))
  })
}

// -------- Main --------
async function main() {
  const banner = (s) => console.log(`\n${COLOR.cyan}${COLOR.bold}${s}${COLOR.reset}`)

  console.log(`${COLOR.bold}Quest Re-encoder${COLOR.reset}`)
  console.log(`${COLOR.dim}  CRF        ${CRF}`)
  console.log(`  Scale      ${SCALE}`)
  console.log(`  Preset     ${PRESET}`)
  console.log(`  Cap        ${MAXRATE} (bufsize ${BUFSIZE})`)
  console.log(`  Audio      ${AUDIO_BR}`)
  console.log(`  Force      ${FORCE}`)
  if (ONLY) console.log(`  Only       ${ONLY}`)
  console.log(COLOR.reset)

  const ffVer = await checkFfmpeg()
  if (!ffVer) {
    console.error(`${COLOR.red}Error: ffmpeg not found on PATH.${COLOR.reset}`)
    console.error('  Install from https://www.gyan.dev/ffmpeg/builds/ (Windows)')
    console.error('  or `brew install ffmpeg` (macOS) / `apt install ffmpeg` (Linux).')
    process.exit(1)
  }
  console.log(`${COLOR.dim}  ffmpeg     ${ffVer}${COLOR.reset}\n`)

  if (!existsSync(INPUT_DIR)) {
    console.error(`${COLOR.red}Input directory not found: ${INPUT_DIR}${COLOR.reset}`)
    process.exit(1)
  }
  await mkdir(OUTPUT_DIR, { recursive: true })

  const all = (await readdir(INPUT_DIR))
    .filter((n) => /\.mp4$/i.test(n))
    .filter((n) => (ONLY ? n.toLowerCase().includes(String(ONLY).toLowerCase()) : true))
    .sort()

  if (all.length === 0) {
    console.log(`${COLOR.yellow}No .mp4 files matched.${COLOR.reset}`)
    process.exit(0)
  }

  banner(`Encoding ${all.length} file${all.length === 1 ? '' : 's'}`)

  let totalSrc = 0
  let totalDst = 0
  let encoded = 0
  let skipped = 0
  let failed = []
  const startedAt = Date.now()

  for (let i = 0; i < all.length; i++) {
    const file = all[i]
    const name = file.replace(/\.mp4$/i, '')
    const inputPath = path.join(INPUT_DIR, file)
    const outputPath = path.join(OUTPUT_DIR, `${name}-smooth.mp4`)

    const srcStat = await stat(inputPath)
    const srcMB = srcStat.size

    const prefix = `[${i + 1}/${all.length}]`

    if (!FORCE && existsSync(outputPath)) {
      const outStat = await stat(outputPath)
      if (outStat.size > 0) {
        console.log(`${COLOR.gray}${prefix} skip   ${name}  (already encoded ${fmtMB(outStat.size)})${COLOR.reset}`)
        skipped++
        totalSrc += srcMB
        totalDst += outStat.size
        continue
      }
    }

    const t0 = Date.now()
    const dur = await probeDuration(inputPath)
    process.stdout.write(`${COLOR.cyan}${prefix} encode${COLOR.reset} ${name}  ${COLOR.dim}(${fmtMB(srcMB)}${dur ? ', ' + fmtTime(dur) : ''})${COLOR.reset}\n`)

    try {
      await encodeOne(inputPath, outputPath, dur)
      const outStat = await stat(outputPath)
      const outMB = outStat.size
      totalSrc += srcMB
      totalDst += outMB
      encoded++
      const elapsed = (Date.now() - t0) / 1000
      console.log(
        `${COLOR.green}    -> ${fmtMB(outMB)}  saved ${fmtPct(outMB, srcMB)}  in ${fmtTime(elapsed)}${COLOR.reset}`,
      )
    } catch (err) {
      failed.push(file)
      console.log(`${COLOR.red}    -> FAILED: ${err.message}${COLOR.reset}`)
    }
  }

  // Summary
  const elapsed = (Date.now() - startedAt) / 1000
  banner('Done')
  console.log(`  Source      : ${fmtMB(totalSrc)}`)
  console.log(`  Output      : ${fmtMB(totalDst)}`)
  if (totalSrc > 0) {
    console.log(`  Saved       : ${fmtPct(totalDst, totalSrc)}`)
  }
  console.log(`  Encoded     : ${encoded}`)
  console.log(`  Skipped     : ${skipped}`)
  console.log(`  Total time  : ${fmtTime(elapsed)}`)
  if (failed.length > 0) {
    console.log(`${COLOR.red}  Failed (${failed.length}):${COLOR.reset}`)
    failed.forEach((f) => console.log(`    - ${f}`))
    process.exit(2)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
