/**
 * Manages the on-screen HUD elements:
 * score, timer, current level, progress bar, pause, and restart controls.
 */
export class HUD {
  constructor({ onTogglePause, onRestart }) {
    this.scoreEl = document.getElementById('hud-score');
    this.timerEl = document.getElementById('hud-timer');
    this.levelEl = document.getElementById('hud-level');
    this.progressFillEl = document.getElementById('hud-progress-fill');
    this.progressTextEl = document.getElementById('hud-progress-text');
    this.pauseBtn = document.getElementById('btn-pause');
    this.restartBtn = document.getElementById('btn-restart');
    this.pauseOverlay = document.getElementById('pause-overlay');
    this.overlayTitle = this.pauseOverlay.querySelector('h2');
    this.overlayText = this.pauseOverlay.querySelector('p');

    this.pauseBtn.addEventListener('click', () => onTogglePause());
    this.restartBtn.addEventListener('click', () => onRestart());
  }

  update({ score, time, level, progress, isPaused, isCompleted }) {
    this.scoreEl.textContent = Math.floor(score).toString();
    this.timerEl.textContent = this.formatTime(time);
    this.levelEl.textContent = level.toString();

    const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
    this.progressFillEl.style.width = `${pct}%`;
    this.progressTextEl.textContent = `${pct}%`;

    this.pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';

    if (isCompleted) {
      this.overlayTitle.textContent = 'Journey Complete!';
      this.overlayText.textContent = 'Press Restart to sail again';
      this.pauseOverlay.classList.remove('hidden');
    } else {
      this.overlayTitle.textContent = 'Paused';
      this.overlayText.textContent = 'Press Pause or P to resume';
      this.pauseOverlay.classList.toggle('hidden', !isPaused);
    }
  }

  formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
}
