import { Navigate } from 'react-router-dom'
import { LoginButtons } from '../components/auth/LoginButtons'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg" />
      </div>
    )
  }

  if (session) return <Navigate to="/" replace />

  return (
    <div className="flex flex-col items-center gap-6 px-4 py-16">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <p className="opacity-70 -mt-4">Save your scores and climb the leaderboard.</p>
      <LoginButtons />
    </div>
  )
}
