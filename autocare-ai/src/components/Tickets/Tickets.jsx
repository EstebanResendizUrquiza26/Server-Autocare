import { useState } from 'react'
import './Tickets.css'

const initialTickets = [
  { id: 'TK-001', vehicle: 'VW Jetta 2021',       service: 'Cambio de aceite',       priority: 'Alta',  status: 'pendiente',  date: '24/03/2026', workshop: 'Por asignar'    },
  { id: 'TK-002', vehicle: 'Nissan Sentra 2019',   service: 'Revisión de frenos',     priority: 'Media', status: 'proceso',    date: '20/03/2026', workshop: 'Taller Express'  },
  { id: 'TK-003', vehicle: 'Toyota Corolla 2017',  service: 'Verificación vehicular', priority: 'Baja',  status: 'completado', date: '15/03/2026', workshop: 'Centro de Verif.' },
  { id: 'TK-004', vehicle: 'Nissan Sentra 2019',   service: 'Afinación mayor',        priority: 'Alta',  status: 'completado', date: '10/03/2026', workshop: 'Taller Express'  },
]

const priorityBadge = { Alta: 'danger', Media: 'warn', Baja: 'blue' }
const statusLabel    = { pendiente: 'Pendiente', proceso: 'En proceso', completado: 'Completado' }
const statusBadge    = { pendiente: 'warn',      proceso: 'blue',       completado: 'ok' }

export default function Tickets() {
  const [tickets, setTickets] = useState(initialTickets)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ vehicle: 'Nissan Sentra 2019', service: '', priority: 'Media' })

  const handleCreate = () => {
    if (!form.service) return
    setTickets([{
      id: `TK-00${tickets.length + 1}`,
      vehicle:  form.vehicle,
      service:  form.service,
      priority: form.priority,
      status:   'pendiente',
      date:     new Date().toLocaleDateString('es-MX'),
      workshop: 'Por asignar',
    }, ...tickets])
    setForm({ vehicle: 'Nissan Sentra 2019', service: '', priority: 'Media' })
    setShowForm(false)
  }

  const counts = {
    pendiente:  tickets.filter(t => t.status === 'pendiente').length,
    proceso:    tickets.filter(t => t.status === 'proceso').length,
    completado: tickets.filter(t => t.status === 'completado').length,
  }

  return (
    <div className="tickets-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Tickets de servicio</h1>
          <p className="section-sub">Gestiona las solicitudes de mantenimiento para tus vehículos.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancelar' : '+ Nuevo ticket'}
        </button>
      </div>

      {/* Resumen */}
      <div className="tickets-summary">
        {[
          { label: 'Pendientes',  count: counts.pendiente,  cls: 'warn' },
          { label: 'En proceso',  count: counts.proceso,    cls: 'blue' },
          { label: 'Completados', count: counts.completado, cls: 'ok'   },
          { label: 'Total',       count: tickets.length,    cls: 'gray' },
        ].map((s, i) => (
          <div key={i} className={`ticket-summary-card summary-${s.cls}`}>
            <p className="ts-count">{s.count}</p>
            <p className="ts-label">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Formulario */}
      {showForm && (
        <div className="card-base">
          <p className="card-title">Crear nuevo ticket</p>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Vehículo</label>
              <select className="form-select" value={form.vehicle} onChange={e => setForm({ ...form, vehicle: e.target.value })}>
                <option>Nissan Sentra 2019</option>
                <option>VW Jetta 2021</option>
                <option>Toyota Corolla 2017</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Servicio requerido *</label>
              <input className="form-control" placeholder="Ej. Cambio de aceite"
                value={form.service} onChange={e => setForm({ ...form, service: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Prioridad</label>
              <select className="form-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option>Alta</option>
                <option>Media</option>
                <option>Baja</option>
              </select>
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn-primary w-100" onClick={handleCreate}>Crear</button>
            </div>
          </div>
        </div>
      )}

      {/* Kanban */}
      <div className="kanban-board">
        {['pendiente', 'proceso', 'completado'].map(col => (
          <div key={col} className="kanban-col">
            <div className="kanban-col-header">
              <span className={`badge-${statusBadge[col]}`}>{statusLabel[col]}</span>
              <span className="kanban-count">{tickets.filter(t => t.status === col).length}</span>
            </div>
            <div className="kanban-cards">
              {tickets.filter(t => t.status === col).map(t => (
                <div key={t.id} className="ticket-card card-base">
                  <div className="ticket-card-top">
                    <span className="ticket-id">{t.id}</span>
                    <span className={`badge-${priorityBadge[t.priority]}`}>{t.priority}</span>
                  </div>
                  <p className="ticket-service">{t.service}</p>
                  <p className="ticket-vehicle">{t.vehicle}</p>
                  <div className="ticket-meta">
                    <span>{t.date}</span>
                    <span>{t.workshop}</span>
                  </div>
                </div>
              ))}
              {tickets.filter(t => t.status === col).length === 0 && (
                <p className="kanban-empty">Sin tickets</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}