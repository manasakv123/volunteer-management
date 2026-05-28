import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import '../styles/events.css'

export default function ParticipationReport() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/api/events/${id}/report`)
      .then(res => setReport(res.data))
      .catch(() => navigate('/events'))
      .finally(() => setLoading(false))
  }, [id])

  const handlePrint = () => window.print()

  const handleExportCSV = () => {
    if (!report) return
    const rows = [
      ['Name', 'Email', 'Status', 'Registered At'],
      ...report.participants.map(p => [p.name, p.email, p.status, p.registeredAt])
    ]
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report-${report.title.replace(/\s+/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!report) return null

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/events')}>← Back</button>
        <button className="btn btn-secondary btn-sm" onClick={handlePrint}>🖨️ Print</button>
        <button className="btn btn-primary btn-sm" onClick={handleExportCSV}>⬇️ Export CSV</button>
      </div>

      <div className="page-header">
        <h1>Participation Report</h1>
        <p>{report.title}</p>
      </div>

      {/* Summary cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon">📍</div>
          <div className="stat-info"><h3 style={{ fontSize: 16 }}>{report.location || 'TBD'}</h3><p>Location</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-info">
            <h3 style={{ fontSize: 16 }}>{report.eventDate ? new Date(report.eventDate).toLocaleDateString() : 'TBD'}</h3>
            <p>Event Date</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info"><h3>{report.registeredCount}</h3><p>Registered</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-info"><h3>{report.cancelledCount}</h3><p>Cancelled</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-info"><h3>{report.fillRate}</h3><p>Fill Rate</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info"><h3>{report.requiredVolunteers}</h3><p>Required</p></div>
        </div>
      </div>

      {/* Participant table */}
      <div className="card">
        <div className="card-header">
          <h2>All Participants ({report.participants.length})</h2>
          <span className={`badge badge-${report.status?.toLowerCase()}`}>{report.status}</span>
        </div>

        {report.participants.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 0' }}>
            <div className="icon">👥</div>
            <p>No participants recorded</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Registered At</th>
              </tr>
            </thead>
            <tbody>
              {report.participants.map((p, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{p.name || '—'}</td>
                  <td>{p.email || '—'}</td>
                  <td><span className={`badge badge-${p.status?.toLowerCase()}`}>{p.status}</span></td>
                  <td>{p.registeredAt ? new Date(p.registeredAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
