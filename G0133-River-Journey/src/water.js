import { CONFIG } from "./config.js";

/**
 * Water physics & river current model.
 * Returns the local current vector (vx, vy) acting on the boat at (x, y).
 */
export function getWaterCurrent(player, level, scrollOffset, bounds, obstacles = []) {
  const centerX = (bounds.left + bounds.right) / 2;
  const halfWidth = Math.max(1, (bounds.right - bounds.left) / 2);
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;

  // Normalized distance from river center (0 at center, 1 at banks)
  const distFromCenter = Math.min(1, Math.abs(px - centerX) / halfWidth);

  // Main downstream current: strongest in the middle channel, slower near banks
  const channelFactor = 1 - 0.55 * distFromCenter * distFromCenter;
  const baseDownstream = level.scrollSpeed * CONFIG.WATER.CURRENT_STRENGTH * channelFactor;

  // Gentle sinusoidal cross-current eddies so the river feels alive
  const eddyFreq = 0.008;
  const lateralEddy =
    Math.sin((py + scrollOffset) * eddyFreq) *
    CONFIG.WATER.EDDY_STRENGTH *
    (level.id * 0.25 + 0.75);

  let vx = lateralEddy;
  let vy = baseDownstream;

  // Add swirling pull from nearby whirlpool obstacles
  for (const obs of obstacles) {
    if (obs.type !== "whirlpool") continue;
    const ox = obs.x + obs.width / 2;
    const oy = obs.y + obs.height / 2;
    const dx = ox - px;
    const dy = oy - py;
    const dist = Math.hypot(dx, dy);
    const radius = obs.width * 2.4;

    if (dist > 4 && dist < radius) {
      const strength = (1 - dist / radius) * CONFIG.WATER.WHIRLPOOL_PULL;
      const nx = dx / dist;
      const ny = dy / dist;
      // Radial pull + tangential swirl
      vx += (nx * 0.7 - ny * 0.7) * strength;
      vy += (ny * 0.7 + nx * 0.7) * strength;
    }
  }

  return { vx, vy };
}
