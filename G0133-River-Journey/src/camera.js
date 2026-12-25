import { CONFIG } from "./config.js";

/**
 * 2D Camera system with smooth look-ahead offset and impact screen shake.
 */
export class Camera {
  constructor() {
    this.offsetX = 0;
    this.offsetY = 0;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  reset() {
    this.offsetX = 0;
    this.offsetY = 0;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  /**
   * Triggers a decaying screen shake effect (e.g. on obstacle impact).
   */
  shake(intensity = 7, duration = 0.28) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
    this.shakeTime = this.shakeDuration;
  }

  update(dt, player) {
    // Subtle follow & look-ahead offset keeping the river centered on screen
    const centerX = CONFIG.LOGICAL_WIDTH / 2;
    const targetOffsetX = (centerX - (player.x + player.width / 2)) * 0.045;
    const targetOffsetY = -player.vy * 0.025;

    const smooth = Math.min(1, dt * 6);
    this.offsetX += (targetOffsetX - this.offsetX) * smooth;
    this.offsetY += (targetOffsetY - this.offsetY) * smooth;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const decay = this.shakeDuration > 0 ? this.shakeTime / this.shakeDuration : 0;
      const mag = this.shakeIntensity * decay;
      this.shakeX = (Math.random() * 2 - 1) * mag;
      this.shakeY = (Math.random() * 2 - 1) * mag;
      if (this.shakeTime === 0) {
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
      }
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(this.offsetX + this.shakeX, this.offsetY + this.shakeY);
  }

  restore(ctx) {
    ctx.restore();
  }
}
