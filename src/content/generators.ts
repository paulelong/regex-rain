// Content generators for different text types in Regex Rain

import type { GeneratorConfig } from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

// Generator functions
export function genNoise(): string {
  const len = randInt(6, 18);
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_";
  return Array.from({ length: len }, () => alphabet[randInt(0, alphabet.length - 1)]).join("");
}

export function genQuoted(): string {
  const words = ["alpha", "beta", "gamma", "delta", "omega", "regex", "rain", "laser", "match", "code", "data", "test"];
  const text = Array.from({ length: randInt(1, 3) }, () => choice(words)).join(" ");
  return `"${text}"`;
}

export function genQuotedDistractor(): string {
  // Distractors: single quotes, nested quotes, unmatched quotes
  const words = ["fake", "trick", "miss", "wrong"];
  const text = choice(words);
  const type = randInt(1, 4);
  switch (type) {
    case 1: return `'${text}'`; // single quotes
    case 2: return `"${text}`; // unmatched
    case 3: return `\\"${text}\\"`; // escaped quotes
    case 4: return `"${text} 'nested' ${text}"`; // nested with single quotes
    default: return `'${text}'`;
  }
}

export function genDigits(): string {
  return `ID${randInt(10, 99)}-${randInt(100, 999)}-${randInt(1000, 9999)}`;
}

export function genDigitsDistractor(): string {
  // Distractors: invalid formats, wrong separators
  const type = randInt(1, 3);
  switch (type) {
    case 1: return `ID${randInt(1, 9)}-${randInt(10, 99)}-${randInt(100, 999)}`; // wrong lengths
    case 2: return `${randInt(10, 99)}/${randInt(100, 999)}/${randInt(1000, 9999)}`; // no ID prefix
    case 3: return `ID${randInt(10, 99)}:${randInt(100, 999)}:${randInt(1000, 9999)}`; // wrong separator
    default: return genNoise();
  }
}

export function genEmail(): string {
  const names = ["alice", "bob", "charlie", "diana", "eve", "frank"];
  const domains = ["example.com", "test.org", "demo.net", "site.io"];
  return `${choice(names)}@${choice(domains)}`;
}

export function genEmailDistractor(): string {
  const names = ["alice", "bob", "charlie"];
  const domains = ["example.com", "test.org"];
  const type = randInt(1, 4);
  switch (type) {
    case 1: return `${choice(names)}at${choice(domains)}`; // missing @
    case 2: return `@${choice(domains)}`; // missing name
    case 3: return `${choice(names)}@`; // missing domain
    case 4: return `${choice(names)}@${choice(domains).replace('.', '')}`; // missing dot
    default: return genNoise();
  }
}

export function genHexColor(): string {
  const hex = () => randInt(0, 15).toString(16).toUpperCase();
  return `#${Array.from({ length: 6 }, hex).join('')}`;
}

export function genHexColorDistractor(): string {
  const hex = () => randInt(0, 15).toString(16).toUpperCase();
  const type = randInt(1, 3);
  switch (type) {
    case 1: return `${Array.from({ length: 6 }, hex).join('')}`; // missing #
    case 2: return `#${Array.from({ length: 3 }, hex).join('')}`; // short form
    case 3: return `#${Array.from({ length: 6 }, () => choice(['G', 'H', 'X', 'Z'])).join('')}`; // invalid chars
    default: return genNoise();
  }
}

export function genDate(): string {
  const year = randInt(2020, 2025);
  const month = randInt(1, 12).toString().padStart(2, '0');
  const day = randInt(1, 28).toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function genDateDistractor(): string {
  const year = randInt(2020, 2025);
  const month = randInt(13, 15); // invalid month
  const day = randInt(32, 40); // invalid day
  return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

// Generator registry
export const generators: Record<string, () => string> = {
  noise: genNoise,
  quoted: genQuoted,
  'quoted-distractor': genQuotedDistractor,
  digits: genDigits,
  'digits-distractor': genDigitsDistractor,
  email: genEmail,
  'email-distractor': genEmailDistractor,
  hexcolor: genHexColor,
  'hexcolor-distractor': genHexColorDistractor,
  date: genDate,
  'date-distractor': genDateDistractor,
};

// Helper to generate text based on tag and distractor rate
export function generateText(tag: string, isDistractor: boolean = false): string {
  const distractorTag = `${tag}-distractor`;
  
  if (isDistractor && generators[distractorTag]) {
    return generators[distractorTag]();
  }
  
  if (generators[tag]) {
    return generators[tag]();
  }
  
  // Fallback to noise
  return genNoise();
}

// Generate text based on mix configuration
export function generateFromMix(mix: Array<{tag: string, weight: number}>, distractorRate: number = 0.25): string {
  // Calculate total weight
  const totalWeight = mix.reduce((sum, item) => sum + item.weight, 0);
  
  // Pick random tag based on weights
  let random = Math.random() * totalWeight;
  let selectedTag = 'noise';
  
  for (const item of mix) {
    random -= item.weight;
    if (random <= 0) {
      selectedTag = item.tag;
      break;
    }
  }
  
  // Decide if this should be a distractor
  const isDistractor = Math.random() < distractorRate;
  
  return generateText(selectedTag, isDistractor);
}
