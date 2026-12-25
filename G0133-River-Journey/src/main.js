import { CONFIG } from "./config.js";
import { Game } from "./game.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

/**
 * Scales the canvas responsively to fit the viewport while preserving
 * the 16:9 logical aspect ratio (960 x 540) and sharp devicePixelRatio rendering.
 */
function resizeCanvas() {
  const padding = 24;
  const maxW = Math.max(320, window.innerWidth - padding);
  const maxH = Math.max(180, window.innerHeight - padding);
  const aspect = CONFIG.LOGICAL_WIDTH / CONFIG.LOGICAL_HEIGHT;

  let displayW = maxW;
  let displayH = displayW / aspect;
  if (displayH > maxH) {
    displayH = maxH;
    displayW = displayH * aspect;
  }

  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${Math.floor(displayW)}px`;
  canvas.style.height = `${Math.floor(displayH)}px`;
  canvas.width = Math.floor(displayW * dpr);
  canvas.height = Math.floor(displayH * dpr);

  // Map logical 960x540 coordinates onto the backing store
  const scaleX = canvas.width / CONFIG.LOGICAL_WIDTH;
  const scaleY = canvas.height / CONFIG.LOGICAL_HEIGHT;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const game = new Game(canvas);
game.start();
