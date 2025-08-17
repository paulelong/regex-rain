# Regex Rain - Level Gameplay Implementation

## Overview

I've implemented a complete level-based gameplay system for Regex Rain that transforms the simple MVP into a structured learning experience. The system includes:

## Core Features Implemented

### 1. Level System (`src/content/`)
- **Level Definitions**: JSON-based level configuration with 5 sample levels
- **Game State Management**: Zustand store for tracking progress, lives, score, combos
- **Content Generators**: Smart text generation for targets and distractors
- **Wave Configuration**: Dynamic spawn rates and difficulty progression

### 2. Enhanced Game Engine (`src/engine/levelEngine.ts`)
- **Integrated Spawning**: Uses level configuration to spawn appropriate content
- **Target Validation**: Distinguishes between target and distractor drops
- **Smart Scoring**: Rewards concept usage and accuracy
- **Life Management**: Lose lives when targets reach the bottom

### 3. Regex Validation System (`src/regex/validation.ts`)
- **Concept Detection**: Identifies which regex concepts are used
- **Educational Feedback**: Provides hints based on level requirements
- **Pattern Validation**: Ensures regex is syntactically correct
- **Learning Encouragement**: Rewards using newly unlocked concepts

### 4. Game UI (`src/ui/GameHUD.tsx`)
- **Progress Tracking**: Visual progress bar and statistics
- **Level Information**: Shows current level, objectives, and unlocks
- **Game Controls**: Pause, reset, and level selection
- **Real-time Feedback**: Combo tracking and streak bonuses

## Sample Levels

### L0: Literals
- **Goal**: Match quoted strings like `"hello world"`
- **Teaches**: Basic literal matching
- **Pattern Example**: `".*"`

### L1: Character Classes  
- **Goal**: Match ID numbers like `ID12-345-6789`
- **Teaches**: `[0-9]`, `\\d`, character classes
- **Pattern Example**: `ID\\d+-\\d+-\\d+`

### L2: Quantifiers
- **Goal**: Match email addresses
- **Teaches**: `*`, `+`, `?` quantifiers
- **Pattern Example**: `\\w+@\\w+\\.\\w+`

### L3: Anchors
- **Goal**: Match hex colors that start with # and are exactly 6 digits
- **Teaches**: `^`, `$` anchors for precise matching
- **Pattern Example**: `^#[0-9A-Fa-f]{6}$`

### L4: Alternation
- **Goal**: Match date formats
- **Teaches**: `|` operator for alternatives
- **Pattern Example**: `\\d{4}-\\d{2}-\\d{2}`

## Game Mechanics

### Scoring System
- **Base Score**: 10 points × match length × difficulty
- **Concept Bonus**: 1.5× multiplier for using required concepts
- **Combo Multiplier**: Increases with consecutive successful matches
- **Penalties**: -10 for misfires, -5 for missed targets

### Win/Lose Conditions
- **Win**: Destroy required quota of targets within time limit
- **Lose**: Lives reach zero (lose life when targets escape)
- **Progress**: Complete levels to unlock new concepts

### Educational Features
- **Progressive Unlocks**: Each level introduces new regex concepts
- **Contextual Hints**: Suggestions based on what the level teaches
- **Concept Validation**: Encourages using newly learned syntax
- **Immediate Feedback**: Visual and textual feedback on regex attempts

## Technical Implementation

### State Management
```typescript
// Game state with Zustand + Immer
const gameState = useGameStore();
gameState.initLevel("L0-literals");
gameState.destroyTarget(); // Updates quota and score
```

### Content Generation
```typescript
// Smart content generation based on level config
const text = generateFromMix(wave.mix, 0.25); // 25% distractors
const isTarget = isTargetString(text, level, wave);
```

### Regex Validation
```typescript
// Educational validation with concept checking
const validation = validateRegex(pattern, flags, level, testStrings);
if (validation.usesRequiredConcepts) {
  // Bonus points for using level concepts
}
```

## Usage

1. **Start the game**: Launches with Level 0 (Literals)
2. **Enter regex pattern**: Type regex in the pattern field
3. **Fire regex**: Press Enter or click Fire button
4. **Destroy targets**: Match the specified target patterns
5. **Progress**: Complete quota to advance to next level
6. **Learn concepts**: Each level teaches new regex syntax

## File Structure

```
src/
├── content/
│   ├── types.ts          # Type definitions
│   ├── levels.ts         # Level configurations
│   ├── generators.ts     # Content generation
│   └── gameState.ts      # State management
├── engine/
│   └── levelEngine.ts    # Enhanced game engine
├── regex/
│   └── validation.ts     # Regex validation & education
├── ui/
│   └── GameHUD.tsx       # Game interface
└── App.tsx               # Main application
```

## Next Steps

The level gameplay system is now fully functional! Players can:
- Progress through structured levels
- Learn regex concepts incrementally  
- Receive educational feedback
- Track their progress and improvement

The system is extensible - new levels can be easily added by defining them in `src/content/levels.ts` with appropriate generators and validation rules.
