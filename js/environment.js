/**
 * Renders and animates the 2D river environment:
 * - Meandering green riverbanks with layered shoreline
 * - Animated flowing water, ripples, and sparkles
 * - Mid-river island with vegetation
 * - Trees, rocks, reeds, lily pads, and bank decorations
 */
export class RiverEnvironment {
  constructor() {
    this.time = 0;

    // Normalized riverbanks & island parameters
    this.bankSamples = 48;

    // Pre-seeded decorative elements (normalized 0..1 coordinates)
    this.waterLines = Array.from({ length: 28 }, (_, i) => ({
      offsetY: (i / 28),
      lane: 0.25 + ((i * 37) % 50) / 100, // across river width
      length: 0.04 + ((i * 19) % 7) * 0.01,
      speed: 0.08 + ((i * 13) % 5) * 0.02,
      alpha: 0.14 + ((i * 23) % 4) * 0.04,
    }));

    this.sparkles = Array.from({ length: 22 }, (_, i) => ({
      xFactor: 0.22 + ((i * 41) % 56) / 100,
      yFactor: (i * 29 % 100) / 100,
      phase: i * 1.3,
      speed: 0.05 + (i % 4) * 0.015,
      size: 1.5 + (i % 3) * 0.8,
    }));

    this.trees = [
      // Left bank trees
      { side: 'left', y: 0.08, offset: 0.06, scale: 1.05, variant: 0 },
      { side: 'left', y: 0.19, offset: 0.12, scale: 0.85, variant: 1 },
      { side: 'left', y: 0.33, offset: 0.05, scale: 1.15, variant: 2 },
      { side: 'left', y: 0.48, offset: 0.11, scale: 0.95, variant: 0 },
      { side: 'left', y: 0.64, offset: 0.06, scale: 1.1, variant: 1 },
      { side: 'left', y: 0.79, offset: 0.13, scale: 0.9, variant: 2 },
      { side: 'left', y: 0.92, offset: 0.07, scale: 1.0, variant: 0 },
      // Right bank trees
      { side: 'right', y: 0.11, offset: 0.08, scale: 0.95, variant: 1 },
      { side: 'right', y: 0.25, offset: 0.05, scale: 1.15, variant: 0 },
      { side: 'right', y: 0.41, offset: 0.12, scale: 0.85, variant: 2 },
      { side: 'right', y: 0.56, offset: 0.06, scale: 1.1, variant: 1 },
      { side: 'right', y: 0.71, offset: 0.1, scale: 0.95, variant: 0 },
      { side: 'right', y: 0.86, offset: 0.06, scale: 1.05, variant: 2 },
    ];

    this.island = null;
    this.fallenLogs = [];
    this.dynamicLogs = [];
    this.rocks = [];
    this.secretPassages = [];
    this.collectibles = [];
    this.destination = { x: 0.5, y: 0.1, radius: 28 };

    this.initDecorations();
    this.setLevel(1);
  }

