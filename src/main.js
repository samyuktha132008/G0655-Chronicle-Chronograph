// src/main.js
// Application entry point driving the 60 FPS requestAnimationFrame loop.

import { Game } from './game.js';

const canvas = document.getElementById('gameCanvas');
const game = new Game(canvas);

window.addEventListener('resize', () => {
  game.resize();
});

let lastTime = performance.now();

function frame(now) {
  // Clamp dt to keep physics stable if the tab loses focus
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  game.update(dt);
  game.render();

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
