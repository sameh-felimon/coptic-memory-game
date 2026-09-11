import type { CardRow, GameMode, GridSize, WordDifficulty } from './database'

export type { CardRow, GameMode, GridSize, WordDifficulty, Role, ProfileRow, GameScoreRow, GameScoreWithProfile } from './database'

export type Language = 'en' | 'sv' | 'franco'

export interface GridSizeOption {
  id: GridSize
  label: string
  pairs: number
}

export interface GameModeOption {
  id: GameMode
  label: string
  description: string
}

export interface WordDifficultyOption {
  id: WordDifficulty
  label: string
}

// One physical face-down tile on the board. Two DeckCards share a `cardId`
// (one shows the image, the other the Coptic word) and form a matching pair.
export interface DeckCard {
  tileId: string
  cardId: string
  face: 'image' | 'word'
  card: CardRow
}

export interface GameSetup {
  gridSize: GridSize
  gameMode: GameMode
  wordDifficulty: WordDifficulty
}

export interface GameResult {
  setup: GameSetup
  pairs: number
  moves: number
  timeSeconds: number
  score: number
  outOfTime: boolean
}
