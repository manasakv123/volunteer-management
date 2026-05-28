import React, { useState, useEffect } from 'react'
import api from '../services/api'

export default function NotificationBell() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get('/api/notifications/unread')
        setCount(res.data.length)
      } catch {}
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      🔔
      {count > 0 && (
        <span style={{
          position: 'absolute', top: -6, right: -6,
          background: 'var(--danger)', color: 'white',
          borderRadius: '50%', width: 16, height: 16,
          fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700
        }}>{count}</span>
      )}
    </div>
  )
}
