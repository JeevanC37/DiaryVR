# The Dairy Farm — 360° Walkthrough

A guided 360° immersive tutorial of an Indian dairy farm, built for the **Veterinary College, Hebbal**. Twelve chapters, narrated in **English** and **Kannada**, taking the viewer from the biosecurity footbath at the gate all the way through to milk collection and processing.

Built with **React Three Fiber**, **@react-three/xr** (WebXR), and a custom WebVTT cue system that drives in-scene 360° background switches and floating overlay panels.

---

## Chapter Map

| # | Chapter | Focus |
|---|---------|-------|
| 01 | Welcome to the Dairy Farm | Introduction, scale of Indian dairy |
| 02 | Potassium Permanganate Footbath | Biosecurity at the entrance |
| 03 | Cattle Housing | Tail-to-tail layout, ventilation, hygiene |
| 04 | Breed Selection | Holstein, Jersey, Gir, Red Sindhi, HF-Sahiwal |
| 05 | Ploughing the Shed Floor | Loosening the resting surface |
| 06 | Cattle Feeding | TMR, mineral mix, steaming up, silage |
| 07 | Calf Feeding | First 24 hours, colostrum, growth to heifer |
| 08 | Milking | Clean milk production, CMT, post-dip |
| 09 | Scrapping | Daily floor cleaning |
| 10 | Slurry Collection | Closed-loop waste-to-resource |
| 11 | Milk Collection | Chilling, testing, pasteurisation |
| 12 | Closing | From farm to table |

Total runtime: **~16 minutes**.

---

## Architecture

```
src/
├── App.jsx                    # XR store, mode (landing | desktop | vr)
├── playlist.js                # 12 chapters with sources / VTT / audio / narration
├── components/
│   ├── LandingScreen.jsx      # 2D landing page (Enter VR / Watch on Screen)
│   ├── VRSplash.jsx           # In-headset opening splash
│   ├── VRScene.jsx            # Top-level VR scene, owns playback state
│   ├── VideoSphere.jsx        # 360° video skybox
│   ├── MenuButton.jsx         # Floating menu button
│   ├── ScenePanel.jsx         # Chapter navigator + language + subtitle toggle
│   ├── SubtitlePanel.jsx      # Floating subtitle overlay
│   ├── HUDPanel.jsx           # Status HUD
│   ├── LoadingRing.jsx        # In-scene loading indicator
│   └── CompletionScreen.jsx   # End-of-tour panel
├── hooks/
│   ├── useAudioPlayer.js      # Narration playback + Web Speech fallback
│   ├── useVideoTexture.js     # 360° video element + THREE.VideoTexture
│   └── useVTTCues.js          # Parses VTT metadata cues, fires BG/overlay
└── styles/
    └── vrui.css

public/
├── audios/                    # 24 narration MP3s (en + kn x 12 sections)
├── videos/                    # 360° MP4 sources + Quest-optimized encodes
├── vtt/                       # 12 WebVTT cue files
└── media/                     # In-section BG videos & overlay clips

scripts/
└── generate-audio.mjs         # Edge TTS audio generation script
```

---

## How the VTT cues work

Each chapter ships with a WebVTT file under `public/vtt/`. Beyond regular subtitle cues, the VTT contains **metadata cues** that the runtime listens for:

| Cue text          | Effect                                                  |
|-------------------|---------------------------------------------------------|
| `BG:filename.mp4` | Swap the 360° skybox to that video (one-shot)           |
| `BG_LOOP:file.mp4`| Same as `BG:` but the new background loops              |
| `OVERLAY:file.mp4`| Show the floating overlay panel with that media         |
| `OVERLAY:none`    | Hide the floating overlay panel                         |

`useVTTCues.js` fetches the VTT, parses the cues from raw text (it tolerates the `kind: metadata` pragma), and dispatches handlers driven by the audio element's `timeupdate`. This means the 360° video and the overlay timeline stay in sync with the narration audio.

---

## Audio narration

Twenty-four narration files live under `public/audios/` — twelve sections in two languages (English + Kannada).

**Out of the box** the project ships with silent placeholder MP3s of the correct duration. The `useAudioPlayer` hook detects very-short / silent files at runtime and falls back to the **Web Speech API**, speaking the narration text aloud in the user's browser. This means the project works immediately on any modern browser without first running the audio generator.

To replace the placeholders with real **Microsoft Edge Neural TTS** voices (free, no API key, requires internet):

```bash
# one-time install of the edge-tts CLI
npm install -g edge-tts

# generate all 24 audio files
npm run audio:generate
```

The script uses `en-IN-NeerjaNeural` for English and `kn-IN-SapnaNeural` for Kannada by default — edit `scripts/generate-audio.mjs` to change voices.

---

## Running locally

```bash
npm install
npm run dev
```

Then open the printed local URL.

### Entering VR on Meta Quest

WebXR requires a **trusted HTTPS context** — Quest will refuse plain HTTP and self-signed localhost certificates. Use one of:

- A deployed HTTPS site
- An `ngrok` tunnel: `ngrok http 5173`
- A `cloudflared` tunnel: `cloudflared tunnel --url http://localhost:5173`

Open the tunnel URL in the **Meta Quest Browser**, then tap **Enter VR**.

### Desktop preview

Click **Watch on Screen** on the landing page. You can drag to look around the 360 sphere. The chapter navigator and subtitle panel still work.

