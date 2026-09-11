import { useEffect, useMemo, useRef, useState } from 'react'
import { calculateScore } from '../../utils/score'
import {
  RELAXED_PREVIEW_SECONDS,
  buildDeck,
  countdownSecondsFor,
  pairsForGridSize,
} from '../../utils/gameLogic'
import { MemoryCard } from './MemoryCard'
import { GameStats } from './GameStats'
import type { CardRow, GameResult, GameSetup } from '../../types'

interface GameBoardProps {
  pool: CardRow[]
  setup: GameSetup
  onComplete: (result: GameResult) => void
}

const MISMATCH_DELAY_MS = 800

const GRID_COLS: Record<number, string> = {
  6: 'grid-cols-3 sm:grid-cols-4',
  8: 'grid-cols-4',
  12: 'grid-cols-4 sm:grid-cols-6',
  18: 'grid-cols-4 sm:grid-cols-6',
}

export function GameBoard({ pool, setup, onComplete }: GameBoardProps) {
  const pairs = pairsForGridSize(setup.gridSize)
  const deck = useMemo(() => buildDeck(pool, pairs), [pool, pairs])

  const [phase, setPhase] = useState<'preview' | 'playing'>(setup.gameMode === 'relaxed' ? 'preview' : 'playing')
  const [flippedTileIds, setFlippedTileIds] = useState<string[]>([])
  const [matchedCardIds, setMatchedCardIds] = useState<Set<string>>(new Set())
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)

  const isCountdown = setup.gameMode === 'countdown'
  const startingSeconds = isCountdown ? countdownSecondsFor(setup.gridSize) : 0
  const [seconds, setSeconds] = useState(startingSeconds)
  const [finished, setFinished] = useState(false)
  const completedRef = useRef(false)

  // Relaxed-mode preview: show the whole board briefly before play starts.
  useEffect(() => {
    if (phase !== 'preview') return
    const timeout = setTimeout(() => setPhase('playing'), RELAXED_PREVIEW_SECONDS * 1000)
    return () => clearTimeout(timeout)
  }, [phase])

  // Timer: counts up for relaxed/timed, down for countdown. Only runs during active play.
  useEffect(() => {
    if (phase !== 'playing' || finished) return
    const interval = setInterval(() => {
      setSeconds((prev) => (isCountdown ? prev - 1 : prev + 1))
    }, 1000)
    return () => clearInterval(interval)
  }, [phase, isCountdown, finished])

  const finish = (outOfTime: boolean) => {
    if (completedRef.current) return
    completedRef.current = true
    setFinished(true)
    const timeSeconds = isCountdown ? startingSeconds - seconds : seconds
    const score = calculateScore({
      pairs,
      moves,
      timeSeconds,
      gameMode: setup.gameMode,
      wordDifficulty: setup.wordDifficulty,
    })
    onComplete({ setup, pairs, moves, timeSeconds, score, outOfTime })
  }

  useEffect(() => {
    if (isCountdown && phase === 'playing' && seconds <= 0) {
      finish(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, isCountdown, phase])

  useEffect(() => {
    if (matchedCardIds.size === pairs && pairs > 0) {
      finish(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchedCardIds, pairs])

  function handleTileClick(tileId: string, cardId: string) {
    if (locked || phase !== 'playing') return
    if (flippedTileIds.includes(tileId)) return

    const nextFlipped = [...flippedTileIds, tileId]
    setFlippedTileIds(nextFlipped)

    if (nextFlipped.length === 2) {
      setMoves((prev) => prev + 1)
      const [firstTileId, secondTileId] = nextFlipped
      const firstCard = deck.find((tile) => tile.tileId === firstTileId)
      const secondCard = deck.find((tile) => tile.tileId === secondTileId)
      const isMatch = Boolean(firstCard?.cardId === secondCard?.cardId)

      setLocked(true)
      setTimeout(() => {
        if (isMatch) {
          setMatchedCardIds((prev) => new Set(prev).add(cardId))
        }
        setFlippedTileIds([])
        setLocked(false)
      }, MISMATCH_DELAY_MS)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <GameStats
        moves={moves}
        matchedPairs={matchedCardIds.size}
        totalPairs={pairs}
        seconds={phase === 'preview' ? startingSeconds : seconds}
        countdown={isCountdown}
      />

      {phase === 'preview' && (
        <div className="badge badge-info badge-lg">Memorize the board…</div>
      )}

      <div className={`grid ${GRID_COLS[pairs] ?? 'grid-cols-4'} gap-2 sm:gap-3 w-full max-w-3xl`}>
        {deck.map((tile) => (
          <MemoryCard
            key={tile.tileId}
            tile={tile}
            faceUp={phase === 'preview' || flippedTileIds.includes(tile.tileId)}
            matched={matchedCardIds.has(tile.cardId)}
            disabled={locked}
            onClick={() => handleTileClick(tile.tileId, tile.cardId)}
          />
        ))}
      </div>
    </div>
  )
}
