import React, { useState, useEffect } from 'react'
import api from '../services/api'
import '../styles/dashboard.css'

export default function AdminPanel() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')

  useEffect(() => { loadUsers() }, [])

  const loadUsers = async () => {
    try {
      const res = await api.get('/api/users/all')
      setUsers(res.data)
    } catch { setMsg('Failed to load users') }
    finally { setLoading(false) }
  }

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/api/users/${userId}/role`, { role: newRole })
      setMsg(`Role updated to ${newRole}`)
      loadUsers()
    } catch { setMsg('Failed to update role') }
    setTimeout(() => setMsg(''), 3000)
  }

  const filtered = users.filter(u => {
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter
    const matchSearch = !search ||
      u.username?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.fullName?.toLowerCase().includes(search.toLowerCase())
    return matchRole && matchSearch
  })

  const roleBadgeColor = { ADMIN: '#ef4444', ORGANIZER: '#6366f1', VOLUNTEER: '#10b981' }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Admin Panel</h1>
        <p>Manage all users and their roles</p>
      </div>

      {msg && (
        <div className={`alert ${msg.toLowerCase().includes('fail') ? 'alert-error' : 'alert-success'}`}>
          {msg}
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {['ALL', 'ADMIN', 'ORGANIZER', 'VOLUNTEER'].map(r => (
          <div key={r} className="stat-card" style={{ cursor: 'pointer', border: roleFilter === r ? '2px solid #6366f1' : undefined }}
            onClick={() => setRoleFilter(r)}>
            <div className="stat-value">
              {r === 'ALL' ? users.length : users.filter(u => u.role === r).length}
            </div>
            <div className="stat-label">{r === 'ALL' ? 'Total Users' : r + 'S'}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: 16 }}>
        <input className="form-control" style={{ maxWidth: 320 }}
          placeholder="Search by name, username or email..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Username</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Current Role</th>
              <th>Change Role</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No users found</td></tr>
            ) : filtered.map((u, i) => (
              <tr key={u.id}>
                <td>{i + 1}</td>
                <td>{u.username}</td>
                <td>{u.fullName || '—'}</td>
                <td>{u.email}</td>
                <td>{u.phoneNumber || '—'}</td>
                <td>
                  <span style={{
                    background: roleBadgeColor[u.role] || '#94a3b8',
                    color: '#fff', padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600
                  }}>{u.role}</span>
                </td>
                <td>
                  <select
                    className="form-control"
                    style={{ padding: '4px 8px', fontSize: 13, width: 'auto' }}
                    value={u.role}
                    onChange={e => handleRoleChange(u.id, e.target.value)}
                  >
                    <option value="VOLUNTEER">VOLUNTEER</option>
                    <option value="ORGANIZER">ORGANIZER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
