# Hero 3D Video Slot — United Park Group

Place the finalized Google Flow 3D video file(s) in this directory:

- `public/media/hero-united-park.mp4` (Recommended primary H.264 / MP4, muted, optimized for web streaming with `faststart` moov atom)
- `public/media/hero-united-park.webm` (Optional VP9/AV1 WebM source for smaller payload)
- `public/media/hero-poster.jpg` (Already populated with a verified architectural poster fallback)

## Behavior Implemented in `src/components/HeroVideoStage.tsx`
- Renders the static high-resolution poster image immediately on load (`hero-poster.jpg`).
- When `hero-united-park.mp4` (or `.webm`) is present and `prefers-reduced-motion` is not enabled, the video auto-plays silently in a seamless loop (`autoPlay`, `muted`, `loop`, `playsInline`, `preload="metadata"`).
- If the video file is not yet placed in `public/media/` (or fails to load), the hero automatically stays on the refined architectural poster without errors or broken media UI.
- If the user's operating system enables `prefers-reduced-motion: reduce`, video playback is suppressed and the static poster is displayed.
- Text & CTA contrast is preserved via a calibrated `#0F2036` deep corporate navy architectural scrim.
