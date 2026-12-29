/**
 * Collision detection for charged nodes and rail polarity rules.
 * Prevents identically charged nodes from sharing the same rail,
 * applying stability penalties and rendering warning overlays.
 */
export class CollisionSystem {
  constructor() {
    this.stability = 100;
    this.activeWarnings = [];
    this.conflictPairs = [];
    this.cooldown = 0;
  }

  reset() {
    this.stability = 100;
    this.activeWarnings = [];
    this.conflictPairs = [];
    this.cooldown = 0;
  }

  update(dt, nodes, width, height) {
    this.activeWarnings = [];
    this.conflictPairs = [];
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);

    const hRailY = height * 0.44;
    const vRailX = width * 0.5;
    const railBand = 28;

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const pa = a.getScreenPosition(width, height);
        const pb = b.getScreenPosition(width, height);

        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius + 10;

        // 1. Direct node collision
        if (dist < minDist) {
          this.conflictPairs.push({ pa, pb, type: "collision" });
          this.activeWarnings.push("Collision detected!");
          // Gentle separation impulse
          if (dist > 0.001) {
            const push = (minDist - dist) * 0.0025;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x = Math.max(0.08, Math.min(0.92, a.x - nx * push));
            a.y = Math.max(0.16, Math.min(0.82, a.y - ny * push));
            b.x = Math.max(0.08, Math.min(0.92, b.x + nx * push));
            b.y = Math.max(0.16, Math.min(0.82, b.y + ny * push));
          }
          continue;
        }

        // 2. Identically charged nodes sharing the same rail
        if (a.charge === b.charge) {
          const sameHRail =
            Math.abs(pa.y - hRailY) < railBand && Math.abs(pb.y - hRailY) < railBand;
          const sameVRail =
            Math.abs(pa.x - vRailX) < railBand && Math.abs(pb.x - vRailX) < railBand;

          if (sameHRail || sameVRail) {
            const label = a.isPositive ? "Positive (+)" : "Negative (-)";
            const rail = sameHRail ? "horizontal" : "vertical";
            this.conflictPairs.push({ pa, pb, type: "rail" });
            this.activeWarnings.push(`${label} nodes cannot share ${rail} rail`);
          }
        }
      }
    }

    if (this.conflictPairs.length > 0 && this.cooldown === 0) {
      this.stability = Math.max(0, this.stability - 5);
      this.cooldown = 0.85;
    }
  }

  draw(ctx, width) {
    // Warning beams between conflicting nodes
    for (const pair of this.conflictPairs) {
      ctx.save();
      ctx.strokeStyle = pair.type === "collision" ? "#fb7185" : "#f59e0b";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.shadowColor = "rgba(251, 113, 133, 0.85)";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(pair.pa.x, pair.pa.y);
      ctx.lineTo(pair.pb.x, pair.pb.y);
      ctx.stroke();
      ctx.restore();
    }

    // Compact warning toast inside canvas when active
    if (this.activeWarnings.length > 0) {
      const msg = this.activeWarnings[0];
      ctx.save();
      ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
      const padX = 14;
      const textW = ctx.measureText(msg).width;
      const boxW = textW + padX * 2;
      const x = (width - boxW) / 2;
      const y = 112;

      ctx.fillStyle = "rgba(38, 10, 22, 0.85)";
      ctx.strokeStyle = "rgba(251, 113, 133, 0.7)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, 30, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fda4af";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(msg, width / 2, y + 15);
      ctx.restore();
    }
  }
}
