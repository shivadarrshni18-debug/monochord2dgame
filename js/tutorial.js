/**
 * Interactive step-by-step tutorial with highlighted nodes, visual arrows,
 * action validation, skip, and replay controls.
 */
export class Tutorial {
  constructor() {
    this.steps = [
      {
        id: "move",
        title: "Step 1 of 3 — Move the Bridge",
        instruction: "Drag the gold bridge node or press A / D to adjust the ratio.",
        target: "bridge",
      },
      {
        id: "pluck",
        title: "Step 2 of 3 — Pluck the String",
        instruction: "Press Space, click Pluck, or tap the string to resonate.",
        target: "string",
      },
      {
        id: "ratio",
        title: "Step 3 of 3 — Tune to 1:2 Ratio",
        instruction: "Slide the bridge node to the 1/2 (0.50) octave marker.",
        target: "half",
      },
    ];
    this.reset();
  }

  reset() {
    this.active = true;
    this.skipped = false;
    this.completed = false;
    this.stepIndex = 0;
    this.time = 0;
    this.moved = false;
    this.plucked = false;
    this.initialRatio = 0.5;
  }

  skip() {
    this.active = false;
    this.skipped = true;
  }

  replay() {
    this.reset();
  }

  onRatioChange(ratio) {
    if (!this.active) return;
    if (this.stepIndex === 0 && Math.abs(ratio - this.initialRatio) > 0.03) {
      this.moved = true;
      this.stepIndex = 1;
    } else if (this.stepIndex === 2 && Math.abs(ratio - 0.5) <= 0.025) {
      this.completed = true;
      this.active = false;
    }
  }

  onPluck() {
    if (!this.active) return;
    this.plucked = true;
    if (this.stepIndex === 1) {
      this.stepIndex = 2;
    }
  }

  update(dt) {
    this.time += dt;
  }

  draw(ctx, width, height, monochord) {
    if (!this.active && !this.completed && !this.skipped) return;

    const startX = width * 0.12;
    const endX = width * 0.88;
    const y = height * 0.44;
    const span = endX - startX;
    const bridgeX = startX + span * monochord.ratio;

    // Highlighted node + animated arrow
    if (this.active) {
      const step = this.steps[this.stepIndex];
      const tx = step.target === "half" ? startX + span * 0.5 : bridgeX;
      const ty = y;
      const bounce = Math.sin(this.time * 5) * 6;
      const pulse = 1 + Math.sin(this.time * 4) * 0.15;

      ctx.save();
      // Spotlight ring
      ctx.strokeStyle = "#f5c46b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, 20 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Visual arrow pointing down to target
      const ay = ty - 48 + bounce;
      ctx.strokeStyle = "#29c5ff";
      ctx.fillStyle = "#29c5ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx, ay);
      ctx.lineTo(tx, ty - 26 + bounce * 0.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tx, ty - 22 + bounce * 0.5);
      ctx.lineTo(tx - 6, ty - 32 + bounce * 0.5);
      ctx.lineTo(tx + 6, ty - 32 + bounce * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Compact tutorial instruction banner
    ctx.save();
    const w = Math.min(440, width - 32);
    const x = (width - w) / 2;
    const by = height - 134;
    const h = 54;

    ctx.fillStyle = "rgba(8, 12, 28, 0.86)";
    ctx.strokeStyle = this.completed
      ? "rgba(74, 222, 128, 0.7)"
      : "rgba(41, 197, 255, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, by, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = this.completed ? "#4ade80" : "#f5c46b";

    const title = this.completed
      ? "Tutorial Complete!"
      : this.skipped
      ? "Tutorial Skipped"
      : this.steps[this.stepIndex].title;
    ctx.fillText(title, width / 2, by + 20);

    ctx.font = '12px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = "rgba(214, 224, 255, 0.88)";
    const body = this.completed
      ? "Great work! Explore Levels 1–3 or replay anytime."
      : this.skipped
      ? "Press R to replay the guided tutorial."
      : this.steps[this.stepIndex].instruction;
    ctx.fillText(body, width / 2, by + 40);
    ctx.restore();
  }
}
