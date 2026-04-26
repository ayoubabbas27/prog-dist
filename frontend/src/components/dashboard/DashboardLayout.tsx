import type { ReactNode } from 'react'
import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

interface NavItem {
  to: string
  icon: string
  label: string
  adminOnly?: boolean
  userOnly?: boolean
}

const navItems: NavItem[] = [
  { to: '/dashboard', icon: 'bi-grid-1x2', label: 'Dashboard', adminOnly: true },
  { to: '/dashboard/events', icon: 'bi-calendar-event', label: 'Événements' },
  { to: '/dashboard/participants', icon: 'bi-people', label: 'Participants', adminOnly: true },
  { to: '/dashboard/registrations', icon: 'bi-ticket-perforated', label: 'Inscriptions' },
]

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const visibleNav = navItems.filter((item) => {
    if (item.adminOnly && !isAdmin) return false
    if (item.userOnly && isAdmin) return false
    return true
  })

  return (
    <div className={`dash-layout ${collapsed ? 'collapsed' : ''}`}>
      
      <div
        className={`dash-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      
      <aside className={`dash-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="dash-sidebar__top">
          <Link to="/" className="dash-logo">
            {collapsed ? (
              <span className="dash-logo__icon">Y</span>
            ) : (
              <span className="dash-logo__full">Yoev<em>nt</em></span>
            )}
          </Link>
          <button
            className="dash-collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
          >
            <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`} />
          </button>
        </div>

        
        {!collapsed && (
          <div className="dash-role-badge">
            <i className={`bi ${isAdmin ? 'bi-shield-check' : 'bi-eye'}`} />
            <span>{isAdmin ? 'Administrateur' : 'Utilisateur'}</span>
          </div>
        )}

        
        <nav className="dash-nav">
          <p className="dash-nav__section">{!collapsed && 'Navigation'}</p>
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              className={({ isActive }) => `dash-nav__item ${isActive ? 'active' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <i className={`bi ${item.icon} dash-nav__icon`} />
              {!collapsed && <span className="dash-nav__label">{item.label}</span>}
              {!collapsed && item.adminOnly && (
                <span className="dash-nav__badge">Admin</span>
              )}
            </NavLink>
          ))}
        </nav>

        
        <div className="dash-sidebar__bottom">
          {!collapsed && (
            <div className="dash-user">
              <img src={user?.avatar} alt={user?.name} className="dash-user__avatar" />
              <div className="dash-user__info">
                <div className="dash-user__name">{user?.name}</div>
                <div className="dash-user__email">{user?.email}</div>
              </div>
            </div>
          )}
          <button className="dash-logout" onClick={handleLogout} title="Déconnexion">
            <i className="bi bi-box-arrow-left" />
            {!collapsed && <span>Déconnexion</span>}
          </button>
        </div>
      </aside>

      
      <div className="dash-main">
        
        <header className="dash-topbar">
          <button
            className="dash-mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            <i className="bi bi-list" />
          </button>
          <div className="dash-topbar__right">
            <div className="dash-topbar__user">
              <img src={user?.avatar} alt={user?.name} className="dash-topbar__avatar" />
              <span className="dash-topbar__name">{user?.name}</span>
              <span
                className={`dash-topbar__role ${user?.role}`}
              >
                {user?.role === 'admin' ? 'Admin' : 'User'}
              </span>
            </div>
            <Link to="/" className="dash-topbar__site" title="Voir le site">
              <i className="bi bi-box-arrow-up-right" />
            </Link>
          </div>
        </header>

        
        <main className="dash-content">
          {children}
        </main>
      </div>
    </div>
  )
}
