import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export function LoginButtons() {
  const { signInWithProvider } = useAuth()
  const [pending, setPending] = useState<'google' | 'apple' | null>(null)

  async function handleClick(provider: 'google' | 'apple') {
    setPending(provider)
    try {
      await signInWithProvider(provider)
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="flex flex-col gap-3 w-full max-w-xs">
      <button
        className="btn btn-outline"
        disabled={pending !== null}
        onClick={() => handleClick('google')}
      >
        {pending === 'google' ? <span className="loading loading-spinner loading-sm" /> : null}
        Continue with Google
      </button>
      <button
        className="btn btn-outline"
        disabled={pending !== null}
        onClick={() => handleClick('apple')}
      >
        {pending === 'apple' ? <span className="loading loading-spinner loading-sm" /> : null}
        Continue with Apple
      </button>
    </div>
  )
}
