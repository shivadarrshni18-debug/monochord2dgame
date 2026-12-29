/**
 * Positive (+) and Negative (-) charged nodes with distinct colors,
 * layered glowing halos, gentle floating movement, and selection reticles.
 */
export class ChargedNode {
  /**
   * @param {object} opts
   * @param {string} opts.id
   * @param {1 | -1} opts.charge 1 for positive (+), -1 for negative (-)
   * @param {number} opts.x Normalized horizontal position (0..1)
   * @param {number} opts.y Normalized vertical position (0..1)
   * @param {number} [opts.radius=14]
   * @param {number} [opts.driftPhase=0]
   */
  constructor({ id, charge, x, y, radius = 14, driftPhase = 0 }) {
    this.id = id;
    this.charge = charge >= 0 ? 1 : -1;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.driftPhase = driftPhase;
    this.time = 0;
    this.selected = false;
  }

  get isPositive() {
    return this.charge > 0;
  }

  get color() {
    return this.isPositive ? "#f5c46b" : "#29c5ff";
  }

  get glowColor() {
    return this.isPositive ? "rgba(245, 196, 107, 0.55)" : "rgba(41, 197, 255, 0.55)";
  }

  getScreenPosition(width, height) {
    const bobY = Math.sin(this.time * 1.8 + this.driftPhase) * 6;
    const swayX = Math.cos(this.time * 1.1 + this.driftPhase) * 4;
    return {
      x: this.x * width + swayX,
      y: this.y * height + bobY,
    };
  }

  contains(px, py, width, height, padding = 14) {
    const pos = this.getScreenPosition(width, height);
    const dx = px - pos.x;
    const dy = py - pos.y;
    const hitRadius = this.radius + padding;
    return dx * dx + dy * dy <= hitRadius * hitRadius;
  }

  update(dt) {
    this.time += dt;
  }

  draw(ctx, width, height) {
    const { x, y } = this.getScreenPosition(width, height);
    const pulse = 1 + Math.sin(this.time * 3.2 + this.driftPhase) * 0.1;

    ctx.save();

    // Outer radial glow
    const halo = ctx.createRadialGradient(x, y, this.radius * 0.2, x, y, this.radius * 2.8 * pulse);
    halo.addColorStop(0, this.glowColor);
    halo.addColorStop(0.45, this.isPositive ? "rgba(245, 196, 107, 0.18)" : "rgba(41, 197, 255, 0.18)");
    halo.addColorStop(1, "rgba(3, 4, 10, 0)");

    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, this.radius * 2.8 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Selection indicator reticle
    if (this.selected) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.time * 1.1);
      ctx.strokeStyle = "#f8faff";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Node core
    const core = ctx.createRadialGradient(x - 3, y - 3, 2, x, y, this.radius);
    core.addColorStop(0, "#f8faff");
    core.addColorStop(0.45, this.color);
    core.addColorStop(1, this.isPositive ? "#9a6318" : "#0b5e8a");

    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Rim ring
    ctx.strokeStyle = this.selected ? "#f8faff" : this.color;
    ctx.lineWidth = this.selected ? 2 : 1.2;
    ctx.beginPath();
    ctx.arc(x, y, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Polarity glyph (+ or -)
    ctx.strokeStyle = "#04050c";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x + 5, y);
    if (this.isPositive) {
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
    }
    ctx.stroke();

    ctx.restore();
  }
}

export class NodeManager {
  constructor() {
    this.nodes = [
      new ChargedNode({ id: "pos-1", charge: 1, x: 0.3, y: 0.32, driftPhase: 0 }),
      new ChargedNode({ id: "neg-1", charge: -1, x: 0.7, y: 0.32, driftPhase: 2.1 }),
      new ChargedNode({ id: "neg-2", charge: -1, x: 0.36, y: 0.58, driftPhase: 4.0 }),
      new ChargedNode({ id: "pos-2", charge: 1, x: 0.64, y: 0.58, driftPhase: 5.2 }),
    ];
    this.nodes[0].selected = true;
    this.draggingNode = null;
  }

  getSelected() {
    return this.nodes.find((n) => n.selected) || null;
  }

  selectAt(px, py, width, height) {
    let hit = null;
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      if (this.nodes[i].contains(px, py, width, height)) {
        hit = this.nodes[i];
        break;
      }
    }
    if (hit) {
      for (const n of this.nodes) {
        n.selected = n === hit;
      }
      this.draggingNode = hit;
    }
    return hit;
  }

  dragTo(px, py, width, height) {
    if (!this.draggingNode) return false;
    this.draggingNode.x = Math.max(0.08, Math.min(0.92, px / Math.max(1, width)));
    this.draggingNode.y = Math.max(0.16, Math.min(0.82, py / Math.max(1, height)));
    return true;
  }

  releaseDrag() {
    this.draggingNode = null;
  }

  update(dt) {
    for (const node of this.nodes) {
      node.update(dt);
    }
  }

  draw(ctx, width, height) {
    for (const node of this.nodes) {
      node.draw(ctx, width, height);
    }
  }
}
