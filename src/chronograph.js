// src/chronograph.js
// Manages time recording, smooth rewind, Chronal Echo replay, and Chrono Slow energy.

const MAX_HISTORY_FRAMES = 360; // ~6 seconds at 60 FPS
const ECHO_MAX_FRAMES = 240;    // ~4 seconds replay loop

export class Chronograph {
  constructor() {
    this.reset();
  }

  reset() {
    this.history = [];
    this.energy = 100;
    this.maxEnergy = 100;
    this.isRewinding = false;
    this.isSlowing = false;
    this.worldTime = 0;

    // Active Echo clone that replays recorded movement
    this.echo = null;
    this.echoCooldown = 0;
  }

  record(snapshot) {
    this.history.push({
      x: snapshot.x,
      y: snapshot.y,
      vx: snapshot.vx,
      vy: snapshot.vy,
      facing: snapshot.facing,
      grounded: snapshot.grounded,
      worldTime: snapshot.worldTime,
    });
    if (this.history.length > MAX_HISTORY_FRAMES) {
      this.history.shift();
    }
  }

  stepRewind() {
    if (this.history.length <= 2 || this.energy <= 1) {
      this.isRewinding = false;
      return null;
    }
    this.isRewinding = true;
    this.energy = Math.max(0, this.energy - 0.55);
    // Pop 2 frames per tick for crisp rewind feel
    this.history.pop();
    return this.history.pop() || this.history[this.history.length - 1];
  }

  spawnEcho() {
    if (this.echoCooldown > 0 || this.history.length < 18) {
      return false;
    }
    const startIdx = Math.max(0, this.history.length - ECHO_MAX_FRAMES);
    const frames = this.history.slice(startIdx).map((f) => ({
      x: f.x,
      y: f.y,
      facing: f.facing,
      grounded: f.grounded,
    }));
    if (frames.length < 10) return false;

    this.echo = {
      frames,
      index: 0,
      life: 1,
      width: 28,
      height: 40,
      x: frames[0].x,
      y: frames[0].y,
      facing: frames[0].facing,
      grounded: frames[0].grounded,
    };
    this.echoCooldown = 0.6;
    return true;
  }

  updateEcho(dt) {
    if (this.echoCooldown > 0) {
      this.echoCooldown = Math.max(0, this.echoCooldown - dt);
    }
    if (!this.echo) return;

    const frame = this.echo.frames[this.echo.index];
    this.echo.x = frame.x;
    this.echo.y = frame.y;
    this.echo.facing = frame.facing;
    this.echo.grounded = frame.grounded;

    this.echo.index += 1;
    // Ping-pong or hold last frame slightly so it reliably holds pressure plates
    if (this.echo.index >= this.echo.frames.length) {
      this.echo.index = this.echo.frames.length - 1;
      this.echo.life -= dt * 0.22;
      if (this.echo.life <= 0) {
        this.echo = null;
      }
    }
  }

  updateEnergy(dt, wantSlow) {
    if (this.isRewinding) {
      this.isSlowing = false;
      return 1;
    }

    if (wantSlow && this.energy > 4) {
      this.isSlowing = true;
      this.energy = Math.max(0, this.energy - dt * 36);
      return 0.35;
    }

    this.isSlowing = false;
    this.energy = Math.min(this.maxEnergy, this.energy + dt * 20);
    return 1;
  }

  get modeLabel() {
    if (this.isRewinding) return 'REWIND';
    if (this.isSlowing) return 'TIME SLOW';
    return 'REALTIME';
  }
}
