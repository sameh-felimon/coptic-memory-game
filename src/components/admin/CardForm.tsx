import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { WORD_DIFFICULTY_OPTIONS } from '../../utils/gameLogic'
import type { CardRow, WordDifficulty } from '../../types'

interface CardFormProps {
  editingCard: CardRow | null
  onSaved: () => void
  onCancelEdit: () => void
}

const emptyForm = {
  coptic_text: '',
  transliteration: '',
  meaning_en: '',
  meaning_sv: '',
  meaning_franco: '',
  category: '',
  word_difficulty: 'beginner' as WordDifficulty,
}

export function CardForm({ editingCard, onSaved, onCancelEdit }: CardFormProps) {
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (editingCard) {
      setForm({
        coptic_text: editingCard.coptic_text,
        transliteration: editingCard.transliteration,
        meaning_en: editingCard.meaning_en,
        meaning_sv: editingCard.meaning_sv ?? '',
        meaning_franco: editingCard.meaning_franco ?? '',
        category: editingCard.category ?? '',
        word_difficulty: editingCard.word_difficulty,
      })
    } else {
      setForm(emptyForm)
    }
    setImageFile(null)
  }, [editingCard])

  async function uploadImage(file: File): Promise<string> {
    const ext = file.name.split('.').pop()
    const path = `${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage.from('card-images').upload(path, file)
    if (uploadError) throw uploadError
    return supabase.storage.from('card-images').getPublicUrl(path).data.publicUrl
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      let imageUrl = editingCard?.image_url
      if (imageFile) {
        imageUrl = await uploadImage(imageFile)
      }
      if (!imageUrl) throw new Error('An image is required.')

      const payload = {
        coptic_text: form.coptic_text.trim(),
        transliteration: form.transliteration.trim(),
        meaning_en: form.meaning_en.trim(),
        meaning_sv: form.meaning_sv.trim() || null,
        meaning_franco: form.meaning_franco.trim() || null,
        category: form.category.trim() || null,
        word_difficulty: form.word_difficulty,
        image_url: imageUrl,
      }

      const { error: saveError } = editingCard
        ? await supabase.from('cards').update(payload).eq('id', editingCard.id)
        : await supabase.from('cards').insert(payload)

      if (saveError) throw saveError

      setForm(emptyForm)
      setImageFile(null)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save card.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card bg-base-100 shadow-md">
      <div className="card-body gap-3">
        <h2 className="card-title">{editingCard ? 'Edit word' : 'Add a new word'}</h2>

        {error && <div className="alert alert-error text-sm py-2">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="form-control">
            <span className="label-text mb-1">Coptic word</span>
            <input
              required
              className="input input-bordered"
              value={form.coptic_text}
              onChange={(e) => setForm({ ...form, coptic_text: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Transliteration</span>
            <input
              required
              className="input input-bordered"
              value={form.transliteration}
              onChange={(e) => setForm({ ...form, transliteration: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Meaning (English)</span>
            <input
              required
              className="input input-bordered"
              value={form.meaning_en}
              onChange={(e) => setForm({ ...form, meaning_en: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Meaning (Swedish)</span>
            <input
              className="input input-bordered"
              value={form.meaning_sv}
              onChange={(e) => setForm({ ...form, meaning_sv: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Meaning (Franco-Arabic)</span>
            <input
              className="input input-bordered"
              value={form.meaning_franco}
              onChange={(e) => setForm({ ...form, meaning_franco: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Category</span>
            <input
              className="input input-bordered"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Word difficulty</span>
            <select
              className="select select-bordered"
              value={form.word_difficulty}
              onChange={(e) => setForm({ ...form, word_difficulty: e.target.value as WordDifficulty })}
            >
              {WORD_DIFFICULTY_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Image {editingCard ? '(leave empty to keep current)' : ''}</span>
            <input
              type="file"
              accept="image/*"
              className="file-input file-input-bordered"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <div className="flex gap-2 justify-end mt-2">
          {editingCard && (
            <button type="button" className="btn btn-ghost" onClick={onCancelEdit}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving && <span className="loading loading-spinner loading-sm" />}
            {editingCard ? 'Save changes' : 'Add word'}
          </button>
        </div>
      </div>
    </form>
  )
}
