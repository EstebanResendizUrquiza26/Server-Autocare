import { useApp } from '../../context/AppContext'
import './Navbar.css'

// ── íconos reutilizables ──────────────────────────────────────
const Icon = {
  grid: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1" y="1" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/><rect x="10" y="1" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/><rect x="1" y="10" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/><rect x="10" y="10" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/></svg>,
  car:  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 12L4.5 6h9L16 12H2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><circle cx="5" cy="14" r="1.5" stroke="currentColor" strokeWidth="1.5"/><circle cx="13" cy="14" r="1.5" stroke="currentColor" strokeWidth="1.5"/></svg>,
  cal:  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M6 1v4M12 1v4M2 8h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  tick: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 5h12a1 1 0 011 1v2a1.5 1.5 0 000 3v2a1 1 0 01-1 1H3a1 1 0 01-1-1v-2a1.5 1.5 0 000-3V6a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5"/></svg>,
  bell: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2a5 5 0 015 5v3l1.5 2H2.5L4 10V7a5 5 0 015-5z" stroke="currentColor" strokeWidth="1.5"/><path d="M7 14.5a2 2 0 004 0" stroke="currentColor" strokeWidth="1.5"/></svg>,
  bot:  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="3" y="6" width="12" height="9" rx="3" stroke="currentColor" strokeWidth="1.5"/><circle cx="6.5" cy="10" r="1" fill="currentColor"/><circle cx="11.5" cy="10" r="1" fill="currentColor"/><path d="M9 2v4M6 15v1M12 15v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  usr:  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="6" r="3.5" stroke="currentColor" strokeWidth="1.5"/><path d="M2 16c0-3.866 3.134-6 7-6s7 2.134 7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  clip: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M6 2h6l3 3v11a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5"/><path d="M12 2v4h4M6 9h6M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  bar:  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 14V9M8 14V6M12 14V4M16 14H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  out:  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
}

// ── configuración de nav por rol ──────────────────────────────
const navConfig = {
  cliente: [
    { id: 'dashboard',     label: 'Dashboard',      icon: Icon.grid },
    { id: 'vehicles',      label: 'Mis vehículos',  icon: Icon.car  },
    { id: 'history',       label: 'Historial',      icon: Icon.cal  },
    { id: 'tickets',       label: 'Mis tickets',    icon: Icon.tick },
    { id: 'notifications', label: 'Notificaciones', icon: Icon.bell, badge: 'unread' },
    { id: 'chatbot',       label: 'Chat con IA',    icon: Icon.bot  },
  ],
  admin: [
    { id: 'admin-dashboard', label: 'Dashboard',   icon: Icon.grid },
    { id: 'admin-tickets',   label: 'Tickets',     icon: Icon.tick },
    { id: 'admin-users',     label: 'Usuarios',    icon: Icon.usr  },
  ],
  mecanico: [
    { id: 'mechanic-dashboard',  label: 'Dashboard',  icon: Icon.grid },
    { id: 'mechanic-tickets',    label: 'Mis tickets', icon: Icon.tick },
    { id: 'mechanic-checklist',  label: 'Checklist',  icon: Icon.clip },
  ],
}

const roleLabel = { cliente: 'Cliente', admin: 'Administrador', mecanico: 'Mecánico' }
const roleColor = { cliente: '#378ADD', admin: '#E24B4A', mecanico: '#639922' }

export default function Navbar({ currentPage, setCurrentPage, onLogout }) {
  const { currentUser, notifications } = useApp()
  if (!currentUser) return null

  const items    = navConfig[currentUser.rol] || []
  const unread   = notifications.filter(n => !n.read).length
  const initials = (currentUser.nombre || currentUser.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <aside className="navbar-sidebar">
      <div className="navbar-logo">
        <span className="logo-auto">Auto</span>
        <span className="logo-care">Care</span>
        <span className="logo-ai"> AI</span>
      </div>

      {/* Rol badge */}
      <div className="role-badge" style={{ background: roleColor[currentUser.role] + '18', color: roleColor[currentUser.rol] }}>
        {roleLabel[currentUser.rol]}
      </div>

      <nav className="navbar-nav">
        {items.map(item => (
          <button
            key={item.id}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => setCurrentPage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.badge === 'unread' && unread > 0 && (
              <span className="nav-badge">{unread}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="navbar-footer">
        <div className="user-avatar" style={{ background: roleColor[currentUser.rol] + '28', color: roleColor[currentUser.rol] }}>
          {initials}
        </div>
        <div className="user-info">
          <p className="user-name">{currentUser.name}</p>
          <p className="user-role">{roleLabel[currentUser.rol]}</p>
        </div>
        <button className="logout-btn" title="Cerrar sesión" onClick={onLogout}>
          {Icon.out}
        </button>
      </div>
    </aside>
  )
}