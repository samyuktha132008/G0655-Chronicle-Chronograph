// src/ui.js
// Syncs centralized game state to DOM overlays and HUD controls.

import { LEVELS } from './levels.js';

export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${secs.toFixed(1).padStart(4, '0')}`;
}

export class UIManager {
  constructor(callbacks) {
    this.callbacks = callbacks;

    this.hud = document.getElementById('hud');
    this.controlStrip = document.getElementById('controlStrip');
    this.hudLevel = document.getElementById('hudLevel');
    this.hudShards = document.getElementById('hudShards');
    this.hudTime = document.getElementById('hudTime');
    this.hudEnergy = document.getElementById('hudEnergy');
    this.hudMode = document.getElementById('hudMode');

    this.titleOverlay = document.getElementById('titleOverlay');
    this.pauseOverlay = document.getElementById('pauseOverlay');
    this.clearOverlay = document.getElementById('clearOverlay');
    this.victoryOverlay = document.getElementById('victoryOverlay');

    this.clearTitle = document.getElementById('clearTitle');
    this.clearTime = document.getElementById('clearTime');
    this.clearShards = document.getElementById('clearShards');
    this.victoryTime = document.getElementById('victoryTime');
    this.victoryShards = document.getElementById('victoryShards');

    this.levelSelect = document.getElementById('levelSelect');
    this.btnMute = document.getElementById('btnMute');

    this.selectedLevelIndex = 0;
    this._buildLevelChips();
    this._bindButtons();
  }

  _buildLevelChips() {
    this.levelSelect.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.className = 'level-chip' + (idx === 0 ? ' selected' : '');
      btn.textContent = `0${lvl.id} ${lvl.name}`;
      btn.addEventListener('click', () => {
        this.selectedLevelIndex = idx;
        this.levelSelect.querySelectorAll('.level-chip').forEach((el, i) => {
          el.classList.toggle('selected', i === idx);
        });
      });
      this.levelSelect.appendChild(btn);
    });
  }

  _bindButtons() {
    document.getElementById('btnPlay').addEventListener('click', () => {
      this.callbacks.onStart(this.selectedLevelIndex);
    });
    document.getElementById('btnEcho').addEventListener('click', () => {
      this.callbacks.onEcho();
    });
    document.getElementById('btnMute').addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'MUTED' : 'SFX';
      this.btnMute.classList.toggle('active', muted);
    });
    document.getElementById('btnRestart').addEventListener('click', () => {
      this.callbacks.onRestart();
    });
    document.getElementById('btnPause').addEventListener('click', () => {
      this.callbacks.onTogglePause();
    });
    document.getElementById('btnResume').addEventListener('click', () => {
      this.callbacks.onTogglePause();
    });
    document.getElementById('btnPauseRestart').addEventListener('click', () => {
      this.callbacks.onRestart();
    });
    document.getElementById('btnToTitle').addEventListener('click', () => {
      this.callbacks.onToTitle();
    });
    document.getElementById('btnNext').addEventListener('click', () => {
      this.callbacks.onNextLevel();
    });
    document.getElementById('btnReplay').addEventListener('click', () => {
      this.callbacks.onRestart();
    });
    document.getElementById('btnVictoryTitle').addEventListener('click', () => {
      this.callbacks.onToTitle();
    });
  }

  sync(state) {
    const mode = state.mode;
    const playing = mode === 'PLAYING';
    const paused = mode === 'PAUSED';

    this.hud.hidden = !(playing || paused);
    this.controlStrip.hidden = !playing;
    this.titleOverlay.hidden = mode !== 'TITLE';
    this.pauseOverlay.hidden = !paused;
    this.clearOverlay.hidden = mode !== 'LEVEL_COMPLETE';
    this.victoryOverlay.hidden = mode !== 'VICTORY';

    if (state.level) {
      this.hudLevel.textContent = `0${state.levelIndex + 1} / 0${LEVELS.length}`;
      const collected = state.shards.filter((s) => s.collected).length;
      this.hudShards.textContent = `${collected} / ${state.shards.length}`;
      this.hudTime.textContent = formatTime(state.levelTime);

      const pct = Math.round((state.chronograph.energy / state.chronograph.maxEnergy) * 100);
      this.hudEnergy.style.width = `${pct}%`;

      const label = state.chronograph.modeLabel;
      this.hudMode.textContent = label;
      this.hudMode.className = 'status-pill';
      if (state.chronograph.isRewinding) this.hudMode.classList.add('rewind');
      else if (state.chronograph.isSlowing) this.hudMode.classList.add('slow');
    }

    if (mode === 'LEVEL_COMPLETE' && state.level) {
      const collected = state.shards.filter((s) => s.collected).length;
      this.clearTitle.textContent = `Sector 0${state.level.id} Complete`;
      this.clearTime.textContent = formatTime(state.levelTime);
      this.clearShards.textContent = `${collected} / ${state.shards.length}`;
    }

    if (mode === 'VICTORY') {
      this.victoryTime.textContent = formatTime(state.totalTime);
      this.victoryShards.textContent = `${state.totalShardsCollected} / ${state.totalShardsPossible}`;
    }
  }
}
