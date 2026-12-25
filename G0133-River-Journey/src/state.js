/**
 * Game state machine for G0133: River Journey.
 */
export const GameStates = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  LEVEL_CLEAR: "LEVEL_CLEAR",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
});

export class StateManager {
  constructor(initialState = GameStates.MENU) {
    this.current = initialState;
    this.listeners = new Set();
  }

  is(state) {
    return this.current === state;
  }

  set(nextState) {
    if (this.current === nextState) return;
    const prev = this.current;
    this.current = nextState;
    for (const listener of this.listeners) {
      listener(nextState, prev);
    }
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