---

## Building

```bash
npm run build      # outputs to dist/
npm run preview    # serves the build locally
```

---

## Asset checklist

For the experience to play with the real video assets the project expects (filenames referenced by `public/vtt/*.vtt` and `playlist.js`), the following media files need to exist under `public/`:

- **Backgrounds (360°)** — `Welcome.mp4`, `Entrance01.jpg`, `PotassiumPermanganate.mp4`, `Ventilation1.mp4`, `Ventilation2.mp4`, `Housing360bg.mp4`, `fan360bg.mp4`, `Quarantine360bg.jpg`, `Cattle360bg.mp4`, `Ploughing360bg.mp4`, `CattleFeeding1_360.mp4`, `HimalayanRockSalt_360.mp4`, `Feeder1_360bg.mp4`, `CalfFeeding360.mp4`, `Milking.mp4`, `Scrapping.mp4`, `SlurryCollection.mp4`, `Slurry.jpg`, `Condenser_360.mp4`, `MilkCollection_360.mp4`, `EndVideo.mp4`
- **Overlays (flat)** — `Brushing.mp4`, `IsraelTag.mp4`, `SpiderWeb.mp4`, `WaterSetup.mp4`, `Limestone.jpg`, `BeforePloughing.jpg`, `AfterPloughing.jpg`, `Feeder.mp4`, `Mineralization.mp4`, `MilkingFeeder.mp4`, `Feeder1.mp4`, `BreedSelection1-6.mp4`, `CalfFeeding1-4.mp4`, `Milking1.mp4`, `Slurry1.mp4`, `Slurry2.mp4`

Place the 360° video sources under `public/videos/` (the playlist loads `/videos/<filename>`) and the in-section BG/overlay assets under `public/media/`.

---

## Requirements

- **Node.js** 16+ and npm 8+
- **Modern browser** with WebGL and WebXR support:
  - Chrome 90+ (desktop & Android)
  - Firefox 88+
  - Safari 14.1+ (iOS)
  - Meta Quest Browser (on Quest 2/3)
- **HTTPS or localhost** for WebXR access (browsers require a secure context)

---

## Key Features

✨ **12-chapter immersive experience** — Comprehensive walkthrough of dairy farm operations

🎬 **360° video with synchronized overlays** — Dynamic background and floating panel switching via WebVTT metadata cues

🌐 **Bilingual narration** — English and Kannada audio with fallback to browser-based TTS

🥽 **WebXR support** — Full immersive VR on Meta Quest and other XR headsets

📱 **Desktop & mobile-friendly** — Play on any modern browser or enter VR mode on supported devices

♿ **Accessible** — Subtitle support, adjustable text, Web Speech API narration fallback

⚡ **Vite-based build** — Fast development experience with HMR

---

## Video Encoding

For Meta Quest and bandwidth-constrained environments, a PowerShell script and shell script are provided to re-encode video sources:

```bash
# Encode all videos for Quest optimization
npm run encode:all

# Or encode a specific chapter
bash scripts/reencode-one-chapter.sh section05
```

Edited outputs are placed in `public/videos/optimized/` and can be referenced by updating `public/vtt/*.vtt` files.

---

## Customization

### Change narration voices

Edit `scripts/generate-audio.mjs` to use different voices from Microsoft Edge TTS:

```javascript
const voices = {
  en: 'en-IN-NeerjaNeural',  // Change this
  kn: 'kn-IN-SapnaNeural'     // And this
};
```

Then run:
```bash
npm run audio:generate
```

### Modify chapters

1. Add or update VTT files in `public/vtt/`
2. Add new chapter entries to `src/playlist.js`
3. Add corresponding narration MP3s to `public/audios/`

---

## Troubleshooting

### "Failed to fetch video" error
- Ensure video files exist under `public/videos/`
- Check file paths in `public/vtt/*.vtt` match actual filenames
- For CORS issues on cross-origin URLs, consider hosting media locally

### WebXR not working
- Ensure you're accessing over HTTPS or localhost
- Check that your browser/headset supports WebXR
- On Quest, use the built-in Meta Quest Browser for best compatibility
- Try ngrok or cloudflared tunnels for local HTTPS access

### Audio not playing
- Confirm MP3 files exist under `public/audios/` with correct naming format
- Check browser console for playback errors
- The fallback Web Speech API will activate automatically for silent/missing files
- Adjust audio levels in browser DevTools if needed

### Performance issues in VR
- Reduce video quality or bitrate in Quest-optimized encodes
- Lower browser rendering resolution or refresh rate settings
- Check for excessive geometry in Three.js scene (use DevTools Frame Rate)

---

## Development

### Project structure highlights

- `src/hooks/` — Custom React hooks for video, audio, VTT, and network quality
- `src/components/` — React Three Fiber scene components and UI overlays
- `public/vtt/` — WebVTT files with metadata cues controlling experience flow
- `scripts/` — Video encoding and audio generation utilities

### Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

This project is proprietary. All rights reserved. Contact the Veterinary College, Hebbal for licensing inquiries.

---

## Credits

- **360° capture**: Insta360 X4
- **Built on**: React 18, React Three Fiber 8, @react-three/xr 6, Three.js 0.160
- **Institution**: Veterinary College, Hebbal, Bengaluru
- **Audio TTS**: Microsoft Edge Neural Voices
- **Hosting**: Vite + React
