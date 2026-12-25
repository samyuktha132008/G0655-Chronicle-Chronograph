/**
 * Collision detection utilities.
 * Keeps geometry checks isolated from entity and rendering logic.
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
 * Checks player bounding box against active obstacles.
 * Returns the first newly hit obstacle, or null.
 */
export function findPlayerObstacleCollision(player, obstacles) {
  const playerBox = player.getBounds();
  for (const obs of obstacles) {
    if (obs.hit) continue;
    const obsBox = {
      x: obs.x + 4,
      y: obs.y + 4,
      width: obs.width - 8,
      height: obs.height - 8,
    };
    if (rectsOverlap(playerBox, obsBox)) {
      return obs;
    }
  }
  return null;
}
