/**
 * Moving Penumbra shadow zones with varied speeds and orbital/sweep patterns.
 * Visually distinct from Umbra cores with purple/electric-blue translucent halos.
 */
export class PenumbraZone {
  /**
   * @param {object} opts
   * @param {"sweep" | "figure8" | "vertical"} opts.pattern
   * @param {number} opts.centerX
   * @param {number} opts.centerY
   * @param {number} opts.radiusX
   * @param {number} opts.radiusY
   * @param {number} opts.radius
   * @param {number} opts.speed
   * @param {number} [opts.phase=0]
   */
  constructor({ pattern, centerX, centerY, radiusX, radiusY, radius, speed, phase = 0 }) {
    this.pattern = pattern;
    this.centerX = centerX;
    this.centerY = centerY;
    this.radiusX = radiusX;
    this.radiusY = radiusY;
    this.radius = radius;
    this.speed = speed;
    this.phase = phase;
    this.time = 0;
  }

  getScreenPosition(width, height) {
    const t = this.time * this.speed + this.phase;
    let nx = this.centerX;
    let ny = this.centerY;

    if (this.pattern === "sweep") {
      nx += Math.sin(t) * this.radiusX;
      ny += Math.cos(t * 2) * this.radiusY * 0.25;
    } else if (this.pattern === "figure8") {
      nx += Math.sin(t) * this.radiusX;
      ny += Math.sin(t * 2) * this.radiusY;
    } else {
      ny += Math.sin(t) * this.radiusY;
    }

    return {
      x: nx * width,
      y: ny * height,
    };
  }

  update(dt) {
    this.time += dt;
  }

  draw(ctx, width, height) {
    const { x, y } = this.getScreenPosition(width, height);
    const pulse = 1 + Math.sin(this.time * 2.4 + this.phase) * 0.05;

    ctx.save();

    // Soft translucent penumbra glow
    const grad = ctx.createRadialGradient(x, y, this.radius * 0.15, x, y, this.radius * pulse);
    grad.addColorStop(0, "rgba(139, 92, 246, 0.36)");
    grad.addColorStop(0.55, "rgba(41, 197, 255, 0.18)");
    grad.addColorStop(1, "rgba(10, 16, 38, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, this.radius * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Dashed outer penumbra boundary
    ctx.strokeStyle = "rgba(139, 92, 246, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(x, y, this.radius * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label
    ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = "rgba(196, 181, 253, 0.85)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PENUMBRA", x, y);

    ctx.restore();
  }
}

export class PenumbraSystem {
  constructor() {
    this.zones = [
      new PenumbraZone({
        pattern: "sweep",
        centerX: 0.5,
        centerY: 0.28,
        radiusX: 0.32,
        radiusY: 0.08,
        radius: 56,
        speed: 0.45,
        phase: 0,
      }),
      new PenumbraZone({
        pattern: "figure8",
        centerX: 0.5,
        centerY: 0.52,
        radiusX: 0.26,
        radiusY: 0.14,
        radius: 48,
        speed: 0.58,
        phase: 1.8,
      }),
      new PenumbraZone({
        pattern: "vertical",
        centerX: 0.24,
        centerY: 0.48,
        radiusX: 0,
        radiusY: 0.22,
        radius: 44,
        speed: 0.72,
        phase: 3.1,
      }),
    ];
    this.inZone = false;
    this.cooldown = 0;
  }

  update(dt, nodes, width, height, onEnter) {
    this.inZone = false;
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);

    for (const zone of this.zones) {
      zone.update(dt);
      const zp = zone.getScreenPosition(width, height);

      for (const node of nodes) {
        const np = node.getScreenPosition(width, height);
        const dist = Math.hypot(np.x - zp.x, np.y - zp.y);
        if (dist < zone.radius * 0.88 + node.radius * 0.5) {
          this.inZone = true;
          if (this.cooldown === 0) {
            this.cooldown = 1.2;
            if (onEnter) onEnter(node, zone);
          }
        }
      }
    }
  }

  draw(ctx, width, height) {
    for (const zone of this.zones) {
      zone.draw(ctx, width, height);
    }

    if (this.inZone) {
      ctx.save();
      ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
      const msg = "PENUMBRA interference — guide nodes clear";
      const boxW = ctx.measureText(msg).width + 26;
      const x = (width - boxW) / 2;
      const y = 182;

      ctx.fillStyle = "rgba(24, 14, 48, 0.88)";
      ctx.strokeStyle = "rgba(139, 92, 246, 0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, 26, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#c4b5fd";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(msg, width / 2, y + 13);
      ctx.restore();
    }
  }
}
