// src/game.js
// Centralized game state manager, physics loop, Web Audio SFX, and level logic.

import { LEVELS, WORLD_WIDTH, WORLD_HEIGHT } from './levels.js';
import { Chronograph } from './chronograph.js';
import { InputManager } from './input.js';
import { Renderer } from './renderer.js';
import { UIManager } from './ui.js';

const GRAVITY = 1380;
const MOVE_SPEED = 300;
const JUMP_SPEED = 560;
const COYOTE_TIME = 0.11;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.input = new InputManager();
    this.renderer = new Renderer(canvas);
    this.chronograph = new Chronograph();
    this.audioCtx = null;
    this.muted = false;

    this.state = {
      mode: 'TITLE', // TITLE | PLAYING | PAUSED | LEVEL_COMPLETE | VICTORY
      levelIndex: 0,
      level: LEVELS[0],
      time: 0,
      levelTime: 0,
      totalTime: 0,
      totalShardsCollected: 0,
      totalShardsPossible: LEVELS.reduce((sum, l) => sum + l.shards.length, 0),
      bannerTimer: 0,
      shake: 0,
      chronograph: this.chronograph,
      movingPlatforms: [],
      plates: [],
      gates: [],
      pendulums: [],
      shards: [],
      particles: [],
      player: this._createPlayer(LEVELS[0].spawn),
    };

    this.ui = new UIManager({
      onStart: (idx) => this.startLevel(idx, true),
      onRestart: () => this.startLevel(this.state.levelIndex, false),
      onNextLevel: () => this.nextLevel(),
      onTogglePause: () => this.togglePause(),
      onToTitle: () => this.toTitle(),
      onEcho: () => this.trySpawnEcho(),
      onToggleMute: () => {
        this.muted = !this.muted;
        return this.muted;
      },
    });

    this.loadLevel(0);
    this.ui.sync(this.state);
  }

  _createPlayer(spawn) {
    return {
      x: spawn.x,
      y: spawn.y,
      w: 28,
      h: 40,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      coyote: 0,
      squashX: 1,
      squashY: 1,
    };
  }

  _ensureAudio() {
    if (this.muted) return null;
    if (!this.audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  _sfx(freq, duration = 0.08, type = 'triangle', gainVal = 0.06, slideTo = null) {
    const ctx = this._ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  loadLevel(index) {
    const level = LEVELS[index];
    this.state.levelIndex = index;
    this.state.level = level;
    this.state.levelTime = 0;
    this.state.bannerTimer = 3.2;
    this.state.shake = 0;
    this.state.particles = [];
    this.chronograph.reset();

    this.state.player = this._createPlayer(level.spawn);
    this.state.movingPlatforms = level.movingPlatforms.map((mp) => ({
      ...mp,
      baseX: mp.x,
      baseY: mp.y,
      vx: 0,
      vy: 0,
    }));
    this.state.plates = level.plates.map((p) => ({ ...p, pressed: false }));
    this.state.gates = level.gates.map((g) => ({ ...g, open: false, openAmount: 0 }));
    this.state.pendulums = level.pendulums.map((pen) => ({ ...pen, bobX: pen.pivotX, bobY: pen.pivotY + pen.length }));
    this.state.shards = level.shards.map((s, i) => ({
      ...s,
      collected: false,
      phase: i * 1.1,
    }));
  }

  startLevel(index, resetCampaign) {
    if (resetCampaign) {
      this.state.totalTime = 0;
      this.state.totalShardsCollected = 0;
    }
    this.loadLevel(index);
    this.state.mode = 'PLAYING';
    this._sfx(330, 0.14, 'sine', 0.06, 520);
    this.ui.sync(this.state);
  }

  nextLevel() {
    if (this.state.levelIndex + 1 < LEVELS.length) {
      this.startLevel(this.state.levelIndex + 1, false);
    } else {
      this.state.mode = 'VICTORY';
      this.ui.sync(this.state);
    }
  }

  togglePause() {
    if (this.state.mode === 'PLAYING') this.state.mode = 'PAUSED';
    else if (this.state.mode === 'PAUSED') this.state.mode = 'PLAYING';
    this.ui.sync(this.state);
  }

  toTitle() {
    this.state.mode = 'TITLE';
    this.loadLevel(this.state.levelIndex);
    this.ui.sync(this.state);
  }

  trySpawnEcho() {
    if (this.state.mode !== 'PLAYING') return;
    if (this.chronograph.spawnEcho()) {
      const p = this.state.player;
      this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#45e3d8', 16);
      this._sfx(480, 0.18, 'sine', 0.07, 720);
    }
  }

  _spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 60 + Math.random() * 140;
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        size: 2 + Math.random() * 3,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
      });
    }
  }

  update(dt) {
    this.state.time += dt;
    this.input.tick(dt);

    if (this.input.wasPressed('KeyM')) {
      this.muted = !this.muted;
    }

    if (this.state.mode === 'PLAYING') {
      if (this.input.wasPressed('KeyP', 'Escape')) {
        this.togglePause();
        this.input.endFrame();
        return;
      }
      if (this.input.wasPressed('KeyR')) {
        this.startLevel(this.state.levelIndex, false);
        this.input.endFrame();
        return;
      }
      if (this.input.wasPressed('KeyE', 'KeyC')) {
        this.trySpawnEcho();
      }
      this._stepGameplay(dt);
    } else if (this.state.mode === 'PAUSED') {
      if (this.input.wasPressed('KeyP', 'Escape')) {
        this.togglePause();
      }
    } else if (this.state.mode === 'TITLE') {
      // Gentle ambient animation on title screen
      this.chronograph.worldTime += dt;
      this._updateWorldMechanisms(dt);
    }

    this._updateParticles(dt);
    if (this.state.shake > 0) this.state.shake = Math.max(0, this.state.shake - dt * 2.5);
    if (this.state.bannerTimer > 0 && this.state.mode === 'PLAYING') {
      this.state.bannerTimer = Math.max(0, this.state.bannerTimer - dt);
    }

    this.ui.sync(this.state);
    this.input.endFrame();
  }

  _stepGameplay(dt) {
    const p = this.state.player;

    if (this.input.wantRewind) {
      const snap = this.chronograph.stepRewind();
      if (snap) {
        p.x = snap.x;
        p.y = snap.y;
        p.vx = snap.vx;
        p.vy = snap.vy;
        p.facing = snap.facing;
        p.grounded = snap.grounded;
        this.chronograph.worldTime = snap.worldTime;
        this._updateWorldMechanisms(0);
        this._updatePlatesAndGates(dt);
        return;
      }
    } else {
      this.chronograph.isRewinding = false;
    }

    const timeScale = this.chronograph.updateEnergy(dt, this.input.wantSlow);
    const worldDt = dt * timeScale;
    this.chronograph.worldTime += worldDt;
    this.state.levelTime += dt;

    this._updateWorldMechanisms(worldDt);
    this.chronograph.updateEcho(dt);
    this._updatePlatesAndGates(dt);

    // Horizontal movement
    const axis = this.input.moveAxis;
    p.vx = axis * MOVE_SPEED;
    if (axis !== 0) p.facing = axis;

    // Coyote time & jump buffer
    if (p.grounded) p.coyote = COYOTE_TIME;
    else p.coyote = Math.max(0, p.coyote - dt);

    if (this.input.consumeJumpBuffer() && p.coyote > 0) {
      p.vy = -JUMP_SPEED;
      p.grounded = false;
      p.coyote = 0;
      p.squashX = 0.8;
      p.squashY = 1.24;
      this._sfx(240, 0.12, 'triangle', 0.05, 480);
      this._spawnBurst(p.x + p.w / 2, p.y + p.h, '#d9b166', 6);
    }

    // Gravity
    p.vy = Math.min(920, p.vy + GRAVITY * dt);

    // Collect solid rectangles
    const solids = this._getSolids();

    // Move X
    p.x += p.vx * dt;
    if (p.x < 0) p.x = 0;
    if (p.x + p.w > WORLD_WIDTH) p.x = WORLD_WIDTH - p.w;
    for (const s of solids) {
      if (this._overlap(p, s)) {
        if (p.vx > 0) p.x = s.x - p.w;
        else if (p.vx < 0) p.x = s.x + s.w;
      }
    }

    // Move Y
    const wasGrounded = p.grounded;
    p.grounded = false;
    p.y += p.vy * dt;
    for (const s of solids) {
      if (this._overlap(p, s)) {
        if (p.vy >= 0) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.grounded = true;
          if (s.vx) p.x += s.vx * worldDt;
        } else if (p.vy < 0) {
          p.y = s.y + s.h;
          p.vy = 0;
        }
      }
    }

    if (!wasGrounded && p.grounded) {
      p.squashX = 1.22;
      p.squashY = 0.8;
      this._sfx(110, 0.05, 'sine', 0.035);
    }

    // Relax squash & stretch
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

    // Fall reset
    if (p.y > WORLD_HEIGHT + 90) {
      this._respawnPlayer();
    }

    // Pendulum hazard collision
    for (const pen of this.state.pendulums) {
      const dx = p.x + p.w / 2 - pen.bobX;
      const dy = p.y + p.h / 2 - pen.bobY;
      if (dx * dx + dy * dy < (pen.radius + 12) * (pen.radius + 12)) {
        this._respawnPlayer();
        return;
      }
    }

    // Collect shards
    for (const sh of this.state.shards) {
      if (sh.collected) continue;
      const dx = p.x + p.w / 2 - sh.x;
      const dy = p.y + p.h / 2 - sh.y;
      if (dx * dx + dy * dy < 30 * 30) {
        sh.collected = true;
        this._spawnBurst(sh.x, sh.y, '#f4d89a', 14);
        this._sfx(660, 0.14, 'sine', 0.06, 990);
      }
    }

    // Exit portal check
    if (this._overlap(p, this.state.level.exit)) {
      const collected = this.state.shards.filter((s) => s.collected).length;
      this.state.totalTime += this.state.levelTime;
      this.state.totalShardsCollected += collected;
      this._sfx(523, 0.25, 'triangle', 0.07, 1046);
      if (this.state.levelIndex + 1 >= LEVELS.length) {
        this.state.mode = 'VICTORY';
      } else {
        this.state.mode = 'LEVEL_COMPLETE';
      }
      this.ui.sync(this.state);
      return;
    }

    // Record snapshot for Rewind & Echo
    this.chronograph.record({
      x: p.x,
      y: p.y,
      vx: p.vx,
      vy: p.vy,
      facing: p.facing,
      grounded: p.grounded,
      worldTime: this.chronograph.worldTime,
    });
  }

  _respawnPlayer() {
    this.state.shake = 0.8;
    this._sfx(180, 0.2, 'sawtooth', 0.06, 80);
    const p = this.state.player;
    this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#ff6b5a', 18);
    p.x = this.state.level.spawn.x;
    p.y = this.state.level.spawn.y;
    p.vx = 0;
    p.vy = 0;
    this.chronograph.history = [];
  }

  _updateWorldMechanisms(worldDt) {
    const wt = this.chronograph.worldTime;
    for (const mp of this.state.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;
      const offset = Math.sin(wt * mp.speed + mp.phase);
      mp.x = mp.baseX + mp.dx * offset;
      mp.y = mp.baseY + mp.dy * offset;
      if (worldDt > 0) {
        mp.vx = (mp.x - prevX) / worldDt;
        mp.vy = (mp.y - prevY) / worldDt;
      } else {
        mp.vx = 0;
        mp.vy = 0;
      }
    }

    for (const pen of this.state.pendulums) {
      const angle = Math.sin(wt * pen.speed + pen.phase) * pen.amp;
      pen.bobX = pen.pivotX + Math.sin(angle) * pen.length;
      pen.bobY = pen.pivotY + Math.cos(angle) * pen.length;
    }
  }

  _updatePlatesAndGates(dt) {
    const actors = [this.state.player];
    if (this.chronograph.echo) {
      actors.push({
        x: this.chronograph.echo.x,
        y: this.chronograph.echo.y,
        w: 28,
        h: 40,
      });
    }

    for (const plate of this.state.plates) {
      const was = plate.pressed;
      plate.pressed = actors.some((a) =>
        a.x + a.w > plate.x &&
        a.x < plate.x + plate.w &&
        a.y + a.h >= plate.y - 6 &&
        a.y + a.h <= plate.y + plate.h + 10
      );
      if (!was && plate.pressed) {
        this._sfx(390, 0.08, 'square', 0.035, 520);
      }
    }

    for (const gate of this.state.gates) {
      const plate = this.state.plates.find((pl) => pl.id === gate.plateId);
      gate.open = Boolean(plate && plate.pressed);
      const target = gate.open ? 1 : 0;
      gate.openAmount += (target - gate.openAmount) * Math.min(1, dt * 8);
    }
  }

  _getSolids() {
    const solids = [...this.state.level.platforms, ...this.state.movingPlatforms];
    for (const gate of this.state.gates) {
      if (gate.openAmount < 0.75) {
        solids.push({
          x: gate.x,
          y: gate.y,
          w: gate.w,
          h: gate.h * (1 - gate.openAmount),
        });
      }
    }
    return solids;
  }

  _updateParticles(dt) {
    for (let i = this.state.particles.length - 1; i >= 0; i--) {
      const pt = this.state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.state.particles.splice(i, 1);
    }
  }

  _overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  render() {
    this.renderer.render(this.state);
  }

  resize() {
    this.renderer.resize();
  }
}
