import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { GameMode, GameScoreWithProfile, GridSize, WordDifficulty } from '../types'

export interface LeaderboardFilters {
  gridSize?: GridSize
  gameMode?: GameMode
  wordDifficulty?: WordDifficulty
}

interface UseLeaderboardResult {
  scores: GameScoreWithProfile[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export function useLeaderboard(filters: LeaderboardFilters, limit = 20): UseLeaderboardResult {
  const [scores, setScores] = useState<GameScoreWithProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('game_scores')
      .select('*, profiles(display_name, avatar_url)')
      .order('score', { ascending: false })
      .limit(limit)

    if (filters.gridSize) query = query.eq('grid_size', filters.gridSize)
    if (filters.gameMode) query = query.eq('game_mode', filters.gameMode)
    if (filters.wordDifficulty) query = query.eq('word_difficulty', filters.wordDifficulty)

    const { data, error: fetchError } = await query

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setError(null)
      setScores((data as GameScoreWithProfile[]) ?? [])
    }
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.gridSize, filters.gameMode, filters.wordDifficulty, limit])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { scores, loading, error, refresh }
}
