// Game state management for Regex Rain using Zustand
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { GameState, LevelDefinition } from '../content/types';
import { levels } from '../content/levels';

interface GameStore extends GameState {
  // Actions
  initLevel: (levelId: string) => void;
  updateScore: (points: number) => void;
  loseLife: () => void;
  destroyTarget: () => void;
  updateCombo: (hit: boolean) => void;
  tick: (deltaTime: number) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  nextLevel: () => void;
  
  // Computed
  timeRemaining: () => number;
  progressPercent: () => number;
  currentWaveConfig: () => any;
}

export const useGameStore = create<GameStore>()(
  immer((set, get) => ({
    // Initial state
    level: levels[0],
    currentWave: 0,
    score: 0,
    lives: 3,
    quota: 15,
    startTime: 0,
    elapsedTime: 0,
    combo: 0,
    streak: 0,
    gameStatus: 'playing',

    // Actions
    initLevel: (levelId: string) => set((state) => {
      const level = levels.find(l => l.id === levelId);
      if (!level) return;
      
      state.level = level;
      state.currentWave = 0;
      state.score = 0;
      state.lives = level.lose.lives;
      state.quota = level.win.quota;
      state.startTime = performance.now();
      state.elapsedTime = 0;
      state.combo = 0;
      state.streak = 0;
      state.gameStatus = 'playing';
    }),

    updateScore: (points: number) => set((state) => {
      state.score += points;
      // Apply combo multiplier
      if (state.combo > 1) {
        const bonus = Math.floor(points * (state.combo * 0.1));
        state.score += bonus;
      }
    }),

    loseLife: () => set((state) => {
      state.lives--;
      state.combo = 0; // reset combo on life lost
      
      if (state.lives <= 0) {
        state.gameStatus = 'lost';
      }
    }),

    destroyTarget: () => set((state) => {
      state.quota--;
      state.streak++;
      
      // Check win condition
      if (state.quota <= 0) {
        state.gameStatus = 'won';
      }
      
      // Streak bonuses
      if (state.streak === 10) {
        state.score += 100;
      } else if (state.streak === 25) {
        state.score += 250;
      } else if (state.streak === 50) {
        state.score += 500;
      }
    }),

    updateCombo: (hit: boolean) => set((state) => {
      if (hit) {
        state.combo++;
      } else {
        state.combo = 0;
        state.streak = 0;
      }
    }),

    tick: (deltaTime: number) => set((state) => {
      if (state.gameStatus === 'playing') {
        state.elapsedTime += deltaTime;
        
        // Check time limit
        const level = state.level;
        if (level.win.timerSec && state.elapsedTime >= level.win.timerSec * 1000) {
          state.gameStatus = 'lost';
        }
      }
    }),

    pauseGame: () => set((state) => {
      if (state.gameStatus === 'playing') {
        state.gameStatus = 'paused';
      }
    }),

    resumeGame: () => set((state) => {
      if (state.gameStatus === 'paused') {
        state.gameStatus = 'playing';
      }
    }),

    resetGame: () => set((state) => {
      const level = state.level;
      state.currentWave = 0;
      state.score = 0;
      state.lives = level.lose.lives;
      state.quota = level.win.quota;
      state.startTime = performance.now();
      state.elapsedTime = 0;
      state.combo = 0;
      state.streak = 0;
      state.gameStatus = 'playing';
    }),

    nextLevel: () => set((state) => {
      const currentIndex = levels.findIndex(l => l.id === state.level.id);
      if (currentIndex >= 0 && currentIndex < levels.length - 1) {
        const nextLevel = levels[currentIndex + 1];
        state.level = nextLevel;
        state.currentWave = 0;
        state.lives = nextLevel.lose.lives;
        state.quota = nextLevel.win.quota;
        state.startTime = performance.now();
        state.elapsedTime = 0;
        state.combo = 0;
        state.streak = 0;
        state.gameStatus = 'playing';
      }
    }),

    // Computed getters
    timeRemaining: () => {
      const state = get();
      const timerSec = state.level.win.timerSec;
      if (!timerSec) return Infinity;
      
      const remainingMs = (timerSec * 1000) - state.elapsedTime;
      return Math.max(0, remainingMs / 1000);
    },

    progressPercent: () => {
      const state = get();
      const completed = state.level.win.quota - state.quota;
      return (completed / state.level.win.quota) * 100;
    },

    currentWaveConfig: () => {
      const state = get();
      const wave = state.level.waves[state.currentWave];
      return wave || state.level.waves[state.level.waves.length - 1];
    }
  }))
);
