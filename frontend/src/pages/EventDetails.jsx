import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { authService } from '../services/authService'
import '../styles/events.css'

const STARS = [1, 2, 3, 4, 5]

export default function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [feedback, setFeedback] = useState([])
  const [myParticipation, setMyParticipation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [fbForm, setFbForm] = useState({ rating: 0, comment: '' })
  const [submittingFb, setSubmittingFb] = useState(false)

  const user = authService.getUser()
  const isAdmin = user?.role === 'ORGANIZER' || user?.role === 'ADMIN'

  useEffect(() => { loadAll() }, [id])

  const loadAll = async () => {
    try {
      const [evRes, fbRes, partRes] = await Promise.all([
        api.get(`/api/events/${id}`),
        api.get(`/api/events/${id}/feedback`),
        api.get('/api/participations/my')
      ])
      setEvent(evRes.data)
      setFeedback(fbRes.data)
      const mine = partRes.data.find(p => p.eventId === id)
      setMyParticipation(mine || null)
    } catch { navigate('/events') }
    finally { setLoading(false) }
  }

  const handleRegister = async () => {
    try {
      await api.post(`/api/participations/events/${id}/register`, {})
      setMsg('Registered successfully!')
      loadAll()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Registration failed')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleCancel = async () => {
    try {
      await api.post(`/api/participations/events/${id}/cancel`, {})
      setMsg('Participation cancelled')
      loadAll()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Cancel failed')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleFeedback = async (e) => {
    e.preventDefault()
    if (fbForm.rating === 0) { setMsg('Please select a rating'); return }
    setSubmittingFb(true)
    try {
      await api.post(`/api/events/${id}/feedback`, fbForm)
      setMsg('Feedback submitted!')
      setFbForm({ rating: 0, comment: '' })
      loadAll()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to submit feedback')
    } finally { setSubmittingFb(false) }
    setTimeout(() => setMsg(''), 3000)
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!event) return null

  const pct = event.requiredVolunteers > 0
    ? Math.round((event.registeredVolunteers / event.requiredVolunteers) * 100) : 0

  const avgRating = feedback.length > 0
    ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : null

  const alreadyFeedback = feedback.some(f => f.volunteerId === user?.id)
  const canFeedback = myParticipation?.status === 'REGISTERED' && event.status === 'COMPLETED' && !alreadyFeedback

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/events')}>← Back</button>
        {isAdmin && (
          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/events/${id}/edit`)}>
            ✏️ Edit Event
          </button>
        )}
      </div>

      {msg && <div className={`alert ${msg.toLowerCase().includes('fail') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {/* Event image */}
      {event.imageUrl && (
        <img src={event.imageUrl} alt={event.title}
          style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 12, marginBottom: 20 }} />
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>{event.title}</h1>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`badge badge-${event.status?.toLowerCase()}`}>{event.status}</span>
              {avgRating && <span style={{ fontSize: 13, color: '#f59e0b' }}>⭐ {avgRating} ({feedback.length} reviews)</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {myParticipation?.status === 'REGISTERED' ? (
              <button className="btn btn-danger btn-sm" onClick={handleCancel}>Cancel Registration</button>
            ) : myParticipation?.status === 'CANCELLED' ? (
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>You cancelled</span>
            ) : (
              event.status === 'UPCOMING' && (
                <button className="btn btn-primary" onClick={handleRegister}
                  disabled={event.registeredVolunteers >= event.requiredVolunteers}>
                  {event.registeredVolunteers >= event.requiredVolunteers ? 'Event Full' : 'Register Now'}
                </button>
              )
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4, textTransform: 'uppercase' }}>Location</p>
            <p>📍 {event.location || 'TBD'}</p>
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4, textTransform: 'uppercase' }}>Date & Time</p>
            <p>📅 {event.eventDate ? new Date(event.eventDate).toLocaleString() : 'TBD'}</p>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 8, textTransform: 'uppercase' }}>
            Volunteers: {event.registeredVolunteers} / {event.requiredVolunteers} ({pct}% filled)
          </p>
          <div className="progress-bar" style={{ height: 10 }}>
            <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
        </div>

        {event.description && (
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 8, textTransform: 'uppercase' }}>Description</p>
            <p style={{ lineHeight: 1.7 }}>{event.description}</p>
          </div>
        )}
      </div>

      {/* Feedback section */}
      <div className="card" style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 16 }}>
          Reviews & Feedback {feedback.length > 0 && <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: 14 }}>({feedback.length})</span>}
        </h2>

        {/* Submit feedback form */}
        {canFeedback && (
          <form onSubmit={handleFeedback} style={{ marginBottom: 24, padding: 16, background: 'var(--surface2)', borderRadius: 10 }}>
            <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>Leave your feedback</p>
            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {STARS.map(s => (
                <button key={s} type="button"
                  style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer',
                    color: s <= fbForm.rating ? '#f59e0b' : 'var(--border)' }}
                  onClick={() => setFbForm({ ...fbForm, rating: s })}>★</button>
              ))}
            </div>
            <textarea className="form-control" rows={3} placeholder="Share your experience (optional)..."
              value={fbForm.comment} onChange={e => setFbForm({ ...fbForm, comment: e.target.value })}
              style={{ marginBottom: 10 }} />
            <button type="submit" className="btn btn-primary btn-sm" disabled={submittingFb}>
              {submittingFb ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        )}

        {feedback.length === 0 ? (
          <div className="empty-state" style={{ padding: '20px 0' }}>
            <div className="icon">💬</div>
            <p>No feedback yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {feedback.map(f => (
              <div key={f.id} style={{ padding: '14px 16px', background: 'var(--surface2)', borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{f.volunteerName || 'Volunteer'}</span>
                  <span style={{ color: '#f59e0b', fontSize: 14 }}>{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                </div>
                {f.comment && <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.comment}</p>}
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                  {f.createdAt ? new Date(f.createdAt).toLocaleDateString() : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
