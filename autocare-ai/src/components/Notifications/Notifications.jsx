import { useApp } from '../../context/AppContext'
import './Notifications.css'

export default function Notifications() {
  const { notifications, markAsRead, markAllRead } = useApp()
  const unread = notifications.filter(n => !n.read).length

  return (
    <div className="notif-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Notificaciones</h1>
          <p className="section-sub">Mensajes de tu mecánico y administrador.</p>
        </div>
        {unread > 0 && (
          <button className="btn-outline" onClick={markAllRead}>
            ✓ Marcar todas como leídas
          </button>
        )}
      </div>

      {unread > 0 && (
        <div className="notif-summary">
          <span className="badge-warn">{unread} sin leer</span>
        </div>
      )}

      <div className="notif-list">
        {notifications.length === 0 && (
          <div className="notif-empty card-base">
            <p>🔔</p>
            <p>No tienes notificaciones aún.</p>
          </div>
        )}
        {notifications.map(n => (
          <div
            key={n.id}
            className={`notif-item card-base ${!n.read ? 'unread' : ''}`}
            onClick={() => markAsRead(n.id)}
          >
            <div className="notif-item-header">
              <div className="notif-from">
                <div className="notif-avatar">
                  {n.from.includes('Mecánico') ? '🔧' : '🛡'}
                </div>
                <div>
                  <p className="notif-sender">{n.from}</p>
                  <p className="notif-date">{n.date}</p>
                </div>
              </div>
              {!n.read && <span className="notif-dot" />}
            </div>
            <p className="notif-message">{n.message}</p>
          </div>
        ))}
      </div>
    </div>
  )
}