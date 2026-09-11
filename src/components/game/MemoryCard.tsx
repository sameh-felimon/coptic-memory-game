import { useLanguage } from '../../context/LanguageContext'
import type { DeckCard } from '../../types'

interface MemoryCardProps {
  tile: DeckCard
  faceUp: boolean
  matched: boolean
  disabled: boolean
  onClick: () => void
}

export function MemoryCard({ tile, faceUp, matched, disabled, onClick }: MemoryCardProps) {
  const { meaningFor } = useLanguage()
  const revealed = faceUp || matched

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || revealed}
      className={`aspect-square rounded-box border-2 shadow-sm transition-transform duration-200 flex items-center justify-center p-1 text-center overflow-hidden ${
        matched
          ? 'border-success bg-success/10 opacity-80'
          : revealed
            ? 'border-primary bg-base-100 scale-[1.02]'
            : 'border-base-300 bg-primary text-primary-content hover:scale-[1.03] active:scale-95'
      }`}
    >
      {revealed ? (
        tile.face === 'image' ? (
          <img
            src={tile.card.image_url}
            alt={tile.card.coptic_text}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-xl sm:text-2xl font-bold">{tile.card.coptic_text}</span>
            <span className="text-[10px] sm:text-xs opacity-70">{tile.card.transliteration}</span>
            <span className="text-[10px] sm:text-xs opacity-60 italic">{meaningFor(tile.card)}</span>
          </div>
        )
      ) : (
        <span className="text-2xl sm:text-3xl font-bold select-none">ⲁ</span>
      )}
    </button>
  )
}
