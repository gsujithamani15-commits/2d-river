import { RiverEnvironment } from './environment.js';
import { InputHandler } from './input.js';
import { Boat } from './boat.js';
import { Camera } from './camera.js';
import { HUD } from './hud.js';
import { SoundManager } from './audio.js';
import { EffectsManager } from './effects.js';
import { WeatherSystem } from './weather.js';
import {
  resolveRiverbankCollision,
  resolveRockCollisions,
  resolveIslandCollision,
  resolveFallenLogCollisions,
} from './collision.js';

/**
 * Core Game class managing the requestAnimationFrame loop,
 * camera, HUD, delta-time calculation, update logic, and rendering.
 */
export class Game {
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
    this.ctx = canvasManager.ctx;
    this.isRunning = false;
    this.screen = 'menu'; // menu | level_intro | playing | paused | level_complete | game_over | victory
    this.lastTimestamp = 0;
    this.rafId = null;

    this.environment = new RiverEnvironment();
    this.input = new InputHandler();
    this.camera = new Camera(canvasManager.width, canvasManager.height);
    this.sound = new SoundManager();
    this.effects = new EffectsManager();
    this.weather = new WeatherSystem();
    this.hud = new HUD({
      onStartGame: () => this.startGame(),
      onBeginLevel: () => this.beginLevel(),
      onTogglePause: () => this.togglePause(),
      onRestart: () => this.restart(),
      onNextLevel: () => this.nextLevel(),
      onRetryLevel: () => this.retryLevel(),
      onMainMenu: () => this.goToMainMenu(),
      onToggleMute: () => this.toggleMute(),
    });

    this.score = 0;
    this.elapsedTime = 0;
    this.level = 1;
    this.progress = 0;
    this.targetA = false;
    this.targetB = false;
    this.hits = 0;
    this.maxHits = 5;
    this.hitCooldown = 0;

    this.environment.setLevel(this.level);
    this.environment.destinationUnlocked = false;
    this.effects.clear();
    this.boat = this.createBoat();

    this.loop = this.loop.bind(this);
    this.onKeyDown = (e) => {
      this.sound.init();
      if (e.code === 'KeyP' || e.code === 'Escape') {
        this.togglePause();
      } else if (e.code === 'KeyM') {
        this.toggleMute();
      }
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('pointerdown', () => this.sound.init(), { once: true });
    window.addEventListener('resize', () => {
      this.camera.resize(this.canvasManager.width, this.canvasManager.height);
    });

    this.syncHUD();
  }

  createBoat() {
    return new Boat(
      this.canvasManager.width * 0.36,
      this.canvasManager.height * 0.72
    );
  }

  toggleMute() {
    this.sound.init();
    this.sound.toggleMute();
    this.syncHUD();
  }

  startGame() {
    this.sound.init();
    this.score = 0;
    this.elapsedTime = 0;
    this.level = 1;
    this.setupLevel(1);
    this.screen = 'level_intro';
    this.syncHUD();
  }

  beginLevel() {
    this.sound.init();
    this.screen = 'playing';
    this.syncHUD();
  }

  nextLevel() {
    this.level = 2;
    this.setupLevel(2);
    this.screen = 'level_intro';
    this.syncHUD();
  }

  retryLevel() {
    this.setupLevel(this.level);
    this.screen = 'playing';
    this.syncHUD();
  }

  goToMainMenu() {
    this.screen = 'menu';
    this.setupLevel(1);
    this.syncHUD();
  }

  setupLevel(level) {
    this.progress = 0;
    this.targetA = false;
    this.targetB = false;
    this.hits = 0;
    this.hitCooldown = 0;
    this.environment.setLevel(level);
    this.environment.destinationUnlocked = false;
    this.effects.clear();
    this.boat = this.createBoat();
    this.camera.x = 0;
    this.camera.y = 0;
  }

  togglePause() {
    if (this.screen === 'playing') {
      this.screen = 'paused';
    } else if (this.screen === 'paused') {
      this.screen = 'playing';
    }
    this.syncHUD();
  }

  restart() {
    this.score = 0;
    this.elapsedTime = 0;
    this.level = 1;
    this.setupLevel(1);
    this.screen = 'playing';
    this.syncHUD();
  }

