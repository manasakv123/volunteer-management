import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { authService } from '../services/authService'
import '../styles/events.css'

export default function OrganizerDashboard() {
  const navigate = useNavigate()
  const user = authService.getUser()
  const [events, setEvents] = useState([])
  const [stats, setStats] = useState({ total: 0, upcoming: 0, ongoing: 0, completed: 0, totalVolunteers: 0 })
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [attendanceModal, setAttendanceModal] = useState(null) // { event, list }
  const [loadingAttendance, setLoadingAttendance] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    try {
      const isAdmin = user?.role === 'ADMIN'
      const evRes = await api.get('/api/events')
      const all = evRes.data
      // admin sees all events, organizer sees only their own
      const mine = isAdmin ? all : all.filter(e => e.organizerId === user?.id)
      setEvents(mine)
      setStats({
        total:           mine.length,
        upcoming:        mine.filter(e => e.status === 'UPCOMING').length,
        ongoing:         mine.filter(e => e.status === 'ONGOING').length,
        completed:       mine.filter(e => e.status === 'COMPLETED').length,
        totalVolunteers: mine.reduce((s, e) => s + (e.registeredVolunteers || 0), 0),
      })
    } catch {} finally { setLoading(false) }
  }

  const handleCloseReg = async (id, title) => {
    if (!window.confirm(`Close registration for "${title}"?`)) return
    try {
      await api.patch(`/api/events/${id}/close-registration`)
      setMsg('Registration closed')
      load()
    } catch (err) { setMsg(err.response?.data?.message || 'Failed') }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleComplete = async (id, title) => {
    if (!window.confirm(`Mark "${title}" as completed?`)) return
    try {
      await api.patch(`/api/events/${id}/complete`)
      setMsg('Event marked as completed')
      load()
    } catch (err) { setMsg(err.response?.data?.message || 'Failed') }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleCancelEvent = async (id, title) => {
    if (!window.confirm(`Permanently cancel and delete "${title}"? This cannot be undone.`)) return
    try {
      await api.delete(`/api/events/${id}/cancel`)
      setMsg('Event cancelled')
      load()
    } catch (err) { setMsg(err.response?.data?.message || 'Failed') }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleOpenAttendance = async (event) => {
    setLoadingAttendance(true)
    setAttendanceModal({ event, list: [] })
    try {
      const res = await api.get(`/api/events/${event.id}/participants`)
      setAttendanceModal({ event, list: res.data })
    } catch { setAttendanceModal({ event, list: [] }) }
    finally { setLoadingAttendance(false) }
  }

  const handleMarkAttended = async (eventId, volunteerId) => {
    try {
      await api.patch(`/api/participations/events/${eventId}/attendance/${volunteerId}`)
      // refresh list
      const res = await api.get(`/api/events/${eventId}/participants`)
      setAttendanceModal(prev => ({ ...prev, list: res.data }))
      load()
    } catch (err) { setMsg(err.response?.data?.message || 'Failed to mark attendance') }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Organizer Dashboard 👋</h1>
          <p>Welcome back, {user?.username} — manage your events below</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/create-event')}>+ Create Event</button>
      </div>

      {msg && <div className={`alert ${msg.toLowerCase().includes('fail') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {/* Stats */}
      <div className="stats-grid">
        {[
          { icon: '📅', val: stats.total,          label: user?.role === 'ADMIN' ? 'Total Events' : 'My Events' },
          { icon: '🟣', val: stats.upcoming,        label: 'Upcoming' },
          { icon: '🟢', val: stats.ongoing,         label: 'Ongoing' },
          { icon: '✅', val: stats.completed,       label: 'Completed' },
          { icon: '👥', val: stats.totalVolunteers, label: 'Total Volunteers' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><h3>{s.val}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* My Events table */}
      <div className="card">
        <div className="card-header">
          <h2>{user?.role === 'ADMIN' ? 'All Events' : 'My Events'}</h2>
        </div>
        {events.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📅</div>
            <h3>No events yet</h3>
            <p>Create your first event to get started</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Volunteers</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map(e => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 500 }}>{e.title}</td>
                  <td>{e.eventDate ? new Date(e.eventDate).toLocaleDateString() : '—'}</td>
                  <td>
                    <span style={{ color: '#34d399', fontWeight: 600 }}>{e.registeredVolunteers}</span>
                    <span style={{ color: 'var(--text-muted)' }}> / {e.requiredVolunteers}</span>
                  </td>
                  <td><span className={`badge badge-${e.status?.toLowerCase()}`}>{e.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/events/${e.id}/edit`)}>✏️ Edit</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/events/${e.id}/report`)}>📊 Report</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => handleOpenAttendance(e)}>👥 Attendance</button>
                      {e.status === 'UPCOMING' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleCloseReg(e.id, e.title)}>🔒 Close Reg</button>
                      )}
                      {(e.status === 'UPCOMING' || e.status === 'ONGOING') && (
                        <button className="btn btn-success btn-sm" onClick={() => handleComplete(e.id, e.title)}>✅ Complete</button>
                      )}
                      {e.status !== 'CANCELLED' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancelEvent(e.id, e.title)}>🗑 Cancel</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Attendance Modal */}
      {attendanceModal && (
        <div className="modal-overlay" onClick={() => setAttendanceModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Attendance — {attendanceModal.event.title}</h3>
              <button className="modal-close" onClick={() => setAttendanceModal(null)}>✕</button>
            </div>
            {loadingAttendance ? (
              <div style={{ textAlign: 'center', padding: 24 }}><div className="spinner" /></div>
            ) : attendanceModal.list.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 0' }}>
                <div className="icon">👥</div>
                <p>No registered participants yet</p>
              </div>
            ) : (
              <table className="table" style={{ marginTop: 12 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceModal.list.map((p, i) => (
                    <tr key={p.volunteerId}>
                      <td>{i + 1}</td>
                      <td>{p.volunteerName || '—'}</td>
                      <td>
                        <span style={{
                          background: p.status === 'ATTENDED' ? '#10b981' : '#6366f1',
                          color: '#fff', padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600
                        }}>{p.status}</span>
                      </td>
                      <td>
                        {p.status !== 'ATTENDED' ? (
                          <button className="btn btn-success btn-sm"
                            onClick={() => handleMarkAttended(attendanceModal.event.id, p.volunteerId)}>
                            ✅ Mark Attended
                          </button>
                        ) : (
                          <span style={{ color: '#10b981', fontSize: 13 }}>✓ Present</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
