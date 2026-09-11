import type { GameMode, WordDifficulty } from '../types'

const GAME_MODE_MULTIPLIER: Record<GameMode, number> = {
  relaxed: 1,
  timed: 1.5,
  countdown: 2,
}

const WORD_DIFFICULTY_MULTIPLIER: Record<WordDifficulty, number> = {
  beginner: 1,
  intermediate: 1.25,
  advanced: 1.5,
}

const POINTS_PER_PAIR = 100
const PENALTY_PER_EXTRA_MOVE = 4
const PENALTY_PER_SECOND = 1

export interface ScoreInput {
  pairs: number
  moves: number
  timeSeconds: number
  gameMode: GameMode
  wordDifficulty: WordDifficulty
}

/** A flawless game takes exactly `pairs` moves; every move beyond that is penalized. */
export function calculateScore({ pairs, moves, timeSeconds, gameMode, wordDifficulty }: ScoreInput): number {
  const base = pairs * POINTS_PER_PAIR
  const extraMoves = Math.max(0, moves - pairs)
  const movePenalty = extraMoves * PENALTY_PER_EXTRA_MOVE
  const timePenalty = timeSeconds * PENALTY_PER_SECOND
  const raw = base - movePenalty - timePenalty
  const multiplier = GAME_MODE_MULTIPLIER[gameMode] * WORD_DIFFICULTY_MULTIPLIER[wordDifficulty]
  return Math.max(0, Math.round(raw * multiplier))
}
