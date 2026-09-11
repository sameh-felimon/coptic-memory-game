import { GAME_MODE_LABELS, WORD_DIFFICULTY_LABELS } from '../../utils/gameLogic'
import type { GameScoreWithProfile } from '../../types'

interface LeaderboardTableProps {
  scores: GameScoreWithProfile[]
  loading: boolean
}

export function LeaderboardTable({ scores, loading }: LeaderboardTableProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <span className="loading loading-spinner loading-lg" />
      </div>
    )
  }

  if (scores.length === 0) {
    return <p className="text-center opacity-60 py-12">No scores yet for this combination — be the first!</p>
  }

  return (
    <div className="overflow-x-auto card bg-base-100 shadow-md">
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Score</th>
            <th>Grid</th>
            <th>Mode</th>
            <th>Difficulty</th>
            <th>Moves</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {scores.map((score, index) => (
            <tr key={score.id}>
              <td>{index + 1}</td>
              <td className="flex items-center gap-2">
                {score.profiles?.avatar_url && (
                  <div className="avatar">
                    <div className="w-6 rounded-full">
                      <img src={score.profiles.avatar_url} alt="" />
                    </div>
                  </div>
                )}
                {score.profiles?.display_name ?? 'Anonymous'}
              </td>
              <td className="font-bold text-primary">{score.score}</td>
              <td className="capitalize">{score.grid_size}</td>
              <td>{GAME_MODE_LABELS[score.game_mode]}</td>
              <td>{WORD_DIFFICULTY_LABELS[score.word_difficulty]}</td>
              <td>{score.moves}</td>
              <td>{score.time_seconds}s</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
