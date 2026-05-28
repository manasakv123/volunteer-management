import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { authService } from '../services/authService'
import OrganizerDashboard from './OrganizerDashboard'

export default function Dashboard() {
  const user = authService.getUser()

  if (user?.role === 'ORGANIZER' || user?.role === 'ADMIN') {
    return <OrganizerDashboard />
  }

  return <VolunteerDashboard user={user} />
}

function VolunteerDashboard({ user }) {
  const [stats, setStats] = useState({ events: 0, participations: 0, unread: 0 })
  const [recentEvents, setRecentEvents] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const load = async () => {
      try {
        const [eventsRes, partRes, notifRes] = await Promise.all([
          api.get('/api/events'),
          api.get('/api/participations/my'),
          api.get('/api/notifications/unread')
        ])
        setStats({
          events: eventsRes.data.length,
          participations: partRes.data.filter(p => p.status === 'REGISTERED').length,
          unread: notifRes.data.length
        })
        setRecentEvents(eventsRes.data.slice(0, 3))
      } catch {}
    }
    load()
  }, [])

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {user?.username} 👋</h1>
        <p>Here's what's happening in your volunteer network</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-info"><h3>{stats.events}</h3><p>Total Events</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info"><h3>{stats.participations}</h3><p>Active Registrations</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔔</div>
          <div className="stat-info"><h3>{stats.unread}</h3><p>Unread Notifications</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏅</div>
          <div className="stat-info"><h3>{user?.role}</h3><p>Your Role</p></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Recent Events</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/events')}>View All</button>
        </div>
        {recentEvents.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📅</div>
            <h3>No events yet</h3>
            <p>Events will appear here once created</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Event</th><th>Location</th><th>Date</th><th>Volunteers</th><th>Status</th></tr>
            </thead>
            <tbody>
              {recentEvents.map(e => (
                <tr key={e.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/events/${e.id}`)}>
                  <td>{e.title}</td>
                  <td>{e.location || '—'}</td>
                  <td>{e.eventDate ? new Date(e.eventDate).toLocaleDateString() : '—'}</td>
                  <td>{e.registeredVolunteers}/{e.requiredVolunteers}</td>
                  <td><span className={`badge badge-${e.status?.toLowerCase()}`}>{e.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
