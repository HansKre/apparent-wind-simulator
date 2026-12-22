# ⛵ Apparent Wind Simulator

An interactive web app that visualizes the sailing wind triangle. Drag the true wind and boat speed vectors and watch the apparent wind update in real time, or simulate gusts and lulls.

## 🚀 Quick Start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## ✨ Features

- 🎯 **Drag controls**: drag the TWS and IWS handles to change speed and direction; drag anywhere else to move the boat
- 🤏 **Touch**: one finger drags, two fingers pinch-zoom and pan
- 📐 **Real-time physics**: apparent wind speed and angle from vector addition
- 🌬️ **Gust & lull simulation**: configurable timing, optional auto head-up/bear-away to keep 45° AWA
- ⏸️ **Pause and slow motion**: click the canvas to pause, toggle 0.5× speed
- 🔗 **Coupled mode**: dragging TWS scales the boat speed proportionally
- 💾 **Persistent settings**: coupling, auto head-up and timing are saved in localStorage
- 📱 **Responsive**: sidebar on desktop, modal on mobile

## 🧮 How It Works

**Apparent Wind Speed (AWS)**

```
AWS = √((W cos α + V)² + (W sin α)²)
```

**Apparent Wind Angle (AWA)**

```
AWA = atan2(W sin α, W cos α + V)
```

Where:

- **W** = True Wind Speed (knots)
- **V** = Boat Speed (knots)
- **α** = Angle between boat course and true wind

## 🎮 Usage

1. **Blue arrow**: true wind (TWS)
2. **Green arrow**: induced wind from boat movement (IWS)
3. **Red dashed arrow**: apparent wind (AWS), calculated

## 🛠️ Tech Stack

- React 19 + TypeScript
- Jotai (state)
- Vite 6
- Tailwind CSS 3
- HTML5 Canvas
- Vitest + Testing Library

## 🧪 Scripts

| Command             | Purpose                |
| ------------------- | ---------------------- |
| `pnpm dev`          | Dev server             |
| `pnpm build`        | Type-check and build   |
| `pnpm test:run`     | Run unit tests once    |
| `pnpm lint`         | ESLint (zero warnings) |
| `pnpm typecheck`    | TypeScript only        |
| `pnpm format:check` | Prettier check         |

## 📚 Documentation

See [CLAUDE.md](CLAUDE.md) for architecture and development notes.

## 📄 License

Open source, free for educational use.
