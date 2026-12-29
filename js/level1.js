/**
 * Level 1: Celestial Alignment (Easy)
 * Teaches basic controls and harmonic ratios 1:2 (0.50) and 1:3 (0.33)
 * with 3 playable objectives.
 */
export class Level1 {
  constructor() {
    this.id = 1;
    this.name = "Celestial Alignment";
    this.difficulty = "Easy";
    this.reset();
  }

  reset() {
    this.hasMoved = false;
    this.hasPlucked = false;
    this.hitHalf = false; // 1:2 (0.50)
    this.hitThird = false; // 1:3 (0.33)
    this.initialRatio = 0.5;
    this.completed = false;
  }

  getObjectives() {
    return [
      {
        id: "controls",
        label: "Move bridge & pluck string (WASD / Drag / Space)",
        done: this.hasMoved && this.hasPlucked,
      },
      {
        id: "ratio-1-2",
        label: "Tune string to 1:2 ratio (0.50)",
        done: this.hitHalf,
      },
      {
        id: "ratio-1-3",
        label: "Tune string to 1:3 ratio (0.33)",
        done: this.hitThird,
      },
    ];
  }

  onRatioChange(ratio) {
    if (Math.abs(ratio - this.initialRatio) > 0.03) {
      this.hasMoved = true;
    }
    if (Math.abs(ratio - 0.5) <= 0.025) {
      this.hitHalf = true;
    }
    if (Math.abs(ratio - 1 / 3) <= 0.025) {
      this.hitThird = true;
    }
    this.#checkComplete();
  }

  onPluck() {
    this.hasPlucked = true;
    this.#checkComplete();
  }

  #checkComplete() {
    if (this.hasMoved && this.hasPlucked && this.hitHalf && this.hitThird) {
      this.completed = true;
    }
  }

  draw(ctx, width) {
    const objectives = this.getObjectives();
    const x = 24;
    const y = 84;
    const w = Math.min(300, width - 48);
    const h = 112;

    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 28, 0.72)";
    ctx.strokeStyle = this.completed
      ? "rgba(74, 222, 128, 0.75)"
      : "rgba(41, 197, 255, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = this.completed ? "#4ade80" : "#29c5ff";
    ctx.textAlign = "left";
    ctx.fillText(
      this.completed
        ? "LEVEL 1 COMPLETE"
        : `LEVEL 1: ${this.name.toUpperCase()} (${this.difficulty.toUpperCase()})`,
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
