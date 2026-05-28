import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authService } from '../services/authService'
import NotificationBell from './NotificationBell'

const navItems = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/events', icon: '📅', label: 'Browse Events' },
  { path: '/my-participations', icon: '✅', label: 'My Participations' },
  { path: '/notifications', icon: '🔔', label: 'Notifications' },
  { path: '/profile', icon: '👤', label: 'My Profile' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = authService.getUser()
  const isAdmin = user?.role === 'ADMIN'

  const handleLogout = () => {
    authService.logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span>🤝</span> VMS
      </div>
      <nav className="sidebar-nav">
        {navItems.filter(item => {
          if (item.path === '/my-participations' && isAdmin) return false
          return true
        }).map(item => (
          <button
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
        {user?.role === 'ORGANIZER' || user?.role === 'ADMIN' ? (
          <button
            className={`nav-item ${location.pathname === '/create-event' ? 'active' : ''}`}
            onClick={() => navigate('/create-event')}
          >
            <span className="icon">➕</span> Create Event
          </button>
        ) : null}
        {user?.role === 'ADMIN' ? (
          <button
            className={`nav-item ${location.pathname === '/admin' ? 'active' : ''}`}
            onClick={() => navigate('/admin')}
          >
            <span className="icon">🛡️</span> Admin Panel
          </button>
        ) : null}
      </nav>
      <div className="sidebar-footer">
        <div style={{ marginBottom: 12, fontSize: 13 }}>
          <div style={{ fontWeight: 600 }}>{user?.username}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{user?.role}</div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ width: '100%' }}>
          🚪 Logout
        </button>
      </div>
    </aside>
  )
}
