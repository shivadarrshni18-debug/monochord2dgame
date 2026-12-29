/**
 * Level 3: Total Eclipse Finale (Hard)
 * Combines faster Umbra and Penumbra hazards, multiple strings,
 * ratios 3:4 (0.75) and 4:5 (0.80), and 3 challenging objectives.
 */
export class Level3 {
  constructor() {
    this.id = 3;
    this.name = "Total Eclipse Finale";
    this.difficulty = "Hard";
    this.reset();
  }

  reset() {
    this.hitThreeFourths = false; // 3:4 (0.75)
    this.hitFourFifths = false; // 4:5 (0.80)
    this.surviveTime = 0;
    this.surviveTarget = 8.0; // seconds clear of both Umbra & Penumbra
    this.completed = false;
  }

  getObjectives() {
    return [
      {
        id: "ratio-3-4",
        label: "Tune string to 3:4 ratio (0.75)",
        done: this.hitThreeFourths,
      },
      {
        id: "ratio-4-5",
        label: "Tune string to 4:5 ratio (0.80)",
        done: this.hitFourFifths,
      },
      {
        id: "survive-eclipse",
        label: `Clear Umbra & Penumbra (${this.surviveTime.toFixed(1)}s / ${this.surviveTarget.toFixed(0)}s)`,
        done: this.surviveTime >= this.surviveTarget,
      },
    ];
  }

  onRatioChange(ratio) {
    if (Math.abs(ratio - 0.75) <= 0.025) this.hitThreeFourths = true;
    if (Math.abs(ratio - 0.8) <= 0.025) this.hitFourFifths = true;
    this.#checkComplete();
  }

  update(dt, inDanger) {
    if (this.completed) return;
    if (!inDanger) {
      this.surviveTime = Math.min(this.surviveTarget, this.surviveTime + dt);
    } else {
      this.surviveTime = Math.max(0, this.surviveTime - dt * 2.0);
    }
    this.#checkComplete();
  }

  #checkComplete() {
    if (
      this.hitThreeFourths &&
      this.hitFourFifths &&
      this.surviveTime >= this.surviveTarget
    ) {
      this.completed = true;
    }
  }

  draw(ctx, width) {
    const objectives = this.getObjectives();
    const x = 24;
    const y = 84;
    const w = Math.min(325, width - 48);
    const h = 112;

    ctx.save();
    ctx.fillStyle = "rgba(18, 8, 22, 0.78)";
    ctx.strokeStyle = this.completed
      ? "rgba(74, 222, 128, 0.8)"
      : "rgba(251, 113, 133, 0.65)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = this.completed ? "#4ade80" : "#fda4af";
    ctx.textAlign = "left";
    ctx.fillText(
      this.completed
        ? "LEVEL 3 COMPLETE — ECLIPSE MASTERED"
        : `LEVEL 3: ${this.name.toUpperCase()} (${this.difficulty.toUpperCase()})`,
      x + 14,
      y + 20
    );

    ctx.font = '12px "Space Grotesk", system-ui, sans-serif';
    objectives.forEach((obj, idx) => {
      const oy = y + 44 + idx * 24;
      ctx.fillStyle = obj.done ? "#4ade80" : "#f5c46b";
      ctx.fillText(obj.done ? "✓" : "○", x + 14, oy);

      ctx.fillStyle = obj.done ? "rgba(214, 224, 255, 0.6)" : "#f8faff";
      ctx.fillText(obj.label, x + 32, oy);
    });

    ctx.restore();
  }
}
