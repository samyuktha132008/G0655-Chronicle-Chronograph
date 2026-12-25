import { CONFIG } from "./config.js";

/**
 * Layered 2D Canvas renderer for G0133: River Journey.
 * Draws in logical coordinates (960 x 540); DPR scaling is handled on resize.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  render({ player, obstacles, level, scrollOffset, distanceTraveled, camera }) {
    const ctx = this.ctx;
    const W = CONFIG.LOGICAL_WIDTH;
    const H = CONFIG.LOGICAL_HEIGHT;
    const bankW = level.bankWidth;

    ctx.clearRect(0, 0, W, H);
    if (camera) camera.apply(ctx);

    // 1. River water base
    const grad = ctx.createLinearGradient(bankW, 0, W - bankW, 0);
    grad.addColorStop(0, CONFIG.COLORS.waterDeep);
    grad.addColorStop(0.5, CONFIG.COLORS.waterMid);
    grad.addColorStop(1, CONFIG.COLORS.waterDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 2. Animated water ripples
    this.drawRipples(ctx, bankW, W - bankW * 2, H, scrollOffset);

    // 3. River banks
    this.drawBanks(ctx, bankW, W, H, scrollOffset);

    // 4. Finish line dock when approaching the end of the level
    const remaining = level.distance - distanceTraveled;
    if (remaining < H + 80) {
      const dockY = player.y - remaining;
      this.drawFinishDock(ctx, bankW, W - bankW * 2, dockY);
    }

    // 5. Obstacles
    for (const obs of obstacles) {
      this.drawObstacle(ctx, obs);
    }

    // 6. Player boat
    this.drawPlayer(ctx, player);

    if (camera) camera.restore(ctx);
  }

  drawRipples(ctx, startX, riverWidth, height, scrollOffset) {
    ctx.strokeStyle = CONFIG.COLORS.waterRipple;
    ctx.lineWidth = 2;
    const spacingY = 64;
    const offset = scrollOffset % spacingY;

    for (let y = -spacingY + offset; y < height + spacingY; y += spacingY) {
      const rowIndex = Math.round((y - offset) / spacingY);
      const shiftX = (rowIndex % 2) * 55;
      for (let x = startX + 35 + shiftX; x < startX + riverWidth - 35; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 28, y);
        ctx.stroke();
      }
    }
  }

  drawBanks(ctx, bankW, W, H, scrollOffset) {
    // Left bank grass
    ctx.fillStyle = CONFIG.COLORS.bankGrass;
    ctx.fillRect(0, 0, bankW, H);
    // Right bank grass
    ctx.fillRect(W - bankW, 0, bankW, H);

    // Sandy shoreline edges
    ctx.fillStyle = CONFIG.COLORS.bankEdge;
    ctx.fillRect(bankW - 10, 0, 12, H);
    ctx.fillRect(W - bankW - 2, 0, 12, H);

    // Subtle bank shadows into water
    ctx.fillStyle = CONFIG.COLORS.bankShadow;
    ctx.fillRect(bankW + 2, 0, 12, H);
    ctx.fillRect(W - bankW - 14, 0, 12, H);

    // Scrolling foliage tufts for motion sense
    const spacing = 90;
    const offset = scrollOffset % spacing;
    ctx.fillStyle = "#23563b";
    for (let y = -spacing + offset; y < H + spacing; y += spacing) {
      ctx.beginPath();
      ctx.arc(bankW * 0.45, y, 16, 0, Math.PI * 2);
      ctx.arc(W - bankW * 0.45, y + 40, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFinishDock(ctx, startX, riverWidth, y) {
    ctx.save();
    ctx.fillStyle = CONFIG.COLORS.finishDock;
    ctx.fillRect(startX, y, riverWidth, 14);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    const tile = 20;
    for (let x = startX; x < startX + riverWidth; x += tile * 2) {
      ctx.fillRect(x, y, tile, 14);
    }
    ctx.restore();
  }

  drawObstacle(ctx, obs) {
    ctx.save();
    if (obs.type === "rock") {
      const cx = obs.x + obs.width / 2;
      const cy = obs.y + obs.height / 2;
      ctx.fillStyle = CONFIG.COLORS.rock;
      ctx.beginPath();
      ctx.ellipse(cx, cy, obs.width / 2, obs.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = CONFIG.COLORS.rockHighlight;
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy - 5, obs.width / 4, obs.height / 5, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.type === "log") {
      ctx.fillStyle = CONFIG.COLORS.log;
      ctx.beginPath();
      ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
      ctx.fill();
      ctx.fillStyle = CONFIG.COLORS.logHighlight;
      ctx.fillRect(obs.x + 8, obs.y + 5, obs.width - 16, 5);
    } else if (obs.type === "whirlpool") {
      const cx = obs.x + obs.width / 2;
      const cy = obs.y + obs.height / 2;
      ctx.translate(cx, cy);
      ctx.rotate(obs.angle);
      ctx.strokeStyle = CONFIG.COLORS.whirlpool;
      ctx.lineWidth = 3;
      for (let r = 8; r <= obs.width / 2; r += 9) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 1.45);
        ctx.stroke();
      }
    } else if (obs.type === "island") {
      const cx = obs.x + obs.width / 2;
      const cy = obs.y + obs.height / 2;
      // Sandy outer shore
      ctx.fillStyle = CONFIG.COLORS.bankEdge;
      ctx.beginPath();
      ctx.ellipse(cx, cy, obs.width / 2, obs.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Inner grassy land
      ctx.fillStyle = CONFIG.COLORS.bankGrass;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, obs.width * 0.38, obs.height * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      // Small foliage canopy clusters
      ctx.fillStyle = "#1f4f35";
      ctx.beginPath();
      ctx.arc(cx - 12, cy - 8, 12, 0, Math.PI * 2);
      ctx.arc(cx + 14, cy + 4, 10, 0, Math.PI * 2);
      ctx.arc(cx + 2, cy - 14, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.type === "barrier") {
      // Riverbank timber/stone barrier protruding into the channel
      ctx.fillStyle = "#5c4028";
      ctx.strokeStyle = "#362314";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 5);
      ctx.fill();
      ctx.stroke();
      // Vertical warning slats / posts
      ctx.fillStyle = "#c99a5b";
      for (let x = obs.x + 12; x < obs.x + obs.width - 10; x += 22) {
        ctx.fillRect(x, obs.y + 4, 6, obs.height - 8);
      }
    }
    ctx.restore();
  }

  drawPlayer(ctx, player) {
    // Water wake ripples behind the wooden boat
    if (player.wake && player.wake.length > 0) {
      ctx.save();
      for (const p of player.wake) {
        ctx.strokeStyle = `rgba(225, 248, 255, ${p.alpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Blink during invulnerability frames
    if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 12) % 2 === 0) {
      return;
    }

    const hw = player.width / 2;
    const hh = player.height / 2;
    const cx = player.x + hw;
    const cy = player.y + hh + Math.sin(player.bobPhase || 0) * 1.6;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(player.tilt);

    // Soft water shadow underneath the hull
    ctx.fillStyle = "rgba(8, 24, 32, 0.32)";
    ctx.beginPath();
    ctx.ellipse(3, 5, hw * 0.95, hh * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Small wooden boat outer hull (pointed bow, curved sides, flat stern)
    ctx.fillStyle = CONFIG.COLORS.playerHull;
    ctx.strokeStyle = CONFIG.COLORS.playerOutline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -hh); // bow tip
    ctx.quadraticCurveTo(hw * 1.08, -hh * 0.25, hw * 0.82, hh - 4);
    ctx.lineTo(-hw * 0.82, hh - 4);
    ctx.quadraticCurveTo(-hw * 1.08, -hh * 0.25, 0, -hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner recessed wood deck
    ctx.fillStyle = CONFIG.COLORS.playerHullDark;
    ctx.beginPath();
    ctx.moveTo(0, -hh + 8);
    ctx.quadraticCurveTo(hw * 0.72, -hh * 0.18, hw * 0.56, hh - 9);
    ctx.lineTo(-hw * 0.56, hh - 9);
    ctx.quadraticCurveTo(-hw * 0.72, -hh * 0.18, 0, -hh + 8);
    ctx.closePath();
    ctx.fill();

    // Subtle wood plank seams
    ctx.strokeStyle = "rgba(61, 30, 12, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -hh + 10);
    ctx.lineTo(0, hh - 10);
    ctx.moveTo(-hw * 0.3, -hh * 0.35);
    ctx.lineTo(-hw * 0.3, hh - 10);
    ctx.moveTo(hw * 0.3, -hh * 0.35);
    ctx.lineTo(hw * 0.3, hh - 10);
    ctx.stroke();

    // Wooden bench seats
    ctx.fillStyle = CONFIG.COLORS.playerSeat;
    ctx.strokeStyle = CONFIG.COLORS.playerOutline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-hw * 0.56, -4, hw * 1.12, 8, 2);
    ctx.roundRect(-hw * 0.48, hh - 19, hw * 0.96, 7, 2);
    ctx.fill();
    ctx.stroke();

    // Bow trim highlight
    ctx.fillStyle = CONFIG.COLORS.playerTrim;
    ctx.beginPath();
    ctx.moveTo(0, -hh + 3);
    ctx.lineTo(4, -hh + 12);
    ctx.lineTo(-4, -hh + 12);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
