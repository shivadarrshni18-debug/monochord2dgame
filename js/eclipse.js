/**
 * Eclipse background renderer.
 * Draws a minimal glowing solar eclipse on the canvas.
 */
export class Eclipse {
  constructor() {
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  draw(ctx, width, height) {
    const cx = width / 2;
    const cy = height * 0.44;
    const radius = Math.min(width, height) * 0.18;
    const pulse = 1 + Math.sin(this.time * 0.8) * 0.03;

    const glow = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 2.2 * pulse);
    glow.addColorStop(0, "rgba(244, 184, 96, 0.55)");
    glow.addColorStop(0.35, "rgba(244, 184, 96, 0.16)");
    glow.addColorStop(1, "rgba(7, 8, 13, 0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#05060a";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
