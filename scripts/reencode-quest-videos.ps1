<#
.SYNOPSIS
  Re-encode every chapter / overlay video in public/videos to a smaller
  Quest-friendly "smooth" variant under public/videos/quest.

.DESCRIPTION
  Targets ~1440p 360 equirect (2880 x 1440) at CRF 26 with a 10 Mbps
  cap, libx264 + faststart for byte-range streaming. On 4K 360 source
  this typically yields a 70-95% size reduction with no perceptible
  loss in a Quest 3 headset.

  By default the script encodes ALL .mp4 files under public/videos.
  Pass -Files to limit to a specific list.

.EXAMPLE
  pwsh -File scripts/reencode-quest-videos.ps1
  pwsh -File scripts/reencode-quest-videos.ps1 -Crf 23 -Scale 3840:1920
  pwsh -File scripts/reencode-quest-videos.ps1 -Files Welcome.mp4,Milking.mp4
#>

param(
  [string]$InputDir  = "public/videos",
  [string]$OutputDir = "public/videos/quest",
  [string]$Ffmpeg    = "ffmpeg",
  [string]$Scale     = "2880:1440",
  [int]   $Crf       = 26,
  [string]$Maxrate   = "10M",
  [string]$Bufsize   = "20M",
  [string]$Preset    = "veryfast",
  [string]$AudioBitrate = "96k",
  [string[]]$Files   = @()
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (-not (Test-Path -LiteralPath $InputDir)) {
  throw "Input directory not found: $InputDir"
}

if (-not (Test-Path -LiteralPath $OutputDir)) {
  New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

# If no -Files list provided, pick up every .mp4 in the input dir.
if ($Files.Count -eq 0) {
  $Files = Get-ChildItem -LiteralPath $InputDir -Filter *.mp4 -File |
    Sort-Object Name |
    Select-Object -ExpandProperty Name
}

$totalIn  = 0L
$totalOut = 0L
$skipped  = 0
$failed   = @()

foreach ($file in $Files) {
  $inputPath = Join-Path $InputDir $file
  if (-not (Test-Path -LiteralPath $inputPath)) {
    Write-Warning "Skipping missing file: $inputPath"
    continue
  }

  $baseName   = [System.IO.Path]::GetFileNameWithoutExtension($file)
  $outputPath = Join-Path $OutputDir "$baseName-smooth.mp4"

  if (Test-Path -LiteralPath $outputPath) {
    Write-Host "[skip] $file (already encoded)" -ForegroundColor DarkGray
    $skipped++
    continue
  }

  $srcSize = (Get-Item -LiteralPath $inputPath).Length
  $totalIn += $srcSize
  $srcMB   = [Math]::Round($srcSize / 1MB, 1)

  Write-Host ""
  Write-Host "[encode] $file  ($srcMB MB)" -ForegroundColor Cyan

  & $Ffmpeg `
    -y `
    -i $inputPath `
    -vf "scale=${Scale}:flags=lanczos" `
    -c:v libx264 `
    -preset $Preset `
    -crf $Crf `
    -profile:v high `
    -level 5.1 `
    -pix_fmt yuv420p `
    -movflags +faststart `
    -maxrate $Maxrate `
    -bufsize $Bufsize `
    -c:a aac `
    -b:a $AudioBitrate `
    $outputPath

  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $outputPath)) {
    Write-Warning "Failed: $file"
    $failed += $file
    continue
  }

  $dstSize  = (Get-Item -LiteralPath $outputPath).Length
  $totalOut += $dstSize
  $dstMB    = [Math]::Round($dstSize / 1MB, 1)
  $pct      = [Math]::Round((1 - $dstSize / $srcSize) * 100, 0)
  Write-Host "  -> $dstMB MB  (saved $pct%)" -ForegroundColor Green
}

Write-Host ""
Write-Host "=========================================="
Write-Host " Source total : $([Math]::Round($totalIn  / 1MB, 1)) MB"
Write-Host " Output total : $([Math]::Round($totalOut / 1MB, 1)) MB"
if ($totalIn -gt 0) {
  $totalPct = [Math]::Round((1 - $totalOut / $totalIn) * 100, 0)
  Write-Host " Saved        : $totalPct %"
}
Write-Host " Skipped      : $skipped (already encoded)"
if ($failed.Count -gt 0) {
  Write-Host " Failed       : $($failed.Count) -> $($failed -join ', ')" -ForegroundColor Yellow
}
Write-Host "=========================================="