  initDecorations() {
    this.reeds = [

  /**
   * Configures the two-step river layout:
   * - Level 1: Simple static rocks & logs to teach steering and obstacle avoidance.
   * - Level 2: Adds the mid-river island and tighter channels.
   */
  setLevel(level) {
    this.level = level;

    if (level === 1) {
      this.island = null;
      this.rocks = [
        { x: 0.42, y: 0.52, rx: 18, ry: 12, inWater: true },
        { x: 0.60, y: 0.34, rx: 18, ry: 12, inWater: true },
      ];
      this.fallenLogs = [
        { x1: 0.32, y1: 0.25, x2: 0.44, y2: 0.28, radius: 9 },
      ];
      this.dynamicLogs = [
        { x: 0.50, y: 0.18, length: 0.08, radius: 8, speed: 0.045, angle: 0.15 },
      ];
      this.secretPassages = [
        { x: 0.26, y: 0.45, radius: 26, discovered: false, bonus: 300 },
      ];
      this.collectibles = [
        { type: 'coin', x: 0.46, y: 0.62, radius: 10, points: 50, collected: false },
        { type: 'coin', x: 0.55, y: 0.45, radius: 10, points: 50, collected: false },
        { type: 'star', x: 0.48, y: 0.24, radius: 13, points: 150, collected: false },
        { type: 'star', x: 0.72, y: 0.72, radius: 13, points: 200, collected: false, hidden: true },
        { type: 'artifact', x: 0.62, y: 0.58, radius: 14, points: 250, collected: false },
        { type: 'treasure', x: 0.26, y: 0.45, radius: 14, points: 250, collected: false },
      ];
      this.destination = { x: 0.50, y: 0.10, radius: 28 };
    } else {
      this.island = {
        x: 0.51,
        y: 0.52,
        rxFactor: 0.085,
        ryFactor: 0.13,
      };
      this.rocks = [
        { x: 0.30, y: 0.28, rx: 16, ry: 11, inWater: true },
        { x: 0.72, y: 0.38, rx: 18, ry: 12, inWater: true },
        { x: 0.32, y: 0.70, rx: 15, ry: 10, inWater: true },
        { x: 0.69, y: 0.79, rx: 19, ry: 13, inWater: true },
        // Precision slalom rocks near upper channel
        { x: 0.42, y: 0.21, rx: 14, ry: 10, inWater: true },
        { x: 0.58, y: 0.21, rx: 14, ry: 10, inWater: true },
      ];
      this.fallenLogs = [
        { x1: 0.28, y1: 0.42, x2: 0.38, y2: 0.45, radius: 9 },
        { x1: 0.61, y1: 0.26, x2: 0.71, y2: 0.23, radius: 9 },
        { x1: 0.34, y1: 0.58, x2: 0.42, y2: 0.56, radius: 8 },
      ];
      this.dynamicLogs = [
        { x: 0.37, y: 0.15, length: 0.07, radius: 8, speed: 0.065, angle: -0.2 },
        { x: 0.63, y: 0.45, length: 0.08, radius: 8, speed: 0.055, angle: 0.25 },
      ];
      this.secretPassages = [
        { x: 0.72, y: 0.55, radius: 26, discovered: false, bonus: 300 },
      ];
      this.collectibles = [
        { type: 'coin', x: 0.36, y: 0.60, radius: 10, points: 50, collected: false },
        { type: 'coin', x: 0.64, y: 0.66, radius: 10, points: 50, collected: false },
        { type: 'star', x: 0.36, y: 0.36, radius: 13, points: 150, collected: false },
        { type: 'star', x: 0.64, y: 0.34, radius: 13, points: 150, collected: false },
        { type: 'star', x: 0.25, y: 0.62, radius: 13, points: 200, collected: false, hidden: true },
        { type: 'artifact', x: 0.36, y: 0.25, radius: 14, points: 250, collected: false },
        { type: 'treasure', x: 0.72, y: 0.55, radius: 14, points: 250, collected: false },
        { type: 'treasure', x: 0.50, y: 0.35, radius: 14, points: 300, collected: false },
      ];
      this.destination = { x: 0.50, y: 0.10, radius: 28 };
    }
  }
      { side: 'left', y: 0.15, count: 5 },
      { side: 'left', y: 0.39, count: 6 },
      { side: 'left', y: 0.68, count: 5 },
      { side: 'left', y: 0.87, count: 4 },
      { side: 'right', y: 0.18, count: 5 },
      { side: 'right', y: 0.49, count: 6 },
      { side: 'right', y: 0.75, count: 5 },
    ];

    this.lilyPads = [
      { x: 0.29, y: 0.31, r: 9, angle: 0.4, hasFlower: true },
      { x: 0.31, y: 0.33, r: 7, angle: 1.8, hasFlower: false },
      { x: 0.71, y: 0.64, r: 10, angle: 2.5, hasFlower: true },
      { x: 0.69, y: 0.66, r: 7, angle: 0.9, hasFlower: false },
    ];

    this.flowerPatches = [
      { side: 'left', y: 0.14, offset: 0.04, color: '#fde047' },
      { side: 'left', y: 0.29, offset: 0.08, color: '#f9a8d4' },
      { side: 'left', y: 0.55, offset: 0.05, color: '#ffffff' },
      { side: 'left', y: 0.84, offset: 0.07, color: '#fde047' },
      { side: 'right', y: 0.21, offset: 0.06, color: '#ffffff' },
      { side: 'right', y: 0.45, offset: 0.04, color: '#fde047' },
      { side: 'right', y: 0.67, offset: 0.08, color: '#f9a8d4' },
      { side: 'right', y: 0.91, offset: 0.05, color: '#ffffff' },
    ];

    this.leaves = Array.from({ length: 14 }, (_, i) => ({
      xFactor: 0.18 + ((i * 31) % 64) / 100,
      yFactor: (i * 17 % 100) / 100,
      speed: 0.04 + (i % 3) * 0.015,
      rot: i * 0.9,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.8,
      color: i % 3 === 0 ? '#84cc16' : i % 3 === 1 ? '#f59e0b' : '#4ade80',
    }));

    this.fish = [
      { x: 0.44, y: 0.65, phase: 0, speed: 0.03 },
      { x: 0.58, y: 0.40, phase: 2.1, speed: 0.025 },
      { x: 0.48, y: 0.82, phase: 4.2, speed: 0.035 },
    ];

    this.birds = [
      { x: 0.2, y: 0.3, speedX: 0.06, speedY: -0.02, phase: 0 },
      { x: 0.8, y: 0.65, speedX: -0.05, speedY: -0.015, phase: 1.7 },
    ];
  }

  update(dt) {
    this.time += dt;

    // Move dynamic drifting logs downstream and wrap around
    for (const dlog of this.dynamicLogs) {
      dlog.y += dlog.speed * dt;
      if (dlog.y > 1.08) {
        dlog.y = -0.08;
      }
    }

    // Drift floating leaves downstream
    for (const leaf of this.leaves) {
      leaf.yFactor = (leaf.yFactor + leaf.speed * dt) % 1;
      leaf.rot += leaf.rotSpeed * dt;
    }

    // Animate flying birds across the river
    for (const bird of this.birds) {
      bird.x = (bird.x + bird.speedX * dt + 1.2) % 1.2 - 0.1;
      bird.y = (bird.y + bird.speedY * dt + 1.2) % 1.2 - 0.1;
    }
  }

  /**
   * Computes left and right bank X positions at a given normalized Y (0..1).
   */
  getBankEdges(ny, width) {
    const center = width * (0.5 + Math.sin(ny * Math.PI * 2.2) * 0.055);
    const halfRiver = width * (0.25 + Math.cos(ny * Math.PI * 1.6) * 0.025);
    return {
      left: center - halfRiver,
      right: center + halfRiver,
      center,
    };
  }

