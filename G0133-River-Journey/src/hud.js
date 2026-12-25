import { GameStates } from "./state.js";

/**
 * HUD and state overlay manager.
 * Bridges game state snapshots to the lightweight DOM overlay.
 */
export class HudSystem {
  constructor() {
    this.hudOverlay = document.getElementById("hud-overlay");
    this.levelEl = document.getElementById("hud-level");
    this.scoreEl = document.getElementById("hud-score");
    this.timerEl = document.getElementById("hud-timer");
    this.progressEl = document.getElementById("hud-progress");
    this.progressFillEl = document.getElementById("hud-progress-fill");
    this.progressWrapEl = document.getElementById("hud-progress-bar-wrap");
    this.healthEl = document.getElementById("hud-health");
    this.pauseBtn = document.getElementById("btn-pause");
    this.restartBtn = document.getElementById("btn-restart");

    this.stateOverlay = document.getElementById("state-overlay");
    this.titleEl = document.getElementById("overlay-title");
    this.subtitleEl = document.getElementById("overlay-subtitle");
    this.controlsEl = document.getElementById("overlay-controls");
    this.actionBtn = document.getElementById("overlay-action");
  }

  bindAction(handler) {
    this.actionBtn.addEventListener("click", handler);
  }

  bindControls({ onPause, onRestart }) {
    if (this.pauseBtn && onPause) {
      this.pauseBtn.addEventListener("click", onPause);
    }
    if (this.restartBtn && onRestart) {
      this.restartBtn.addEventListener("click", onRestart);
    }
  }

  formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = String(Math.floor(total / 60)).padStart(2, "0");
    const secs = String(total % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  updateStats({ level, score, elapsedTime = 0, progress, health, maxHealth }) {
    const pct = Math.min(100, Math.max(0, Math.floor(progress * 100)));
    this.levelEl.textContent = `LVL ${level.id}: ${level.name}`;
    this.scoreEl.textContent = `SCORE ${Math.floor(score)}`;
    if (this.timerEl) {
      this.timerEl.textContent = this.formatTime(elapsedTime);
    }
    this.progressEl.textContent = `${pct}%`;
    if (this.progressFillEl) {
      this.progressFillEl.style.width = `${pct}%`;
    }
    if (this.progressWrapEl) {
      this.progressWrapEl.setAttribute("aria-valuenow", String(pct));
    }
    this.healthEl.textContent = "♥".repeat(health) + "♡".repeat(Math.max(0, maxHealth - health));
  }

  syncState(state, snapshot) {
    const showHud = state === GameStates.PLAYING || state === GameStates.PAUSED;
    this.hudOverlay.classList.toggle("hidden", !showHud);

    if (state === GameStates.PLAYING) {
      this.stateOverlay.classList.add("hidden");
      return;
    }

    this.stateOverlay.classList.remove("hidden");
    this.controlsEl.classList.remove("hidden");

    switch (state) {
      case GameStates.MENU:
        this.titleEl.textContent = "G0133: River Journey";
        this.subtitleEl.textContent =
          "Navigate the rapids, dodge rocks and logs, and reach the downstream dock.";
        this.actionBtn.textContent = "Start Journey";
        break;
      case GameStates.PAUSED:
        this.titleEl.textContent = "Paused";
        this.subtitleEl.textContent = "Take a breath — the river will wait for you.";
        this.actionBtn.textContent = "Resume";
        break;
      case GameStates.LEVEL_CLEAR:
        this.titleEl.textContent = `Level ${snapshot.level.id} Complete!`;
        this.subtitleEl.textContent = `Score: ${Math.floor(snapshot.score)}. Ready for the next stretch of river?`;
        this.controlsEl.classList.add("hidden");
        this.actionBtn.textContent = "Next Level";
        break;
      case GameStates.GAME_OVER:
        this.titleEl.textContent = "Capsized!";
        this.subtitleEl.textContent = `You reached ${Math.floor(snapshot.progress * 100)}% of ${snapshot.level.name}. Score: ${Math.floor(snapshot.score)}.`;
        this.controlsEl.classList.add("hidden");
        this.actionBtn.textContent = "Try Again";
        break;
      case GameStates.VICTORY:
        this.titleEl.textContent = "Journey Complete!";
        this.subtitleEl.textContent = `You cleared all stretches of the river! Final Score: ${Math.floor(snapshot.score)}.`;
        this.controlsEl.classList.add("hidden");
        this.actionBtn.textContent = "Play Again";
        break;
      default:
        break;
    }
  }
}
