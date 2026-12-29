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

  pluck(strength = 18) {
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
    const startX = width * 0.14;
    const endX = width * 0.86;
    const y = height * 0.44;
    const span = endX - startX;
    const bridgeX = startX + span * this.ratio;

    // Inactive full string
    ctx.strokeStyle = "rgba(243, 239, 230, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

    // Vibrating active segment
    const offset = Math.sin(this.phase) * this.amplitude;
    ctx.strokeStyle = "#f4b860";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.quadraticCurveTo((startX + bridgeX) / 2, y + offset, bridgeX, y);
    ctx.stroke();

    // Endpoints and movable bridge marker
    ctx.fillStyle = "#f3efe6";
    for (const x of [startX, bridgeX, endX]) {
      ctx.beginPath();
      ctx.arc(x, y, x === bridgeX ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
