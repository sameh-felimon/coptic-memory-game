import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { CardRow, Language } from '../types'

interface LanguageContextValue {
  language: Language
  setLanguage: (language: Language) => void
  meaningFor: (card: Pick<CardRow, 'meaning_en' | 'meaning_sv' | 'meaning_franco'>) => string
}

const STORAGE_KEY = 'coptic-memory-language'
const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

function readStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'en' || stored === 'sv' || stored === 'franco') return stored
  } catch {
    // localStorage unavailable (private browsing, etc.) — fall back to default.
  }
  return 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage)

  function setLanguage(next: Language) {
    setLanguageState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      meaningFor: (card) => {
        if (language === 'sv') return card.meaning_sv || card.meaning_en
        if (language === 'franco') return card.meaning_franco || card.meaning_en
        return card.meaning_en
      },
    }),
    [language],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider')
  return ctx
}
