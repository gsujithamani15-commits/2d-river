/**
 * Manages visual effects:
 * - Water splash particles & collision impact rings
 * - Floating score text popups
 * - Victory confetti particles
 */
export class EffectsManager {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.floatingTexts = [];
  }

  clear() {
    this.particles = [];
    this.rings = [];
    this.floatingTexts = [];
  }

  spawnSplash(x, y, count = 4, color = 'rgba(224, 242, 254, 0.85)') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.4 + Math.random() * 0.3,
        maxLife: 0.7,
        size: 2 + Math.random() * 2.5,
        color,
      });
    }
  }

  spawnCollisionEffect(x, y) {
    this.spawnSplash(x, y, 10, 'rgba(255, 255, 255, 0.9)');
    this.rings.push({
      x,
      y,
      radius: 10,
      maxRadius: 38,
      life: 0.35,
      maxLife: 0.35,
    });
  }

  spawnFloatingText(x, y, text, color = '#fde047') {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      maxLife: 1.0,
    });
  }

  spawnVictoryConfetti(width, height) {
    const colors = ['#facc15', '#34d399', '#38bdf8', '#f472b6', '#a78bfa'];
    for (let i = 0; i < 60; i++) {
      this.particles.push({
        x: Math.random() * width,
        y: height * 0.25 + Math.random() * height * 0.25,
        vx: (Math.random() - 0.5) * 180,
        vy: -80 - Math.random() * 140,
        gravity: 220,
        life: 2.2 + Math.random() * 1.2,
        maxLife: 3.4,
        size: 3 + Math.random() * 3,
        color: colors[i % colors.length],
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.gravity) p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const progress = 1 - r.life / r.maxLife;
      r.radius = 10 + (r.maxRadius - 10) * progress;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y -= 32 * dt;
    }
  }

  render(ctx) {
    // Impact rings
    for (const r of this.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Splash & confetti particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score text
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }
}
