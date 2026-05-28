import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { authService } from '../services/authService'
import '../styles/events.css'

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ email: '', phoneNumber: '', fullName: '', bio: '' })
  const [history, setHistory] = useState([])
  const [editing, setEditing] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, partRes] = await Promise.all([
          api.get('/api/users/me'),
          api.get('/api/participations/my')
        ])
        setProfile(profileRes.data)
        setForm({
          email: profileRes.data.email,
          phoneNumber: profileRes.data.phoneNumber || '',
          fullName: profileRes.data.fullName || '',
          bio: profileRes.data.bio || ''
        })
        setHistory(partRes.data)
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const res = await api.put('/api/users/me', form)
      setProfile(res.data)
      const user = authService.getUser()
      localStorage.setItem('user', JSON.stringify({ ...user, email: res.data.email, fullName: res.data.fullName }))
      setMsg('Profile updated successfully')
      setEditing(false)
    } catch (err) {
      const errData = err.response?.data
      setMsg(errData?.error?.message || errData?.message || 'Update failed')
    }
    setTimeout(() => setMsg(''), 3000)
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  const attended = history.filter(p => p.status === 'REGISTERED' || p.status === 'ATTENDED').length
  const cancelled = history.filter(p => p.status === 'CANCELLED').length

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your account information and view your history</p>
      </div>

      {msg && <div className={`alert ${msg.includes('failed') || msg.includes('Failed') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Profile card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ fontSize: 17, fontWeight: 600 }}>Account Details</h2>
            {!editing && (
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 26, color: '#fff', fontWeight: 700, flexShrink: 0
            }}>
              {(profile?.fullName || profile?.username)?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18 }}>{profile?.fullName || profile?.username}</div>
              {profile?.fullName && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>@{profile?.username}</div>}
              <span className={`badge badge-${profile?.role?.toLowerCase()}`}>{profile?.role}</span>
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input className="form-control" placeholder="Full name" value={form.fullName}
                    onChange={e => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input className="form-control" placeholder="Phone number" value={form.phoneNumber}
                    onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Email</label>
                <input className="form-control" type="email" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea className="form-control" rows={3} placeholder="Tell us about yourself..."
                  value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary btn-sm">Save Changes</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Email', value: profile?.email, icon: '📧' },
                { label: 'Phone', value: profile?.phoneNumber || 'Not set', icon: '📱' },
                { label: 'Bio', value: profile?.bio || 'Not set', icon: '📝' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</div>
                    <div style={{ fontSize: 14 }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats card */}
        <div className="card">
          <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 20 }}>Volunteer Stats</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="stat-card" style={{ margin: 0 }}>
              <div className="stat-icon">✅</div>
              <div className="stat-info"><h3>{attended}</h3><p>Events Joined</p></div>
            </div>
            <div className="stat-card" style={{ margin: 0 }}>
              <div className="stat-icon">❌</div>
              <div className="stat-info"><h3>{cancelled}</h3><p>Cancelled</p></div>
            </div>
            <div className="stat-card" style={{ margin: 0 }}>
              <div className="stat-icon">📊</div>
              <div className="stat-info"><h3>{history.length}</h3><p>Total Registrations</p></div>
            </div>
          </div>
        </div>
      </div>

      {/* Event history */}
      <div className="card" style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 16 }}>Event History</h2>
        {history.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 0' }}>
            <div className="icon">📅</div>
            <p>No event history yet</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Event</th><th>Registered At</th><th>Status</th></tr>
            </thead>
            <tbody>
              {history.map(p => (
                <tr key={p.id}>
                  <td>{p.eventTitle || p.eventId}</td>
                  <td>{p.registeredAt ? new Date(p.registeredAt).toLocaleDateString() : '—'}</td>
                  <td><span className={`badge badge-${p.status?.toLowerCase()}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
