import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Home, BarChart3, Upload, LogOut, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/upload', label: 'Upload', icon: Upload },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen flex">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-panel/60 backdrop-blur p-5">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-brand/20 border border-brand/40 flex items-center justify-center">
            <Sparkles size={18} className="text-brand-soft" />
          </div>
          <div>
            <div className="text-lg font-semibold leading-none">Lumen</div>
            <div className="text-[11px] text-muted mt-0.5">Finance analyzer</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-brand/15 text-text border border-brand/30'
                    : 'text-muted hover:text-text hover:bg-panel2 border border-transparent'
                }`
              }
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-border">
          <div className="text-xs text-muted mb-2">Signed in as</div>
          <div className="text-sm font-medium truncate">{user?.email}</div>
          <button onClick={handleLogout} className="btn-ghost mt-3 w-full">
            <LogOut size={14} /> Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="md:hidden border-b border-border bg-panel/60 backdrop-blur px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-brand-soft" />
            <span className="font-semibold">Lumen</span>
          </div>
          <button onClick={handleLogout} className="text-xs text-muted">Log out</button>
        </header>

        <nav className="md:hidden flex gap-1 p-2 border-b border-border bg-panel/40">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs ${
                  isActive ? 'bg-brand/15 text-text' : 'text-muted'
                }`
              }
            >
              <Icon size={14} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-5 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
