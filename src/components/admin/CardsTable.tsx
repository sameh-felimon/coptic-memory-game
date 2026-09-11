import { supabase } from '../../lib/supabaseClient'
import { WORD_DIFFICULTY_LABELS } from '../../utils/gameLogic'
import type { CardRow } from '../../types'

interface CardsTableProps {
  cards: CardRow[]
  onEdit: (card: CardRow) => void
  onDeleted: () => void
}

export function CardsTable({ cards, onEdit, onDeleted }: CardsTableProps) {
  async function handleDelete(card: CardRow) {
    if (!confirm(`Delete "${card.coptic_text}"? This cannot be undone.`)) return
    const { error } = await supabase.from('cards').delete().eq('id', card.id)
    if (error) {
      alert(`Failed to delete: ${error.message}`)
      return
    }
    onDeleted()
  }

  return (
    <div className="overflow-x-auto card bg-base-100 shadow-md">
      <table className="table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Coptic</th>
            <th>Transliteration</th>
            <th>Meaning (EN)</th>
            <th>Difficulty</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {cards.map((card) => (
            <tr key={card.id}>
              <td>
                <img src={card.image_url} alt={card.coptic_text} className="w-12 h-12 object-contain" />
              </td>
              <td className="font-semibold">{card.coptic_text}</td>
              <td>{card.transliteration}</td>
              <td>{card.meaning_en}</td>
              <td>
                <span className="badge badge-outline">{WORD_DIFFICULTY_LABELS[card.word_difficulty]}</span>
              </td>
              <td className="flex gap-2">
                <button type="button" className="btn btn-xs btn-outline" onClick={() => onEdit(card)}>
                  Edit
                </button>
                <button type="button" className="btn btn-xs btn-error btn-outline" onClick={() => handleDelete(card)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {cards.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center opacity-60 py-6">
                No words yet — add your first one above.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
