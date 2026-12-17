# Project notes

freecode reads this file before every change. Add anything it should always remember about this project.

## Project notes — Aurelis landing page
- Brand: **Aurelis**, a spatial-intelligence platform. Accents: electric cyan (#6ff3ff) + violet (#7b61ff) on near-black (#050505). Fonts: Syne (display), Space Grotesk (body), JetBrains Mono (labels), all bundled locally via @fontsource-variable.
- Stack: Vite+ (vp), React 19, Tailwind CSS v4 (CSS-first theme in `src/index.css`), Framer Motion, Three.js via @react-three/fiber + drei, Lucide icons. Package manager: Bun.
- Sections: `Hero` (lazy `HeroScene` WebGL sculpture + static `HeroFallback`, error boundary in `SceneBoundary`), `BentoFeatures` (cursor spotlight + tilt), `Experience` (sticky 3D dashboard mockup, scroll-paced steps), `SocialProof` (counters, marquee, customer story), `CtaFooter` (access form), plus `AmbientBackdrop` (fixed aurora orbs + star layers) and `CursorGlow`.
- Hero 3D: hero scene pauses (`frameloop`) when off-screen; DPR capped; pointer interaction only on fine pointers; `prefers-reduced-motion` freezes motion; compact mode lowers sample counts. Dust uses a seeded PRNG (lint purity rule bans Math.random during render). Mutate shader uniforms via refs, not useMemo values (lint immutability rule).
- Ambient sound: opt-in only via the navbar `SoundToggle` (no autoplay). Engine lives in `src/audio/ambient.ts` (Web Audio pad + air + glass chimes, creates/closes its own AudioContext per on/off cycle). No audio files or remote assets.
- The early-access form in `CtaFooter` is a front-end preview only: validates email, shows success state, stores/sends nothing. Success message says so.
- Layout gotcha: the App wrapper has no background (body provides #050505) so the fixed `AmbientBackdrop` at z-index -10 stays visible; wrapper keeps `overflow-x-clip` to prevent tablet overflow.
- Checks: `bun run build`, `bun run lint` (expect 0 warnings). Headless browser testing: use Playwright at /opt/freecode-tools/node_modules/playwright with executablePath `/usr/lib/chromium/chromium-headless-shell`; keep WebGL/audio browser sessions small (software GL + audio in one long session crashed the renderer).
