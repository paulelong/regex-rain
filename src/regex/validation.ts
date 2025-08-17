// Target validation and concept checking for Regex Rain
import type { LevelDefinition } from '../content/types';

export interface ValidationResult {
  isValid: boolean;
  usesRequiredConcepts: boolean;
  matches: RegExpMatchArray[];
  errors: string[];
  suggestions: string[];
}

// Concept detection patterns
const conceptPatterns = {
  'literals': /[a-zA-Z0-9]/,
  'character-classes': /\[[^\]]+\]/,
  'digit-shorthand': /\\d/,
  'word-shorthand': /\\w/,
  'space-shorthand': /\\s/,
  'quantifiers': /[*+?]/,
  'star': /\*/,
  'plus': /\+/,
  'question': /\?/,
  'anchors': /[\^$]/,
  'start-anchor': /\^/,
  'end-anchor': /\$/,
  'alternation': /\|/,
  'pipe-operator': /\|/,
  'groups': /\([^)]*\)/,
  'escaped': /\\./,
  'ranges': /\w-\w/,
  'negated-classes': /\[\^/,
  'word-boundary': /\\b/,
  'lazy': /\?\?|\*\?|\+\?/,
  'greedy': /[*+?](?!\?)/
};

export function validateRegex(
  pattern: string, 
  flags: string,
  level: LevelDefinition,
  testStrings: string[]
): ValidationResult {
  const result: ValidationResult = {
    isValid: false,
    usesRequiredConcepts: false,
    matches: [],
    errors: [],
    suggestions: []
  };

  // Try to compile the regex
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags);
    result.isValid = true;
  } catch (error: any) {
    result.errors.push(`Invalid regex: ${error.message}`);
    return result;
  }

  // Check if pattern uses required concepts for this level
  const requiredConcepts = level.unlocks;
  const usedConcepts: string[] = [];
  
  for (const concept of requiredConcepts) {
    if (conceptPatterns[concept as keyof typeof conceptPatterns]?.test(pattern)) {
      usedConcepts.push(concept);
    }
  }

  // For learning purposes, we want to encourage using the newly unlocked concepts
  result.usesRequiredConcepts = usedConcepts.length > 0;

  // Test the regex against target and distractor strings
  for (const testString of testStrings) {
    const matches = testString.match(regex);
    if (matches) {
      result.matches.push(matches);
    }
  }

  // Provide helpful suggestions based on the level
  if (!result.usesRequiredConcepts) {
    result.suggestions.push(`Try using: ${requiredConcepts.join(', ')}`);
  }

  // Level-specific suggestions
  switch (level.id) {
    case 'L0-literals':
      if (!pattern.includes('"')) {
        result.suggestions.push('Try matching quoted strings with "..."');
      }
      break;
    case 'L1-character-classes':
      if (!pattern.includes('[') && !pattern.includes('\\d')) {
        result.suggestions.push('Use [0-9] or \\d to match digits');
      }
      break;
    case 'L2-quantifiers':
      if (!/[*+?]/.test(pattern)) {
        result.suggestions.push('Use *, +, or ? to match repeated patterns');
      }
      break;
    case 'L3-anchors':
      if (!/[\^$]/.test(pattern)) {
        result.suggestions.push('Use ^ to match start or $ to match end');
      }
      break;
    case 'L4-alternation':
      if (!pattern.includes('|')) {
        result.suggestions.push('Use | to match multiple alternatives');
      }
      break;
  }

  return result;
}

// Check if a string should be considered a target based on level configuration
export function isTargetString(text: string, level: LevelDefinition, wave: any): boolean {
  if (!wave.targets) return false;
  
  const targetTag = wave.targets.tag;
  
  // Simple heuristic based on tag
  switch (targetTag) {
    case 'quoted':
      return /^"[^"]*"$/.test(text);
    case 'digits':
      return /^ID\d+-\d+-\d+$/.test(text);
    case 'email':
      return /^\w+@\w+\.\w+$/.test(text);
    case 'hexcolor':
      return /^#[0-9A-Fa-f]{6}$/.test(text);
    case 'date':
      return /^\d{4}-\d{2}-\d{2}$/.test(text) && !text.includes('13') && !text.includes('32');
    default:
      return false;
  }
}

// Calculate scoring based on match quality and concept usage
export function calculateScore(
  matchLength: number,
  usesRequiredConcepts: boolean,
  combo: number,
  difficultyFactor: number = 1
): number {
  let baseScore = 10 * matchLength * difficultyFactor;
  
  // Bonus for using required concepts
  if (usesRequiredConcepts) {
    baseScore *= 1.5;
  }
  
  // Combo multiplier
  if (combo > 1) {
    baseScore *= (1 + (combo * 0.1));
  }
  
  return Math.floor(baseScore);
}
