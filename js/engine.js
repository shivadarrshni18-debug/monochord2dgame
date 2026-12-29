/**
 * Core game engine with requestAnimationFrame loop, clamped delta time,
 * smooth FPS tracking, and explicit game-state management.
 */
export const GameState = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  VICTORY: "victory",
});

export class GameEngine {
  /**
   * @param {object} options
   * @param {(dt: number, engine: GameEngine) => void} [options.onUpdate]
   * @param {(ctx: { dt: number, elapsed: number, state: string, fps: number }) => void} [options.onRender]
   * @param {(next: string, prev: string) => void} [options.onStateChange]
   * @param {number} [options.maxDelta=0.05] Maximum frame delta in seconds to prevent spiral jumps.
   */
  constructor({ onUpdate, onRender, onStateChange, maxDelta = 0.05 } = {}) {
    this.onUpdate = onUpdate || (() => {});
    this.onRender = onRender || (() => {});
    this.onStateChange = onStateChange || (() => {});
    this.maxDelta = maxDelta;

    this.state = GameState.MENU;
    this.running = false;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.fps = 60;
    this.#boundTick = this.#tick.bind(this);
  }

  #boundTick;

  getState() {
    return this.state;
  }

  is(state) {
    return this.state === state;
  }

  setState(nextState) {
    if (!Object.values(GameState).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }
    if (nextState === this.state) return;

    const prevState = this.state;
    this.state = nextState;
    this.onStateChange(nextState, prevState);
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
    } else if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
    }
    return this.state;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.#boundTick);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  #tick(now) {
    if (!this.running) return;

    const rawDt = Math.max(0, (now - this.lastTime) / 1000);
    const dt = Math.min(rawDt, this.maxDelta);
    this.lastTime = now;

    if (rawDt > 0) {
      const instantFps = 1 / rawDt;
      this.fps = this.fps * 0.9 + instantFps * 0.1;
    }

    if (this.state !== GameState.PAUSED) {
      this.elapsed += dt;
      this.onUpdate(dt, this);
    }

    this.onRender({
      dt,
      elapsed: this.elapsed,
      state: this.state,
      fps: this.fps,
    });

    this.rafId = requestAnimationFrame(this.#boundTick);
  }
}
