import { useState } from 'react'
import { CardForm } from '../components/admin/CardForm'
import { CardsTable } from '../components/admin/CardsTable'
import { useCards } from '../hooks/useCards'
import type { CardRow } from '../types'

export function AdminPage() {
  const { cards, loading, error, refresh } = useCards()
  const [editingCard, setEditingCard] = useState<CardRow | null>(null)

  return (
    <div className="flex flex-col gap-6 px-4 py-8 max-w-4xl mx-auto w-full">
      <h1 className="text-3xl font-bold">Admin — Words</h1>

      <CardForm
        editingCard={editingCard}
        onSaved={() => {
          setEditingCard(null)
          refresh()
        }}
        onCancelEdit={() => setEditingCard(null)}
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg" />
        </div>
      ) : (
        <CardsTable cards={cards} onEdit={setEditingCard} onDeleted={refresh} />
      )}
    </div>
  )
}
