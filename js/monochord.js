const RATIO_MARKS = [
  { value: 0.25, label: "1/4" },
  { value: 0.33, label: "1/3" },
  { value: 0.5, label: "1/2" },
  { value: 0.67, label: "2/3" },
  { value: 0.75, label: "3/4" },
  { value: 1, label: "1/1" },
];

/**
 * Horizontal and vertical vibrating strings with interactive rails
 * and mathematical ratio dividers.
 */
export class Monochord {
  constructor(baseFrequency = 220) {
    this.baseFrequency = baseFrequency;
    this.ratio = 0.5;
    this.verticalRatio = 0.67;

    this.amplitude = 0;
    this.phase = 0;
    this.vAmplitude = 0;
    this.vPhase = 0;
  }

  setRatio(ratio) {
    this.ratio = Math.max(0.25, Math.min(1, ratio));
  }

  setVerticalRatio(ratio) {
    this.verticalRatio = Math.max(0.25, Math.min(1, ratio));
  }

  getFrequency() {
    return this.baseFrequency / this.ratio;
  }

  getVerticalFrequency() {
    return this.baseFrequency / this.verticalRatio;
  }

  getFractionLabel(value) {
    let best = RATIO_MARKS[0];
    let bestDiff = Math.abs(value - best.value);
    for (const mark of RATIO_MARKS) {
      const diff = Math.abs(value - mark.value);
      if (diff < bestDiff) {
        best = mark;
        bestDiff = diff;
      }
    }
    return bestDiff <= 0.03 ? best.label : value.toFixed(2);
  }

  pluck(strength = 22) {
    this.amplitude = strength;
    this.phase = 0;
    this.vAmplitude = strength * 0.85;
    this.vPhase = 0;
  }

  update(dt) {
    if (this.amplitude > 0.05) {
      this.phase += dt * 42;
      this.amplitude *= Math.pow(0.25, dt);
    } else {
      this.amplitude = 0;
    }

    if (this.vAmplitude > 0.05) {
      this.vPhase += dt * 38;
      this.vAmplitude *= Math.pow(0.25, dt);
    } else {
      this.vAmplitude = 0;
    }
  }

  draw(ctx, width, height) {
    this.#drawHorizontal(ctx, width, height);
    this.#drawVertical(ctx, width, height);
  }

  #drawHorizontal(ctx, width, height) {
    const startX = width * 0.12;
    const endX = width * 0.88;
    const y = height * 0.44;
    const span = endX - startX;
    const bridgeX = startX + span * this.ratio;
    const offset = Math.sin(this.phase) * this.amplitude;

    // Interactive horizontal rail track
    ctx.save();
    ctx.strokeStyle = "rgba(41, 197, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(startX, y + 22);
    ctx.lineTo(endX, y + 22);
    ctx.stroke();
    ctx.setLineDash([]);

    // Mathematical ratio ticks on horizontal rail
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    for (const mark of RATIO_MARKS) {
      const tx = startX + span * mark.value;
      ctx.strokeStyle = "rgba(41, 197, 255, 0.35)";
      ctx.beginPath();
      ctx.moveTo(tx, y + 17);
      ctx.lineTo(tx, y + 27);
      ctx.stroke();
      ctx.fillStyle = "rgba(214, 224, 255, 0.55)";
      ctx.fillText(mark.label, tx, y + 40);
    }

    // Inactive full string
    ctx.strokeStyle = "rgba(248, 250, 255, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

    // Active vibrating string
    const stringGrad = ctx.createLinearGradient(startX, y, bridgeX, y);
    stringGrad.addColorStop(0, "#29c5ff");
    stringGrad.addColorStop(0.5, "#f5c46b");
    stringGrad.addColorStop(1, "#8b5cf6");

    ctx.strokeStyle = stringGrad;
    ctx.shadowColor = this.amplitude > 1 ? "rgba(41, 197, 255, 0.85)" : "rgba(245, 196, 107, 0.5)";
    ctx.shadowBlur = this.amplitude > 1 ? 18 : 8;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.quadraticCurveTo((startX + bridgeX) / 2, y + offset, bridgeX, y);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Harmonic ghost wave
    if (this.amplitude > 0.5) {
      ctx.strokeStyle = "rgba(139, 92, 246, 0.38)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.quadraticCurveTo((startX + bridgeX) / 2, y - offset * 0.65, bridgeX, y);
      ctx.stroke();
    }

    // Endpoints
    for (const x of [startX, endX]) {
      this.#drawAnchor(ctx, x, y);
    }

    // Movable gold bridge node + fraction badge
    this.#drawBridge(ctx, bridgeX, y);
    ctx.fillStyle = "#f5c46b";
    ctx.fillText(this.getFractionLabel(this.ratio), bridgeX, y - 18);
    ctx.restore();
  }

  #drawVertical(ctx, width, height) {
    const x = width * 0.5;
    const startY = height * 0.16;
    const endY = height * 0.78;
    const span = endY - startY;
    const bridgeY = startY + span * this.verticalRatio;
    const offset = Math.sin(this.vPhase) * this.vAmplitude;

    ctx.save();
    // Interactive vertical rail track
    ctx.strokeStyle = "rgba(139, 92, 246, 0.24)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x + 22, startY);
    ctx.lineTo(x + 22, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Mathematical ratio ticks on vertical rail
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "left";
    for (const mark of RATIO_MARKS) {
      const ty = startY + span * mark.value;
      ctx.strokeStyle = "rgba(139, 92, 246, 0.38)";
      ctx.beginPath();
      ctx.moveTo(x + 17, ty);
      ctx.lineTo(x + 27, ty);
      ctx.stroke();
      ctx.fillStyle = "rgba(214, 224, 255, 0.5)";
      ctx.fillText(mark.label, x + 32, ty + 3);
    }

    // Inactive full vertical string
    ctx.strokeStyle = "rgba(248, 250, 255, 0.2)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, startY);
    ctx.lineTo(x, endY);
    ctx.stroke();

    // Active vibrating vertical string
    const vGrad = ctx.createLinearGradient(x, startY, x, bridgeY);
    vGrad.addColorStop(0, "#8b5cf6");
    vGrad.addColorStop(0.5, "#29c5ff");
    vGrad.addColorStop(1, "#f5c46b");

    ctx.strokeStyle = vGrad;
    ctx.shadowColor = this.vAmplitude > 1 ? "rgba(139, 92, 246, 0.85)" : "rgba(41, 197, 255, 0.45)";
    ctx.shadowBlur = this.vAmplitude > 1 ? 16 : 7;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, startY);
    ctx.quadraticCurveTo(x + offset, (startY + bridgeY) / 2, x, bridgeY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Endpoints
    for (const y of [startY, endY]) {
      this.#drawAnchor(ctx, x, y);
    }

    // Movable vertical bridge node
    this.#drawBridge(ctx, x, bridgeY);
    ctx.textAlign = "right";
    ctx.fillStyle = "#29c5ff";
    ctx.fillText(this.getFractionLabel(this.verticalRatio), x - 16, bridgeY + 3);
    ctx.restore();
  }

  #drawAnchor(ctx, x, y) {
    ctx.fillStyle = "#f8faff";
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(41, 197, 255, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  #drawBridge(ctx, x, y) {
    ctx.fillStyle = "#f5c46b";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(245, 196, 107, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
}
