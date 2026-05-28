import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import '../styles/events.css'

export default function CreateEvent() {
  const navigate = useNavigate()
  const fileRef = useRef()
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    eventDate: '', startTime: '', endTime: '',
    requiredVolunteers: 10, status: 'UPCOMING', tags: ''
  })
  const [imagePreview, setImagePreview] = useState(null)
  const [imageBase64, setImageBase64] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be under 2MB')
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      setImagePreview(ev.target.result)
      setImageBase64(ev.target.result) // store as data URL
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/api/events', {
        ...form,
        requiredVolunteers: parseInt(form.requiredVolunteers),
        eventDate: form.startTime ? new Date(form.startTime).toISOString() : (form.eventDate ? new Date(form.eventDate).toISOString() : null),
        startTime: form.startTime ? new Date(form.startTime).toISOString() : null,
        endTime: form.endTime ? new Date(form.endTime).toISOString() : null,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        imageUrl: imageBase64 || null
      })
      navigate('/events')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event')
    } finally { setLoading(false) }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Create Event</h1>
        <p>Set up a new volunteer opportunity</p>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>

          {/* Image upload */}
          <div className="form-group">
            <label>Event Image <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional, max 2MB)</span></label>
            <div
              className="image-upload-box"
              onClick={() => fileRef.current.click()}
              style={imagePreview ? { padding: 0, border: 'none' } : {}}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="preview" className="image-preview" />
              ) : (
                <>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🖼️</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Click to upload image</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>PNG, JPG up to 2MB</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={handleImageChange} />
            {imagePreview && (
              <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 8 }}
                onClick={() => { setImagePreview(null); setImageBase64(null); fileRef.current.value = '' }}>
                Remove Image
              </button>
            )}
          </div>

          <div className="form-group">
            <label>Event Title</label>
            <input className="form-control" placeholder="e.g. Community Cleanup Drive"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea className="form-control" rows={4} placeholder="Describe the event..."
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Location</label>
              <input className="form-control" placeholder="Event location"
                value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Event Date</label>
              <input type="datetime-local" className="form-control"
                value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Time</label>
              <input type="datetime-local" className="form-control"
                value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input type="datetime-local" className="form-control"
                value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Required Volunteers</label>
              <input type="number" className="form-control" min={1}
                value={form.requiredVolunteers} onChange={e => setForm({ ...form, requiredVolunteers: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select className="form-control" value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="UPCOMING">Upcoming</option>
                <option value="ONGOING">Ongoing</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Tags <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(comma-separated, e.g. Environment, Outdoor)</span></label>
            <input className="form-control" placeholder="Environment, Outdoor, Food Drive"
              value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : '✅ Create Event'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/events')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
