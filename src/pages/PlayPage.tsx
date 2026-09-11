import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { GameBoard } from '../components/game/GameBoard'
import { GameCompleteModal } from '../components/game/GameCompleteModal'
import { useAuth } from '../context/AuthContext'
import { useCards } from '../hooks/useCards'
import { supabase } from '../lib/supabaseClient'
import type { GameResult, GameSetup } from '../types'

export function PlayPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { cards, loading } = useCards()
  const { session } = useAuth()

  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<GameResult | null>(null)
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  const setup = location.state as GameSetup | null

  if (!setup) {
    return <Navigate to="/" replace />
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg" />
      </div>
    )
  }

  const pool = cards.filter((card) => card.word_difficulty === setup.wordDifficulty)

  async function handleSaveScore() {
    if (!session || !result) return
    setSaveState('saving')
    const { error } = await supabase.from('game_scores').insert({
      user_id: session.user.id,
      grid_size: result.setup.gridSize,
      game_mode: result.setup.gameMode,
      word_difficulty: result.setup.wordDifficulty,
      pairs: result.pairs,
      moves: result.moves,
      time_seconds: result.timeSeconds,
      score: result.score,
    })
    setSaveState(error ? 'error' : 'saved')
  }

  function handlePlayAgain() {
    setResult(null)
    setSaveState('idle')
    setAttempt((prev) => prev + 1)
  }

  return (
    <div className="flex flex-col items-center gap-4 px-4 py-6">
      <GameBoard key={attempt} pool={pool} setup={setup} onComplete={setResult} />

      {result && (
        <GameCompleteModal result={result} onPlayAgain={handlePlayAgain} onSaveScore={handleSaveScore} saveState={saveState} />
      )}

      <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
        ← Back to setup
      </button>
    </div>
  )
}