  syncHUD() {
    this.hud.update({
      screen: this.screen,
      score: this.score,
      time: this.elapsedTime,
      level: this.level,
      progress: this.progress,
      showTutorial: this.screen === 'playing' && this.level === 1 && this.elapsedTime < 8,
      targetA: this.targetA,
      targetB: this.targetB,
      isMuted: this.sound.isMuted,
    });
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
    this.effects.update(dt);
    this.weather.update(dt);
    if (this.screen !== 'playing') return;

    if (this.hitCooldown > 0) this.hitCooldown -= dt;

    const { width, height } = this.canvasManager;
    this.elapsedTime += dt;
    this.environment.update(dt);

    const current = this.environment.getCurrentAt(this.boat.x, this.boat.y, width, height);
    this.boat.update(dt, this.input, width, height, current);
    const boatSpeed = Math.hypot(this.boat.vx, this.boat.vy);
    this.sound.updateBoatSpeed(boatSpeed, this.boat.maxSpeed);

    // Occasional splash particles when moving fast
    if (boatSpeed > 80 && Math.random() < 0.35) {
      this.effects.spawnSplash(this.boat.x, this.boat.y, 1);
    }

    // Separate collision resolution for static and dynamic obstacles
    let collided = resolveRiverbankCollision(this.boat, this.environment, width, height);
    collided = resolveRockCollisions(this.boat, this.environment.rocks, width, height) || collided;
    if (this.environment.island) {
      collided = resolveIslandCollision(this.boat, this.environment.island, width, height) || collided;
    }
    collided = resolveFallenLogCollisions(this.boat, this.environment.fallenLogs, width, height) || collided;
    collided = resolveFallenLogCollisions(this.boat, this.environment.getDynamicLogSegments(width, height), width, height) || collided;
    if (collided) {
      this.sound.playCollision();
      this.effects.spawnCollisionEffect(this.boat.x, this.boat.y);
      if (this.hitCooldown <= 0) {
        this.hits += 1;
        this.hitCooldown = 1.0;
        if (this.hits >= this.maxHits) {
          this.screen = 'game_over';
          this.syncHUD();
          return;
        }
      }
    }

    this.camera.follow(this.boat.x, this.boat.y, dt, width, height);

    // Check collectibles (coins, stars, treasure, golden artifact)
    const itemPoints = this.environment.checkCollectibles(this.boat.x, this.boat.y, width, height);
    if (itemPoints > 0) {
      this.score += itemPoints;
      this.sound.playCollectible();
      this.effects.spawnFloatingText(this.boat.x, this.boat.y - 20, `+${itemPoints}`, '#facc15');
    }
    this.targetA = this.environment.collectibles.some((c) => c.type === 'artifact' && c.collected);

    // Check secret river passages
    const secretBonus = this.environment.checkSecretPassages(this.boat.x, this.boat.y, width, height);
    if (secretBonus > 0) {
      this.score += secretBonus;
      this.sound.playDiscovery();
      this.effects.spawnFloatingText(this.boat.x, this.boat.y - 26, `+${secretBonus} Secret!`, '#34d399');
    }
    this.targetB = this.environment.secretPassages.some((p) => p.discovered);

    // Unlock destination only when both objectives are completed
    this.environment.destinationUnlocked = this.targetA && this.targetB;

    // Check destination reached (only if unlocked)
    const destX = this.environment.destination.x * width;
    const destY = this.environment.destination.y * height;
    const distToDest = Math.hypot(this.boat.x - destX, this.boat.y - destY);

    if (this.environment.destinationUnlocked && distToDest < this.environment.destination.radius + 12) {
      // Award bonus points for clean navigation (no hits)
      if (this.hits === 0) {
        this.score += 250;
        this.effects.spawnFloatingText(this.boat.x, this.boat.y - 30, '+250 No-Hit Bonus!', '#38bdf8');
      }
      if (this.level === 1) {
        this.score += 250;
        this.progress = 1;
        this.screen = 'level_complete';
        this.sound.playDiscovery();
      } else {
        this.score += 500;
        this.progress = 1;
        this.screen = 'victory';
        this.sound.playVictory();
        this.effects.spawnVictoryConfetti(width, height);
      }
      this.syncHUD();
      return;
    }

    // Update progress based on vertical river travel (bottom -> top)
    this.progress = Math.max(0, Math.min(1, 1 - this.boat.y / Math.max(1, height)));
    this.score += dt * 10;
    this.syncHUD();
  }

  render() {
    const { ctx, canvasManager } = this;
    const { width, height } = canvasManager;

    ctx.clearRect(0, 0, width, height);
    this.camera.apply(ctx);
    this.environment.render(ctx, width, height);
    this.boat.render(ctx);
    this.effects.render(ctx);
    this.camera.restore(ctx);
    this.weather.render(ctx, width, height);
  }
}
