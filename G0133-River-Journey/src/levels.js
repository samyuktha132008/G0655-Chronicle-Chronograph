import { CONFIG } from "./config.js";

/**
 * Level definitions and progression manager.
 * Each level defines river width, scroll speed, distance target, and obstacle mix.
 */
export const LEVELS = [
  {
    id: 1,
    name: "Calm Shallows",
    distance: 1500,
    scrollSpeed: 145,
    spawnInterval: 1.5,
    bankWidth: CONFIG.RIVER_MARGIN_X,
    obstacleTypes: ["rock", "log", "barrier"],
    // Handcrafted two-step teaching layout:
    // Step 1: gentle left-to-right weave around static rocks & a barrier
    // Step 2: clear lane choice past a fallen log & small island toward the dock
    scriptedObstacles: [
      // Step 1: Wide S-curve introduction
      { triggerDistance: 80, type: "rock", xRatio: 0.28 },
      { triggerDistance: 280, type: "barrier", side: "right" },
      { triggerDistance: 490, type: "rock", xRatio: 0.68 },
      // Step 2: Pick a lane toward the destination dock
      { triggerDistance: 780, type: "log", xRatio: 0.16 },
      { triggerDistance: 1020, type: "island", xRatio: 0.56 },
      { triggerDistance: 1220, type: "barrier", side: "left" },
    ],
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
