import React from 'react'

export default function EventCard({ event, onRegister, onCancel, onView, participationStatus }) {
  const pct = event.requiredVolunteers > 0
    ? Math.round((event.registeredVolunteers / event.requiredVolunteers) * 100)
    : 0

  const statusClass = {
    UPCOMING: 'badge-upcoming',
    ONGOING: 'badge-ongoing',
    COMPLETED: 'badge-completed',
    CANCELLED: 'badge-cancelled'
  }[event.status] || 'badge-upcoming'

  return (
    <div className="event-card">
      {event.imageUrl && (
        <img src={event.imageUrl} alt={event.title} className="event-card-img" />
      )}
      <div className="event-card-header">
        <div className="event-card-title">{event.title}</div>
        <span className={`badge ${statusClass}`}>{event.status}</span>
      </div>

      <div className="event-meta">
        <div className="event-meta-item">📍 {event.location || 'TBD'}</div>
        <div className="event-meta-item">
          📅 {event.eventDate ? new Date(event.eventDate).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
          }) : 'TBD'}
        </div>
        <div className="event-meta-item">
          👥 {event.registeredVolunteers} / {event.requiredVolunteers} volunteers
        </div>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>

      {event.description && (
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5 }}>
          {event.description.length > 100 ? event.description.slice(0, 100) + '...' : event.description}
        </p>
      )}

      {event.tags && event.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
          {event.tags.map(tag => (
            <span key={tag} style={{
              fontSize: 11, padding: '2px 8px', borderRadius: 12,
              background: 'rgba(99,102,241,0.12)', color: '#6366f1', fontWeight: 500
            }}>{tag}</span>
          ))}
        </div>
      )}

      <div className="event-actions">
        {onView && (
          <button className="btn btn-secondary btn-sm" onClick={() => onView(event)}>View</button>
        )}
        {participationStatus === 'REGISTERED' ? (
          <button className="btn btn-danger btn-sm" onClick={() => onCancel(event.id)}>Cancel</button>
        ) : participationStatus === 'CANCELLED' ? (
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Cancelled</span>
        ) : (
          event.status === 'UPCOMING' && onRegister && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onRegister(event.id)}
              disabled={event.registeredVolunteers >= event.requiredVolunteers}
            >
              {event.registeredVolunteers >= event.requiredVolunteers ? 'Full' : 'Register'}
            </button>
          )
        )}
      </div>
    </div>
  )
}
