import { GameEngine, GameState } from "./engine.js";
import { Eclipse } from "./eclipse.js";
import { Monochord } from "./monochord.js";
import { AudioEngine } from "./audio.js";
import { bindUI } from "./ui.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

const eclipse = new Eclipse();
const monochord = new Monochord();
const audio = new AudioEngine();

let width = 0;
let height = 0;

function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = Math.max(1, Math.floor(rect.width || window.innerWidth));
  height = Math.max(1, Math.floor(rect.height || window.innerHeight));
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const engine = new GameEngine({
  onUpdate(dt, eng) {
    eclipse.update(dt);
    if (eng.is(GameState.PLAYING) || eng.is(GameState.VICTORY)) {
      monochord.update(dt);
    }
  },
  onRender() {
    ctx.clearRect(0, 0, width, height);
    eclipse.draw(ctx, width, height);
    monochord.draw(ctx, width, height);
  },
  onStateChange(next) {
    document.body.dataset.state = next;
  },
});

bindUI({
  onPluck() {
    if (!engine.is(GameState.PLAYING)) return;
    monochord.pluck();
    audio.pluck(monochord.getFrequency());
  },
  onRatioChange(ratio) {
    monochord.setRatio(ratio);
  },
  onToggleMute() {
    return audio.toggleMute();
  },
  onSetMuted(muted) {
    audio.muted = muted;
  },
  onEnterGame() {
    engine.setState(GameState.PLAYING);
    monochord.pluck(16);
  },
  onReturnToMenu() {
    engine.setState(GameState.MENU);
  },
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" || e.key.toLowerCase() === "p") {
    if (engine.is(GameState.PLAYING) || engine.is(GameState.PAUSED)) {
      engine.togglePause();
    }
  }
});

window.addEventListener("resize", resize);
window.addEventListener("orientationchange", resize);
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", resize);
}
if ("ResizeObserver" in window) {
  new ResizeObserver(resize).observe(canvas);
}

resize();
document.body.dataset.state = engine.getState();
engine.start();
