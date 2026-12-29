import { RiverEnvironment } from './environment.js';
import { InputHandler } from './input.js';
import { Boat } from './boat.js';

/**
 * Core Game class managing the requestAnimationFrame loop,
 * delta-time calculation, update logic, and rendering.
 */
export class Game {
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
    this.ctx = canvasManager.ctx;
    this.isRunning = false;
    this.lastTimestamp = 0;
    this.rafId = null;

    this.environment = new RiverEnvironment();
    this.input = new InputHandler();
    this.boat = new Boat(
      canvasManager.width * 0.36,
      canvasManager.height * 0.72
    );

    this.loop = this.loop.bind(this);
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  loop(timestamp) {
    if (!this.isRunning) return;

    // Clamp delta time (in seconds) to avoid huge jumps when switching tabs
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(rawDt, 0.1);
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  }

  update(dt) {
    const { width, height } = this.canvasManager;
    this.environment.update(dt);
    const current = this.environment.getCurrentAt(this.boat.x, this.boat.y, width, height);
    this.boat.update(dt, this.input, width, height, current);
  }

  render() {
    const { ctx, canvasManager } = this;
    const { width, height } = canvasManager;

    ctx.clearRect(0, 0, width, height);
    this.environment.render(ctx, width, height);
    this.boat.render(ctx);
  }
}
