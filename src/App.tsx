// src/App.tsx
import { useEffect, useRef, useState } from "react";
import type { Laser } from "./engine/entities";
import { STEP } from "./engine/gameLoop";
import { runGameLoop } from "./engine/gameLoop";
import { LevelGameEngine } from "./engine/levelEngine";
import { useGameStore } from "./content/gameState";
import { GameHUD } from "./ui/GameHUD";

const FONT = "48px ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
const BG = "#000";
const INK = "#22c55e";
const LASER = "#e11d48";

const COLS_MIN = 5;
const COLS_MAX = 10;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<LevelGameEngine | null>(null);
  const lasersRef = useRef<Laser[]>([]);
  const [pattern, setPattern] = useState<string>("");
  const [flags, setFlags] = useState<string>("g");
  const [error, setError] = useState<string>("");
  const [validationMessage, setValidationMessage] = useState<string>("");

  // Game state
  const gameState = useGameStore();
  
  // Layout
  const colsRef = useRef<number>(COLS_MIN);
  const colXRef = useRef<number[]>([]);

  // Initialize first level
  useEffect(() => {
    gameState.initLevel("L0-literals");
    setPattern(''); // Reset pattern for new level
  }, []);

  // Resize & layout
  useEffect(() => {
    const canvas = canvasRef.current!;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const resize = () => {
      // Fit canvas to container
      const parent = canvas.parentElement!;
      const w = parent.clientWidth || window.innerWidth;
      const h = Math.max(420, Math.min(window.innerHeight - 16, 900));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      // Columns based on width
      const cols = Math.max(COLS_MIN, Math.min(COLS_MAX, Math.floor(w / 160)));
      colsRef.current = cols;
      const pad = 24;
      const laneWidth = (w - pad * 2) / cols;
      colXRef.current = Array.from({ length: cols }, (_, i) => Math.floor((pad + laneWidth * (i + 0.5)) * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);
    return () => ro.disconnect();
  }, []);

  // Initialize game engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d")!;
    ctx.font = FONT;
    ctx.textBaseline = "top";
    
    engineRef.current = new LevelGameEngine(canvas, ctx, colsRef, colXRef);
  }, []);

  // Main game loop
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    function spawn() {
      if (engineRef.current) {
        engineRef.current.spawn(STEP);
      }
    }

    function moveDrops(dt: number) {
      if (engineRef.current) {
        engineRef.current.moveDrops(dt);
      }
      gameState.tick(dt);
    }

    function resolveMatches() {
      // This is handled by compileAndFire
    }

    function render() {
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw drops
      if (engineRef.current) {
        const drops = engineRef.current.getVisibleDrops();
        for (const d of drops) {
          const chars = d.text.split("");
          for (let i = 0; i < chars.length; i++) {
            ctx.fillStyle = INK;
            ctx.fillText(
              chars[i],
              colXRef.current[d.col] - Math.floor(d.width / 2),
              d.y + i * d.height
            );
          }
        }
      }
      
      // Draw lasers
      const nowMs = performance.now();
      lasersRef.current = lasersRef.current.filter(L => L.tEnd > nowMs);
      ctx.strokeStyle = LASER;
      ctx.lineWidth = 2 * dpr;
      for (const L of lasersRef.current) {
        ctx.beginPath();
        ctx.moveTo(Math.floor(canvas.width / 2), canvas.height - 4 * dpr);
        ctx.lineTo(L.x, L.y);
        ctx.stroke();
      }
    }

    const cancel = runGameLoop({ spawn, moveDrops, resolveMatches, render });
    return cancel;
  }, [gameState]);

  function compileAndFire() {
    if (!engineRef.current) return;
    
    setError("");
    setValidationMessage("");
    
    const result = engineRef.current.resolveMatches(pattern, flags);
    
    if (!result.validation.isValid) {
      setError(result.validation.errors.join('; '));
      return;
    }

    // Add laser effects for hits
    if (result.hits > 0) {
      const drops = engineRef.current.getAllDrops();
      for (const drop of drops) {
        if (new RegExp(pattern, flags).test(drop.text)) {
          lasersRef.current.push({
            x: drop.x,
            y: drop.y,
            tEnd: performance.now() + 180,
          });
        }
      }
    }

    // Show validation messages
    if (result.validation.suggestions.length > 0) {
      setValidationMessage(result.validation.suggestions.join('; '));
    } else if (result.targetHits > 0) {
      setValidationMessage(`Great! Hit ${result.targetHits} target(s)!`);
    } else if (result.hits > 0) {
      setValidationMessage(`Hit ${result.hits} drop(s), but no targets.`);
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") compileAndFire();
  }

  function handleLevelSelect(levelId: string) {
    gameState.initLevel(levelId);
    engineRef.current?.reset();
    setPattern('');
    setError('');
    setValidationMessage('');
  }

  function handleGameAction(action: string) {
    switch (action) {
      case 'reset':
        gameState.resetGame();
        engineRef.current?.reset();
        break;
      case 'pause':
        gameState.pauseGame();
        break;
      case 'resume':
        gameState.resumeGame();
        break;
      case 'next':
        gameState.nextLevel();
        engineRef.current?.reset();
        setPattern('');
        break;
    }
  }

  return (
    <div className="regexrain-root">
      <div className="regexrain-sidebar">
        <GameHUD />
        
        <div className="mt-6 space-y-4">
          <div>
            <label className="regexrain-label">Pattern</label>
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              className="regexrain-input"
              placeholder="Enter your regex pattern..."
              title="Regex pattern"
            />
          </div>

          <div>
            <label className="regexrain-label">Flags</label>
            <input
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              onKeyDown={onKey}
              className="regexrain-input"
              placeholder="g i m s u y"
              title="Regex flags"
            />
          </div>

          <button onClick={compileAndFire} className="regexrain-button w-full">
            Fire Regex! 🔥
          </button>

          {error && (
            <div className="regexrain-error">{error}</div>
          )}
          
          {validationMessage && !error && (
            <div className="regexrain-tip">{validationMessage}</div>
          )}

          <div className="space-y-2">
            <div className="text-xs text-gray-400">Game Controls:</div>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => handleGameAction('reset')}
                className="regexrain-button text-xs"
              >
                Reset
              </button>
              <button 
                onClick={() => handleGameAction(gameState.gameStatus === 'paused' ? 'resume' : 'pause')}
                className="regexrain-button text-xs"
              >
                {gameState.gameStatus === 'paused' ? 'Resume' : 'Pause'}
              </button>
            </div>
            {gameState.gameStatus === 'won' && (
              <button 
                onClick={() => handleGameAction('next')}
                className="regexrain-button w-full text-xs"
              >
                Next Level →
              </button>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs text-gray-400">Level Select:</div>
            <select 
              value={gameState.level.id}
              onChange={(e) => handleLevelSelect(e.target.value)}
              className="regexrain-input text-xs"
              title="Select Level"
            >
              <option value="L0-literals">L0: Literals</option>
              <option value="L1-character-classes">L1: Character Classes</option>
              <option value="L2-quantifiers">L2: Quantifiers</option>
              <option value="L3-anchors">L3: Anchors</option>
              <option value="L4-alternation">L4: Alternation</option>
            </select>
          </div>
        </div>
      </div>

      <div className="regexrain-canvas-wrap">
        <canvas ref={canvasRef} className="regexrain-canvas" />
      </div>
    </div>
  );
}
