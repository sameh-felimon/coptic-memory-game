import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { GameResult } from '../../types'

interface GameCompleteModalProps {
  result: GameResult
  onPlayAgain: () => void
  onSaveScore: () => void
  saveState: 'idle' | 'saving' | 'saved' | 'error'
}

export function GameCompleteModal({ result, onPlayAgain, onSaveScore, saveState }: GameCompleteModalProps) {
  const { session } = useAuth()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card bg-base-100 shadow-xl w-full max-w-sm">
        <div className="card-body items-center text-center gap-3">
          <h2 className="card-title">{result.outOfTime ? 'Out of time!' : 'Well done!'}</h2>
          <div className="stats stats-vertical sm:stats-horizontal shadow">
            <div className="stat">
              <div className="stat-title">Score</div>
              <div className="stat-value text-primary">{result.score}</div>
            </div>
            <div className="stat">
              <div className="stat-title">Moves</div>
              <div className="stat-value text-lg">{result.moves}</div>
            </div>
            <div className="stat">
              <div className="stat-title">Time</div>
              <div className="stat-value text-lg">{result.timeSeconds}s</div>
            </div>
          </div>

          {session ? (
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={saveState === 'saving' || saveState === 'saved'}
              onClick={onSaveScore}
            >
              {saveState === 'saving' && <span className="loading loading-spinner loading-sm" />}
              {saveState === 'saved' ? 'Score saved ✓' : saveState === 'error' ? 'Retry save' : 'Save score'}
            </button>
          ) : (
            <Link to="/login" className="btn btn-outline w-full">
              Sign in to save your score
            </Link>
          )}

          <div className="flex gap-2 w-full">
            <button type="button" className="btn btn-outline flex-1" onClick={onPlayAgain}>
              Play again
            </button>
            <Link to="/leaderboard" className="btn btn-outline flex-1">
              Leaderboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
