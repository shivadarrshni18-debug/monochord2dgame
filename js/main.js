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
let lastTime = 0;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  ctx.clearRect(0, 0, width, height);

  eclipse.update(dt);
  eclipse.draw(ctx, width, height);

  monochord.update(dt);
  monochord.draw(ctx, width, height);

  requestAnimationFrame(frame);
}

bindUI({
  onPluck() {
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
    monochord.pluck(16);
  },
});

window.addEventListener("resize", resize);
resize();
lastTime = performance.now();
requestAnimationFrame(frame);
