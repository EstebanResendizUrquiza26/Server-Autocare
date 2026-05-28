import { useState } from 'react'
import { useApp } from '../../context/AppContext'

export default function MechanicTickets() {
  const { tickets, updateTicketStatus, sendNotification, vehicles, addTicket, currentUser } = useApp()
  const myTickets = tickets.filter(t => t.mecanico_id === currentUser?.id || t.mechanicId === currentUser?.id)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ vehiculo_id: '', service: '', priority: 'Media' })

  const handleCreate = async () => {
    if (!form.vehiculo_id || !form.service) {
      alert('Por favor selecciona un vehículo y escribe el servicio.')
      return
    }
    await addTicket({
      vehiculo_id: Number(form.vehiculo_id),
      service:     form.service,
      priority:    form.priority,
      mechanicId:  currentUser.id,
      workshop:    'Taller Express',
    })
    await sendNotification({
      clientId: 1,
      message: `El mecánico ha registrado un servicio para tu vehículo: ${form.service}.`,
    })
    setForm({ vehiculo_id: '', service: '', priority: 'Media' })
    setShowForm(false)
  }

  const handleStatus = async (t, status) => {
    await updateTicketStatus(t.id, status)
    const msg = status === 'proceso'
      ? `He comenzado a trabajar en tu vehículo: ${t.servicio}. Te avisaré cuando esté listo.`
      : `¡Listo! El servicio de ${t.servicio} ha sido completado. Puedes pasar a recoger tu auto.`
    await sendNotification({ clientId: 1, message: msg })
  }



  const cols      = ['pendiente', 'proceso', 'completado']
  const colLabel  = { pendiente: 'Pendiente', proceso: 'En proceso', completado: 'Completado' }
  const colBadge  = { pendiente: 'warn', proceso: 'blue', completado: 'ok' }
  const prioBadge = { Alta: 'danger', Media: 'warn', Baja: 'blue' }

  return (
    <div className="mechanic-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Mis tickets</h1>
          <p className="section-sub">Tickets de servicio asignados a ti.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancelar' : '+ Nuevo ticket'}
        </button>
      </div>

      {showForm && (
        <div className="card-base">
          <p className="card-title">Registrar servicio para cliente</p>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Vehículo</label>
              <select className="form-select" value={form.vehiculo_id}
                onChange={e => setForm({ ...form, vehiculo_id: e.target.value })}>
                <option value="">Seleccionar vehículo...</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.marca} {v.modelo} {v.anio}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Servicio *</label>
              <input className="form-control" placeholder="Ej. Cambio de aceite"
                value={form.service} onChange={e => setForm({ ...form, service: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Prioridad</label>
              <select className="form-select" value={form.priority}
                onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option>Alta</option><option>Media</option><option>Baja</option>
              </select>
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn-primary w-100" onClick={handleCreate}>Crear</button>
            </div>
          </div>
        </div>
      )}

      <div className="kanban-board">
        {cols.map(col => (
          <div key={col} className="kanban-col">
            <div className="kanban-col-header">
              <span className={`badge-${colBadge[col]}`}>{colLabel[col]}</span>
              <span className="kanban-count">{myTickets.filter(t => t.estado === col).length}</span>
            </div>
            <div className="kanban-cards">

              {myTickets.filter(t => t.estado === col).map(t => (
                <div key={t.id} className="ticket-card card-base">
                  <div className="ticket-card-top">
                    <span className="ticket-id">{t.codigo}</span>
                    <span className={`badge-${{ Alta: 'danger', Media: 'warn', Baja: 'blue' }[t.prioridad]}`}>
                      {t.prioridad}
                    </span>
                  </div>
                  <p className="ticket-service">{t.servicio}</p>
                  <p className="ticket-vehicle">{t.vehiculo_nombre}</p>
                  <div className="ticket-meta">
                    <span>{new Date(t.fecha_creacion).toLocaleDateString('es-MX')}</span>
                    <span>{t.taller}</span>
                  </div>
                  <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                    {t.estado === 'pendiente' &&
                      <button className="btn-primary btn-sm w-100" onClick={() => handleStatus(t, 'proceso')}>
                        ▶ Iniciar servicio
                      </button>}
                    {t.estado === 'proceso' &&
                      <button className="btn-primary btn-sm w-100" onClick={() => handleStatus(t, 'completado')}>
                        ✓ Marcar completado
                      </button>}
                  </div>
                </div>
              ))}
              

              {myTickets.filter(t => (t.estado || t.status) === col).length === 0 && (
                <p className="kanban-empty">Sin tickets</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}