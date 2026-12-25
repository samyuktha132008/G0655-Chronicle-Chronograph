# G0133: River Journey

Phase 1 foundation for a 2D HTML5 Canvas adventure game.

## Project Structure

```text
G0133-River-Journey/
├── index.html          # Single-screen shell, canvas, HUD, and state overlays
├── style.css           # Responsive viewport layout and UI styling
├── README.md
└── src/
    ├── main.js         # Entry point, DPR-aware responsive canvas scaling
    ├── config.js       # Logical resolution, palette, and gameplay constants
    ├── state.js        # Game state machine (MENU, PLAYING, PAUSED, LEVEL_CLEAR, GAME_OVER, VICTORY)
    ├── input.js        # Keyboard input manager (WASD / Arrows / P / R)
    ├── player.js       # Player boat entity and movement system
    ├── obstacles.js    # Obstacle spawning & update system (rock, log, whirlpool)
    ├── collision.js    # AABB collision detection helpers
    ├── levels.js       # Level definitions and progression manager
    ├── hud.js          # HUD stats and state overlay controller
    ├── renderer.js     # Layered 2D Canvas renderer
    └── game.js         # Core requestAnimationFrame loop coordinating all systems
```

## Running Locally

Because the project uses ES modules, serve the folder with any static HTTP server (for example, `npx serve G0133-River-Journey` or VS Code Live Server) and open it in a browser.

## Controls

- **Move:** `WASD` or `Arrow Keys`
- **Pause / Resume:** `P`
- **Restart:** `R`
