// src/renderer.js
// Draws the 1280x720 astronomical brass observatory scene with DPR scaling.

import { WORLD_WIDTH, WORLD_HEIGHT } from './levels.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = Array.from({ length: 90 }, (_, i) => ({
      x: ((i * 197.3) % WORLD_WIDTH),
      y: ((i * 113.7) % (WORLD_HEIGHT - 80)),
      r: (i % 3 === 0 ? 1.8 : 1.0),
      a: 0.25 + ((i * 37) % 60) / 100,
      phase: i * 0.7,
    }));
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.scaleX = width / WORLD_WIDTH;
    this.scaleY = height / WORLD_HEIGHT;
  }

  render(state) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.scaleX, this.scaleY);

    // Subtle screen shake
    if (state.shake > 0) {
      const mag = state.shake * 6;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this._drawBackground(ctx, state);
    this._drawConduits(ctx, state);
    this._drawPlatforms(ctx, state);
    this._drawMovingPlatforms(ctx, state);
    this._drawPlates(ctx, state);
    this._drawGates(ctx, state);
    this._drawExit(ctx, state);
    this._drawShards(ctx, state);
    this._drawPendulums(ctx, state);

    // Faint rewind trail when rewinding or echoing
    if (state.chronograph.isRewinding && state.chronograph.history.length > 4) {
      this._drawTrail(ctx, state.chronograph.history, '#f4d89a');
    }

    if (state.chronograph.echo) {
      this._drawEcho(ctx, state.chronograph.echo, state.time);
    }

    this._drawPlayer(ctx, state.player, state.time, state.chronograph.isRewinding);
    this._drawParticles(ctx, state.particles);

    // Sector subtitle banner inside canvas
    if (state.bannerTimer > 0 && state.level) {
      const alpha = Math.min(1, state.bannerTimer * 1.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f4d89a';
      ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`SECTOR 0${state.level.id}: ${state.level.name.toUpperCase()}`, WORLD_WIDTH / 2, 108);
      ctx.fillStyle = '#b9c8df';
      ctx.font = '500 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(state.level.subtitle, WORLD_WIDTH / 2, 132);
      ctx.restore();
    }

    // Chronograph screen effects
    if (state.chronograph.isRewinding) {
      this._drawChronoVignette(ctx, 'rgba(244, 216, 154, 0.22)', '#f4d89a', state.time);
    } else if (state.chronograph.isSlowing) {
      this._drawChronoVignette(ctx, 'rgba(90, 150, 255, 0.18)', '#7fb5ff', state.time);
    }

    ctx.restore();
  }

  _drawBackground(ctx, state) {
    const grad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    grad.addColorStop(0, '#090e1c');
    grad.addColorStop(0.55, '#101830');
    grad.addColorStop(1, '#18213c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Stars
    for (const s of this.stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(state.time * 1.8 + s.phase);
      ctx.fillStyle = `rgba(235, 244, 255, ${s.a * twinkle})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Giant rotating astrolabe rings in background
    ctx.save();
    ctx.translate(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.48);
    ctx.strokeStyle = 'rgba(217, 177, 102, 0.08)';
    ctx.lineWidth = 2;

    ctx.save();
    ctx.rotate(state.chronograph.worldTime * 0.06);
    ctx.beginPath();
    ctx.arc(0, 0, 260, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, 340, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-state.chronograph.worldTime * 0.04);
    ctx.strokeStyle = 'rgba(69, 227, 216, 0.06)';
    ctx.beginPath();
    ctx.arc(0, 0, 185, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 185, Math.sin(a) * 185);
      ctx.lineTo(Math.cos(a) * 260, Math.sin(a) * 260);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  _drawConduits(ctx, state) {
    if (!state.level) return;
    for (const gate of state.gates) {
      const plate = state.plates.find((p) => p.id === gate.plateId);
      if (!plate) continue;
      ctx.save();
      ctx.strokeStyle = gate.open ? '#45e3d8' : 'rgba(217, 177, 102, 0.35)';
      ctx.lineWidth = gate.open ? 3 : 2;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -state.time * (gate.open ? 42 : 0);
      ctx.beginPath();
      ctx.moveTo(plate.x + plate.w / 2, plate.y + plate.h / 2);
      ctx.lineTo(plate.x + plate.w / 2, gate.y + gate.h - 20);
      ctx.lineTo(gate.x + gate.w / 2, gate.y + gate.h - 20);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawPlatforms(ctx, state) {
    if (!state.level) return;
    for (const p of state.level.platforms) {
      // Obsidian body
      const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      g.addColorStop(0, '#1f2940');
      g.addColorStop(1, '#101626');
      ctx.fillStyle = g;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Brass trim top edge
      ctx.fillStyle = '#c89e4e';
      ctx.fillRect(p.x, p.y, p.w, 4);
      ctx.strokeStyle = 'rgba(244, 216, 154, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
    }
  }

  _drawMovingPlatforms(ctx, state) {
    for (const mp of state.movingPlatforms) {
      ctx.save();
      const g = ctx.createLinearGradient(mp.x, mp.y, mp.x, mp.y + mp.h);
      g.addColorStop(0, '#3a4a6b');
      g.addColorStop(1, '#1d273d');
      ctx.fillStyle = g;
      ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
      ctx.fillStyle = '#45e3d8';
      ctx.fillRect(mp.x, mp.y, mp.w, 3);
      ctx.strokeStyle = 'rgba(69, 227, 216, 0.45)';
      ctx.strokeRect(mp.x + 0.5, mp.y + 0.5, mp.w - 1, mp.h - 1);
      ctx.restore();
    }
  }

  _drawPlates(ctx, state) {
    for (const plate of state.plates) {
      const pressedOffset = plate.pressed ? 5 : 0;
      ctx.fillStyle = plate.pressed ? '#45e3d8' : '#d9b166';
      ctx.fillRect(plate.x, plate.y + pressedOffset, plate.w, plate.h - pressedOffset);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(plate.x + 6, plate.y + pressedOffset + 1, plate.w - 12, 2);
      if (plate.pressed) {
        ctx.fillStyle = 'rgba(69, 227, 216, 0.25)';
        ctx.fillRect(plate.x - 4, plate.y - 6, plate.w + 8, 12);
      }
    }
  }

  _drawGates(ctx, state) {
    for (const gate of state.gates) {
      if (gate.openAmount >= 0.99) continue;
      const drawH = gate.h * (1 - gate.openAmount);
      ctx.save();
      ctx.fillStyle = 'rgba(217, 177, 102, 0.2)';
      ctx.fillRect(gate.x, gate.y, gate.w, drawH);
      ctx.strokeStyle = '#f4d89a';
      ctx.lineWidth = 2;
      ctx.strokeRect(gate.x + 1, gate.y + 1, gate.w - 2, drawH - 2);
      // Glowing energy bars
      ctx.fillStyle = '#45e3d8';
      ctx.fillRect(gate.x + gate.w / 2 - 2, gate.y + 6, 4, Math.max(0, drawH - 12));
      ctx.restore();
    }
  }

  _drawPendulums(ctx, state) {
    for (const pen of state.pendulums) {
      ctx.save();
      // Pivot mount
      ctx.fillStyle = '#7c5620';
      ctx.beginPath();
      ctx.arc(pen.pivotX, pen.pivotY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f4d89a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Rod
      ctx.strokeStyle = '#c89e4e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pen.pivotX, pen.pivotY);
      ctx.lineTo(pen.bobX, pen.bobY);
      ctx.stroke();

      // Glowing bob hazard
      const glow = ctx.createRadialGradient(pen.bobX, pen.bobY, 4, pen.bobX, pen.bobY, pen.radius * 1.6);
      glow.addColorStop(0, 'rgba(255, 110, 90, 0.85)');
      glow.addColorStop(1, 'rgba(255, 80, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pen.bobX, pen.bobY, pen.radius * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d9534f';
      ctx.beginPath();
      ctx.arc(pen.bobX, pen.bobY, pen.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f4d89a';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawShards(ctx, state) {
    for (const s of state.shards) {
      if (s.collected) continue;
      const bob = Math.sin(state.time * 3.2 + s.phase) * 5;
      const cx = s.x;
      const cy = s.y + bob;

      ctx.save();
      ctx.translate(cx, cy);
      // Halo
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      halo.addColorStop(0, 'rgba(244, 216, 154, 0.7)');
      halo.addColorStop(1, 'rgba(244, 216, 154, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      // Diamond
      ctx.rotate(Math.sin(state.time * 2 + s.phase) * 0.12);
      ctx.fillStyle = '#f4d89a';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 14);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawExit(ctx, state) {
    if (!state.level) return;
    const ex = state.level.exit;
    const cx = ex.x + ex.w / 2;
    const cy = ex.y + ex.h / 2;

    ctx.save();
    // Portal glow
    const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 56);
    grad.addColorStop(0, 'rgba(69, 227, 216, 0.75)');
    grad.addColorStop(0.5, 'rgba(69, 227, 216, 0.22)');
    grad.addColorStop(1, 'rgba(69, 227, 216, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fill();

    // Arch frame
    ctx.strokeStyle = '#f4d89a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(ex.x, ex.y, ex.w, ex.h, 28);
    ctx.stroke();

    // Rotating inner ring
    ctx.translate(cx, cy);
    ctx.rotate(state.time * 1.4);
    ctx.strokeStyle = '#45e3d8';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawTrail(ctx, history, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    const start = Math.max(0, history.length - 60);
    for (let i = start; i < history.length; i += 2) {
      const f = history[i];
      if (i === start) ctx.moveTo(f.x + 14, f.y + 20);
      else ctx.lineTo(f.x + 14, f.y + 20);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawEcho(ctx, echo, time) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, echo.life * 0.58);
    this._drawAutomaton(ctx, echo.x, echo.y, echo.w || 28, echo.h || 40, echo.facing, true, time);
    ctx.restore();
  }

  _drawPlayer(ctx, p, time, rewinding) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const by = p.y + p.h;
    ctx.translate(cx, by);
    ctx.scale(p.squashX, p.squashY);
    ctx.translate(-cx, -by);
    this._drawAutomaton(ctx, p.x, p.y, p.w, p.h, p.facing, false, time, rewinding);
    ctx.restore();
  }

  _drawAutomaton(ctx, x, y, w, h, facing, isEcho, time, rewinding = false) {
    const cx = x + w / 2;

    // Scarf / ribbon
    ctx.save();
    ctx.strokeStyle = isEcho ? '#45e3d8' : (rewinding ? '#f4d89a' : '#45e3d8');
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - facing * 4, y + 18);
    ctx.quadraticCurveTo(
      cx - facing * 18,
      y + 16 + Math.sin(time * 8) * 4,
      cx - facing * 26,
      y + 26 + Math.cos(time * 8) * 3
    );
    ctx.stroke();
    ctx.restore();

    // Torso
    ctx.fillStyle = isEcho ? '#1e6b75' : '#c89e4e';
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 15, w - 6, h - 18, 6);
    ctx.fill();
    ctx.strokeStyle = isEcho ? '#7ff7ee' : '#f4d89a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Head
    ctx.fillStyle = isEcho ? '#248996' : '#1b2438';
    ctx.beginPath();
    ctx.roundRect(x + 2, y, w - 4, 18, 7);
    ctx.fill();
    ctx.strokeStyle = isEcho ? '#7ff7ee' : '#f4d89a';
    ctx.stroke();

    // Glowing visor eye
    ctx.fillStyle = rewinding ? '#f4d89a' : '#45e3d8';
    const eyeX = facing >= 0 ? x + w - 12 : x + 4;
    ctx.fillRect(eyeX, y + 6, 8, 5);

    // Legs
    ctx.fillStyle = isEcho ? '#45e3d8' : '#7c5620';
    ctx.fillRect(x + 6, y + h - 5, 6, 5);
    ctx.fillRect(x + w - 12, y + h - 5, 6, 5);
  }

  _drawParticles(ctx, particles) {
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawChronoVignette(ctx, tint, accent, time) {
    ctx.save();
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(time * 8);
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, WORLD_WIDTH - 6, WORLD_HEIGHT - 6);
    ctx.restore();
  }
}
