/**
 * Level 2: Penumbra Crossing (Medium)
 * Introduces moving penumbral hazards, additional charged nodes,
 * ratios 3:4 (0.75) and 4:5 (0.80), and 3 challenging objectives.
 */
export class Level2 {
  constructor() {
    this.id = 2;
    this.name = "Penumbra Crossing";
    this.difficulty = "Medium";
    this.reset();
  }

  reset() {
    this.hitThreeFourths = false; // 3:4 (0.75)
    this.hitFourFifths = false; // 4:5 (0.80)
    this.safeTime = 0;
    this.safeTarget = 5.0; // seconds clear of penumbra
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
        id: "avoid-penumbra",
        label: `Avoid Penumbra (${this.safeTime.toFixed(1)}s / ${this.safeTarget.toFixed(0)}s)`,
        done: this.safeTime >= this.safeTarget,
      },
    ];
  }

  onRatioChange(ratio) {
    if (Math.abs(ratio - 0.75) <= 0.025) this.hitThreeFourths = true;
    if (Math.abs(ratio - 0.8) <= 0.025) this.hitFourFifths = true;
    this.#checkComplete();
  }

  update(dt, inPenumbra) {
    if (this.completed) return;
    if (!inPenumbra) {
      this.safeTime = Math.min(this.safeTarget, this.safeTime + dt);
    } else {
      this.safeTime = Math.max(0, this.safeTime - dt * 1.5);
    }
    this.#checkComplete();
  }

  #checkComplete() {
    if (
      this.hitThreeFourths &&
      this.hitFourFifths &&
      this.safeTime >= this.safeTarget
    ) {
      this.completed = true;
    }
  }

  draw(ctx, width) {
    const objectives = this.getObjectives();
    const x = 24;
    const y = 84;
    const w = Math.min(310, width - 48);
    const h = 112;

    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 28, 0.74)";
    ctx.strokeStyle = this.completed
      ? "rgba(74, 222, 128, 0.75)"
      : "rgba(139, 92, 246, 0.48)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = this.completed ? "#4ade80" : "#c4b5fd";
    ctx.textAlign = "left";
    ctx.fillText(
      this.completed
        ? "LEVEL 2 COMPLETE"
        : `LEVEL 2: ${this.name.toUpperCase()} (${this.difficulty.toUpperCase()})`,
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
