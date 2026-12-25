import { CONFIG } from "./config.js";

/**
 * Level definitions and progression manager.
 * Each level defines river width, scroll speed, distance target, and obstacle mix.
 */
export const LEVELS = [
  {
    id: 1,
    name: "Calm Shallows",
    distance: 1800,
    scrollSpeed: 150,
    spawnInterval: 1.35,
    bankWidth: CONFIG.RIVER_MARGIN_X,
    obstacleTypes: ["rock", "log", "barrier"],
  },
  {
    id: 2,
    name: "Driftwood Bend",
    distance: 2600,
    scrollSpeed: 185,
    spawnInterval: 1.05,
    bankWidth: CONFIG.RIVER_MARGIN_X + 20,
    obstacleTypes: ["rock", "log", "island", "barrier", "whirlpool"],
  },
  {
    id: 3,
    name: "Stone Rapids",
    distance: 3400,
    scrollSpeed: 225,
    spawnInterval: 0.85,
    bankWidth: CONFIG.RIVER_MARGIN_X + 35,
    obstacleTypes: ["rock", "log", "island", "barrier", "whirlpool"],
  },
];

export class LevelManager {
  constructor() {
    this.index = 0;
  }

  get current() {
    return LEVELS[this.index];
  }

  get hasNext() {
    return this.index < LEVELS.length - 1;
  }

  getRiverBounds() {
    const bank = this.current.bankWidth;
    return {
      left: bank + 8,
      right: CONFIG.LOGICAL_WIDTH - bank - 8,
      top: 56,
      bottom: CONFIG.LOGICAL_HEIGHT - 16,
    };
  }

  reset() {
    this.index = 0;
  }

  advance() {
    if (this.hasNext) {
      this.index += 1;
      return true;
    }
    return false;
  }
}
