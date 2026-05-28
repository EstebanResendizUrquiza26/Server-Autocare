import { useState } from 'react'
import { useApp } from '../../context/AppContext'

export default function AdminTickets() {
  const { tickets, addTicket, updateTicketStatus, sendNotification, vehicles } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ vehiculo_id: '', service: '', priority: 'Media' })

  const handleCreate = async () => {
    if (!form.vehiculo_id || !form.service) {
      alert('Por favor selecciona un vehículo y escribe el servicio.')
      return
    }
    await addTicket({
      vehiculo_id: Number(form.vehiculo_id),
      service:     form.service,
      priority:    form.priority,
      mechanicId:  3,
      workshop:    'Por asignar',
    })
    await sendNotification({
      clientId: 1,
      message: `Se ha generado un nuevo ticket: ${form.service}.`,
    })
    setForm({ vehiculo_id: '', service: '', priority: 'Media' })
    setShowForm(false)
  }

  const handleStatus = async (t, status) => {
    await updateTicketStatus(t.id, status)
    await sendNotification({
      clientId: 1,
      message: `El ticket ${t.codigo} ha cambiado a: ${{ pendiente: 'Pendiente', proceso: 'En proceso', completado: 'Completado' }[status]}.`,
    })
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Gestión de tickets</h1>
          <p className="section-sub">Crea y administra los tickets de servicio.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancelar' : '+ Nuevo ticket'}
        </button>
      </div>

      {showForm && (
        <div className="card-base">
          <p className="card-title">Crear ticket para cliente</p>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Vehículo del cliente</label>
              <select className="form-select" value={form.vehiculo_id}
                onChange={e => setForm({ ...form, vehiculo_id: e.target.value })}>
                <option value="">Seleccionar vehículo...</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.marca} {v.modelo} {v.anio}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Servicio requerido</label>
              <input className="form-control" placeholder="Ej. Cambio de aceite"
                value={form.service}
                onChange={e => setForm({ ...form, service: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Prioridad</label>
              <select className="form-select" value={form.priority}
                onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option>Alta</option><option>Media</option><option>Baja</option>
              </select>
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn-primary w-100" onClick={handleCreate}>
                Crear y notificar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card-base">
        {tickets.length === 0 ? (
          <p style={{ color: 'var(--gray-400)', fontSize: 14 }}>No hay tickets aún.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr><th>ID</th><th>Vehículo</th><th>Servicio</th><th>Prioridad</th><th>Estado</th><th>Fecha</th><th>Acciones</th></tr>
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
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {t.estado !== 'proceso' &&
                          <button className="btn-outline btn-sm" onClick={() => handleStatus(t, 'proceso')}>En proceso</button>}
                        {t.estado !== 'completado' &&
                          <button className="btn-outline btn-sm" onClick={() => handleStatus(t, 'completado')}>Completar</button>}
                      </div>
                    </td>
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