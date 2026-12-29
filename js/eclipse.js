/**
 * Futuristic astronomical observatory backdrop & solar eclipse renderer.
 */
export class Eclipse {
  constructor() {
    this.time = 0;
    this.stars = this.#createStars(140);
  }

  #createStars(count) {
    const palette = ["#f8faff", "#f8faff", "#29c5ff", "#c4b5fd", "#f5c46b"];
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        radius: 0.5 + Math.random() * 1.4,
        alpha: 0.25 + Math.random() * 0.65,
        speed: 0.6 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    return stars;
  }

  update(dt) {
    this.time += dt;
  }

  draw(ctx, width, height) {
    const cx = width / 2;
    const cy = height * 0.44;
    const radius = Math.min(width, height) * 0.16;
    const pulse = 1 + Math.sin(this.time * 0.9) * 0.03;

    // Deep navy nebula backdrop
    const blueNebula = ctx.createRadialGradient(
      cx - radius * 1.6,
      cy - radius * 0.6,
      0,
      cx - radius * 1.6,
      cy - radius * 0.6,
      Math.max(width, height) * 0.55
    );
    blueNebula.addColorStop(0, "rgba(41, 197, 255, 0.14)");
    blueNebula.addColorStop(0.5, "rgba(10, 16, 38, 0.06)");
    blueNebula.addColorStop(1, "rgba(3, 4, 10, 0)");
    ctx.fillStyle = blueNebula;
    ctx.fillRect(0, 0, width, height);

    const purpleNebula = ctx.createRadialGradient(
      cx + radius * 1.7,
      cy + radius * 0.7,
      0,
      cx + radius * 1.7,
      cy + radius * 0.7,
      Math.max(width, height) * 0.55
    );
    purpleNebula.addColorStop(0, "rgba(139, 92, 246, 0.16)");
    purpleNebula.addColorStop(0.55, "rgba(10, 16, 38, 0.05)");
    purpleNebula.addColorStop(1, "rgba(3, 4, 10, 0)");
    ctx.fillStyle = purpleNebula;
    ctx.fillRect(0, 0, width, height);

    // Twinkling starfield
    for (const star of this.stars) {
      const twinkle = 0.6 + 0.4 * Math.sin(this.time * star.speed + star.phase);
      ctx.globalAlpha = star.alpha * twinkle;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Observatory crosshair axes
    ctx.strokeStyle = "rgba(41, 197, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.stroke();

    // Astrolabe orbital rings
    this.#drawAstrolabeRing(ctx, cx, cy, radius * 1.85, 0.08, "rgba(139, 92, 246, 0.24)", 36);
    this.#drawAstrolabeRing(ctx, cx, cy, radius * 1.48, -0.14, "rgba(41, 197, 255, 0.26)", 24);

    // Outer violet-blue corona
    const outerCorona = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 2.55 * pulse);
    outerCorona.addColorStop(0, "rgba(245, 196, 107, 0.55)");
    outerCorona.addColorStop(0.28, "rgba(139, 92, 246, 0.26)");
    outerCorona.addColorStop(0.6, "rgba(41, 197, 255, 0.1)");
    outerCorona.addColorStop(1, "rgba(3, 4, 10, 0)");

    ctx.fillStyle = outerCorona;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.55 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Sharp gold rim light
    ctx.strokeStyle = "rgba(245, 196, 107, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    // Lunar core
    const core = ctx.createRadialGradient(
      cx - radius * 0.25,
      cy - radius * 0.25,
      radius * 0.1,
      cx,
      cy,
      radius
    );
    core.addColorStop(0, "#0b1024");
    core.addColorStop(0.7, "#04050c");
    core.addColorStop(1, "#020308");

    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  #drawAstrolabeRing(ctx, cx, cy, radius, speed, color, ticks) {
    const angleOffset = this.time * speed;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleOffset);

    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2;
      const inner = i % 6 === 0 ? radius - 9 : radius - 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      ctx.stroke();
    }

    ctx.restore();
  }
}
