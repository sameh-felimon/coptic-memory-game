import { useNavigate } from 'react-router-dom'
import { GameSetupForm } from '../components/game/GameSetupForm'
import { useCards } from '../hooks/useCards'
import type { GameSetup } from '../types'

export function HomePage() {
  const { cards, loading, error } = useCards()
  const navigate = useNavigate()

  function handleStart(setup: GameSetup) {
    navigate('/play', { state: setup })
  }

  return (
    <div className="flex flex-col items-center gap-6 px-4 py-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Coptic Memory</h1>
        <p className="opacity-70 mt-1">Match each picture to its Coptic word.</p>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg" />
        </div>
      )}

      {error && <div className="alert alert-error max-w-lg">{error}</div>}

      {!loading && !error && cards.length === 0 && (
        <div className="alert alert-info max-w-lg">
          No words have been added yet. Ask an admin to add some from the Admin page.
        </div>
      )}

      {!loading && !error && cards.length > 0 && <GameSetupForm cards={cards} onStart={handleStart} />}
    </div>
  )
}
