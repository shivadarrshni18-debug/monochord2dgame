/**
 * Unified keyboard (WASD + Arrow keys), mouse drag, and mobile touch controls
 * using Pointer Events and frame-rate-independent key polling.
 */
export class Controls {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} callbacks
   * @param {() => boolean} callbacks.isActive
   * @param {(ratio: number) => void} callbacks.onRatioChange
   * @param {() => number} callbacks.getRatio
   * @param {(strength?: number) => void} callbacks.onPluck
   */
  constructor(canvas, { isActive, onRatioChange, getRatio, onPluck }) {
    this.canvas = canvas;
    this.isActive = isActive;
    this.onRatioChange = onRatioChange;
    this.getRatio = getRatio;
    this.onPluck = onPluck;

    this.keys = new Set();
    this.dragging = false;
    this.dragMoved = false;
    this.activePointerId = null;

    this.#bindEvents();
  }

  #bindEvents() {
    window.addEventListener("keydown", (e) => {
      const code = e.code;
      if (
        code === "ArrowLeft" ||
        code === "ArrowRight" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "Space"
      ) {
        if (this.isActive()) e.preventDefault();
      }

      this.keys.add(code);

      if (!this.isActive() || e.repeat) return;

      if (code === "KeyW" || code === "ArrowUp") {
        this.onPluck(28);
      } else if (code === "KeyS" || code === "ArrowDown" || code === "Space") {
        this.onPluck(20);
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.dragging = false;
      this.activePointerId = null;
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      if (!this.isActive()) return;
      this.dragging = true;
      this.dragMoved = false;
      this.activePointerId = e.pointerId;
      this.canvas.setPointerCapture?.(e.pointerId);
      this.#updateRatioFromPointer(e.clientX);
    });

    this.canvas.addEventListener("pointermove", (e) => {
      if (!this.dragging || e.pointerId !== this.activePointerId || !this.isActive()) return;
      this.dragMoved = true;
      this.#updateRatioFromPointer(e.clientX);
    });

    const endPointer = (e) => {
      if (!this.dragging || e.pointerId !== this.activePointerId) return;
      this.dragging = false;
      this.activePointerId = null;
      this.canvas.releasePointerCapture?.(e.pointerId);
      if (this.isActive()) {
        this.onPluck(this.dragMoved ? 18 : 22);
      }
    };

    this.canvas.addEventListener("pointerup", endPointer);
    this.canvas.addEventListener("pointercancel", endPointer);
  }

  #updateRatioFromPointer(clientX) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const startX = rect.width * 0.12;
    const endX = rect.width * 0.88;
    const rawRatio = (x - startX) / Math.max(1, endX - startX);
    const clamped = Math.max(0.25, Math.min(1, rawRatio));
    this.onRatioChange(clamped);
  }

  update(dt) {
    if (!this.isActive()) return;

    const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
    const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");

    if (left !== right) {
      const speed = 0.45; // ratio units per second
      const dir = right ? 1 : -1;
      const next = Math.max(0.25, Math.min(1, this.getRatio() + dir * speed * dt));
      this.onRatioChange(next);
    }
  }
}
