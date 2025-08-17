// Enhanced game engine for level-based gameplay
import type { Drop } from './entities';
import { createDrop } from './entities';
import { generateFromMix } from '../content/generators';
import { useGameStore } from '../content/gameState';
import { validateRegex, isTargetString, calculateScore } from '../regex/validation';

export class LevelGameEngine {
  private drops: Drop[] = [];
  private spawnAccumulator = 0;
  private dropIdCounter = 0;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private colsRef: React.MutableRefObject<number>;
  private colXRef: React.MutableRefObject<number[]>;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    colsRef: React.MutableRefObject<number>,
    colXRef: React.MutableRefObject<number[]>
  ) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.colsRef = colsRef;
    this.colXRef = colXRef;
  }

  spawn(deltaTime: number) {
    const gameState = useGameStore.getState();
    if (gameState.gameStatus !== 'playing') return;

    const wave = gameState.currentWaveConfig();
    if (!wave) return;

    this.spawnAccumulator += deltaTime;
    const spawnEveryMs = (60_000 / wave.spawnPerMin);

    while (this.spawnAccumulator >= spawnEveryMs) {
      this.spawnAccumulator -= spawnEveryMs;
      this.spawnDrop(wave);
    }
  }

  private spawnDrop(wave: any) {
    const id = this.dropIdCounter++;
    const col = Math.floor(Math.random() * this.colsRef.current);
    const x = this.colXRef.current[col];
    
    // Generate text based on wave configuration
    const text = generateFromMix(wave.mix, 0.25);
    
    // Measure text
    const metrics = this.ctx.measureText(text);
    const width = Math.ceil(metrics.width || text.length * 8);
    
    // Random speed within wave range
    const [minSpeed, maxSpeed] = wave.speedRange;
    const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
    
    const drop = createDrop(
      id,
      text,
      col,
      x,
      -36 * Math.max(1, window.devicePixelRatio || 1),
      speed,
      width,
      24 * Math.max(1, window.devicePixelRatio || 1)
    );
    
    this.drops.push(drop);
  }

  moveDrops(deltaTime: number) {
    const gameState = useGameStore.getState();
    if (gameState.gameStatus !== 'playing') return;

    const height = this.canvas.height;
    
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const drop = this.drops[i];
      drop.y += drop.speed * (deltaTime / 1000);
      
      if (drop.y > height) {
        this.drops.splice(i, 1);
        
        // Check if this was a target drop
        const wave = gameState.currentWaveConfig();
        if (wave && isTargetString(drop.text, gameState.level, wave)) {
          gameState.loseLife();
        }
      }
    }
  }

  resolveMatches(pattern: string, flags: string): {
    hits: number;
    targetHits: number;
    validation: ReturnType<typeof validateRegex>;
  } {
    const gameState = useGameStore.getState();
    const wave = gameState.currentWaveConfig();
    
    if (!wave || gameState.gameStatus !== 'playing') {
      return { hits: 0, targetHits: 0, validation: null as any };
    }

    // Validate the regex
    const testStrings = this.drops.map(d => d.text);
    const validation = validateRegex(pattern, flags, gameState.level, testStrings);

    if (!validation.isValid) {
      gameState.updateCombo(false);
      return { hits: 0, targetHits: 0, validation };
    }

    // Apply regex to visible drops
    let regex: RegExp;
    try {
      regex = new RegExp(pattern, flags);
    } catch {
      return { hits: 0, targetHits: 0, validation };
    }

    let hits = 0;
    let targetHits = 0;
    const hitDrops: Drop[] = [];

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const drop = this.drops[i];
      regex.lastIndex = 0;
      
      if (regex.test(drop.text)) {
        hits++;
        hitDrops.push(drop);
        
        // Check if this is a target
        if (isTargetString(drop.text, gameState.level, wave)) {
          targetHits++;
          gameState.destroyTarget();
        }
        
        // Remove the drop
        this.drops.splice(i, 1);
      }
    }

    // Update game state
    if (hits > 0) {
      gameState.updateCombo(true);
      
      // Calculate score
      const avgLength = hitDrops.reduce((sum, d) => sum + d.text.length, 0) / hitDrops.length;
      const score = calculateScore(
        avgLength,
        validation.usesRequiredConcepts,
        gameState.combo,
        1.0
      );
      
      gameState.updateScore(score);
    } else {
      gameState.updateCombo(false);
      gameState.updateScore(-10); // penalty for misfire
    }

    return { hits, targetHits, validation };
  }

  getVisibleDrops(): Drop[] {
    return this.drops.filter(drop => 
      drop.y >= 0 && drop.y < this.canvas.height
    );
  }

  getAllDrops(): Drop[] {
    return [...this.drops];
  }

  reset() {
    this.drops = [];
    this.spawnAccumulator = 0;
    this.dropIdCounter = 0;
  }
}
