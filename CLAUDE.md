# Apparent Wind Simulator

Interactive canvas app that visualizes the sailing wind triangle (true wind, induced wind, apparent wind) and simulates gusts and lulls.

## Commands

```bash
pnpm install
pnpm dev            # http://localhost:5173
pnpm build          # tsc + vite build (adds a CSP meta tag)
pnpm preview
pnpm test:run       # vitest
pnpm lint           # eslint, --max-warnings 0
pnpm typecheck
pnpm format:check
```

Pre-commit hook runs `pnpm exec lint-staged`.

## Tech Stack

React 19, TypeScript 7 (`tsc`; `typescript` is aliased to `@typescript/typescript6` because typescript-eslint needs the TS 6 API), Jotai, Vite 8, Tailwind CSS 4 (CSS-first config in `src/index.css`), Canvas 2D, Vitest (+ jsdom and Testing Library for hooks/components).

## Defaults

- TWS 12 kt at 90° (from the right), boat speed 6 kt heading 0° (up)
- Resulting AWS ≈ 13.4 kt, AWA ≈ 63°
- Coupled mode off, auto head-up on for gust and lull, gust 10 kt, lull 5 kt, zoom 100% (75% below 480 px width)

## Project Structure

```
src/
├── assets/boat.svg              # Boat image (imported, works under a base path)
├── constants/windSimulator.ts   # Colors, canvas config, limits, defaults
├── state/                       # Jotai atoms
│   ├── windAtoms.ts             # TWS/TWA, boat speed/heading, boat offset, zoom, derived apparent wind
│   ├── settingsAtoms.ts         # Persisted: coupled mode, auto head-up (gust/lull), simulation config
│   ├── simulationAtoms.ts       # Running simulation, pause, speed multiplier, phase, gust/lull speeds
│   ├── actions.ts               # Write-only atoms: start/cancel simulation, reset, zoom, TWS step
│   └── persistentAtom.ts        # Safe localStorage atom (try/catch + validation)
├── utils/
│   ├── windCalculations.ts      # Polar/cartesian, angle helpers, apparent wind, formatting, point of sail
│   ├── vectorCalculations.ts    # Single source of wind-triangle geometry (canvas px) + bow angles
│   ├── simulationTimeline.ts    # Pure phase/multiplier timeline for a simulation
│   ├── simulationConfig.ts      # Config type, defaults, field metadata, sanitizer
│   ├── headingSolver.ts         # Heading that keeps 45° apparent wind angle
│   ├── windEvent.ts             # Gust/lull definitions and per-frame state
│   ├── easing.ts
│   ├── canvasDrawing.ts         # Draw primitives with label collision avoidance
│   └── renderScene.ts           # Draws the full scene from a SceneState
├── hooks/                       # useCanvasSize, useCanvasRenderer, useDragInteraction, useRepeatAction, useBoatImage, useMediaQuery
└── components/
    ├── WindSimulator.tsx        # Layout only
    ├── canvas/                  # CanvasStage, TWS/zoom/speed controls, mobile simulation buttons, sr-only readout
    ├── simulation/              # WindEventPanel (gust|lull), SpeedSlider, AutoHeadUpCheckbox, CoupledModeToggle, reset
    ├── config/                  # Timing config panel, NumberField, dialog, inline toggle
    ├── layout/                  # Header, Footer, DesktopSidebar, MobileSimulationModal
    ├── shared/                  # Modal, ModalHeader, GlassButton
    └── icons/
```

## Key Concepts

### Coordinate systems

- Canvas: origin top-left, y down. Rendering accounts for `devicePixelRatio`.
- Compass angles: 0° = up, 90° = right, clockwise.
- Induced wind vector points along the boat heading towards the bow; apparent wind = true + induced vector.
- 15 px per knot × zoom. Bow is 40 px × zoom ahead of the boat center.

### Interaction

- Pointer events (mouse, touch, pen) with pointer capture.
- TWS/IWS handles: 20 px hit radius. Cursor is `grab` over handles, `move` elsewhere (boat pan).
- IWS drag: below 3 kt only the length changes; once it hits ~0 kt it stays 0 for that drag.
- Two pointers: pinch zoom (0.5×–3×) and pan.
- Click on canvas (< 5 px movement) toggles pause while a simulation runs.
- While a simulation runs, handle drags and TWS +/- are ignored.

### Simulation

- Only one simulation (gust or lull) at a time. Values are captured at start and restored at the end.
- Timeline phases are contiguous; wind decay starts after both wind and boat speed peaked. Boat speed decay starts after 20% of the wind decay.
- Boat speed changes by 40% of the gust/lull magnitude.
- Timing uses `requestAnimationFrame` timestamps; 0.5× speed and pause scale elapsed time.
- Reset cancels a running simulation (no restore) and resets all values and settings.

### Persistence

localStorage keys (prefix `apparent-wind-simulator:`): `coupled-mode`, `auto-head-up-gust`, `auto-head-up-lull`, `simulation-config`. Corrupt or invalid values fall back to defaults. Older un-prefixed keys are ignored.

### Security

Static app, no network calls. Production build adds a CSP meta tag (see `vite.config.ts`); dev server has none because Vite injects inline scripts.

## Known Issues / Limitations

- Heading smoothing during auto head-up is per frame, so it is slightly frame-rate dependent.
- Auto head-up always targets apparent wind on the starboard side (+45°).
- `boat.svg` contains Inkscape metadata and a second unused boat; only the left boat is drawn.
- No end-to-end tests; canvas rendering is verified manually.
