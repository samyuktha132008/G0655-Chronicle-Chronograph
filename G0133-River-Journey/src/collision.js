/**
 * Accurate sprite collision detection utilities.
 * Matches each obstacle's visual shape (ellipse, circle, or rectangle)
 * against the player's boat hull hitbox.
 */
export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Checks if an axis-aligned rectangle overlaps an ellipse.
 */
export function rectOverlapsEllipse(rect, cx, cy, rx, ry) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
  const dx = (closestX - cx) / Math.max(1, rx);
  const dy = (closestY - cy) / Math.max(1, ry);
  return dx * dx + dy * dy <= 1;
}

/**
 * Checks player hull hitbox against active obstacles using shape-accurate tests.
 * Returns the first newly hit obstacle, or null.
 */
export function findPlayerObstacleCollision(player, obstacles) {
  const playerBox = player.getBounds();
  for (const obs of obstacles) {
    if (obs.hit) continue;

    if (obs.shape === "ellipse" || obs.shape === "circle") {
      const cx = obs.x + obs.width / 2;
      const cy = obs.y + obs.height / 2;
      const rx = obs.width / 2 - 4;
      const ry = obs.height / 2 - 4;
      if (rectOverlapsEllipse(playerBox, cx, cy, rx, ry)) {
        return obs;
      }
    } else {
      const obsBox = {
        x: obs.x + 3,
        y: obs.y + 3,
        width: obs.width - 6,
        height: obs.height - 6,
      };
      if (rectsOverlap(playerBox, obsBox)) {
        return obs;
      }
    }
  }
  return null;
}
