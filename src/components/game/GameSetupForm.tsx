import { useEffect, useState } from 'react'
import { GAME_MODE_LABELS, GRID_SIZE_OPTIONS, WORD_DIFFICULTY_OPTIONS, enoughCardsFor, maxGridSizeFor } from '../../utils/gameLogic'
import type { CardRow, GameMode, GameSetup, GridSize, WordDifficulty } from '../../types'

interface GameSetupFormProps {
  cards: CardRow[]
  onStart: (setup: GameSetup) => void
}

const GAME_MODES: { id: GameMode; description: string }[] = [
  { id: 'relaxed', description: 'Board flashes face-up for 3s before you start. No time pressure.' },
  { id: 'timed', description: 'Timer counts up. Faster + fewer moves scores higher.' },
  { id: 'countdown', description: 'Beat the clock before it runs out.' },
]

export function GameSetupForm({ cards, onStart }: GameSetupFormProps) {
  const [wordDifficulty, setWordDifficulty] = useState<WordDifficulty>('beginner')
  const [gridSize, setGridSize] = useState<GridSize>('small')
  const [gameMode, setGameMode] = useState<GameMode>('relaxed')

  const pool = cards.filter((card) => card.word_difficulty === wordDifficulty)

  useEffect(() => {
    if (enoughCardsFor(pool, gridSize)) return
    const fallback = maxGridSizeFor(pool)
    if (fallback) setGridSize(fallback)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordDifficulty, pool.length])

  return (
    <div className="card bg-base-100 shadow-md w-full max-w-2xl">
      <div className="card-body gap-6">
        <div>
          <h2 className="card-title">Word difficulty</h2>
          <div className="join mt-2">
            {WORD_DIFFICULTY_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`btn join-item ${wordDifficulty === option.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setWordDifficulty(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-sm opacity-70 mt-1">{pool.length} word{pool.length === 1 ? '' : 's'} available at this level.</p>
        </div>

        <div>
          <h2 className="card-title">Grid size</h2>
          <div className="join mt-2 flex-wrap">
            {GRID_SIZE_OPTIONS.map((option) => {
              const enabled = enoughCardsFor(pool, option.id)
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={!enabled}
                  className={`btn join-item ${gridSize === option.id ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setGridSize(option.id)}
                  title={enabled ? undefined : `Needs ${option.pairs} words, only ${pool.length} available`}
                >
                  {option.label} ({option.pairs * 2})
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <h2 className="card-title">Game mode</h2>
          <div className="grid gap-2 mt-2">
            {GAME_MODES.map((mode) => (
              <label
                key={mode.id}
                className={`flex items-start gap-3 p-3 rounded-box border cursor-pointer ${
                  gameMode === mode.id ? 'border-primary bg-primary/5' : 'border-base-300'
                }`}
              >
                <input
                  type="radio"
                  name="game-mode"
                  aria-label={GAME_MODE_LABELS[mode.id]}
                  className="radio radio-primary mt-1"
                  checked={gameMode === mode.id}
                  onChange={() => setGameMode(mode.id)}
                />
                <span>
                  <span className="font-semibold block">{GAME_MODE_LABELS[mode.id]}</span>
                  <span className="text-sm opacity-70">{mode.description}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-lg mt-2"
          disabled={!enoughCardsFor(pool, gridSize)}
          onClick={() => onStart({ gridSize, gameMode, wordDifficulty })}
        >
          Start game
        </button>
      </div>
    </div>
  )
}
