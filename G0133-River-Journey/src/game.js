import { CONFIG } from "./config.js";
import { StateManager, GameStates } from "./state.js";
import { InputManager } from "./input.js";
import { Player } from "./player.js";
import { ObstacleSystem } from "./obstacles.js";
import { findPlayerObstacleCollision } from "./collision.js";
import { LevelManager } from "./levels.js";
import { HudSystem } from "./hud.js";
import { Renderer } from "./renderer.js";
import { getWaterCurrent } from "./water.js";
import { Camera } from "./camera.js";

/**
 * Core Game controller and requestAnimationFrame loop.
 * Coordinates state, input, player, obstacles, collision, levels, HUD, and rendering.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.state = new StateManager(GameStates.MENU);
    this.input = new InputManager(window);
    this.player = new Player();
    this.obstacles = new ObstacleSystem();
    this.levels = new LevelManager();
    this.hud = new HudSystem();
    this.renderer = new Renderer(canvas);
    this.camera = new Camera();

    this.rafId = null;
    this.lastTime = 0;
    this.scrollOffset = 0;
    this.distanceTraveled = 0;
    this.score = 0;
    this.elapsedTime = 0;

    this.state.onChange((next) => {
      this.hud.syncState(next, this.getSnapshot());
    });

    this.hud.bindAction(() => this.handlePrimaryAction());
    this.hud.bindControls({
      onPause: () => this.togglePause(),
      onRestart: () => this.startNewGame(),
    });
  }

  togglePause() {
    if (this.state.is(GameStates.PLAYING)) {
      this.state.set(GameStates.PAUSED);
    } else if (this.state.is(GameStates.PAUSED)) {
      this.state.set(GameStates.PLAYING);
    }
  }

  start() {
    this.input.attach();
    this.hud.syncState(this.state.current, this.getSnapshot());
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.input.detach();
  }

  getSnapshot() {
    const level = this.levels.current;
    return {
      level,
      score: this.score,
      elapsedTime: this.elapsedTime,
      progress: level.distance > 0 ? this.distanceTraveled / level.distance : 0,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
    };
  }

  startNewGame() {
    this.levels.reset();
    this.score = 0;
    this.elapsedTime = 0;
    this.startLevel();
  }

  startLevel() {
    this.player.reset();
    this.obstacles.reset(this.levels.current);
    this.camera.reset();
    this.distanceTraveled = 0;
    this.hud.updateStats(this.getSnapshot());
    this.state.set(GameStates.PLAYING);
  }

  handlePrimaryAction() {
    switch (this.state.current) {
      case GameStates.MENU:
      case GameStates.GAME_OVER:
      case GameStates.VICTORY:
        this.startNewGame();
        break;
      case GameStates.PAUSED:
        this.state.set(GameStates.PLAYING);
        break;
      case GameStates.LEVEL_CLEAR:
        this.levels.advance();
        this.startLevel();
        break;
      default:
        break;
    }
  }

  loop(now) {
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, CONFIG.MAX_DT);

    this.handleGlobalShortcuts();
    this.update(dt);
    this.render();

    this.input.endFrame();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  handleGlobalShortcuts() {
    if (this.input.consumePress("KeyP")) {
      if (this.state.is(GameStates.PLAYING)) {
        this.state.set(GameStates.PAUSED);
      } else if (this.state.is(GameStates.PAUSED)) {
        this.state.set(GameStates.PLAYING);
      }
    }
    if (this.input.consumePress("KeyR") && !this.state.is(GameStates.MENU)) {
      this.startNewGame();
    }
  }

  update(dt) {
    const level = this.levels.current;

    // Gentle ambient river motion on menu
    if (this.state.is(GameStates.MENU)) {
      this.scrollOffset += 50 * dt;
      return;
    }

    if (!this.state.is(GameStates.PLAYING)) {
      return;
    }

    const riverBounds = this.levels.getRiverBounds();
    this.scrollOffset += level.scrollSpeed * dt;
    this.distanceTraveled += level.scrollSpeed * dt;
    this.score += dt * 10;
    this.elapsedTime += dt;

    const waterCurrent = getWaterCurrent(
      this.player,
      level,
      this.scrollOffset,
      riverBounds,
      this.obstacles.items
    );
    this.player.update(dt, this.input, riverBounds, waterCurrent);
    this.camera.update(dt, this.player);
    this.obstacles.update(dt, level, riverBounds, this.distanceTraveled);

    const hitObstacle = findPlayerObstacleCollision(this.player, this.obstacles.items);
    if (hitObstacle) {
      hitObstacle.hit = true;
      const damaged = this.player.takeDamage(1);
      if (damaged) {
        this.camera.shake(8, 0.3);
      }
      if (this.player.health <= 0) {
        this.hud.updateStats(this.getSnapshot());
        this.state.set(GameStates.GAME_OVER);
        return;
      }
    }

    if (this.distanceTraveled >= level.distance) {
      this.score += 100 * level.id;
      this.hud.updateStats(this.getSnapshot());
      this.state.set(this.levels.hasNext ? GameStates.LEVEL_CLEAR : GameStates.VICTORY);
      return;
    }

    this.hud.updateStats(this.getSnapshot());
  }

  render() {
    this.renderer.render({
      player: this.player,
      obstacles: this.obstacles.items,
      level: this.levels.current,
      scrollOffset: this.scrollOffset,
      distanceTraveled: this.distanceTraveled,
      camera: this.camera,
    });
  }
}
