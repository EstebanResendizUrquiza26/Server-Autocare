import { useApp } from '../../context/AppContext'
import './Admin.css'

export default function AdminDashboard({ setCurrentPage }) {
  const { tickets, vehicles, users } = useApp()

  const pending   = tickets.filter(t => t.estado === 'pendiente').length
  const inProcess = tickets.filter(t => t.estado === 'proceso').length
  const done      = tickets.filter(t => t.estado === 'completado').length

  return (
    <div className="admin-page">
      <div className="dash-header">
        <div>
          <h1 className="section-title">Panel de Administrador</h1>
          <p className="section-sub">Resumen general del sistema AutoCare AI.</p>
        </div>
        <span className="badge-danger">Rol: Administrador</span>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total tickets',  value: tickets.length, sub: 'En el sistema',  color: ''     },
          { label: 'Pendientes',     value: pending,        sub: 'Por asignar',    color: 'warn' },
          { label: 'En proceso',     value: inProcess,      sub: 'Con mecánico',   color: ''     },
          { label: 'Completados',    value: done,           sub: 'Este período',   color: 'up'   },
        ].map((s, i) => (
          <div key={i} className="stat-card card-base">
            <p className="stat-label">{s.label}</p>
            <p className={`stat-value ${s.color}`}>{s.value}</p>
            <p className={`stat-sub ${s.color}`}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="admin-quick">
        <h2 className="card-title" style={{ marginBottom: 16 }}>Acciones rápidas</h2>
        <div className="quick-grid">
          <button className="quick-card" onClick={() => setCurrentPage('admin-tickets')}>
            <span className="quick-icon">🎫</span>
            <p className="quick-label">Crear ticket</p>
            <p className="quick-sub">Asignar servicio a un cliente</p>
          </button>
          <button className="quick-card" onClick={() => setCurrentPage('admin-tickets')}>
            <span className="quick-icon">📋</span>
            <p className="quick-label">Ver todos los tickets</p>
            <p className="quick-sub">{tickets.length} tickets en total</p>
          </button>
          <button className="quick-card" onClick={() => setCurrentPage('admin-users')}>
            <span className="quick-icon">👥</span>
            <p className="quick-label">Gestionar usuarios</p>
            <p className="quick-sub">{users.length} usuarios registrados</p>
          </button>
        </div>
      </div>

      <div className="card-base">
        <p className="card-title">Tickets recientes</p>

        {tickets.length === 0 ? (
          <p style={{ color: 'var(--gray-400)', fontSize: 14 }}>No hay tickets aún.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr><th>ID</th><th>Vehículo</th><th>Servicio</th><th>Prioridad</th><th>Estado</th><th>Fecha</th></tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontSize: 12, color: 'var(--gray-400)' }}>{t.codigo}</td>
                    <td className="fw-medium">{t.vehiculo_nombre}</td>
                    <td>{t.servicio}</td>
                    <td><span className={`badge-${{ Alta: 'danger', Media: 'warn', Baja: 'blue' }[t.prioridad]}`}>{t.prioridad}</span></td>
                    <td><span className={`badge-${{ pendiente: 'warn', proceso: 'blue', completado: 'ok' }[t.estado]}`}>
                      {{ pendiente: 'Pendiente', proceso: 'En proceso', completado: 'Completado' }[t.estado]}
                    </span></td>
                    <td className="text-muted">{new Date(t.fecha_creacion).toLocaleDateString('es-MX')}</td>
                  </tr>
                ))}

              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  )
}