  /**
   * Returns the river current velocity vector { vx, vy } at (x, y).
   * Current flows downstream (+Y), follows the river's curve,
   * and includes changing water direction & turbulence (stronger in Level 2).
   */
  getCurrentAt(x, y, width, height) {
    const ny = Math.max(0, Math.min(1, y / height));
    const { left, right, center } = this.getBankEdges(ny, width);
    const halfWidth = (right - left) * 0.5;

    // Normalized distance from river center (-1..1), clamped
    const distNorm = Math.min(1, Math.abs(x - center) / Math.max(1, halfWidth));
    // Parabolic flow profile: strongest at center, weaker near banks
    const profile = Math.max(0.25, 1 - distNorm * distNorm * 0.75);

    // Approximate centerline slope dCenter/dy for natural bend flow
    const dCenterDy = (Math.cos(ny * Math.PI * 2.2) * 0.055 * Math.PI * 2.2 * width) / Math.max(1, height);

    const levelMultiplier = this.level === 2 ? 1.65 : 1.15;
    const baseSpeed = 62 * profile * levelMultiplier;

    // Changing water direction & turbulence eddies
    const turbStrength = this.level === 2 ? 36 : 16;
    const turbX = Math.sin(this.time * 1.9 + ny * 10 + (x / Math.max(1, width)) * 6) * turbStrength;
    const turbY = Math.cos(this.time * 1.4 + ny * 8) * (turbStrength * 0.35);

    return {
      vx: dCenterDy * baseSpeed + turbX,
      vy: baseSpeed + turbY,
    };
  }

  render(ctx, width, height) {
    this.drawWater(ctx, width, height);
    this.drawWaterCurrents(ctx, width, height);
    this.drawFish(ctx, width, height);
    this.drawFloatingLeaves(ctx, width, height);
    this.drawRiverbanks(ctx, width, height);
    this.drawCaves(ctx, width, height);
    this.drawWaterfall(ctx, width, height);
    this.drawSecretPassages(ctx, width, height);
    if (this.island) {
      this.drawIsland(ctx, width, height);
    }
    this.drawDestination(ctx, width, height, this.destinationUnlocked);
    this.drawCollectibles(ctx, width, height);
    this.drawFallenLogs(ctx, width, height);
    this.drawDynamicLogs(ctx, width, height);
    this.drawLilyPads(ctx, width, height);
    this.drawRocks(ctx, width, height);
    this.drawReeds(ctx, width, height);
    this.drawFlowers(ctx, width, height);
    this.drawTrees(ctx, width, height);
    this.drawBridge(ctx, width, height);
    this.drawBirds(ctx, width, height);
  }

