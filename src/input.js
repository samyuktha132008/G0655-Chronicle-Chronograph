// src/input.js
// Keyboard & action input manager with edge detection and jump buffering.

const PREVENT_DEFAULT_CODES = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space',
]);

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this.jumpBuffer = 0;

    this._onKeyDown = (e) => {
      if (PREVENT_DEFAULT_CODES.has(e.code)) {
        e.preventDefault();
      }
      if (!this.keys.has(e.code)) {
        this.justPressed.add(e.code);
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.jumpBuffer = 0.13;
        }
      }
      this.keys.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onBlur = () => {
      this.keys.clear();
      this.justPressed.clear();
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  tick(dt) {
    if (this.jumpBuffer > 0) {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }
  }

  endFrame() {
    this.justPressed.clear();
  }

  isDown(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  wasPressed(...codes) {
    return codes.some((c) => this.justPressed.has(c));
  }

  consumeJumpBuffer() {
    if (this.jumpBuffer > 0) {
      this.jumpBuffer = 0;
      return true;
    }
    return false;
  }

  get moveAxis() {
    const left = this.isDown('ArrowLeft', 'KeyA') ? 1 : 0;
    const right = this.isDown('ArrowRight', 'KeyD') ? 1 : 0;
    return right - left;
  }

  get wantRewind() {
    return this.isDown('ShiftLeft', 'ShiftRight', 'KeyZ');
  }

  get wantSlow() {
    return this.isDown('KeyQ');
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
