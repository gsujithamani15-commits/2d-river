/**
 * Procedural Web Audio API sound & music manager:
 * - Water ambience & speed-reactive boat movement sound
 * - Collision, collectible, discovery, and victory SFX
 * - Looping background adventure music
 * - Mute/unmute toggle
 */
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.boatGain = null;
    this.isMuted = false;
    this.isInitialized = false;
    this.musicTimer = null;
    this.lastCollisionTime = 0;
  }

  init() {
    if (this.isInitialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
    this.masterGain.connect(this.ctx.destination);

    this.setupWaterAmbience();
    this.setupBoatMovement();
    this.startAdventureMusic();

    this.isInitialized = true;
  }

  createNoiseBuffer(seconds = 2) {
    const bufferSize = this.ctx.sampleRate * seconds;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setupWaterAmbience() {
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(2);
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 0.7;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0.08;

    noise.connect(filter);
    filter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.masterGain);
    noise.start();
  }

  setupBoatMovement() {
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(2);
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;

    this.boatGain = this.ctx.createGain();
    this.boatGain.gain.value = 0;

    noise.connect(filter);
    filter.connect(this.boatGain);
    this.boatGain.connect(this.masterGain);
    noise.start();
  }

  updateBoatSpeed(speed, maxSpeed) {
    if (!this.isInitialized || !this.boatGain) return;
    const norm = Math.min(1, speed / Math.max(1, maxSpeed));
    this.boatGain.gain.setTargetAtTime(norm * 0.1, this.ctx.currentTime, 0.08);
  }

  playTone(freq, duration, type = 'sine', volume = 0.15, delay = 0) {
    if (!this.isInitialized) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  playCollision() {
    if (!this.isInitialized) return;
    const now = performance.now();
    if (now - this.lastCollisionTime < 180) return;
    this.lastCollisionTime = now;

    this.playTone(110, 0.16, 'triangle', 0.25);
    this.playTone(75, 0.2, 'sine', 0.2, 0.02);
  }

  playCollectible() {
    this.playTone(587.33, 0.12, 'sine', 0.16, 0);
    this.playTone(880, 0.18, 'sine', 0.16, 0.07);
  }

  playDiscovery() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => this.playTone(n, 0.28, 'triangle', 0.15, idx * 0.08));
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.playTone(n, 0.4, 'triangle', 0.2, idx * 0.12));
  }

  startAdventureMusic() {
    // Gentle looping pentatonic adventure motif
    const melody = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 329.63];
    let step = 0;

    this.musicTimer = setInterval(() => {
      if (!this.isInitialized || this.ctx.state !== 'running') return;
      const freq = melody[step % melody.length];
      this.playTone(freq, 0.45, 'sine', 0.045);
      step++;
    }, 520);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }
}
