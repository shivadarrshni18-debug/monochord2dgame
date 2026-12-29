/**
 * Moving dark eclipse shadow hazards ("Umbra") that sweep across the
 * observatory arena and create timing-based evasion challenges.
 */
export class UmbraHazard {
  constructor({ centerX, centerY, orbitRx, orbitRy, radius, speed, phase = 0 }) {
    this.centerX = centerX;
    this.centerY = centerY;
    this.orbitRx = orbitRx;
    this.orbitRy = orbitRy;
    this.radius = radius;
    this.speed = speed;
    this.phase = phase;
    this.time = 0;
  }

  getScreenPosition(width, height) {
    const angle = this.time * this.speed + this.phase;
    return {
      x: (this.centerX + Math.cos(angle) * this.orbitRx) * width,
      y: (this.centerY + Math.sin(angle) * this.orbitRy) * height,
    };
  }

  update(dt) {
    this.time += dt;
  }

  draw(ctx, width, height) {
    const { x, y } = this.getScreenPosition(width, height);
    const pulse = 1 + Math.sin(this.time * 4 + this.phase) * 0.08;

    ctx.save();

    // Telegraph penumbra danger ring
    ctx.strokeStyle = "rgba(251, 113, 133, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.arc(x, y, (this.radius + 12) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer dark shadow aura
    const aura = ctx.createRadialGradient(x, y, this.radius * 0.4, x, y, this.radius * 1.65);
    aura.addColorStop(0, "rgba(2, 3, 8, 0.92)");
    aura.addColorStop(0.65, "rgba(38, 8, 22, 0.55)");
    aura.addColorStop(1, "rgba(3, 4, 10, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, this.radius * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Deep Umbra core
    ctx.fillStyle = "#020308";
    ctx.beginPath();
    ctx.arc(x, y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Sharp crimson-gold hazard rim
    ctx.strokeStyle = "rgba(251, 113, 133, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Label
    ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = "rgba(253, 164, 175, 0.85)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("UMBRA", x, y);

    ctx.restore();
  }
}

export class UmbraSystem {
  constructor() {
    this.hazards = [
      new UmbraHazard({
        centerX: 0.5,
        centerY: 0.44,
        orbitRx: 0.28,
        orbitRy: 0.2,
        radius: 34,
        speed: 0.65,
        phase: 0,
      }),
      new UmbraHazard({
        centerX: 0.5,
        centerY: 0.44,
        orbitRx: 0.18,
        orbitRy: 0.26,
        radius: 26,
        speed: -0.9,
        phase: Math.PI,
      }),
    ];
    this.inDanger = false;
    this.dangerTimer = 0;
  }

  update(dt, nodes, width, height, onHit) {
    this.inDanger = false;
    if (this.dangerTimer > 0) this.dangerTimer = Math.max(0, this.dangerTimer - dt);

    for (const hazard of this.hazards) {
      hazard.update(dt);
      const hp = hazard.getScreenPosition(width, height);

      for (const node of nodes) {
        const np = node.getScreenPosition(width, height);
        const dist = Math.hypot(np.x - hp.x, np.y - hp.y);
        if (dist < hazard.radius + node.radius * 0.7) {
          this.inDanger = true;
          if (this.dangerTimer === 0) {
            this.dangerTimer = 1.0;
            if (onHit) onHit(node, hazard);
          }
        }
      }
    }
  }

  draw(ctx, width, height) {
    for (const hazard of this.hazards) {
      hazard.draw(ctx, width, height);
    }

    if (this.inDanger) {
      ctx.save();
      ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
      const msg = "UMBRA HAZARD! Move node clear of shadow";
      const padX = 14;
      const boxW = ctx.measureText(msg).width + padX * 2;
      const x = (width - boxW) / 2;
      const y = 148;

      ctx.fillStyle = "rgba(45, 8, 18, 0.9)";
      ctx.strokeStyle = "rgba(251, 113, 133, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, 28, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fda4af";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(msg, width / 2, y + 14);
      ctx.restore();
    }
  }
}
