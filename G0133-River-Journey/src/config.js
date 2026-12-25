/**
 * Global configuration and constants for G0133: River Journey.
 * All simulation logic runs in logical coordinates (960 x 540)
 * and scales cleanly to any viewport.
 */
export const CONFIG = {
  LOGICAL_WIDTH: 960,
  LOGICAL_HEIGHT: 540,
  MAX_DT: 0.05, // Clamp delta time to prevent physics tunneling on tab switch

  // River geometry (in logical coordinates)
  RIVER_MARGIN_X: 110,

  // Player defaults
  PLAYER: {
    WIDTH: 34,
    HEIGHT: 58,
    SPEED_X: 320,
    SPEED_Y: 240,
    ACCEL: 1450,
    DRAG: 4.2,          // Forward/back water resistance (lower = more momentum)
    LATERAL_DRAG: 2.8,  // Lower lateral resistance enables natural drifting
    MAX_ROTATION: 0.42, // radians (~24 deg)
    ROTATION_SMOOTH: 11,
    MAX_HEALTH: 3,
    INVULN_DURATION: 1.2,
    START_Y_RATIO: 0.78,
  },

  // Water physics constants
  WATER: {
    CURRENT_STRENGTH: 0.34, // Fraction of level scrollSpeed pushing boat downstream
    EDDY_STRENGTH: 48,      // Gentle side-to-side cross-current speed (px/s)
    WHIRLPOOL_PULL: 210,    // Radial + swirl pull strength near whirlpools
  },

  // Visual palette
  COLORS: {
    waterDeep: "#145369",
    waterMid: "#1b7288",
    waterRipple: "rgba(214, 244, 250, 0.22)",
    bankGrass: "#2f6f4e",
    bankEdge: "#c9b37e",
    bankShadow: "rgba(10, 26, 32, 0.28)",
    playerHull: "#b5672d",
    playerHullDark: "#8c4a1d",
    playerTrim: "#e0a96d",
    playerSeat: "#6e3916",
    playerOutline: "#3d1e0c",
    playerWake: "rgba(225, 248, 255, 0.45)",
    rock: "#6c7a82",
    rockHighlight: "#9aa8b0",
    log: "#7a4b2a",
    logHighlight: "#a66d43",
    whirlpool: "rgba(220, 248, 255, 0.45)",
    finishDock: "#e8b959",
  },
};
