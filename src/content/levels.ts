// Predefined levels for Regex Rain
import type { LevelDefinition } from './types';

export const levels: LevelDefinition[] = [
  {
    id: "L0-literals",
    title: "Literal Matches",
    description: "Match exact text - destroy all quoted strings",
    unlocks: ["literals"],
    columns: 5,
    win: { quota: 15, timerSec: 60 },
    lose: { lives: 3 },
    flags: "g",
    waves: [
      {
        t: 0,
        spawnPerMin: 60,
        speedRange: [30, 50],
        mix: [
          { tag: "quoted", weight: 3 },
          { tag: "noise", weight: 2 }
        ],
        targets: {
          tag: "quoted",
          must: "\".*?\"",
          distractors: ["'single'", "unmatched\""]
        }
      }
    ]
  },
  {
    id: "L1-character-classes",
    title: "Character Classes",
    description: "Use [0-9] or \\d to match digits",
    unlocks: ["character-classes", "digit-shorthand"],
    columns: 6,
    win: { quota: 20, timerSec: 90 },
    lose: { lives: 3 },
    flags: "g",
    waves: [
      {
        t: 0,
        spawnPerMin: 70,
        speedRange: [35, 55],
        mix: [
          { tag: "digits", weight: 4 },
          { tag: "noise", weight: 3 },
          { tag: "quoted", weight: 1 }
        ],
        targets: {
          tag: "digits",
          must: "\\d+",
          distractors: ["ID-abc-def", "test123"]
        }
      }
    ]
  },
  {
    id: "L2-quantifiers",
    title: "Quantifiers",
    description: "Use *, +, ? to match repeated patterns",
    unlocks: ["quantifiers", "star", "plus", "question"],
    columns: 6,
    win: { quota: 25, timerSec: 120 },
    lose: { lives: 3 },
    flags: "g",
    waves: [
      {
        t: 0,
        spawnPerMin: 80,
        speedRange: [40, 60],
        mix: [
          { tag: "email", weight: 3 },
          { tag: "digits", weight: 2 },
          { tag: "noise", weight: 2 }
        ],
        targets: {
          tag: "email",
          must: "\\w+@\\w+\\.\\w+",
          distractors: ["@example.com", "user@", "nodomain"]
        }
      }
    ]
  },
  {
    id: "L3-anchors",
    title: "Anchors",
    description: "Use ^ and $ to match start and end of strings",
    unlocks: ["anchors", "start-anchor", "end-anchor"],
    columns: 7,
    win: { quota: 30, timerSec: 150 },
    lose: { lives: 3 },
    flags: "gm",
    waves: [
      {
        t: 0,
        spawnPerMin: 85,
        speedRange: [45, 65],
        mix: [
          { tag: "hexcolor", weight: 4 },
          { tag: "digits", weight: 2 },
          { tag: "noise", weight: 2 }
        ],
        targets: {
          tag: "hexcolor",
          must: "^#[0-9A-Fa-f]{6}$",
          distractors: ["123ABC", "#GGG", "#12345"]
        }
      }
    ]
  },
  {
    id: "L4-alternation",
    title: "Alternation",
    description: "Use | to match multiple alternatives",
    unlocks: ["alternation", "pipe-operator"],
    columns: 7,
    win: { quota: 35, timerSec: 180 },
    lose: { lives: 3 },
    flags: "g",
    waves: [
      {
        t: 0,
        spawnPerMin: 90,
        speedRange: [50, 70],
        mix: [
          { tag: "date", weight: 3 },
          { tag: "email", weight: 2 },
          { tag: "noise", weight: 3 }
        ],
        targets: {
          tag: "date",
          must: "\\d{4}-\\d{2}-\\d{2}",
          distractors: ["2025-13-40", "25-01-01", "not-a-date"]
        }
      }
    ]
  }
];

export function getLevelById(id: string): LevelDefinition | undefined {
  return levels.find(level => level.id === id);
}

export function getNextLevel(currentId: string): LevelDefinition | undefined {
  const currentIndex = levels.findIndex(level => level.id === currentId);
  return currentIndex >= 0 && currentIndex < levels.length - 1 
    ? levels[currentIndex + 1] 
    : undefined;
}

export function getAllUnlocks(upToLevelId: string): string[] {
  const levelIndex = levels.findIndex(level => level.id === upToLevelId);
  if (levelIndex === -1) return [];
  
  const unlocks: string[] = [];
  for (let i = 0; i <= levelIndex; i++) {
    unlocks.push(...levels[i].unlocks);
  }
  return [...new Set(unlocks)]; // remove duplicates
}
