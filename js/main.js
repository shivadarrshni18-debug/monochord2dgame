import { GameEngine, GameState } from "./engine.js";
import { Eclipse } from "./eclipse.js";
import { Monochord } from "./monochord.js";
import { AudioEngine } from "./audio.js";
import { Controls } from "./controls.js";
import { NodeManager } from "./nodes.js";
import { CollisionSystem } from "./collisions.js";
import { UmbraSystem } from "./umbra.js";
import { PenumbraSystem } from "./penumbra.js";
import { Level1 } from "./level1.js";
import { Level2 } from "./level2.js";
import { Level3 } from "./level3.js";
import { Tutorial } from "./tutorial.js";
import { ProgressionManager } from "./progression.js";
import { loadSave, saveData } from "./storage.js";
import { validateRatio } from "./ratios.js";
import { bindUI } from "./ui.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

const eclipse = new Eclipse();
const monochord = new Monochord();
const audio = new AudioEngine();
const nodeManager = new NodeManager();
const collisions = new CollisionSystem();
const umbra = new UmbraSystem();
const penumbra = new PenumbraSystem();
const level1 = new Level1();
const level2 = new Level2();
const level3 = new Level3();
const tutorial = new Tutorial();
const progression = new ProgressionManager();
let activeLevel = level1;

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

function applyRatio(ratio) {
  monochord.setRatio(ratio);
  const formatted = monochord.ratio.toFixed(2);
  const slider = document.getElementById("ratio-slider");
  const ratioValue = document.getElementById("ratio-value");
  const telemetryRatio = document.getElementById("telemetry-ratio");
  const telemetryFreq = document.getElementById("telemetry-freq");
  if (slider) slider.value = formatted;
  if (ratioValue) ratioValue.textContent = formatted;
  if (telemetryRatio) telemetryRatio.textContent = formatted;
  if (telemetryFreq) telemetryFreq.textContent = `${Math.round(monochord.getFrequency())} Hz`;

  const statusEl = document.getElementById("ratio-status");
  if (statusEl) {
    const result = validateRatio(monochord.ratio);
    statusEl.classList.toggle("valid", result.valid);
    statusEl.classList.toggle("invalid", !result.valid);
    statusEl.textContent = result.valid
      ? `${result.matchedLabel} OK`
      : `Near ${result.nearestLabel}`;
  }

  level1.onRatioChange(monochord.ratio);
  level2.onRatioChange(monochord.ratio);
  level3.onRatioChange(monochord.ratio);
  tutorial.onRatioChange(monochord.ratio);
}

const controls = new Controls(canvas, {
  isActive: () => engine.is(GameState.PLAYING),
  getRatio: () => monochord.ratio,
  onRatioChange: applyRatio,
  onPluck: (strength) => {
    monochord.pluck(strength);
    audio.pluck(monochord.getFrequency());
  },
});

const engine = new GameEngine({
  onUpdate(dt, eng) {
    eclipse.update(dt);
    nodeManager.update(dt);
    if (eng.is(GameState.PLAYING) || eng.is(GameState.VICTORY)) {
      controls.update(dt);
      monochord.update(dt);
      tutorial.update(dt);
      collisions.update(dt, nodeManager.nodes, width, height);
      const hazardDt = activeLevel === level3 ? dt * 1.45 : dt;
      umbra.update(hazardDt, nodeManager.nodes, width, height, () => {
        collisions.stability = Math.max(0, collisions.stability - 8);
        progression.applyPenalty(25);
        audio.playCollision();
      });
      penumbra.update(hazardDt, nodeManager.nodes, width, height, () => {
        collisions.stability = Math.max(0, collisions.stability - 4);
        progression.applyPenalty(10);
        audio.playIncorrect();
      });
      if (activeLevel === level2) {
        level2.update(dt, penumbra.inZone);
      } else if (activeLevel === level3) {
        level3.update(dt, umbra.inDanger || penumbra.inZone);
      }
      progression.update(dt, collisions.stability, activeLevel);
    }
  },
  onRender() {
    ctx.clearRect(0, 0, width, height);
    eclipse.draw(ctx, width, height);
    penumbra.draw(ctx, width, height);
    monochord.draw(ctx, width, height);
    umbra.draw(ctx, width, height);
    collisions.draw(ctx, width);
    nodeManager.draw(ctx, width, height);
    if (engine.is(GameState.PLAYING) || engine.is(GameState.VICTORY)) {
      activeLevel.draw(ctx, width);
      tutorial.draw(ctx, width, height, monochord);
      progression.draw(ctx, width, height, collisions.stability);
      updateHUD();
    }
  },
  onStateChange(next) {
    document.body.dataset.state = next;
  },
});

canvas.addEventListener("pointerdown", (e) => {
  if (!engine.is(GameState.PLAYING)) return;
  const rect = canvas.getBoundingClientRect();
  nodeManager.selectAt(e.clientX - rect.left, e.clientY - rect.top, width, height);
});

