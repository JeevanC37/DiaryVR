#!/usr/bin/env bash
# Tier A re-encode sanity check — run this on ONE chapter first, eyeball the
# quality in a Quest headset, and only then commit to re-encoding the rest
# (and/or pushing to a CDN).
#
# Usage:
#   scripts/reencode-one-chapter.sh
#   scripts/reencode-one-chapter.sh Milking.mp4
#   CRF=22 CODEC=h264 scripts/reencode-one-chapter.sh CattleFeeding.mp4
#
# Output goes to public/videos/quest/<name>-smooth.mp4 so it slots straight
# into the existing createSources() path in src/playlist.js without any
# further changes.

set -euo pipefail

FILE="${1:-Welcome1.mp4}"
CODEC="${CODEC:-h264}"          # h264 | h265
CRF="${CRF:-23}"                # 20 = visually lossless, 23 = great, 26 = smaller
PRESET="${PRESET:-slow}"        # veryslow|slower|slow|medium|fast
SCALE="${SCALE:-3840:1920}"     # 4K equirect is the Quest sweet spot
MAXRATE="${MAXRATE:-18M}"       # cap peak so the network buffer never starves
BUFSIZE="${BUFSIZE:-36M}"       # 2x maxrate is the standard x264 recipe
AUDIO_BITRATE="${AUDIO_BITRATE:-128k}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
INPUT="$ROOT/public/videos/$FILE"
OUTDIR="$ROOT/public/videos/quest"
NAME="${FILE%.*}"
OUTPUT="$OUTDIR/${NAME}-smooth.mp4"

if [[ ! -f "$INPUT" ]]; then
  echo "Input not found: $INPUT"
  echo "Available chapters:"
  ls -1 "$ROOT/public/videos" | grep -E '\.mp4$' | sed 's/^/  /'
  exit 1
fi

mkdir -p "$OUTDIR"

if [[ "$CODEC" == "h265" ]]; then
  VCODEC="libx265"
  TAG=( -tag:v hvc1 )
else
  VCODEC="libx264"
  TAG=()
fi

echo "─────────────────────────────────────────────"
echo "  Chapter : $FILE"
echo "  Codec   : $VCODEC (CRF $CRF, preset $PRESET)"
echo "  Scale   : $SCALE"
echo "  Cap     : maxrate $MAXRATE  bufsize $BUFSIZE"
echo "  Output  : $OUTPUT"
echo "─────────────────────────────────────────────"

SRC_BYTES=$(stat -c%s "$INPUT")

ffmpeg -y -i "$INPUT" \
  -vf "scale=${SCALE}:flags=lanczos" \
  -c:v "$VCODEC" \
  -preset "$PRESET" \
  -crf "$CRF" \
  -pix_fmt yuv420p \
  -profile:v high \
  -level 5.1 \
  -maxrate "$MAXRATE" \
  -bufsize "$BUFSIZE" \
  -movflags +faststart \
  -c:a aac -b:a "$AUDIO_BITRATE" \
  "${TAG[@]}" \
  "$OUTPUT"

DST_BYTES=$(stat -c%s "$OUTPUT")
SRC_MB=$(awk -v b="$SRC_BYTES" 'BEGIN{printf "%.1f", b/1048576}')
DST_MB=$(awk -v b="$DST_BYTES" 'BEGIN{printf "%.1f", b/1048576}')
PCT=$(awk -v s="$SRC_BYTES" -v d="$DST_BYTES" 'BEGIN{printf "%.0f", (1 - d/s)*100}')

echo ""
echo "─────────────────────────────────────────────"
echo "  Before : ${SRC_MB} MB"
echo "  After  : ${DST_MB} MB"
echo "  Saved  : ${PCT}%"
echo "─────────────────────────────────────────────"
echo ""
echo "Next: preview in the Quest browser."
echo "  1) npm run dev -- --host"
echo "  2) open the LAN HTTPS URL on your headset"
echo "  3) If it looks good, re-run for the rest:"
echo "     for f in public/videos/*.mp4; do"
echo "       scripts/reencode-one-chapter.sh \"\$(basename \"\$f\")\""
echo "     done"
