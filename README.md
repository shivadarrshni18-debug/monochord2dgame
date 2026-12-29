# Eclipse Monochord

A futuristic astronomical observatory 2D web game built with **HTML5 Canvas**, **CSS3**, **vanilla JavaScript (ES Modules)**, and the **Web Audio API**.

Tune horizontal and vertical vibrating strings to mathematical harmonic ratios while guiding positive (`+`) and negative (`−`) charged nodes clear of moving **Umbra** and **Penumbra** eclipse shadow hazards.

---

## Architecture

All source files live directly in the repository root with zero build steps or external frameworks:

```
monochord/
├── index.html              # App shell, Main Menu, How to Play, Level Select, Settings, HUD
├── css/
│   └── style.css           # Observatory theme, glassmorphic HUD, responsive/touch styles
├── js/
│   ├── main.js             # Entry point, module wiring, resize/orientation & touch handling
│   ├── engine.js           # requestAnimationFrame loop, clamped delta time, GameState machine
│   ├── eclipse.js          # Nebula backdrop, twinkling starfield, astrolabe rings & eclipse
│   ├── monochord.js        # Horizontal & vertical vibrating strings, interactive rails & ratios
│   ├── nodes.js            # Positive (+) and negative (-) charged nodes with glow & reticles
│   ├── controls.js         # Unified keyboard (WASD/Arrows), mouse drag & Pointer Events touch
│   ├── ratios.js           # Ratio validation for 1:2, 1:3, 2:3, 3:4, and 4:5
│   ├── collisions.js       # Node collision detection, same-charge rail rule & stability penalties
│   ├── umbra.js            # Moving dark Umbra shadow hazards (high danger)
│   ├── penumbra.js         # Moving Penumbra shadow zones (sweep, figure-8, vertical patterns)
│   ├── level1.js           # Level 1: Celestial Alignment (Easy)
│   ├── level2.js           # Level 2: Penumbra Crossing (Medium)
│   ├── level3.js           # Level 3: Total Eclipse Finale (Hard)
│   ├── tutorial.js         # Interactive step-by-step tutorial with arrows, skip & replay
│   ├── progression.js      # Scoring, timer, level completion/unlocking, Game Over & Victory
│   ├── storage.js          # localStorage persistence (unlocked levels, best score, settings)
│   ├── audio.js            # Procedural Web Audio API synthesizer & mute/unmute
│   └── ui.js               # Menu navigation, modals, level cards & HUD bindings
├── assets/                 # Static assets placeholder
└── docs/
    └── screenshots/        # Place genuine gameplay screenshots here
```

---

## Core Mechanics

- **Vibrating Strings & Rails:** Horizontal and vertical strings with dashed mathematical ratio rails marked at `1/4`, `1/3`, `1/2`, `2/3`, `3/4`, and `1/1`.
- **Harmonic Ratio Validation:** Live validation against **`1:2` (`0.50`)**, **`1:3` (`0.33`)**, **`2:3` (`0.67`)**, **`3:4` (`0.75`)**, and **`4:5` (`0.80`)** with glowing green (`OK`) and coral (`Near X:Y`) feedback badges.
- **Charged Nodes:** Positive (`+`, gold) and negative (`−`, electric blue) nodes with radial glow halos, gentle orbital drift, and rotating dashed selection reticles.
- **Collision Rules:** Overlapping nodes gently push apart with a warning beam and stability penalty (`-5%`). Identically charged nodes sharing the same horizontal or vertical rail trigger a polarity violation warning.
- **Umbra Hazards:** Counter-orbiting dark eclipse cores with crimson danger rings (`-8%` stability, `-25` score per hit).
- **Penumbra Zones:** Soft purple/blue shadow zones moving in `sweep`, `figure8`, and `vertical` patterns (`-4%` stability, `-10` score per hit).
- **Audio Synthesis:** Original Web Audio API sounds for plucking, movement, correct ratios, incorrect actions, collisions, UI buttons, and victory — all synced with the mute/unmute toggle.
- **Persistence:** Automatically saves `unlockedLevel`, `bestScore`, `muted`, and `glow` preferences in `localStorage` under `eclipse_monochord_save`.

---

## Levels

| Level | Name | Difficulty | Target Ratios | Objectives |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Celestial Alignment | Easy | `1:2` (`0.50`), `1:3` (`0.33`) | Move bridge & pluck string, tune to `1:2`, tune to `1:3` |
| **2** | Penumbra Crossing | Medium | `3:4` (`0.75`), `4:5` (`0.80`) | Tune to `3:4`, tune to `4:5`, stay clear of Penumbra for `5.0s` |
| **3** | Total Eclipse Finale | Hard | `3:4` (`0.75`), `4:5` (`0.80`) | Tune to `3:4`, tune to `4:5`, stay clear of faster (`1.45×`) Umbra & Penumbra for `8.0s` |

---

## Controls

| Action | Desktop (Keyboard / Mouse) | Mobile / Tablet (Touch) |
| :--- | :--- | :--- |
| Move bridge left / right | `A` / `D`, `ArrowLeft` / `ArrowRight`, or drag canvas | Touch & drag horizontally on canvas |
| Pluck string | `Space`, `W`/`S`, `ArrowUp`/`ArrowDown`, or **Pluck** button | Tap canvas or **Pluck** button |
| Select / drag charged node | Click & drag node | Touch & drag node |
| Pause / Resume | `P`, `Escape`, or **Pause / Play** button | **Pause / Play** button |
| Replay level / tutorial | `R` | **← Menu** / Level Select |
| Skip tutorial | `K` | — |

---

## Running Locally

Because ES modules (`type="module"`) are used, serve the folder over HTTP:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

---

## Testing Rules & Verification

1. **Syntax check all modules:**
   ```bash
   for f in js/*.js; do node --check "$f" || exit 1; done
   ```
2. **Logic verification checklist:**
   - **Ratios:** Confirm `1:2`, `1:3`, `2:3`, `3:4`, and `4:5` report valid; off-target values (e.g., `0.60`) report invalid.
   - **Levels 1–3:** Verify each level loads from **Level Selection**, tracks its 3 objectives, and marks completion accurately.
   - **Hazards & Collisions:** Confirm overlapping nodes separate, same-polarity nodes on the same rail trigger warnings, and Umbra/Penumbra deduct stability and score.
   - **Tutorial:** Verify all 3 steps auto-advance on move, pluck, and `1:2` alignment, and that `K` skips and `R` replays.
   - **Persistence:** Confirm unlocked levels, best score, mute, and glow preferences survive a browser refresh.
   - **Responsiveness:** Test desktop, laptop, tablet, and Android portrait/landscape viewports ensuring zero unwanted page scrolling during gameplay.

---

## Screenshots

Genuine gameplay screenshots are stored in `docs/screenshots/`:

- `docs/screenshots/` — directory created and ready for captured browser screenshots (Main Menu, How to Play, Level 1, Level 2, Level 3).