canvas.addEventListener("pointermove", (e) => {
  if (!engine.is(GameState.PLAYING)) return;
  const rect = canvas.getBoundingClientRect();
  nodeManager.dragTo(e.clientX - rect.left, e.clientY - rect.top, width, height);
});

canvas.addEventListener(
  "touchmove",
  (e) => {
    if (engine.is(GameState.PLAYING)) {
      e.preventDefault();
    }
  },
  { passive: false }
);

window.addEventListener("pointerup", () => nodeManager.releaseDrag());
window.addEventListener("pointercancel", () => nodeManager.releaseDrag());

bindUI({
  onPluck() {
    if (!engine.is(GameState.PLAYING)) return;
    monochord.pluck();
    audio.pluck(monochord.getFrequency());
    level1.onPluck();
    tutorial.onPluck();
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
  onEnterGame(levelId) {
    if (levelId === 2) activeLevel = level2;
    else if (levelId === 3) activeLevel = level3;
    else activeLevel = level1;
    activeLevel.reset();
    collisions.reset();
    progression.resetRun();
    engine.setState(GameState.PLAYING);
    monochord.pluck(16);
  },
  onReturnToMenu() {
    engine.setState(GameState.MENU);
  },
});

const hudLevel = document.getElementById("hud-level");
const hudProgressBar = document.getElementById("hud-progress-bar");
const hudProgressText = document.getElementById("hud-progress-text");
const hudEclipseStatus = document.getElementById("hud-eclipse-status");
const hudPauseBtn = document.getElementById("hud-pause-btn");
const hudHelpBtn = document.getElementById("hud-help-btn");

function updateHUD() {
  if (hudLevel) hudLevel.textContent = `LVL ${activeLevel.id}`;
  const objectives = activeLevel.getObjectives();
  const done = objectives.filter((o) => o.done).length;
  const pct = objectives.length ? Math.round((done / objectives.length) * 100) : 0;
  if (hudProgressBar) hudProgressBar.style.width = `${pct}%`;
  if (hudProgressText) hudProgressText.textContent = `${done}/${objectives.length}`;

  if (hudEclipseStatus) {
    hudEclipseStatus.classList.remove("hud-chip-safe", "hud-chip-warn", "hud-chip-danger");
    if (umbra.inDanger) {
      hudEclipseStatus.textContent = "ECLIPSE: UMBRA";
      hudEclipseStatus.classList.add("hud-chip-danger");
    } else if (penumbra.inZone) {
      hudEclipseStatus.textContent = "ECLIPSE: PENUMBRA";
      hudEclipseStatus.classList.add("hud-chip-warn");
    } else {
      hudEclipseStatus.textContent = "ECLIPSE: CLEAR";
      hudEclipseStatus.classList.add("hud-chip-safe");
    }
  }
}

if (hudPauseBtn) {
  hudPauseBtn.addEventListener("click", () => {
    const next = engine.togglePause();
    const paused = next === GameState.PAUSED;
    hudPauseBtn.textContent = paused ? "Play" : "Pause";
    hudPauseBtn.setAttribute("aria-pressed", String(paused));
  });
}

if (hudHelpBtn) {
  hudHelpBtn.addEventListener("click", () => {
    const backdrop = document.getElementById("modal-backdrop");
    const guidelines = document.getElementById("modal-guidelines");
    if (backdrop && guidelines) {
      backdrop.classList.remove("hidden");
      guidelines.classList.remove("hidden");
    }
  });
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" || e.key.toLowerCase() === "p") {
    if (engine.is(GameState.PLAYING) || engine.is(GameState.PAUSED)) {
      engine.togglePause();
    }
  } else if (e.key.toLowerCase() === "r" && engine.is(GameState.PLAYING)) {
    activeLevel.reset();
    collisions.reset();
    progression.resetRun();
    tutorial.replay();
  } else if (e.key.toLowerCase() === "k" && engine.is(GameState.PLAYING)) {
    tutorial.skip();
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

// Restore saved settings from localStorage
const savedPrefs = loadSave();
audio.muted = savedPrefs.muted;
document.body.classList.toggle("no-glow", !savedPrefs.glow);
const settingSoundEl = document.getElementById("setting-sound");
const settingGlowEl = document.getElementById("setting-glow");
if (settingSoundEl) {
  settingSoundEl.checked = !savedPrefs.muted;
  settingSoundEl.addEventListener("change", () => saveData({ muted: !settingSoundEl.checked }));
}
if (settingGlowEl) {
  settingGlowEl.checked = savedPrefs.glow;
  settingGlowEl.addEventListener("change", () => saveData({ glow: settingGlowEl.checked }));
}

document.querySelectorAll("button").forEach((btn) => {
  btn.addEventListener("click", () => audio.playButton());
});

resize();
document.body.dataset.state = engine.getState();
engine.start();
