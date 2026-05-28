import { useApp } from '../../context/AppContext'
import './Mechanic.css'

export default function MechanicDashboard({ setCurrentPage }) {
  const { tickets, currentUser, sendNotification } = useApp()

  const myTickets = tickets.filter(t => t.mecanico_id === currentUser?.id)
  const pending   = myTickets.filter(t => t.estado === 'pendiente').length
  const inProcess = myTickets.filter(t => t.estado === 'proceso').length
  const done      = myTickets.filter(t => t.estado === 'completado').length

  return (
    <div className="mechanic-page">
      <div className="dash-header">
        <div>
          <h1 className="section-title">Panel del Mecánico</h1>
          <p className="section-sub">{currentUser?.nombre} — Taller Express</p>
        </div>
        <span className="badge-ok">Rol: Mecánico</span>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Mis tickets',  value: myTickets.length, sub: 'Asignados a mí', color: ''     },
          { label: 'Pendientes',   value: pending,          sub: 'Por atender',   color: 'warn' },
          { label: 'En proceso',   value: inProcess,        sub: 'En curso',      color: ''     },
          { label: 'Completados',  value: done,             sub: 'Finalizados',   color: 'up'   },
        ].map((s, i) => (
          <div key={i} className="stat-card card-base">
            <p className="stat-label">{s.label}</p>
            <p className={`stat-value ${s.color}`}>{s.value}</p>
            <p className={`stat-sub ${s.color}`}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mechanic-quick">
        <h2 className="card-title" style={{ marginBottom: 16 }}>Acciones rápidas</h2>
        <div className="quick-grid">
          <button className="quick-card" onClick={() => setCurrentPage('mechanic-tickets')}>
            <span className="quick-icon">📋</span>
            <p className="quick-label">Ver mis tickets</p>
            <p className="quick-sub">{myTickets.length} asignados</p>
          </button>
          <button className="quick-card" onClick={() => setCurrentPage('mechanic-checklist')}>
            <span className="quick-icon">📸</span>
            <p className="quick-label">Nuevo checklist</p>
            <p className="quick-sub">Registrar ingreso de auto</p>
          </button>
          <button className="quick-card" onClick={async () => {
            await sendNotification({
              clientId: 1,
              message: 'Hola, tu vehículo está listo. Puedes pasar a recogerlo cuando gustes.',
            })
            alert('✅ Notificación enviada al cliente')
          }}>
            <span className="quick-icon">🔔</span>
            <p className="quick-label">Notificar al cliente</p>
            <p className="quick-sub">Enviar mensaje rápido</p>
          </button>
        </div>
      </div>

      <div className="card-base">
        <p className="card-title">Mis tickets activos</p>
        {myTickets.filter(t => t.estado !== 'completado').length === 0 ? (
          <p style={{ color: 'var(--gray-400)', fontSize: 14 }}>Sin tickets activos.</p>
        ) : (
          myTickets.filter(t => t.estado !== 'completado').map(t => (
            <div key={t.id} className="mechanic-ticket-row">
              <div>
                <p className="ticket-service">{t.servicio}</p>
                <p style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                  {t.vehiculo_nombre} · {t.codigo}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className={`badge-${{ Alta: 'danger', Media: 'warn', Baja: 'blue' }[t.prioridad]}`}>
                  {t.prioridad}
                </span>
                <span className={`badge-${{ pendiente: 'warn', proceso: 'blue' }[t.estado]}`}>
                  {{ pendiente: 'Pendiente', proceso: 'En proceso' }[t.estado]}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}