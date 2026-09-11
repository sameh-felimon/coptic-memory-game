import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import type { Language } from '../../types'

const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'EN',
  sv: 'SV',
  franco: 'Franco',
}

const navLinkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'font-semibold' : '')

export function Navbar() {
  const { session, profile, isAdmin, signOut } = useAuth()
  const { language, setLanguage } = useLanguage()

  return (
    <div className="navbar bg-base-100 shadow-sm px-4">
      <div className="flex-1">
        <Link to="/" className="btn btn-ghost text-xl">
          ⲁⲃⲅ Coptic Memory
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <ul className="menu menu-horizontal px-1 hidden sm:flex">
          <li>
            <NavLink to="/" className={navLinkClass} end>
              Play
            </NavLink>
          </li>
          <li>
            <NavLink to="/leaderboard" className={navLinkClass}>
              Leaderboard
            </NavLink>
          </li>
          {isAdmin && (
            <li>
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            </li>
          )}
        </ul>

        <select
          className="select select-sm select-bordered w-24"
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
          aria-label="Language"
        >
          {(Object.keys(LANGUAGE_LABELS) as Language[]).map((lang) => (
            <option key={lang} value={lang}>
              {LANGUAGE_LABELS[lang]}
            </option>
          ))}
        </select>

        {session ? (
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder">
              {profile?.avatar_url ? (
                <div className="w-9 rounded-full">
                  <img src={profile.avatar_url} alt={profile.display_name ?? 'Avatar'} />
                </div>
              ) : (
                <div className="bg-neutral text-neutral-content w-9 rounded-full">
                  <span className="text-sm">{(profile?.display_name ?? session.user.email ?? '?')[0]?.toUpperCase()}</span>
                </div>
              )}
            </div>
            <ul tabIndex={0} className="menu dropdown-content bg-base-100 rounded-box z-10 mt-3 w-52 p-2 shadow">
              <li className="menu-title">{profile?.display_name ?? session.user.email}</li>
              {isAdmin && (
                <li className="sm:hidden">
                  <Link to="/admin">Admin</Link>
                </li>
              )}
              <li className="sm:hidden">
                <Link to="/leaderboard">Leaderboard</Link>
              </li>
              <li>
                <button onClick={signOut}>Sign out</button>
              </li>
            </ul>
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign in
          </Link>
        )}
      </div>
    </div>
  )
}
