import { CONFIG } from "./config.js";

/**
 * Obstacle spawning and update system.
 * Supports multiple obstacle types (rock, log, whirlpool) ready for expansion.
 */
export class ObstacleSystem {
  constructor() {
    this.items = [];
    this.spawnTimer = 0;
    this.scriptedQueue = [];
  }

  reset(level = null) {
    this.items = [];
    this.spawnTimer = 0.6;
    this.scriptedQueue = level && level.scriptedObstacles
      ? [...level.scriptedObstacles].sort((a, b) => a.triggerDistance - b.triggerDistance)
      : [];
  }

  update(dt, level, riverBounds, distanceTraveled = 0) {
    if (level.scriptedObstacles) {
      while (
        this.scriptedQueue.length > 0 &&
        distanceTraveled >= this.scriptedQueue[0].triggerDistance
      ) {
        const entry = this.scriptedQueue.shift();
        this.spawnFromSpec(entry, riverBounds);
      }
    } else {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawn(level, riverBounds);
        const jitter = (Math.random() - 0.5) * 0.35;
        this.spawnTimer = Math.max(0.45, level.spawnInterval + jitter);
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const obs = this.items[i];
      obs.y += (level.scrollSpeed + obs.speedOffset) * dt;
      if (obs.type === "whirlpool") {
        obs.angle += dt * 2.8;
      }
      if (obs.y > CONFIG.LOGICAL_HEIGHT + 80) {
        this.items.splice(i, 1);
      }
    }
  }

  spawnFromSpec(spec, riverBounds) {
    const type = spec.type;
    let width = 46;
    let height = 42;
    let speedOffset = 0;
    let shape = "ellipse";
    let side = spec.side || null;

    if (type === "log") {
      width = 104;
      height = 26;
      speedOffset = 0;
      shape = "rect";
    } else if (type === "whirlpool") {
      width = 58;
      height = 58;
      speedOffset = -10;
      shape = "circle";
    } else if (type === "island") {
      width = 96;
      height = 84;
      speedOffset = 0;
      shape = "ellipse";
    } else if (type === "barrier") {
      width = 88;
      height = 28;
      speedOffset = 0;
      shape = "rect";
      side = side || "left";
    }

    const playableWidth = Math.max(0, riverBounds.right - riverBounds.left - width);
    let x = riverBounds.left + (spec.xRatio ?? 0.5) * playableWidth;
    if (type === "barrier") {
      x = side === "left" ? riverBounds.left - 8 : riverBounds.right - width + 8;
    }

    this.items.push({
      type,
      shape,
      side,
      x,
      y: -height - 16,
      width,
      height,
      speedOffset,
      angle: Math.random() * Math.PI * 2,
      hit: false,
    });
  }

  spawn(level, riverBounds) {
    const pool = level.obstacleTypes;
    const type = pool[Math.floor(Math.random() * pool.length)];

    let width = 46;
    let height = 42;
    let speedOffset = 0;
    let shape = "ellipse";
    let side = null;

    if (type === "log") {
      width = 104;
      height = 26;
      speedOffset = 18;
      shape = "rect";
    } else if (type === "whirlpool") {
      width = 58;
      height = 58;
      speedOffset = -15;
      shape = "circle";
    } else if (type === "island") {
      width = 96;
      height = 84;
      speedOffset = 0;
      shape = "ellipse";
    } else if (type === "barrier") {
      width = 88;
      height = 28;
      speedOffset = 0;
      shape = "rect";
      side = Math.random() < 0.5 ? "left" : "right";
    }

    const playableWidth = riverBounds.right - riverBounds.left - width;
    let x = riverBounds.left + Math.max(0, Math.random() * playableWidth);

    if (type === "barrier") {
      // Flush against either the left or right riverbank
      x = side === "left" ? riverBounds.left - 8 : riverBounds.right - width + 8;
    }

    this.items.push({
      type,
      shape,
      side,
      x,
      y: -height - 16,
      width,
      height,
      speedOffset,
      angle: Math.random() * Math.PI * 2,
      hit: false,
    });
  }
}
