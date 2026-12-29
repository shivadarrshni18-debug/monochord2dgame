# Eclipse Monochord

A minimal HTML5 Canvas, CSS, and vanilla JavaScript project structure for **Eclipse Monochord**.

## Structure

- `index.html` — Main page with full-viewport `<canvas>` and HUD controls.
- `css/style.css` — Dark eclipse theme, layout, and control styles.
- `js/main.js` — Entry point, DPR-aware canvas setup, and animation loop.
- `js/eclipse.js` — Solar eclipse backdrop renderer.
- `js/monochord.js` — Monochord string state, vibration physics, and renderer.
- `js/audio.js` — Minimal Web Audio API pluck synthesizer.
- `js/ui.js` — DOM control bindings.
- `assets/` — Placeholder folder for images, fonts, or icons.

## Running

Because `js/main.js` uses ES modules (`type="module"`), serve the folder with a local HTTP server (for example, VS Code Live Server or `python -m http.server`) and open `http://localhost:8000` in your browser.
