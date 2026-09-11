import { useState } from 'react'
import { LeaderboardTable } from '../components/leaderboard/LeaderboardTable'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { GAME_MODE_LABELS, GRID_SIZE_OPTIONS, WORD_DIFFICULTY_OPTIONS } from '../utils/gameLogic'
import type { GameMode, GridSize, WordDifficulty } from '../types'

export function LeaderboardPage() {
  const [gridSize, setGridSize] = useState<GridSize | undefined>(undefined)
  const [gameMode, setGameMode] = useState<GameMode | undefined>(undefined)
  const [wordDifficulty, setWordDifficulty] = useState<WordDifficulty | undefined>(undefined)

  const { scores, loading } = useLeaderboard({ gridSize, gameMode, wordDifficulty })

  return (
    <div className="flex flex-col items-center gap-6 px-4 py-8">
      <h1 className="text-3xl font-bold">Leaderboard</h1>

      <div className="flex flex-wrap gap-3 justify-center">
        <select
          className="select select-bordered select-sm"
          value={gridSize ?? ''}
          onChange={(e) => setGridSize((e.target.value || undefined) as GridSize | undefined)}
        >
          <option value="">All grid sizes</option>
          {GRID_SIZE_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-sm"
          value={gameMode ?? ''}
          onChange={(e) => setGameMode((e.target.value || undefined) as GameMode | undefined)}
        >
          <option value="">All game modes</option>
          {Object.entries(GAME_MODE_LABELS).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-sm"
          value={wordDifficulty ?? ''}
          onChange={(e) => setWordDifficulty((e.target.value || undefined) as WordDifficulty | undefined)}
        >
          <option value="">All word difficulties</option>
          {WORD_DIFFICULTY_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full max-w-3xl">
        <LeaderboardTable scores={scores} loading={loading} />
      </div>
    </div>
  )
}
