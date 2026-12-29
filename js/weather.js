/**
 * Dynamic weather system cycling smoothly between:
 * Sunny (sunlight), Cloudy (drifting clouds), Rainy (rain streaks), and Foggy (mist).
 */
export class WeatherSystem {
  constructor() {
    this.states = ['sunny', 'cloudy', 'rainy', 'foggy'];
    this.stateIndex = 0;
    this.stateTimer = 0;
    this.stateDuration = 18; // seconds per weather phase

    this.sunIntensity = 1;
    this.cloudIntensity = 0.25;
    this.rainIntensity = 0;
    this.fogIntensity = 0;

    this.clouds = Array.from({ length: 6 }, (_, i) => ({
      x: (i / 6) * 1.2,
      y: 0.08 + (i % 3) * 0.22,
      scale: 0.7 + (i % 3) * 0.25,
      speed: 0.015 + (i % 2) * 0.008,
    }));

    this.raindrops = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 12 + Math.random() * 14,
      speed: 0.65 + Math.random() * 0.35,
    }));
  }

  update(dt) {
    this.stateTimer += dt;
    if (this.stateTimer >= this.stateDuration) {
      this.stateTimer = 0;
      this.stateIndex = (this.stateIndex + 1) % this.states.length;
    }

    const current = this.states[this.stateIndex];
    const targetSun = current === 'sunny' ? 1 : 0;
    const targetCloud = current === 'cloudy' ? 0.85 : current === 'rainy' ? 0.7 : 0.25;
    const targetRain = current === 'rainy' ? 1 : 0;
    const targetFog = current === 'foggy' ? 1 : 0;

    const lerp = Math.min(1, dt * 0.8);
    this.sunIntensity += (targetSun - this.sunIntensity) * lerp;
    this.cloudIntensity += (targetCloud - this.cloudIntensity) * lerp;
    this.rainIntensity += (targetRain - this.rainIntensity) * lerp;
    this.fogIntensity += (targetFog - this.fogIntensity) * lerp;

    for (const c of this.clouds) {
      c.x = (c.x + c.speed * dt) % 1.3;
    }

    if (this.rainIntensity > 0.02) {
      for (const r of this.raindrops) {
        r.y += r.speed * dt;
        r.x -= r.speed * 0.18 * dt;
        if (r.y > 1) {
          r.y = -0.05;
          r.x = Math.random();
        }
        if (r.x < 0) r.x += 1;
      }
    }
  }

  render(ctx, width, height) {
    // 1. Sunlight glow
    if (this.sunIntensity > 0.02) {
      const grad = ctx.createRadialGradient(
        width * 0.85, height * 0.1, 20,
        width * 0.85, height * 0.1, Math.max(width, height) * 0.75
      );
      grad.addColorStop(0, `rgba(254, 240, 138, ${0.22 * this.sunIntensity})`);
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Drifting clouds
    if (this.cloudIntensity > 0.02) {
      ctx.save();
      ctx.fillStyle = `rgba(241, 245, 249, ${0.28 * this.cloudIntensity})`;
      for (const c of this.clouds) {
        const cx = (c.x - 0.15) * width;
        const cy = c.y * height;
        const s = c.scale * 45;
        ctx.beginPath();
        ctx.arc(cx, cy, s, 0, Math.PI * 2);
        ctx.arc(cx + s * 0.8, cy - s * 0.2, s * 0.75, 0, Math.PI * 2);
        ctx.arc(cx - s * 0.7, cy + s * 0.1, s * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Rain streaks
    if (this.rainIntensity > 0.02) {
      ctx.save();
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.55 * this.rainIntensity})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const r of this.raindrops) {
        const rx = r.x * width;
        const ry = r.y * height;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - r.len * 0.2, ry + r.len);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Fog / mist overlay
    if (this.fogIntensity > 0.02) {
      const fogGrad = ctx.createLinearGradient(0, 0, 0, height);
      fogGrad.addColorStop(0, `rgba(226, 232, 240, ${0.38 * this.fogIntensity})`);
      fogGrad.addColorStop(0.5, `rgba(203, 213, 225, ${0.24 * this.fogIntensity})`);
      fogGrad.addColorStop(1, `rgba(226, 232, 240, ${0.35 * this.fogIntensity})`);
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
