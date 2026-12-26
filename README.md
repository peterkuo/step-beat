# Step Beat

A clean, zero-install 16/32-step drum machine that runs 100% locally in your browser with tempo (BPM), swing groove, and one-click lossless WAV export.

- **Public Catalog**: [Web Apps by TaiOne](https://peterkuo.github.io/webApps/)
- **Live Site** *(pending GH publication)*: `https://peterkuo.github.io/step-beat/`
- **Version**: `v001 · Beta`
- **License**: [MIT License](./LICENSE)

## Features

- **Ready to play immediately**: Opens with a built-in House groove preset plus Boom Bap, Lo-Fi, and 32-step Breakbeat presets.
- **6 synthesized studio drum tracks**: Kick, Snare, Clap, Closed Hi-Hat (with authentic open-hat choke), Open Hi-Hat, and Rimshot — zero sample downloads, zero CDNs.
- **16 or 32 steps**: Seamless bar paging on desktop (16 steps/view) and mobile (8 steps/view) with live playhead tracking.
- **BPM & Swing groove**: Real-time lookahead Web Audio scheduling (`60–180 BPM`, Tap Tempo, `0–65%` 16th-note swing).
- **One-click seamless WAV export**: Renders 1×, 2×, or 4× loops directly in your browser via `OfflineAudioContext` (16-bit PCM, 44.1 kHz stereo) with circular tail wrap for click-free DAW looping.
- **Shareable beat links & JSON backup**: Encode beats into `#b=` URL fragments or export/import `.json` backups from Help (`?`).
- **Offline-first & private**: Works without internet, includes a standalone `offline.html` (`Ctrl+S` / `⌘S`), and stores patterns only in local browser storage.
- **18 languages**: English default with Traditional Chinese, Simplified Chinese, Japanese, Korean, Spanish, Portuguese, French, German, Italian, Russian, Turkish, Arabic (RTL), Hindi, Bengali, Indonesian, Vietnamese, and Thai.

## Platforms & Install

- **iPhone / iPad**: Open in Safari → Share → Add to Home Screen → Add. Turn off silent mode if you hear no audio. Switching apps or locking the screen may pause Web Audio.
- **Android**: Open in Chrome → `⋮` menu → Install or Add to Home screen.
- **Desktop**: Works in modern Chromium, Firefox, and Safari. Shortcuts: `Space` play/stop, `T` tap tempo, `?` help, `Ctrl+S` / `⌘S` save offline HTML.

## Privacy & Analytics

- No sign-up, no ads, no trackers, and no audio or beat uploads.
- On the official GitHub Pages origin only, one cookieless online page view is sent to GoatCounter (`https://taione.goatcounter.com/count`) for `/step-beat/`, excluding URL hashes, query parameters, and offline HTML files.

## Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author

I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.
