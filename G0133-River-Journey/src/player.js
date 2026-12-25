import { CONFIG } from "./config.js";

/**
 * Player entity and movement system.
 * Represents the adventurer's river boat moving within the river banks.
 */
export class Player {
  constructor() {
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.maxHealth = CONFIG.PLAYER.MAX_HEALTH;
    this.reset();
  }

  reset() {
    this.x = CONFIG.LOGICAL_WIDTH / 2 - this.width / 2;
    this.y = CONFIG.LOGICAL_HEIGHT * CONFIG.PLAYER.START_Y_RATIO - this.height / 2;
    this.vx = 0;
    this.vy = 0;
    this.tilt = 0;
    this.bobPhase = 0;
    this.wake = [];
    this.wakeTimer = 0;
    this.health = this.maxHealth;
    this.invulnTimer = 0;
  }

  update(dt, input, bounds) {
    const move = input.getMoveVector();
    const { SPEED_X, SPEED_Y, ACCEL, DRAG, MAX_ROTATION, ROTATION_SMOOTH } = CONFIG.PLAYER;

    // Smooth acceleration with responsive damping when keys are released
    if (move.x !== 0) {
      this.vx += move.x * ACCEL * dt;
    } else {
      this.vx *= Math.exp(-DRAG * dt);
      if (Math.abs(this.vx) < 2) this.vx = 0;
    }

    if (move.y !== 0) {
      this.vy += move.y * ACCEL * dt;
    } else {
      this.vy *= Math.exp(-DRAG * dt);
      if (Math.abs(this.vy) < 2) this.vy = 0;
    }

    // Clamp max speeds
    this.vx = Math.max(-SPEED_X, Math.min(SPEED_X, this.vx));
    this.vy = Math.max(-SPEED_Y, Math.min(SPEED_Y, this.vy));

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Smooth rotation driven by horizontal velocity (responsive feel)
    const normalizedVx = this.vx / SPEED_X;
    const targetTilt = normalizedVx * MAX_ROTATION;
    this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * ROTATION_SMOOTH);

    // Subtle water bobbing
    this.bobPhase += dt * 4.5;

    // Update wake trail behind the boat
    this.wakeTimer += dt;
    if (this.wakeTimer >= 0.045) {
      this.wakeTimer = 0;
      this.wake.push({
        x: this.x + this.width / 2,
        y: this.y + this.height - 6,
        alpha: 0.55,
        radius: 6,
      });
    }
    for (let i = this.wake.length - 1; i >= 0; i--) {
      const p = this.wake[i];
      p.y += 120 * dt;
      p.radius += 26 * dt;
      p.alpha -= 1.35 * dt;
      if (p.alpha <= 0) {
        this.wake.splice(i, 1);
      }
    }

    // Clamp to navigable river bounds
    if (this.x < bounds.left) {
      this.x = bounds.left;
      this.vx = Math.max(0, this.vx);
    }
    if (this.x + this.width > bounds.right) {
      this.x = bounds.right - this.width;
      this.vx = Math.min(0, this.vx);
    }
    if (this.y < bounds.top) {
      this.y = bounds.top;
      this.vy = Math.max(0, this.vy);
    }
    if (this.y + this.height > bounds.bottom) {
      this.y = bounds.bottom - this.height;
      this.vy = Math.min(0, this.vy);
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
  }

  takeDamage(amount = 1) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = CONFIG.PLAYER.INVULN_DURATION;
    return true;
  }

  getBounds() {
    return {
      x: this.x + 4,
      y: this.y + 4,
      width: this.width - 8,
      height: this.height - 8,
    };
  }
}
