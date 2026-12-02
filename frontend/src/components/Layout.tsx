import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth, useCurrentUser } from '../auth/AuthContext'
import type { Role } from '../types'
import { initials } from '../utils/format'
import { ROLE } from '../utils/labels'

const MENU: Record<Role, { to: string; label: string }[]> = {
  EMPLOYEE: [
    { to: '/', label: 'Dashboard' },
    { to: '/my-equipment', label: 'Echipamentele mele' },
  ],
  IT_STAFF: [
    { to: '/', label: 'Dashboard' },
    { to: '/inventory', label: 'Inventar' },
    { to: '/assignments', label: 'Atribuiri' },
    { to: '/alerts', label: 'Alerte' },
    { to: '/users', label: 'Utilizatori' },
  ],
  MANAGER: [
    { to: '/', label: 'Dashboard' },
    { to: '/inventory', label: 'Inventar' },
    { to: '/assignments', label: 'Atribuiri' },
    { to: '/alerts', label: 'Alerte' },
  ],
}

export default function Layout() {
  const { logout } = useAuth()
  const user = useCurrentUser()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand">
            <span className="brand-mark">AD</span>
            AssetDesk
          </NavLink>
          <nav className="nav">
            {MENU[user.role].map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className="nav-link">
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="user-box">
            <div className="avatar">{initials(user.fullName)}</div>
            <div className="user-info">
              <span className="user-name">{user.fullName}</span>
              <span className="user-role">{ROLE[user.role]}</span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Ieși
            </button>
          </div>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
