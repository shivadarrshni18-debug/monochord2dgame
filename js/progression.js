/**
 * Progression manager: scoring, timer, collision penalties, level completion,
 * level unlocking (persisted in localStorage), game over, final victory, and replay.
 */
const STORAGE_KEY = "eclipse_monochord_unlocked";

export class ProgressionManager {
  constructor() {
    this.score = 0;
    this.timer = 0;
    this.unlockedLevel = this.#loadUnlocked();
    this.outcome = null; // null | "level_complete" | "game_over" | "victory"
  }

  #loadUnlocked() {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      return saved >= 1 && saved <= 3 ? saved : 1;
    } catch {
      return 1;
    }
  }

  #saveUnlocked() {
    try {
      localStorage.setItem(STORAGE_KEY, String(this.unlockedLevel));
    } catch {
      // ignore storage errors
    }
  }

  isUnlocked(levelId) {
    return levelId <= this.unlockedLevel;
  }

  resetRun() {
    this.score = 0;
    this.timer = 0;
    this.outcome = null;
  }

  addScore(points) {
    this.score = Math.max(0, this.score + points);
  }

  applyPenalty(points = 25) {
    this.score = Math.max(0, this.score - points);
  }

  completeLevel(levelId) {
    if (this.outcome) return;
    const timeBonus = Math.max(0, Math.round(300 - this.timer * 3));
    this.addScore(500 + timeBonus);

    if (levelId >= 3) {
      this.outcome = "victory";
    } else {
      this.outcome = "level_complete";
      if (levelId + 1 > this.unlockedLevel) {
        this.unlockedLevel = levelId + 1;
        this.#saveUnlocked();
      }
    }
  }

  triggerGameOver() {
    if (!this.outcome) {
      this.outcome = "game_over";
    }
  }

  update(dt, stability, activeLevel) {
    if (this.outcome) return;
    this.timer += dt;

    if (stability <= 0) {
      this.triggerGameOver();
    } else if (activeLevel.completed) {
      this.completeLevel(activeLevel.id);
    }
  }

  draw(ctx, width, height, stability) {
    // Compact score & timer strip at bottom-right
    ctx.save();
    const label = `SCORE ${this.score}  •  TIME ${this.timer.toFixed(1)}s  •  STAB ${stability}%`;
    ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
    const w = ctx.measureText(label).width + 24;
    const x = width - w - 24;
    const y = height - 48;

    ctx.fillStyle = "rgba(8, 12, 28, 0.78)";
    ctx.strokeStyle = stability <= 25 ? "rgba(251, 113, 133, 0.7)" : "rgba(245, 196, 107, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 28, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = stability <= 25 ? "#fda4af" : "#f5c46b";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + 12, y + 14);
    ctx.restore();

    if (!this.outcome) return;

    // Outcome overlay modal drawn cleanly on canvas
    ctx.save();
    ctx.fillStyle = "rgba(3, 4, 10, 0.72)";
    ctx.fillRect(0, 0, width, height);

    const cw = Math.min(380, width - 32);
    const ch = 156;
    const cx = (width - cw) / 2;
    const cy = (height - ch) / 2;

    const color =
      this.outcome === "game_over"
        ? "#fb7185"
        : this.outcome === "victory"
        ? "#f5c46b"
        : "#4ade80";

    ctx.fillStyle = "rgba(8, 12, 28, 0.94)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = '700 20px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = color;
    const heading =
      this.outcome === "game_over"
        ? "GAME OVER"
        : this.outcome === "victory"
        ? "FINAL VICTORY"
        : "LEVEL COMPLETE";
    ctx.fillText(heading, width / 2, cy + 44);

    ctx.font = '13px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = "#f8faff";
    ctx.fillText(
      `Score: ${this.score}  |  Time: ${this.timer.toFixed(1)}s`,
      width / 2,
      cy + 80
    );

    ctx.font = '12px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = "rgba(214, 224, 255, 0.8)";
    ctx.fillText(
      this.outcome === "level_complete"
        ? "Next level unlocked! Press R to replay."
        : "Press R to replay.",
      width / 2,
      cy + 118
    );
    ctx.restore();
  }
}
