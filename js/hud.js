/**
 * Manages the on-screen HUD elements:
 * score, timer, current level, progress bar, pause, and restart controls.
 */
export class HUD {
  constructor({ onTogglePause, onRestart, onToggleMute }) {
    this.scoreEl = document.getElementById('hud-score');
    this.timerEl = document.getElementById('hud-timer');
    this.levelEl = document.getElementById('hud-level');
    this.progressFillEl = document.getElementById('hud-progress-fill');
    this.progressTextEl = document.getElementById('hud-progress-text');
    this.muteBtn = document.getElementById('btn-mute');
    this.pauseBtn = document.getElementById('btn-pause');
    this.restartBtn = document.getElementById('btn-restart');
    this.pauseOverlay = document.getElementById('pause-overlay');
    this.overlayTitle = this.pauseOverlay.querySelector('h2');
    this.overlayText = this.pauseOverlay.querySelector('p');
    this.tutorialBanner = document.getElementById('tutorial-banner');
    this.victoryStatsEl = document.getElementById('victory-stats');
    this.victoryScoreEl = document.getElementById('victory-score');
    this.victoryTimeEl = document.getElementById('victory-time');
    this.playAgainBtn = document.getElementById('btn-play-again');
    this.objTargetAEl = document.getElementById('obj-target-a');
    this.objTargetBEl = document.getElementById('obj-target-b');

    this.muteBtn.addEventListener('click', () => onToggleMute());
    this.pauseBtn.addEventListener('click', () => onTogglePause());
    this.restartBtn.addEventListener('click', () => onRestart());
    this.playAgainBtn.addEventListener('click', () => onRestart());
  }

  update({ score, time, level, progress, isPaused, isCompleted, showTutorial, targetA, targetB, isMuted }) {
    this.scoreEl.textContent = Math.floor(score).toString();
    this.timerEl.textContent = this.formatTime(time);
    this.levelEl.textContent = level.toString();

    const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
    this.progressFillEl.style.width = `${pct}%`;
    this.progressTextEl.textContent = `${pct}%`;

    this.objTargetAEl.textContent = `${targetA ? '✓' : '○'} Target A: Golden River Artifact`;
    this.objTargetAEl.classList.toggle('completed', Boolean(targetA));
    this.objTargetBEl.textContent = `${targetB ? '✓' : '○'} Target B: Hidden River Passage`;
    this.objTargetBEl.classList.toggle('completed', Boolean(targetB));

    this.muteBtn.textContent = isMuted ? 'Unmute' : 'Mute';
    this.pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
    this.tutorialBanner.classList.toggle('hidden', !showTutorial);

    if (isCompleted) {
      this.overlayTitle.textContent = 'Victory!';
      this.overlayText.textContent = 'You navigated the river and reached the destination!';
      this.victoryScoreEl.textContent = Math.floor(score).toString();
      this.victoryTimeEl.textContent = this.formatTime(time);
      this.victoryStatsEl.classList.remove('hidden');
      this.playAgainBtn.classList.remove('hidden');
      this.pauseOverlay.classList.remove('hidden');
    } else {
      this.overlayTitle.textContent = 'Paused';
      this.overlayText.textContent = 'Press Pause or P to resume';
      this.victoryStatsEl.classList.add('hidden');
      this.playAgainBtn.classList.add('hidden');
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
