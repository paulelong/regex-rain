// Level and content type definitions for Regex Rain

export interface LevelWave {
  t: number; // start time in seconds
  spawnPerMin: number;
  speedRange: [number, number]; // min/max speed in px/sec
  mix: Array<{
    tag: string;
    weight: number;
  }>;
  targets?: {
    tag: string;
    must: string; // the intended regex pattern concept
    distractors: string[];
  };
}

export interface LevelDefinition {
  id: string;
  title: string;
  description?: string;
  unlocks: string[]; // concepts unlocked in this level
  columns: number;
  win: {
    quota: number; // targets to destroy to win
    timerSec?: number; // optional time limit
  };
  lose: {
    lives: number;
  };
  flags: string; // default regex flags
  powerups?: string[];
  waves: LevelWave[];
}

export interface GameState {
  level: LevelDefinition;
  currentWave: number;
  score: number;
  lives: number;
  quota: number; // targets remaining
  startTime: number;
  elapsedTime: number;
  combo: number;
  streak: number;
  gameStatus: 'playing' | 'won' | 'lost' | 'paused';
}

export interface GeneratorConfig {
  tag: string;
  charset?: string;
  distractorRate?: number;
  rules: string[];
}

export interface ContentMix {
  generators: GeneratorConfig[];
  weights: Record<string, number>;
}
