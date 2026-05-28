import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { authService } from '../services/authService'
import EventCard from '../components/EventCard'
import '../styles/events.css'
import '../styles/charts.css'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'

const STATUS_COLORS = {
  UPCOMING:  '#6366f1',
  ONGOING:   '#10b981',
  COMPLETED: '#f59e0b',
  CANCELLED: '#ef4444',
}

export default function BrowseEvents() {
  const [events, setEvents] = useState([])
  const [participations, setParticipations] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [searchQ, setSearchQ] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [participantsModal, setParticipantsModal] = useState(null)
  const [loadingParticipants, setLoadingParticipants] = useState(false)

  const user = authService.getUser()
  const isOrganizer = user?.role === 'ORGANIZER'
  const isAdmin = user?.role === 'ADMIN'
  const isOrganizerOrAdmin = isOrganizer || isAdmin

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    try {
      const [evRes, partRes] = await Promise.all([
        api.get('/api/events'),
        api.get('/api/participations/my')
      ])
      setEvents(evRes.data)
      setParticipations(partRes.data)
    } catch {} finally { setLoading(false) }
  }

  const getParticipationStatus = (eventId) => {
    const p = participations.find(p => p.eventId === eventId)
    return p?.status || null
  }

  const handleRegister = async (eventId) => {
    try {
      await api.post(`/api/participations/events/${eventId}/register`, {})
      setMsg('Successfully registered!')
      loadData()
    } catch (err) {
      const errData = err.response?.data
      setMsg(errData?.error?.message || errData?.message || 'Registration failed')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleCancel = async (eventId) => {
    try {
      await api.post(`/api/participations/events/${eventId}/cancel`, {})
      setMsg('Participation cancelled')
      loadData()
    } catch (err) {
      const errData = err.response?.data
      setMsg(errData?.error?.message || errData?.message || 'Cancel failed')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleAdminCancel = async (eventId, eventTitle) => {
    if (!window.confirm(`Permanently cancel and delete "${eventTitle}"?\nAll participants will be notified. This cannot be undone.`)) return
    try {
      await api.delete(`/api/events/${eventId}/cancel`)
      setMsg(`Event "${eventTitle}" permanently cancelled.`)
      loadData()
    } catch (err) {
      const errData = err.response?.data
      setMsg(errData?.error?.message || errData?.message || 'Cancel failed')
    }
    setTimeout(() => setMsg(''), 4000)
  }

  const handleViewParticipants = async (event) => {
    setLoadingParticipants(true)
    setParticipantsModal({ event, list: [] })
    try {
      const res = await api.get(`/api/events/${event.id}/participants`)
      setParticipantsModal({ event, list: res.data })
    } catch {
      setParticipantsModal({ event, list: [] })
    } finally {
      setLoadingParticipants(false)
    }
  }

  // Chart data
  const statusCounts = events.reduce((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1
    return acc
  }, {})
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }))
  const barData = events
    .filter(e => e.requiredVolunteers > 0)
    .slice(0, 8)
    .map(e => ({
      name: e.title.length > 14 ? e.title.slice(0, 14) + '…' : e.title,
      Registered: e.registeredVolunteers || 0,
      Required: e.requiredVolunteers || 0,
    }))

  // Client-side filtering
  const filtered = events.filter(e => {
    if (filter !== 'ALL' && e.status !== filter) return false
    if (searchQ && !e.title.toLowerCase().includes(searchQ.toLowerCase()) &&
        !(e.description || '').toLowerCase().includes(searchQ.toLowerCase())) return false
    if (tagFilter && !(e.tags || []).some(t => t.toLowerCase().includes(tagFilter.toLowerCase()))) return false
    if (availableOnly && e.registeredVolunteers >= e.requiredVolunteers) return false
    return true
  })

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Browse Events</h1>
        <p>Find and join volunteer opportunities</p>
      </div>

      {msg && (
        <div className={`alert ${msg.toLowerCase().includes('fail') || msg.toLowerCase().includes('error') ? 'alert-error' : 'alert-success'}`}>
          {msg}
        </div>
      )}

      {/* Charts — organizers/admins only */}
      {isOrganizerOrAdmin && events.length > 0 && (
        <div className="charts-row">
          <div className="chart-card">
            <h3 className="chart-title">Events by Status</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map(entry => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card chart-card--wide">
            <h3 className="chart-title">Volunteer Fill Rate</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Legend iconType="square" iconSize={10} />
                <Bar dataKey="Registered" fill="#6366f1" radius={[4,4,0,0]} />
                <Bar dataKey="Required"   fill="#c7d2fe" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Search + Filter bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <input className="form-control" style={{ maxWidth: 240 }} placeholder="Search events..."
          value={searchQ} onChange={e => setSearchQ(e.target.value)} />
        <input className="form-control" style={{ maxWidth: 180 }} placeholder="Filter by tag..."
          value={tagFilter} onChange={e => setTagFilter(e.target.value)} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={availableOnly} onChange={e => setAvailableOnly(e.target.checked)} />
          Available spots only
        </label>
      </div>

      {/* Status filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['ALL', 'UPCOMING', 'ONGOING', 'COMPLETED'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📅</div>
          <h3>No events found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="events-grid">
          {filtered.map(event => (
            <div key={event.id} className="event-card-wrapper">
              <EventCard
                event={event}
                participationStatus={getParticipationStatus(event.id)}
                onRegister={handleRegister}
                onCancel={handleCancel}
              />
              {/* Organizer/Admin controls */}
              {isOrganizerOrAdmin && (
                <div className="admin-event-controls">
                  <div className="participant-count-badge">
                    <span className="pcount-joined">{event.registeredVolunteers} joined</span>
                    <span className="pcount-sep">/</span>
                    <span className="pcount-total">{event.requiredVolunteers} needed</span>
                  </div>
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-secondary btn-sm"
                        onClick={() => handleViewParticipants(event)}>
                        👥 Participants
                      </button>
                      {event.status !== 'CANCELLED' && (
                        <button className="btn btn-danger btn-sm"
                          onClick={() => handleAdminCancel(event.id, event.title)}>
                          🗑 Cancel Event
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Participants Modal */}
      {participantsModal && (
        <div className="modal-overlay" onClick={() => setParticipantsModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Participants — {participantsModal.event.title}</h3>
              <button className="modal-close" onClick={() => setParticipantsModal(null)}>✕</button>
            </div>
            <div className="modal-stats">
              <span className="pcount-joined">{participantsModal.event.registeredVolunteers} joined</span>
              <span style={{ color: '#94a3b8', margin: '0 6px' }}>/</span>
              <span className="pcount-total">{participantsModal.event.requiredVolunteers} needed</span>
            </div>
            {loadingParticipants ? (
              <div style={{ textAlign: 'center', padding: 24 }}><div className="spinner" /></div>
            ) : participantsModal.list.length === 0 ? (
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
                    <th>Email</th>
                    <th>Registered At</th>
                  </tr>
                </thead>
                <tbody>
                  {participantsModal.list.map((p, i) => (
                    <tr key={p.volunteerId}>
                      <td>{i + 1}</td>
                      <td>{p.volunteerName || '—'}</td>
                      <td>{p.volunteerEmail || '—'}</td>
                      <td>{p.registeredAt ? new Date(p.registeredAt).toLocaleDateString() : '—'}</td>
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
