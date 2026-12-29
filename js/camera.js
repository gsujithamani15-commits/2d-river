/**
 * 2D Camera with smooth target following and optional world-bounds clamping.
 */
export class Camera {
  constructor(width, height) {
    this.x = 0;
    this.y = 0;
    this.width = width;
    this.height = height;
    this.smoothing = 6.0;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  follow(targetX, targetY, dt, worldWidth = null, worldHeight = null) {
    const desiredX = targetX - this.width / 2;
    const desiredY = targetY - this.height / 2;

    const factor = 1 - Math.exp(-this.smoothing * dt);
    this.x += (desiredX - this.x) * factor;
    this.y += (desiredY - this.y) * factor;

    if (worldWidth !== null) {
      const maxX = Math.max(0, worldWidth - this.width);
      this.x = Math.max(0, Math.min(this.x, maxX));
    }

    if (worldHeight !== null) {
      const maxY = Math.max(0, worldHeight - this.height);
      this.y = Math.max(0, Math.min(this.y, maxY));
    }
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(-Math.round(this.x), -Math.round(this.y));
  }

  restore(ctx) {
    ctx.restore();
  }
}
