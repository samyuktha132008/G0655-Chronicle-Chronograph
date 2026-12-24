// src/levels.js
// Four handcrafted sectors in the 1280x720 logical arena.

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const LEVELS = [
  {
    id: 1,
    name: 'Calibration Hall',
    subtitle: 'Collect the Chrono Shards and enter the Astrolabe Portal.',
    spawn: { x: 88, y: 540 },
    exit: { x: 1138, y: 204, w: 60, h: 86 },
    platforms: [
      { x: 0, y: 610, w: 420, h: 110 },
      { x: 350, y: 540, w: 180, h: 24 },
      { x: 580, y: 465, w: 190, h: 24 },
      { x: 820, y: 390, w: 180, h: 24 },
      { x: 1030, y: 290, w: 250, h: 430 },
      { x: 470, y: 640, w: 560, h: 80 },
    ],
    movingPlatforms: [],
    plates: [],
    gates: [],
    pendulums: [],
    shards: [
      { x: 440, y: 492 },
      { x: 675, y: 416 },
      { x: 910, y: 342 },
    ],
  },
  {
    id: 2,
    name: 'The Pendulum',
    subtitle: 'Hold Q to slow the brass pendulums or Shift to rewind.',
    spawn: { x: 76, y: 520 },
    exit: { x: 1146, y: 254, w: 60, h: 86 },
    platforms: [
      { x: 0, y: 590, w: 250, h: 130 },
      { x: 430, y: 520, w: 150, h: 26 },
      { x: 790, y: 440, w: 160, h: 26 },
      { x: 1060, y: 340, w: 220, h: 380 },
    ],
    movingPlatforms: [
      { x: 260, y: 560, w: 140, h: 20, dx: 0, dy: -70, speed: 1.4, phase: 0 },
      { x: 610, y: 475, w: 140, h: 20, dx: 35, dy: -30, speed: 1.7, phase: 1.2 },
    ],
    plates: [],
    gates: [],
    pendulums: [
      { pivotX: 505, pivotY: 130, length: 325, amp: 0.58, speed: 1.85, phase: 0, radius: 22 },
      { pivotX: 870, pivotY: 95, length: 280, amp: 0.52, speed: 2.1, phase: 1.8, radius: 22 },
    ],
    shards: [
      { x: 330, y: 435 },
      { x: 505, y: 470 },
      { x: 870, y: 390 },
    ],
  },
  {
    id: 3,
    name: 'Dual Resonance',
    subtitle: 'Stand on the brass plate, then press E to leave an Echo holding the gate.',
    spawn: { x: 80, y: 520 },
    exit: { x: 1130, y: 294, w: 60, h: 86 },
    platforms: [
      { x: 0, y: 590, w: 1280, h: 130 },
      { x: 260, y: 470, w: 190, h: 24 },
      { x: 560, y: 380, w: 260, h: 24 },
      { x: 960, y: 380, w: 320, h: 24 },
      { x: 960, y: 120, w: 24, h: 260 }, // upper frame above gate
    ],
    movingPlatforms: [
      { x: 470, y: 495, w: 100, h: 20, dx: 0, dy: -115, speed: 1.3, phase: 0 },
    ],
    plates: [
      { id: 'plateA', x: 150, y: 578, w: 88, h: 12 },
    ],
    gates: [
      { id: 'gateA', plateId: 'plateA', x: 960, y: 380, w: 26, h: 210 },
    ],
    pendulums: [],
    shards: [
      { x: 355, y: 422 },
      { x: 690, y: 332 },
      { x: 870, y: 530 },
    ],
  },
  {
    id: 4,
    name: 'Grand Orrery',
    subtitle: 'Master Echoes, Time Slow, and precision jumps to restore the timeline.',
    spawn: { x: 74, y: 520 },
    exit: { x: 1146, y: 174, w: 60, h: 86 },
    platforms: [
      { x: 0, y: 590, w: 320, h: 130 },
      { x: 390, y: 530, w: 190, h: 24 },
      { x: 660, y: 470, w: 190, h: 24 },
      { x: 920, y: 540, w: 360, h: 180 },
      { x: 1060, y: 260, w: 220, h: 28 },
    ],
    movingPlatforms: [
      { x: 865, y: 420, w: 130, h: 20, dx: 0, dy: -120, speed: 1.55, phase: 0.4 },
    ],
    plates: [
      { id: 'plateB', x: 180, y: 578, w: 88, h: 12 },
    ],
    gates: [
      { id: 'gateB', plateId: 'plateB', x: 1060, y: 100, w: 24, h: 160 },
    ],
    pendulums: [
      { pivotX: 485, pivotY: 110, length: 340, amp: 0.54, speed: 1.9, phase: 0, radius: 22 },
      { pivotX: 755, pivotY: 85, length: 310, amp: 0.5, speed: 2.2, phase: 1.4, radius: 20 },
    ],
    shards: [
      { x: 485, y: 482 },
      { x: 755, y: 422 },
      { x: 930, y: 250 },
    ],
  },
];
