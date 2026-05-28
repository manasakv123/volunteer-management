import React, { useState, useEffect } from 'react'
import api from '../services/api'
import '../styles/events.css'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  const load = async () => {
    try {
      const res = await api.get('/api/notifications')
      setNotifications(res.data)
    } catch {} finally { setLoading(false) }
  }

  const markRead = async (id) => {
    try {
      await api.put(`/api/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'READ' } : n))
    } catch {}
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Notifications</h1>
        <p>Stay updated on your volunteer activities</p>
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔔</div>
            <h3>No notifications</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id} className="notification-item" onClick={() => n.status === 'UNREAD' && markRead(n.id)}
              style={{ cursor: n.status === 'UNREAD' ? 'pointer' : 'default' }}>
              <div className={`notification-dot ${n.status === 'READ' ? 'read' : ''}`} />
              <div className="notification-content" style={{ flex: 1 }}>
                <h4>{n.subject}</h4>
                <p>{n.message}</p>
                <div className="notification-time">
                  {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                  {n.status === 'UNREAD' && (
                    <span style={{ marginLeft: 8, color: 'var(--primary)', fontSize: 11 }}>• Click to mark read</span>
                  )}
                </div>
              </div>
              <span className={`badge ${n.status === 'UNREAD' ? 'badge-upcoming' : 'badge-completed'}`}>
                {n.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
