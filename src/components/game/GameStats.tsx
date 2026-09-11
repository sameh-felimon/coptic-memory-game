interface GameStatsProps {
  moves: number
  matchedPairs: number
  totalPairs: number
  seconds: number
  countdown: boolean
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function GameStats({ moves, matchedPairs, totalPairs, seconds, countdown }: GameStatsProps) {
  return (
    <div className="stats shadow bg-base-100 w-full">
      <div className="stat">
        <div className="stat-title">Pairs</div>
        <div className="stat-value text-lg">
          {matchedPairs}/{totalPairs}
        </div>
      </div>
      <div className="stat">
        <div className="stat-title">Moves</div>
        <div className="stat-value text-lg">{moves}</div>
      </div>
      <div className="stat">
        <div className="stat-title">{countdown ? 'Time left' : 'Time'}</div>
        <div className={`stat-value text-lg ${countdown && seconds <= 10 ? 'text-error' : ''}`}>
          {formatTime(seconds)}
        </div>
      </div>
    </div>
  )
}
