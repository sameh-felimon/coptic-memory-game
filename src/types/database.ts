export type Role = 'user' | 'admin'
export type WordDifficulty = 'beginner' | 'intermediate' | 'advanced'
export type GameMode = 'relaxed' | 'timed' | 'countdown'
export type GridSize = 'small' | 'medium' | 'large' | 'huge'

// These are `type` aliases rather than `interface` declarations on purpose: postgrest-js's
// GenericTable requires each Row/Insert/Update to structurally satisfy Record<string, unknown>,
// and TypeScript only grants object type LITERALS (type aliases) an implicit index signature for
// that check — plain interfaces don't get one, which silently makes every table resolve to
// `never` (so `.from(...).insert()`/`.update()` reject any payload) while `.select()` still looks
// fine because `never` is assignable to anything.
export type ProfileRow = {
  id: string
  email: string | null
  display_name: string | null
  avatar_url: string | null
  role: Role
  created_at: string
}

export type CardRow = {
  id: string
  coptic_text: string
  transliteration: string
  meaning_en: string
  meaning_sv: string | null
  meaning_franco: string | null
  image_url: string
  category: string | null
  word_difficulty: WordDifficulty
  created_at: string
}

export type GameScoreRow = {
  id: string
  user_id: string
  grid_size: GridSize
  game_mode: GameMode
  word_difficulty: WordDifficulty
  pairs: number
  moves: number
  time_seconds: number
  score: number
  created_at: string
}

export type GameScoreWithProfile = GameScoreRow & {
  profiles: Pick<ProfileRow, 'display_name' | 'avatar_url'> | null
}

// Minimal typed schema for the Supabase client (hand-written to match supabase/schema.sql).
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: Partial<ProfileRow> & { id: string }
        Update: Partial<ProfileRow>
        Relationships: []
      }
      cards: {
        Row: CardRow
        Insert: Omit<CardRow, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<CardRow, 'id' | 'created_at'>>
        Relationships: []
      }
      game_scores: {
        Row: GameScoreRow
        Insert: Omit<GameScoreRow, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<GameScoreRow, 'id' | 'created_at'>>
        Relationships: [
          {
            foreignKeyName: 'game_scores_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
  }
}
