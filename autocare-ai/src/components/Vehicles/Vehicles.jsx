import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import './Vehicles.css'

const COLORS = ['#378ADD', '#EF9F27', '#E24B4A', '#639922', '#888780']

export default function Vehicles() {
  const { vehicles, addVehicle, tickets } = useApp()
  const [showForm, setShowForm]           = useState(false)
  const [form, setForm]                   = useState({ brand: '', model: '', year: '', km: '', color: '' })
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [showHistory, setShowHistory]         = useState(false)
  const [showServiceForm, setShowServiceForm] = useState(false)
  const [serviceForm, setServiceForm]         = useState({ descripcion: '', costo: '', taller: '', fecha: '' })

  const handleAdd = () => {
    if (!form.brand || !form.model || !form.year) return
    addVehicle({
      marca:       form.brand,
      modelo:      form.model,
      anio:        Number(form.year),
      kilometraje: Number(form.km) || 0,
      color:       form.color,
      combustible: 'Gasolina',
      estado:      'ok',
    })
    setForm({ brand: '', model: '', year: '', km: '', color: '' })
    setShowForm(false)
  }

  return (
    <div className="vehicles-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Mis vehículos</h1>
          <p className="section-sub">Administra y controla todos tus automóviles registrados.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancelar' : '+ Agregar vehículo'}
        </button>
      </div>

      {/* Formulario agregar vehículo */}
      {showForm && (
        <div className="card-base">
          <p className="card-title">Nuevo vehículo</p>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Marca *</label>
              <input className="form-control" placeholder="Ej. Nissan"
                value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label">Modelo *</label>
              <input className="form-control" placeholder="Ej. Sentra"
                value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Año *</label>
              <input className="form-control" type="number" placeholder="2020"
                value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Kilometraje</label>
              <input className="form-control" type="number" placeholder="50000"
                value={form.km} onChange={e => setForm({ ...form, km: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Color</label>
              <input className="form-control" placeholder="Blanco"
                value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} />
            </div>
          </div>
          <div className="mt-3">
            <button className="btn-primary" onClick={handleAdd}>Guardar vehículo</button>
          </div>
        </div>
      )}

      {/* Cards de vehículos */}
      <div className="vehicles-grid">
        {vehicles.map((v, i) => (
          <div key={v.id} className="vehicle-card card-base">
            <div className="vc-header"
              style={{ background: COLORS[i % COLORS.length] + '18', borderColor: COLORS[i % COLORS.length] + '33' }}>
              <div className="vc-car-icon" style={{ color: COLORS[i % COLORS.length] }}>
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <path d="M6 32L10 18h28l4 14H6z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
                  <circle cx="13" cy="36" r="4" stroke="currentColor" strokeWidth="2.5"/>
                  <circle cx="35" cy="36" r="4" stroke="currentColor" strokeWidth="2.5"/>
                  <path d="M10 18V14a14 14 0 0128 0v4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
              </div>
              <span className={v.estado === 'ok' ? 'badge-ok' : 'badge-warn'}>
                {v.estado === 'ok' ? 'Al día' : 'Pendiente'}
              </span>
            </div>
            <div className="vc-body">


              <h3 className="vc-name">{v.marca || v.brand} {v.modelo || v.model}</h3>
              <p className="vc-year">{v.anio || v.year} · {v.color}</p>
              <div className="vc-stats">
                <div className="vc-stat">
                  <span className="vc-stat-val">
                    {(v.kilometraje || v.km || 0).toLocaleString()}
                  </span>
                  <span className="vc-stat-lbl">km</span>
                </div>
                <div className="vc-stat-divider" />
                <div className="vc-stat">
                  <span className="vc-stat-val">
                    {tickets.filter(t => t.vehiculo_id === v.id).length}
                  </span>
                  <span className="vc-stat-lbl">servicios</span>
                </div>
              </div>

              <p className="vc-last">Último servicio: {v.lastService || '—'}</p>
            </div>
            <div className="vc-actions">
              <button className="btn-outline btn-sm" onClick={() => {
                setSelectedVehicle(v)
                setShowHistory(true)
                setShowServiceForm(false)
              }}>
                Ver historial
              </button>
              <button className="btn-outline btn-sm" onClick={() => {
                setSelectedVehicle(v)
                setShowServiceForm(true)
                setShowHistory(false)
              }}>
                + Servicio
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Panel historial */}
      {showHistory && selectedVehicle && (
        <div className="card-base">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <p className="card-title">
              Historial — {selectedVehicle.marca || selectedVehicle.brand} {selectedVehicle.modelo || selectedVehicle.model} {selectedVehicle.anio || selectedVehicle.year}
            </p>
            <button className="btn-outline btn-sm" onClick={() => setShowHistory(false)}>✕ Cerrar</button>
          </div>
          {tickets.filter(t => t.vehiculo_id === selectedVehicle.id).length === 0 ? (
            <p style={{ color: 'var(--gray-400)', fontSize: 14 }}>Sin servicios registrados aún.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr><th>Servicio</th><th>Fecha</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  {tickets.filter(t => t.vehiculo_id === selectedVehicle.id).map((t, i) => (
                    <tr key={i}>
                      <td className="fw-medium">{t.servicio}</td>
                      <td className="text-muted">{new Date(t.fecha_creacion).toLocaleDateString('es-MX')}</td>
                      <td>
                        <span className={`badge-${{ pendiente: 'warn', proceso: 'blue', completado: 'ok' }[t.estado]}`}>
                          {{ pendiente: 'Pendiente', proceso: 'En proceso', completado: 'Completado' }[t.estado]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Panel agregar servicio */}
      {showServiceForm && selectedVehicle && (
        <div className="card-base">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <p className="card-title">
              Registrar servicio — {selectedVehicle.marca || selectedVehicle.brand} {selectedVehicle.modelo || selectedVehicle.model}
            </p>
            <button className="btn-outline btn-sm" onClick={() => setShowServiceForm(false)}>✕ Cerrar</button>
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Descripción del servicio *</label>
              <input className="form-control" placeholder="Ej. Cambio de aceite"
                value={serviceForm.descripcion}
                onChange={e => setServiceForm({ ...serviceForm, descripcion: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Costo (MXN)</label>
              <input className="form-control" type="number" placeholder="350"
                value={serviceForm.costo}
                onChange={e => setServiceForm({ ...serviceForm, costo: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label">Taller</label>
              <input className="form-control" placeholder="Nombre del taller"
                value={serviceForm.taller}
                onChange={e => setServiceForm({ ...serviceForm, taller: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Fecha</label>
              <input className="form-control" type="date"
                value={serviceForm.fecha}
                onChange={e => setServiceForm({ ...serviceForm, fecha: e.target.value })} />
            </div>
            <div className="col-md-1 d-flex align-items-end">
              
              onClick={async () => {
                if (!serviceForm.descripcion) {
                  alert('Escribe la descripción del servicio.')
                  return
                }
                try {
                  const res = await fetch('http://localhost:3000/api/historial', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      vehiculo_id: selectedVehicle.id,
                      descripcion: serviceForm.descripcion,
                      costo:       Number(serviceForm.costo)  || 0,
                      taller:      serviceForm.taller         || 'Sin especificar',
                      fecha:       serviceForm.fecha          || new Date().toISOString().split('T')[0],
                      kilometraje: selectedVehicle.kilometraje || 0,
                      estado:      'ok',
                    }),
                  })
                  const data = await res.json()
                  if (data.error) {
                    alert('❌ Error: ' + data.error)
                  } else {
                    setServiceForm({ descripcion: '', costo: '', taller: '', fecha: '' })
                    setShowServiceForm(false)
                    alert('✅ Servicio registrado correctamente')
                  }
                } catch (e) {
                  alert('❌ Error al conectar con el servidor')
                }
              }}
              
                Guardar
              
            </div>
          </div>
        </div>
      )}

    </div>
  )
}