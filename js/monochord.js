/**
 * Monochord string state, vibration physics, and canvas renderer.
 */
export class Monochord {
  constructor(baseFrequency = 220) {
    this.baseFrequency = baseFrequency;
    this.ratio = 0.5;
    this.amplitude = 0;
    this.phase = 0;
  }

  setRatio(ratio) {
    this.ratio = Math.max(0.25, Math.min(1, ratio));
  }

  getFrequency() {
    return this.baseFrequency / this.ratio;
  }

  pluck(strength = 22) {
    this.amplitude = strength;
    this.phase = 0;
  }

  update(dt) {
    if (this.amplitude > 0.05) {
      this.phase += dt * 42;
      this.amplitude *= Math.pow(0.25, dt);
    } else {
      this.amplitude = 0;
    }
  }

  draw(ctx, width, height) {
    const startX = width * 0.12;
    const endX = width * 0.88;
    const y = height * 0.44;
    const span = endX - startX;
    const bridgeX = startX + span * this.ratio;
    const offset = Math.sin(this.phase) * this.amplitude;

    // Inactive full string
    ctx.strokeStyle = "rgba(248, 250, 255, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

    // Subtle measurement ticks along the monochord
    ctx.strokeStyle = "rgba(41, 197, 255, 0.24)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const tx = startX + (span * i) / 8;
      const tickH = i % 2 === 0 ? 10 : 5;
      ctx.beginPath();
      ctx.moveTo(tx, y + 18);
      ctx.lineTo(tx, y + 18 + tickH);
      ctx.stroke();
    }

    // Active vibrating string glow halo
    ctx.save();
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
    ctx.restore();

    // Secondary harmonic ghost wave when plucked
    if (this.amplitude > 0.5) {
      ctx.strokeStyle = "rgba(139, 92, 246, 0.38)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.quadraticCurveTo((startX + bridgeX) / 2, y - offset * 0.65, bridgeX, y);
      ctx.stroke();
    }

    // Vertical guide line at movable bridge
    ctx.strokeStyle = "rgba(245, 196, 107, 0.28)";
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(bridgeX, y - 34);
    ctx.lineTo(bridgeX, y + 34);
    ctx.stroke();
    ctx.setLineDash([]);

    // Endpoints
    for (const x of [startX, endX]) {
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

    // Movable gold bridge node
    ctx.fillStyle = "#f5c46b";
    ctx.beginPath();
    ctx.arc(bridgeX, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(245, 196, 107, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bridgeX, y, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
}