  drawWater(ctx, width, height) {
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0.15, '#1b6ca8');
    grad.addColorStop(0.35, '#1e81b0');
    grad.addColorStop(0.5, '#2596be');
    grad.addColorStop(0.65, '#1e81b0');
    grad.addColorStop(0.85, '#1b6ca8');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  drawWaterCurrents(ctx, width, height) {
    ctx.save();
    ctx.lineCap = 'round';

    // Flowing current streaks
    for (const line of this.waterLines) {
      const ny = (line.offsetY + this.time * line.speed) % 1.15 - 0.075;
      const { left, right } = this.getBankEdges(Math.max(0, Math.min(1, ny)), width);
      const x = left + (right - left) * line.lane;
      const y = ny * height;
      const len = line.length * height;

      ctx.strokeStyle = `rgba(186, 230, 253, ${line.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.sin(this.time * 2 + line.lane * 10) * 4, y + len * 0.5, x, y + len);
      ctx.stroke();
    }

    // Shimmering water sparkles
    for (const s of this.sparkles) {
      const ny = (s.yFactor + this.time * s.speed) % 1;
      const { left, right } = this.getBankEdges(ny, width);
      const x = left + (right - left) * s.xFactor;
      const y = ny * height;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 3 + s.phase));

      ctx.fillStyle = `rgba(224, 242, 254, ${twinkle * 0.65})`;
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawDestination(ctx, width, height, unlocked = false) {
    const dx = this.destination.x * width;
    const dy = this.destination.y * height;
    const r = this.destination.radius;
    const pulse = unlocked ? 1 + Math.sin(this.time * 3.5) * 0.1 : 1;

    ctx.save();
    ctx.translate(dx, dy);

    // Finish line banner across the channel
    ctx.strokeStyle = unlocked ? 'rgba(255, 255, 255, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(-r * 2.2, 0);
    ctx.lineTo(r * 2.2, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer pulsing beacon ring
    ctx.strokeStyle = unlocked ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Inner finish zone
    ctx.fillStyle = unlocked ? 'rgba(16, 185, 129, 0.28)' : 'rgba(100, 116, 139, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Center flag / lock indicator
    ctx.fillStyle = unlocked ? '#34d399' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    if (!unlocked) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', 0, r + 14);
    }

    ctx.restore();
  }

  /**
   * Checks if the boat collected any coins, stars, or treasures.
   * Returns total points awarded this frame.
   */
  checkCollectibles(boatX, boatY, width, height) {
    let pointsAwarded = 0;
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height;
      if (Math.hypot(boatX - ix, boatY - iy) < item.radius + 16) {
        item.collected = true;
        pointsAwarded += item.points;
      }
    }
    return pointsAwarded;
  }

  drawCollectibles(ctx, width, height) {
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height + Math.sin(this.time * 3 + item.x * 10) * 3;

      ctx.save();
      ctx.translate(ix, iy);

      if (item.type === 'coin') {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-2, -2, item.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'star') {
        ctx.rotate(this.time * 1.2);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? item.radius : item.radius * 0.48;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'artifact') {
        // Golden River Artifact (glowing diamond relic)
        ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, item.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -item.radius);
        ctx.lineTo(item.radius * 0.75, 0);
        ctx.lineTo(0, item.radius);
        ctx.lineTo(-item.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'treasure') {
        // Treasure chest
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -9, 24, 18, 4);
        ctx.fill();
        ctx.stroke();

        // Gold trim & lock
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-12, -2, 24, 4);
        ctx.fillRect(-3, -4, 6, 7);
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Checks if the boat entered any undiscovered secret passage.
   * Returns total bonus points awarded this frame.
   */
  checkSecretPassages(boatX, boatY, width, height) {
    let bonusAwarded = 0;
    for (const passage of this.secretPassages) {
      if (passage.discovered) continue;
      const px = passage.x * width;
      const py = passage.y * height;
      if (Math.hypot(boatX - px, boatY - py) < passage.radius + 14) {
        passage.discovered = true;
        bonusAwarded += passage.bonus;
      }
    }
    return bonusAwarded;
  }

  drawSecretPassages(ctx, width, height) {
    for (const passage of this.secretPassages) {
      const px = passage.x * width;
      const py = passage.y * height;
      const r = passage.radius;

      ctx.save();
      ctx.translate(px, py);

      if (passage.discovered) {
        // Revealed glowing secret cove
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`+${passage.bonus}`, 0, -r - 6);
      } else {
        // Concealed behind overhanging foliage/reeds with a subtle shimmer
        const shimmer = 0.25 + 0.2 * Math.sin(this.time * 3);
        ctx.fillStyle = `rgba(253, 224, 71, ${shimmer})`;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Overhanging concealing bushes
        ctx.fillStyle = 'rgba(45, 106, 79, 0.88)';
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + 0.4;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * 12, Math.sin(angle) * 12, 13, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawRiverbanks(ctx, width, height) {
    const steps = this.bankSamples;

    // Helper to build a closed polygon for left or right bank
    const drawBankSide = (side, shoreWidth, grassColor, edgeColor) => {
      // Sandy/wet shoreline
      ctx.fillStyle = edgeColor;
      ctx.beginPath();
      if (side === 'left') {
        ctx.moveTo(0, 0);
        for (let i = 0; i <= steps; i++) {
          const ny = i / steps;
          const { left } = this.getBankEdges(ny, width);
          ctx.lineTo(left + shoreWidth, ny * height);
        }
        ctx.lineTo(0, height);
      } else {
        ctx.moveTo(width, 0);
        for (let i = 0; i <= steps; i++) {
          const ny = i / steps;
          const { right } = this.getBankEdges(ny, width);
          ctx.lineTo(right - shoreWidth, ny * height);
        }
        ctx.lineTo(width, height);
      }
      ctx.closePath();
      ctx.fill();

      // Lush green grass layer
      ctx.fillStyle = grassColor;
      ctx.beginPath();
      if (side === 'left') {
        ctx.moveTo(0, 0);
        for (let i = 0; i <= steps; i++) {
          const ny = i / steps;
          const { left } = this.getBankEdges(ny, width);
          ctx.lineTo(left, ny * height);
        }
        ctx.lineTo(0, height);
      } else {
        ctx.moveTo(width, 0);
        for (let i = 0; i <= steps; i++) {
          const ny = i / steps;
          const { right } = this.getBankEdges(ny, width);
          ctx.lineTo(right, ny * height);
        }
        ctx.lineTo(width, height);
      }
      ctx.closePath();
      ctx.fill();
    };

    const leftGrad = ctx.createLinearGradient(0, 0, width * 0.3, 0);
    leftGrad.addColorStop(0, '#2d6a4f');
    leftGrad.addColorStop(0.6, '#40916c');
    leftGrad.addColorStop(1, '#52b788');

    const rightGrad = ctx.createLinearGradient(width * 0.7, 0, width, 0);
    rightGrad.addColorStop(0, '#52b788');
    rightGrad.addColorStop(0.4, '#40916c');
    rightGrad.addColorStop(1, '#2d6a4f');

    drawBankSide('left', 10, leftGrad, '#d4a373');
    drawBankSide('right', 10, rightGrad, '#d4a373');
  }

  drawIsland(ctx, width, height) {
    const ix = width * this.island.x;
    const iy = height * this.island.y;
    const rx = Math.min(width, height) * this.island.rxFactor;
    const ry = Math.min(width, height) * this.island.ryFactor;

    ctx.save();
    ctx.translate(ix, iy);

    // Animated water ripple ring around the island
    const ripplePulse = 1 + Math.sin(this.time * 2.2) * 0.035;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, (rx + 12) * ripplePulse, (ry + 14) * ripplePulse, -0.1, 0, Math.PI * 2);
    ctx.stroke();

    // Sandy shore
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + 7, ry + 8, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Green island grass
    ctx.fillStyle = '#52b788';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Inner meadow highlight
    ctx.fillStyle = '#74c69d';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.12, -ry * 0.1, rx * 0.65, ry * 0.6, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Small island rock
    this.drawSingleRock(ctx, rx * 0.35, ry * 0.4, 10, 7, false);

    // Island trees
    this.drawSingleTree(ctx, -rx * 0.25, -ry * 0.2, 0.85, 0);
    this.drawSingleTree(ctx, rx * 0.22, ry * 0.05, 0.7, 1);

    ctx.restore();
  }

  drawDestination(ctx, width, height, unlocked = false) {
    const dx = this.destination.x * width;
    const dy = this.destination.y * height;
    const r = this.destination.radius;
    const pulse = unlocked ? 1 + Math.sin(this.time * 3.5) * 0.1 : 1;

    ctx.save();
    ctx.translate(dx, dy);

    // Finish line banner across the channel
    ctx.strokeStyle = unlocked ? 'rgba(255, 255, 255, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(-r * 2.2, 0);
    ctx.lineTo(r * 2.2, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer pulsing beacon ring
    ctx.strokeStyle = unlocked ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Inner finish zone
    ctx.fillStyle = unlocked ? 'rgba(16, 185, 129, 0.28)' : 'rgba(100, 116, 139, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Center flag / lock indicator
    ctx.fillStyle = unlocked ? '#34d399' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    if (!unlocked) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', 0, r + 14);
    }

    ctx.restore();
  }

  /**
   * Checks if the boat collected any coins, stars, or treasures.
   * Returns total points awarded this frame.
   */
  checkCollectibles(boatX, boatY, width, height) {
    let pointsAwarded = 0;
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height;
      if (Math.hypot(boatX - ix, boatY - iy) < item.radius + 16) {
        item.collected = true;
        pointsAwarded += item.points;
      }
    }
    return pointsAwarded;
  }

  drawCollectibles(ctx, width, height) {
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height + Math.sin(this.time * 3 + item.x * 10) * 3;

      ctx.save();
      ctx.translate(ix, iy);

      if (item.type === 'coin') {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-2, -2, item.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'star') {
        ctx.rotate(this.time * 1.2);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? item.radius : item.radius * 0.48;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'artifact') {
        // Golden River Artifact (glowing diamond relic)
        ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, item.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -item.radius);
        ctx.lineTo(item.radius * 0.75, 0);
        ctx.lineTo(0, item.radius);
        ctx.lineTo(-item.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'treasure') {
        // Treasure chest
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -9, 24, 18, 4);
        ctx.fill();
        ctx.stroke();

        // Gold trim & lock
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-12, -2, 24, 4);
        ctx.fillRect(-3, -4, 6, 7);
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Checks if the boat entered any undiscovered secret passage.
   * Returns total bonus points awarded this frame.
   */
  checkSecretPassages(boatX, boatY, width, height) {
    let bonusAwarded = 0;
    for (const passage of this.secretPassages) {
      if (passage.discovered) continue;
      const px = passage.x * width;
      const py = passage.y * height;
      if (Math.hypot(boatX - px, boatY - py) < passage.radius + 14) {
        passage.discovered = true;
        bonusAwarded += passage.bonus;
      }
    }
    return bonusAwarded;
  }

  drawSecretPassages(ctx, width, height) {
    for (const passage of this.secretPassages) {
      const px = passage.x * width;
      const py = passage.y * height;
      const r = passage.radius;

      ctx.save();
      ctx.translate(px, py);

      if (passage.discovered) {
        // Revealed glowing secret cove
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`+${passage.bonus}`, 0, -r - 6);
      } else {
        // Concealed behind overhanging foliage/reeds with a subtle shimmer
        const shimmer = 0.25 + 0.2 * Math.sin(this.time * 3);
        ctx.fillStyle = `rgba(253, 224, 71, ${shimmer})`;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Overhanging concealing bushes
        ctx.fillStyle = 'rgba(45, 106, 79, 0.88)';
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + 0.4;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * 12, Math.sin(angle) * 12, 13, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawFallenLogs(ctx, width, height) {
    for (const log of this.fallenLogs) {
      const x1 = log.x1 * width;
      const y1 = log.y1 * height;
      const x2 = log.x2 * width;
      const y2 = log.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      // Water ripple around log
      const ripple = 2 + Math.sin(this.time * 2 + x1) * 1.2;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-ripple, -log.radius - ripple, length + ripple * 2, (log.radius + ripple) * 2, log.radius + ripple);
      ctx.stroke();

      // Log shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.roundRect(2, -log.radius + 3, length, log.radius * 2, log.radius);
      ctx.fill();

      // Main wooden log
      ctx.fillStyle = '#6f4e37';
      ctx.strokeStyle = '#4a3222';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -log.radius, length, log.radius * 2, log.radius);
      ctx.fill();
      ctx.stroke();

      // Bark grain lines
      ctx.strokeStyle = '#8b5e3c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(length * 0.15, -log.radius * 0.35);
      ctx.lineTo(length * 0.75, -log.radius * 0.35);
      ctx.moveTo(length * 0.25, log.radius * 0.35);
      ctx.lineTo(length * 0.85, log.radius * 0.35);
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawLilyPads(ctx, width, height) {
    for (const pad of this.lilyPads) {
      const x = pad.x * width;
      const y = pad.y * height + Math.sin(this.time * 1.5 + pad.angle) * 2;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(pad.angle);

      ctx.fillStyle = '#2d6a4f';
      ctx.beginPath();
      ctx.arc(0, 0, pad.r, 0.25, Math.PI * 2 - 0.25);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      if (pad.hasFlower) {
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.arc(0, -1, pad.r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, -1, pad.r * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawRocks(ctx, width, height) {
    for (const rock of this.rocks) {
      const x = rock.x * width;
      const y = rock.y * height;
      this.drawSingleRock(ctx, x, y, rock.rx, rock.ry, rock.inWater);
    }
  }

  drawSingleRock(ctx, x, y, rx, ry, inWater) {
    ctx.save();
    ctx.translate(x, y);

    if (inWater) {
      const ripple = 1 + Math.sin(this.time * 2.5 + x) * 0.05;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.4)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 2, (rx + 5) * ripple, (ry + 4) * ripple, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.beginPath();
      ctx.ellipse(3, 4, rx, ry * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main rock body
    ctx.fillStyle = '#6c757d';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rock highlight
    ctx.fillStyle = '#adb5bd';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.25, -ry * 0.25, rx * 0.55, ry * 0.45, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawDestination(ctx, width, height, unlocked = false) {
    const dx = this.destination.x * width;
    const dy = this.destination.y * height;
    const r = this.destination.radius;
    const pulse = unlocked ? 1 + Math.sin(this.time * 3.5) * 0.1 : 1;

    ctx.save();
    ctx.translate(dx, dy);

    // Finish line banner across the channel
    ctx.strokeStyle = unlocked ? 'rgba(255, 255, 255, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(-r * 2.2, 0);
    ctx.lineTo(r * 2.2, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer pulsing beacon ring
    ctx.strokeStyle = unlocked ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Inner finish zone
    ctx.fillStyle = unlocked ? 'rgba(16, 185, 129, 0.28)' : 'rgba(100, 116, 139, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Center flag / lock indicator
    ctx.fillStyle = unlocked ? '#34d399' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    if (!unlocked) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', 0, r + 14);
    }

    ctx.restore();
  }

  /**
   * Checks if the boat collected any coins, stars, or treasures.
   * Returns total points awarded this frame.
   */
  checkCollectibles(boatX, boatY, width, height) {
    let pointsAwarded = 0;
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height;
      if (Math.hypot(boatX - ix, boatY - iy) < item.radius + 16) {
        item.collected = true;
        pointsAwarded += item.points;
      }
    }
    return pointsAwarded;
  }

  drawCollectibles(ctx, width, height) {
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height + Math.sin(this.time * 3 + item.x * 10) * 3;

      ctx.save();
      ctx.translate(ix, iy);

      if (item.type === 'coin') {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-2, -2, item.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'star') {
        ctx.rotate(this.time * 1.2);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? item.radius : item.radius * 0.48;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'artifact') {
        // Golden River Artifact (glowing diamond relic)
        ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, item.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -item.radius);
        ctx.lineTo(item.radius * 0.75, 0);
        ctx.lineTo(0, item.radius);
        ctx.lineTo(-item.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'treasure') {
        // Treasure chest
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -9, 24, 18, 4);
        ctx.fill();
        ctx.stroke();

        // Gold trim & lock
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-12, -2, 24, 4);
        ctx.fillRect(-3, -4, 6, 7);
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Checks if the boat entered any undiscovered secret passage.
   * Returns total bonus points awarded this frame.
   */
  checkSecretPassages(boatX, boatY, width, height) {
    let bonusAwarded = 0;
    for (const passage of this.secretPassages) {
      if (passage.discovered) continue;
      const px = passage.x * width;
      const py = passage.y * height;
      if (Math.hypot(boatX - px, boatY - py) < passage.radius + 14) {
        passage.discovered = true;
        bonusAwarded += passage.bonus;
      }
    }
    return bonusAwarded;
  }

  drawSecretPassages(ctx, width, height) {
    for (const passage of this.secretPassages) {
      const px = passage.x * width;
      const py = passage.y * height;
      const r = passage.radius;

      ctx.save();
      ctx.translate(px, py);

      if (passage.discovered) {
        // Revealed glowing secret cove
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`+${passage.bonus}`, 0, -r - 6);
      } else {
        // Concealed behind overhanging foliage/reeds with a subtle shimmer
        const shimmer = 0.25 + 0.2 * Math.sin(this.time * 3);
        ctx.fillStyle = `rgba(253, 224, 71, ${shimmer})`;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Overhanging concealing bushes
        ctx.fillStyle = 'rgba(45, 106, 79, 0.88)';
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + 0.4;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * 12, Math.sin(angle) * 12, 13, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawReeds(ctx, width, height) {
    ctx.save();
    for (const group of this.reeds) {
      const { left, right } = this.getBankEdges(group.y, width);
      const baseX = group.side === 'left' ? left - 4 : right + 4;
      const baseY = group.y * height;

      for (let i = 0; i < group.count; i++) {
        const sway = Math.sin(this.time * 2.2 + i + group.y * 10) * 3.5;
        const ox = (i - group.count / 2) * 5;
        const h = 18 + (i % 3) * 5;

        ctx.strokeStyle = '#2d6a4f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(baseX + ox, baseY);
        ctx.quadraticCurveTo(baseX + ox + sway * 0.5, baseY - h * 0.5, baseX + ox + sway, baseY - h);
        ctx.stroke();

        // Cattail head on every other reed
        if (i % 2 === 0) {
          ctx.fillStyle = '#7f4f24';
          ctx.beginPath();
          ctx.ellipse(baseX + ox + sway * 0.85, baseY - h + 4, 2.2, 5, 0.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  drawDestination(ctx, width, height, unlocked = false) {
    const dx = this.destination.x * width;
    const dy = this.destination.y * height;
    const r = this.destination.radius;
    const pulse = unlocked ? 1 + Math.sin(this.time * 3.5) * 0.1 : 1;

    ctx.save();
    ctx.translate(dx, dy);

    // Finish line banner across the channel
    ctx.strokeStyle = unlocked ? 'rgba(255, 255, 255, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(-r * 2.2, 0);
    ctx.lineTo(r * 2.2, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer pulsing beacon ring
    ctx.strokeStyle = unlocked ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Inner finish zone
    ctx.fillStyle = unlocked ? 'rgba(16, 185, 129, 0.28)' : 'rgba(100, 116, 139, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Center flag / lock indicator
    ctx.fillStyle = unlocked ? '#34d399' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    if (!unlocked) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', 0, r + 14);
    }

    ctx.restore();
  }

  /**
   * Checks if the boat collected any coins, stars, or treasures.
   * Returns total points awarded this frame.
   */
  checkCollectibles(boatX, boatY, width, height) {
    let pointsAwarded = 0;
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height;
      if (Math.hypot(boatX - ix, boatY - iy) < item.radius + 16) {
        item.collected = true;
        pointsAwarded += item.points;
      }
    }
    return pointsAwarded;
  }

  drawCollectibles(ctx, width, height) {
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height + Math.sin(this.time * 3 + item.x * 10) * 3;

      ctx.save();
      ctx.translate(ix, iy);

      if (item.type === 'coin') {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-2, -2, item.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'star') {
        ctx.rotate(this.time * 1.2);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? item.radius : item.radius * 0.48;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'artifact') {
        // Golden River Artifact (glowing diamond relic)
        ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, item.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -item.radius);
        ctx.lineTo(item.radius * 0.75, 0);
        ctx.lineTo(0, item.radius);
        ctx.lineTo(-item.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'treasure') {
        // Treasure chest
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -9, 24, 18, 4);
        ctx.fill();
        ctx.stroke();

        // Gold trim & lock
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-12, -2, 24, 4);
        ctx.fillRect(-3, -4, 6, 7);
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Checks if the boat entered any undiscovered secret passage.
   * Returns total bonus points awarded this frame.
   */
  checkSecretPassages(boatX, boatY, width, height) {
    let bonusAwarded = 0;
    for (const passage of this.secretPassages) {
      if (passage.discovered) continue;
      const px = passage.x * width;
      const py = passage.y * height;
      if (Math.hypot(boatX - px, boatY - py) < passage.radius + 14) {
        passage.discovered = true;
        bonusAwarded += passage.bonus;
      }
    }
    return bonusAwarded;
  }

  drawSecretPassages(ctx, width, height) {
    for (const passage of this.secretPassages) {
      const px = passage.x * width;
      const py = passage.y * height;
      const r = passage.radius;

      ctx.save();
      ctx.translate(px, py);

      if (passage.discovered) {
        // Revealed glowing secret cove
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`+${passage.bonus}`, 0, -r - 6);
      } else {
        // Concealed behind overhanging foliage/reeds with a subtle shimmer
        const shimmer = 0.25 + 0.2 * Math.sin(this.time * 3);
        ctx.fillStyle = `rgba(253, 224, 71, ${shimmer})`;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Overhanging concealing bushes
        ctx.fillStyle = 'rgba(45, 106, 79, 0.88)';
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + 0.4;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * 12, Math.sin(angle) * 12, 13, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawFlowers(ctx, width, height) {
    for (const patch of this.flowerPatches) {
      const { left, right } = this.getBankEdges(patch.y, width);
      const x = patch.side === 'left'
        ? left - patch.offset * width
        : right + patch.offset * width;
      const y = patch.y * height;

      ctx.fillStyle = patch.color;
      for (let i = 0; i < 4; i++) {
        const fx = x + Math.cos(i * 1.7) * 7;
        const fy = y + Math.sin(i * 1.7) * 5;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawTrees(ctx, width, height) {
    for (const tree of this.trees) {
      const { left, right } = this.getBankEdges(tree.y, width);
      const x = tree.side === 'left'
        ? left - tree.offset * width
        : right + tree.offset * width;
      const y = tree.y * height;

      this.drawSingleTree(ctx, x, y, tree.scale, tree.variant);
    }
  }

  drawSingleTree(ctx, x, y, scale, variant) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.beginPath();
    ctx.ellipse(4, 8, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(-4, -8, 8, 16);

    const palettes = [
      ['#1b4332', '#2d6a4f', '#40916c'],
      ['#2d6a4f', '#40916c', '#52b788'],
      ['#1e5631', '#38761d', '#6aa84f'],
    ];
    const [dark, mid, light] = palettes[variant % palettes.length];

    // Layered canopy
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(0, -18, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.arc(-5, -22, 15, 0, Math.PI * 2);
    ctx.arc(7, -20, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(-2, -26, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawDestination(ctx, width, height, unlocked = false) {
    const dx = this.destination.x * width;
    const dy = this.destination.y * height;
    const r = this.destination.radius;
    const pulse = unlocked ? 1 + Math.sin(this.time * 3.5) * 0.1 : 1;

    ctx.save();
    ctx.translate(dx, dy);

    // Finish line banner across the channel
    ctx.strokeStyle = unlocked ? 'rgba(255, 255, 255, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(-r * 2.2, 0);
    ctx.lineTo(r * 2.2, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer pulsing beacon ring
    ctx.strokeStyle = unlocked ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Inner finish zone
    ctx.fillStyle = unlocked ? 'rgba(16, 185, 129, 0.28)' : 'rgba(100, 116, 139, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Center flag / lock indicator
    ctx.fillStyle = unlocked ? '#34d399' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    if (!unlocked) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', 0, r + 14);
    }

    ctx.restore();
  }

  /**
   * Checks if the boat collected any coins, stars, or treasures.
   * Returns total points awarded this frame.
   */
  checkCollectibles(boatX, boatY, width, height) {
    let pointsAwarded = 0;
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height;
      if (Math.hypot(boatX - ix, boatY - iy) < item.radius + 16) {
        item.collected = true;
        pointsAwarded += item.points;
      }
    }
    return pointsAwarded;
  }

  drawCollectibles(ctx, width, height) {
    for (const item of this.collectibles) {
      if (item.collected) continue;
      const ix = item.x * width;
      const iy = item.y * height + Math.sin(this.time * 3 + item.x * 10) * 3;

      ctx.save();
      ctx.translate(ix, iy);

      if (item.type === 'coin') {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-2, -2, item.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'star') {
        ctx.rotate(this.time * 1.2);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? item.radius : item.radius * 0.48;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'artifact') {
        // Golden River Artifact (glowing diamond relic)
        ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, item.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -item.radius);
        ctx.lineTo(item.radius * 0.75, 0);
        ctx.lineTo(0, item.radius);
        ctx.lineTo(-item.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'treasure') {
        // Treasure chest
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -9, 24, 18, 4);
        ctx.fill();
        ctx.stroke();

        // Gold trim & lock
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-12, -2, 24, 4);
        ctx.fillRect(-3, -4, 6, 7);
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Checks if the boat entered any undiscovered secret passage.
   * Returns total bonus points awarded this frame.
   */
  checkSecretPassages(boatX, boatY, width, height) {
    let bonusAwarded = 0;
    for (const passage of this.secretPassages) {
      if (passage.discovered) continue;
      const px = passage.x * width;
      const py = passage.y * height;
      if (Math.hypot(boatX - px, boatY - py) < passage.radius + 14) {
        passage.discovered = true;
        bonusAwarded += passage.bonus;
      }
    }
    return bonusAwarded;
  }

  drawSecretPassages(ctx, width, height) {
    for (const passage of this.secretPassages) {
      const px = passage.x * width;
      const py = passage.y * height;
      const r = passage.radius;

      ctx.save();
      ctx.translate(px, py);

      if (passage.discovered) {
        // Revealed glowing secret cove
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`+${passage.bonus}`, 0, -r - 6);
      } else {
        // Concealed behind overhanging foliage/reeds with a subtle shimmer
        const shimmer = 0.25 + 0.2 * Math.sin(this.time * 3);
        ctx.fillStyle = `rgba(253, 224, 71, ${shimmer})`;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Overhanging concealing bushes
        ctx.fillStyle = 'rgba(45, 106, 79, 0.88)';
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + 0.4;
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * 12, Math.sin(angle) * 12, 13, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  /**
   * Returns segment endpoints for dynamic logs for collision detection.
   */
  getDynamicLogSegments(width, height) {
    return this.dynamicLogs.map((dlog) => {
      const cx = dlog.x * width;
      const cy = dlog.y * height;
      const halfLen = (dlog.length * width) * 0.5;
      const dx = Math.cos(dlog.angle) * halfLen;
      const dy = Math.sin(dlog.angle) * halfLen;
      return {
        x1: (cx - dx) / width,
        y1: (cy - dy) / height,
        x2: (cx + dx) / width,
        y2: (cy + dy) / height,
        radius: dlog.radius,
      };
    });
  }

  drawDynamicLogs(ctx, width, height) {
    const segments = this.getDynamicLogSegments(width, height);
    for (const seg of segments) {
      const x1 = seg.x1 * width;
      const y1 = seg.y1 * height;
      const x2 = seg.x2 * width;
      const y2 = seg.y2 * height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      ctx.fillStyle = '#854d0e';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -seg.radius, length, seg.radius * 2, seg.radius);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawWaterfall(ctx, width, height) {
    const ny = 0.16;
    const { right } = this.getBankEdges(ny, width);
    const wx = right + 14;
    const wy = ny * height;

    ctx.save();
    ctx.translate(wx, wy);

    ctx.fillStyle = '#495057';
    ctx.beginPath();
    ctx.roundRect(10, -24, 34, 48, 8);
    ctx.fill();

    const grad = ctx.createLinearGradient(16, 0, -14, 0);
    grad.addColorStop(0, '#bae6fd');
    grad.addColorStop(0.5, '#e0f2fe');
    grad.addColorStop(1, 'rgba(224, 242, 254, 0.2)');
    ctx.fillStyle = grad;
    ctx.fillRect(-10, -14, 28, 28);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const offset = ((this.time * 40 + i * 9) % 24);
      ctx.beginPath();
      ctx.moveTo(14 - offset, -10 + i * 9);
      ctx.lineTo(6 - offset, -10 + i * 9);
      ctx.stroke();
    }

    const mistPulse = 1 + Math.sin(this.time * 5) * 0.15;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.beginPath();
    ctx.arc(-12, 0, 14 * mistPulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawCaves(ctx, width, height) {
    const ny = 0.62;
    const { left } = this.getBankEdges(ny, width);
    const cx = left - 18;
    const cy = ny * height;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = '#495057';
    ctx.beginPath();
    ctx.arc(0, 0, 26, Math.PI * 0.5, Math.PI * 1.5);
    ctx.lineTo(18, -26);
    ctx.lineTo(18, 26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(6, 0, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawBridge(ctx, width, height) {
    const ny = 0.78;
    const { left, right } = this.getBankEdges(ny, width);
    const y = ny * height;
    const span = right - left + 24;

    ctx.save();
    ctx.translate(left - 12, y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, 6, span, 18);

    ctx.fillStyle = '#8b5e3c';
    ctx.strokeStyle = '#582f0e';
    ctx.lineWidth = 1.5;
    ctx.fillRect(0, -9, span, 18);
    ctx.strokeRect(0, -9, span, 18);

    ctx.strokeStyle = 'rgba(88, 47, 14, 0.55)';
    for (let px = 12; px < span; px += 14) {
      ctx.beginPath();
      ctx.moveTo(px, -9);
      ctx.lineTo(px, 9);
      ctx.stroke();
    }

    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(0, -11, span, 3);
    ctx.fillRect(0, 8, span, 3);

    ctx.restore();
  }

  drawFloatingLeaves(ctx, width, height) {
    for (const leaf of this.leaves) {
      const { left, right } = this.getBankEdges(leaf.yFactor, width);
      const x = left + (right - left) * leaf.xFactor;
      const y = leaf.yFactor * height;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawFish(ctx, width, height) {
    for (const f of this.fish) {
      const fx = f.x * width + Math.sin(this.time * 1.5 + f.phase) * 18;
      const fy = f.y * height + Math.cos(this.time * 1.2 + f.phase) * 10;
      const wag = Math.sin(this.time * 8 + f.phase) * 3;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-11, -3 + wag * 0.4);
      ctx.lineTo(-11, 3 + wag * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  drawBirds(ctx, width, height) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.lineWidth = 2;
    for (const b of this.birds) {
      const bx = b.x * width;
      const by = b.y * height;
      const flap = Math.sin(this.time * 7 + b.phase) * 4;

      ctx.beginPath();
      ctx.moveTo(bx - 7, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by + flap);
      ctx.stroke();
    }
  }
}
