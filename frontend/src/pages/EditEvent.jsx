import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import '../styles/events.css'

export default function EditEvent() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.get(`/api/events/${id}`)
      .then(res => {
        const e = res.data
        setForm({
          title: e.title || '',
          description: e.description || '',
          location: e.location || '',
          eventDate: e.eventDate ? e.eventDate.slice(0, 16) : '',
          startTime: e.startTime ? e.startTime.slice(0, 16) : '',
          endTime: e.endTime ? e.endTime.slice(0, 16) : '',
          requiredVolunteers: e.requiredVolunteers || 1,
          status: e.status || 'UPCOMING',
          tags: e.tags ? e.tags.join(', ') : ''
        })
      })
      .catch(() => navigate('/events'))
      .finally(() => setLoading(false))
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put(`/api/events/${id}`, {
        ...form,
        requiredVolunteers: parseInt(form.requiredVolunteers),
        eventDate: form.startTime ? new Date(form.startTime).toISOString() : (form.eventDate ? new Date(form.eventDate).toISOString() : null),
        startTime: form.startTime ? new Date(form.startTime).toISOString() : null,
        endTime: form.endTime ? new Date(form.endTime).toISOString() : null,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      })
      setMsg('Event updated successfully')
      setTimeout(() => navigate(`/events`), 1200)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Update failed')
    } finally { setSaving(false) }
  }

  const handleMarkComplete = async () => {
    if (!window.confirm('Mark this event as COMPLETED?')) return
    try {
      await api.patch(`/api/events/${id}/complete`)
      setMsg('Event marked as completed')
      setTimeout(() => navigate('/events'), 1200)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed')
    }
  }

  const handleCloseRegistration = async () => {
    if (!window.confirm('Close registration? No new volunteers can sign up (status → ONGOING).')) return
    try {
      await api.patch(`/api/events/${id}/close-registration`)
      setMsg('Registration closed — event is now ONGOING')
      setTimeout(() => navigate('/events'), 1200)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed')
    }
  }

  if (loading || !form) return <div className="loading"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Edit Event</h1>
        <p>Update event details or change its status</p>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        {msg && <div className={`alert ${msg.includes('failed') || msg.includes('Failed') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title</label>
            <input className="form-control" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-control" rows={4} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Location</label>
              <input className="form-control" value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Event Date</label>
              <input type="datetime-local" className="form-control" value={form.eventDate}
                onChange={e => setForm({ ...form, eventDate: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Start Time</label>
              <input type="datetime-local" className="form-control" value={form.startTime}
                onChange={e => setForm({ ...form, startTime: e.target.value })} />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input type="datetime-local" className="form-control" value={form.endTime}
                onChange={e => setForm({ ...form, endTime: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Required Volunteers</label>
              <input type="number" className="form-control" min={1} value={form.requiredVolunteers}
                onChange={e => setForm({ ...form, requiredVolunteers: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select className="form-control" value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="UPCOMING">Upcoming</option>
                <option value="ONGOING">Ongoing</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Tags <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(comma-separated)</span></label>
            <input className="form-control" placeholder="Environment, Outdoor, Food Drive"
              value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/events')}>
              Cancel
            </button>
            {form.status !== 'COMPLETED' && form.status !== 'CANCELLED' && (
              <button type="button" className="btn btn-success" onClick={handleMarkComplete}>
                ✅ Mark as Completed
              </button>
            )}
            {form.status === 'UPCOMING' && (
              <button type="button" className="btn btn-secondary" onClick={handleCloseRegistration}>
                🔒 Close Registration
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
