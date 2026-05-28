import React, { useState, useEffect } from 'react'
import api from '../services/api'
import '../styles/events.css'

export default function MyParticipations() {
  const [participations, setParticipations] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [cancelModal, setCancelModal] = useState(null) // { eventId }
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => { load() }, [])

  const load = async () => {
    try {
      const res = await api.get('/api/participations/my')
      setParticipations(res.data)
    } catch {} finally { setLoading(false) }
  }

  const handleCancel = async () => {
    if (!cancelModal) return
    try {
      await api.post(`/api/participations/events/${cancelModal.eventId}/cancel`, { reason: cancelReason })
      setMsg('Participation cancelled successfully')
      setCancelModal(null)
      setCancelReason('')
      load()
    } catch (err) {
      const errData = err.response?.data
      setMsg(errData?.error?.message || errData?.message || 'Failed to cancel')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>My Participations</h1>
        <p>Track your volunteer registrations</p>
      </div>

      {msg && <div className={`alert ${msg.includes('Failed') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {participations.length === 0 ? (
        <div className="empty-state">
          <div className="icon">✅</div>
          <h3>No participations yet</h3>
          <p>Register for events to see them here</p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Registered At</th>
                <th>Role</th>
                <th>Status</th>
                <th>Cancel Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {participations.map(p => (
                <tr key={p.id}>
                  <td>{p.eventTitle || p.eventId}</td>
                  <td>{p.registeredAt ? new Date(p.registeredAt).toLocaleDateString() : '—'}</td>
                  <td>{p.rolePlayed || p.rolePreference || '—'}</td>
                  <td>
                    <span className={`badge badge-${p.status?.toLowerCase()}`}>{p.status}</span>
                  </td>
                  <td>{p.cancelReason || '—'}</td>
                  <td>
                    {p.status === 'REGISTERED' && (
                      <button className="btn btn-danger btn-sm"
                        onClick={() => { setCancelModal({ eventId: p.eventId }); setCancelReason('') }}>
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cancelModal && (
        <div className="modal-overlay" onClick={() => setCancelModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Cancel Participation</h3>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>Reason (optional)</label>
              <input className="form-control" placeholder="e.g. Schedule conflict"
                value={cancelReason} onChange={e => setCancelReason(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="btn btn-danger" onClick={handleCancel}>Confirm Cancel</button>
              <button className="btn btn-secondary" onClick={() => setCancelModal(null)}>Back</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
