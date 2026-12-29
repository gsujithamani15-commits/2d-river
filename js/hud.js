/**
 * Manages the on-screen HUD elements and game screens:
 * Main Menu, Level Introduction, Pause Menu, Level Complete,
 * Game Over, and Final Victory.
 */
export class HUD {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.scoreEl = document.getElementById('hud-score');
    this.timerEl = document.getElementById('hud-timer');
    this.levelEl = document.getElementById('hud-level');
    this.progressFillEl = document.getElementById('hud-progress-fill');
    this.progressTextEl = document.getElementById('hud-progress-text');
    this.muteBtn = document.getElementById('btn-mute');
    this.pauseBtn = document.getElementById('btn-pause');
    this.restartBtn = document.getElementById('btn-restart');
    this.tutorialBanner = document.getElementById('tutorial-banner');
    this.objTargetAEl = document.getElementById('obj-target-a');
    this.objTargetBEl = document.getElementById('obj-target-b');

    this.overlay = document.getElementById('screen-overlay');
    this.screenTitle = document.getElementById('screen-title');
    this.screenSubtitle = document.getElementById('screen-subtitle');
    this.screenStats = document.getElementById('screen-stats');
    this.screenScore = document.getElementById('screen-score');
    this.screenTime = document.getElementById('screen-time');
    this.screenActions = document.getElementById('screen-actions');

    this.lastScreen = null;

    this.muteBtn.addEventListener('click', () => callbacks.onToggleMute());
    this.pauseBtn.addEventListener('click', () => callbacks.onTogglePause());
    this.restartBtn.addEventListener('click', () => callbacks.onRestart());
  }

  update({ screen, score, time, level, progress, showTutorial, targetA, targetB, isMuted }) {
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
    this.pauseBtn.textContent = screen === 'paused' ? 'Resume' : 'Pause';
    this.tutorialBanner.classList.toggle('hidden', !showTutorial);

    if (screen !== this.lastScreen) {
      this.lastScreen = screen;
      this.renderScreen(screen, level, score, time);
    } else if (screen === 'victory' || screen === 'level_complete' || screen === 'game_over') {
      this.screenScore.textContent = Math.floor(score).toString();
      this.screenTime.textContent = this.formatTime(time);
    }
  }

  renderScreen(screen, level, score, time) {
    if (screen === 'playing') {
      this.overlay.classList.add('hidden');
      return;
    }

    this.overlay.classList.remove('hidden');
    this.screenActions.innerHTML = '';

    const addBtn = (label, onClick, secondary = false) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = secondary ? 'hud-btn hud-btn-secondary' : 'hud-btn';
      btn.textContent = label;
      btn.addEventListener('click', onClick);
      this.screenActions.appendChild(btn);
    };

    if (screen === 'menu') {
      this.screenTitle.textContent = 'River Journey';
      this.screenSubtitle.textContent = 'Steer your wooden boat, avoid obstacles, find hidden coves, and collect the Golden Artifact.';
      this.screenStats.classList.add('hidden');
      addBtn('Start Journey', () => this.callbacks.onStartGame());
    } else if (screen === 'level_intro') {
      this.screenTitle.textContent = level === 1 ? 'Level 1: The Gentle Bend' : 'Level 2: The Turbulent Island';
      this.screenSubtitle.textContent = level === 1
        ? 'Complete both objectives (Golden Artifact & Hidden Passage) to unlock the finish line.'
        : 'Stronger currents and tighter channels ahead. Complete both objectives to win!';
      this.screenStats.classList.add('hidden');
      addBtn('Sail Now', () => this.callbacks.onBeginLevel());
      addBtn('Main Menu', () => this.callbacks.onMainMenu(), true);
    } else if (screen === 'paused') {
      this.screenTitle.textContent = 'Paused';
      this.screenSubtitle.textContent = 'Press Resume or P to continue sailing.';
      this.screenStats.classList.add('hidden');
      addBtn('Resume', () => this.callbacks.onTogglePause());
      addBtn('Restart', () => this.callbacks.onRestart(), true);
      addBtn('Main Menu', () => this.callbacks.onMainMenu(), true);
    } else if (screen === 'level_complete') {
      this.screenTitle.textContent = 'Level 1 Complete!';
      this.screenSubtitle.textContent = 'Great navigation! Ready for the turbulent waters of Level 2?';
      this.screenScore.textContent = Math.floor(score).toString();
      this.screenTime.textContent = this.formatTime(time);
      this.screenStats.classList.remove('hidden');
      addBtn('Next Level', () => this.callbacks.onNextLevel());
      addBtn('Restart', () => this.callbacks.onRestart(), true);
    } else if (screen === 'game_over') {
      this.screenTitle.textContent = 'Game Over';
      this.screenSubtitle.textContent = 'Your boat took too many hard hits from river obstacles.';
      this.screenScore.textContent = Math.floor(score).toString();
      this.screenTime.textContent = this.formatTime(time);
      this.screenStats.classList.remove('hidden');
      addBtn('Try Again', () => this.callbacks.onRetryLevel());
      addBtn('Main Menu', () => this.callbacks.onMainMenu(), true);
    } else if (screen === 'victory') {
      this.screenTitle.textContent = 'Victory!';
      this.screenSubtitle.textContent = 'You conquered the river and completed all objectives!';
      this.screenScore.textContent = Math.floor(score).toString();
      this.screenTime.textContent = this.formatTime(time);
      this.screenStats.classList.remove('hidden');
      addBtn('Play Again', () => this.callbacks.onRestart());
      addBtn('Main Menu', () => this.callbacks.onMainMenu(), true);
    }
  }

  formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
}
