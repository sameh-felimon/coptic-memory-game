import { Route, Routes } from 'react-router-dom'
import { Navbar } from './components/layout/Navbar'
import { AdminRoute } from './components/layout/AdminRoute'
import { HomePage } from './pages/HomePage'
import { PlayPage } from './pages/PlayPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LoginPage } from './pages/LoginPage'
import { AdminPage } from './pages/AdminPage'

export default function App() {
  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/play" element={<PlayPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />
      </Routes>
    </div>
  )
}
