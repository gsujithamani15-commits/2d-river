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

    // Example state for verifying the loop
    this.elapsedTime = 0;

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
    this.elapsedTime += dt;
  }

  render() {
    const { ctx, canvasManager } = this;
    const { width, height } = canvasManager;

    ctx.clearRect(0, 0, width, height);

    // Background river water placeholder
    ctx.fillStyle = '#133b5c';
    ctx.fillRect(0, 0, width, height);

    // Subtle animated wave indicator to verify the loop is running
    const waveY = height / 2 + Math.sin(this.elapsedTime * 2) * 20;
    ctx.fillStyle = '#1e5f74';
    ctx.beginPath();
    ctx.arc(width / 2, waveY, 24, 0, Math.PI * 2);
    ctx.fill();
  }
}
