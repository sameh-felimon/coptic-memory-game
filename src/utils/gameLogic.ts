import type { CardRow, DeckCard, GameMode, GridSize, GridSizeOption, WordDifficulty, WordDifficultyOption } from '../types'

export const GRID_SIZE_OPTIONS: GridSizeOption[] = [
  { id: 'small', label: 'Small', pairs: 6 },
  { id: 'medium', label: 'Medium', pairs: 8 },
  { id: 'large', label: 'Large', pairs: 12 },
  { id: 'huge', label: 'Huge', pairs: 18 },
]

export const WORD_DIFFICULTY_OPTIONS: WordDifficultyOption[] = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
]

export const RELAXED_PREVIEW_SECONDS = 3
export const COUNTDOWN_SECONDS_PER_PAIR: Record<GridSize, number> = {
  small: 12,
  medium: 10,
  large: 8,
  huge: 7,
}

export function pairsForGridSize(gridSize: GridSize): number {
  return GRID_SIZE_OPTIONS.find((option) => option.id === gridSize)?.pairs ?? 6
}

export function countdownSecondsFor(gridSize: GridSize): number {
  const pairs = pairsForGridSize(gridSize)
  return pairs * COUNTDOWN_SECONDS_PER_PAIR[gridSize]
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Picks `pairs` random cards from the pool and lays out one image tile + one word tile per card, shuffled. */
export function buildDeck(pool: CardRow[], pairs: number): DeckCard[] {
  const chosen = shuffle(pool).slice(0, pairs)
  const tiles: DeckCard[] = chosen.flatMap((card) => [
    { tileId: `${card.id}-image`, cardId: card.id, face: 'image' as const, card },
    { tileId: `${card.id}-word`, cardId: card.id, face: 'word' as const, card },
  ])
  return shuffle(tiles)
}

export function enoughCardsFor(pool: CardRow[], gridSize: GridSize): boolean {
  return pool.length >= pairsForGridSize(gridSize)
}

export function maxGridSizeFor(pool: CardRow[]): GridSize | null {
  const eligible = GRID_SIZE_OPTIONS.filter((option) => pool.length >= option.pairs)
  return eligible.length ? eligible[eligible.length - 1].id : null
}

export const GAME_MODE_LABELS: Record<GameMode, string> = {
  relaxed: 'Relaxed',
  timed: 'Timed',
  countdown: 'Countdown',
}

export const WORD_DIFFICULTY_LABELS: Record<WordDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}
