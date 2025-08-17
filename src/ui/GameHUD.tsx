// Game HUD component for Regex Rain
import { useGameStore } from '../content/gameState';

export function GameHUD() {
  const {
    level,
    score,
    lives,
    quota,
    combo,
    streak,
    gameStatus,
    timeRemaining,
    progressPercent
  } = useGameStore();

  const formatTime = (seconds: number): string => {
    if (seconds === Infinity) return '∞';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = () => {
    switch (gameStatus) {
      case 'won': return 'text-green-400';
      case 'lost': return 'text-red-400';
      case 'paused': return 'text-yellow-400';
      default: return 'text-blue-400';
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">{level.title}</h2>
        <p className="text-sm text-gray-400">{level.description}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-400">Score:</span>
          <div className="text-xl font-mono text-green-400">{score.toLocaleString()}</div>
        </div>
        
        <div>
          <span className="text-gray-400">Lives:</span>
          <div className="text-xl font-mono text-red-400">
            {'❤️'.repeat(lives)}
            {'🖤'.repeat(Math.max(0, level.lose.lives - lives))}
          </div>
        </div>

        <div>
          <span className="text-gray-400">Targets:</span>
          <div className="text-xl font-mono text-blue-400">{quota}</div>
        </div>

        <div>
          <span className="text-gray-400">Time:</span>
          <div className="text-xl font-mono text-yellow-400">{formatTime(timeRemaining())}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="text-xs text-gray-400">Progress</div>
        <div className="w-full bg-gray-700 rounded-full h-2 relative">
          <div 
            className={`bg-blue-500 h-2 rounded-full regexrain-progress-bar absolute left-0 top-0`}
            style={{ width: `${Math.min(100, Math.max(0, progressPercent()))}%` }}
          />
        </div>
        <div className="text-xs text-gray-400 text-right">
          {Math.round(progressPercent())}%
        </div>
      </div>

      {/* Combo and streak */}
      {(combo > 1 || streak > 5) && (
        <div className="space-y-1">
          {combo > 1 && (
            <div className="text-sm">
              <span className="text-gray-400">Combo:</span>
              <span className="ml-2 text-orange-400 font-bold">×{combo}</span>
            </div>
          )}
          {streak > 5 && (
            <div className="text-sm">
              <span className="text-gray-400">Streak:</span>
              <span className="ml-2 text-purple-400 font-bold">{streak}</span>
            </div>
          )}
        </div>
      )}

      {/* Game status */}
      <div className={`text-center font-bold ${getStatusColor()}`}>
        {gameStatus === 'won' && '🎉 LEVEL COMPLETE! 🎉'}
        {gameStatus === 'lost' && '💀 GAME OVER 💀'}
        {gameStatus === 'paused' && '⏸️ PAUSED ⏸️'}
      </div>

      {/* Unlocked concepts */}
      <div className="space-y-1">
        <div className="text-xs text-gray-400">Available Concepts:</div>
        <div className="text-xs text-green-400 flex flex-wrap gap-1">
          {level.unlocks.map(unlock => (
            <span key={unlock} className="bg-gray-800 px-2 py-1 rounded">
              {unlock}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
