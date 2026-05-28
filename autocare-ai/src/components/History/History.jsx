import { useState } from 'react'
import './History.css'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const allServices = [
  { id: 1, vehicle: 'Nissan Sentra 2019',  service: 'Cambio de aceite',      date: '14/03/2026', km: 85400,  cost: 380,  workshop: 'Taller Express',   status: 'ok'   },
  { id: 2, vehicle: 'VW Jetta 2021',       service: 'Alineación y balanceo', date: '08/03/2026', km: 42100,  cost: 320,  workshop: 'AutoServicio MX',  status: 'ok'   },
  { id: 3, vehicle: 'Toyota Corolla 2017', service: 'Frenos delanteros',     date: '01/03/2026', km: 120800, cost: 750,  workshop: 'Mecánica García',  status: 'ok'   },
  { id: 4, vehicle: 'Nissan Sentra 2019',  service: 'Afinación mayor',       date: '14/02/2026', km: 84500,  cost: 1200, workshop: 'Taller Express',   status: 'ok'   },
  { id: 5, vehicle: 'VW Jetta 2021',       service: 'Cambio de aceite',      date: 'Pendiente',  km: 42100,  cost: 0,    workshop: '—',                status: 'warn' },
  { id: 6, vehicle: 'Toyota Corolla 2017', service: 'Cambio de bujías',      date: '20/01/2026', km: 119000, cost: 460,  workshop: 'Mecánica García',  status: 'ok'   },
  { id: 7, vehicle: 'Nissan Sentra 2019',  service: 'Revisión suspensión',   date: '10/01/2026', km: 83000,  cost: 280,  workshop: 'AutoServicio MX',  status: 'ok'   },
  { id: 8, vehicle: 'Toyota Corolla 2017', service: 'Verificación vehicular',date: '05/01/2026', km: 118500, cost: 350,  workshop: 'Centro de Verif.', status: 'ok'   },
]

const vehicleOptions = ['Todos', 'Nissan Sentra 2019', 'VW Jetta 2021', 'Toyota Corolla 2017']

export default function History() {
  const [filterVehicle, setFilterVehicle] = useState('Todos')
  const [filterStatus,  setFilterStatus]  = useState('Todos')
  const [search, setSearch] = useState('')

  const filtered = allServices.filter(s => {
    const matchV = filterVehicle === 'Todos' || s.vehicle === filterVehicle
    const matchS = filterStatus  === 'Todos' || (filterStatus === 'ok' ? s.status === 'ok' : s.status !== 'ok')
    const matchQ = s.service.toLowerCase().includes(search.toLowerCase())
                || s.vehicle.toLowerCase().includes(search.toLowerCase())
    return matchV && matchS && matchQ
  })

  const totalCost = filtered.reduce((sum, s) => sum + s.cost, 0)

  return (
    <div className="history-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Historial de servicios</h1>
          <p className="section-sub">Registro completo de todos los mantenimientos realizados.</p>
        </div>
        <button className="btn-primary" onClick={() => {
          const doc = new jsPDF()
          doc.setFontSize(16)
          doc.text('AutoCare AI — Historial de Servicios', 14, 15)
          doc.setFontSize(10)
          doc.text(`Generado: ${new Date().toLocaleDateString('es-MX')}`, 14, 22)
          autoTable(doc, {
            startY: 28,
            head: [['Vehículo', 'Servicio', 'Fecha', 'Km', 'Taller', 'Costo', 'Estado']],
            body: filtered.map(s => [
              s.vehicle, s.service || s.descripcion,
              s.date || s.fecha,
              s.km > 0 ? `${s.km.toLocaleString()} km` : '—',
              s.workshop || s.taller || '—',
              s.cost > 0 ? `$${s.cost.toLocaleString()}` : '—',
              s.status === 'ok' ? 'Completado' : 'Pendiente'
            ]),
            styles: { fontSize: 9 },
            headStyles: { fillColor: [55, 138, 221] },
          })
          doc.save('AutoCareAI_Historial.pdf')
        }}>
          ⬇ Exportar PDF
        </button>
      </div>

      {/* Resumen */}
      <div className="history-stats">
        <div className="card-base">
          <p className="stat-label">Total de registros</p>
          <p className="stat-value">{allServices.length}</p>
        </div>
        <div className="card-base">
          <p className="stat-label">Gasto total</p>
          <p className="stat-value">${allServices.reduce((s, i) => s + i.cost, 0).toLocaleString()}</p>
        </div>
        <div className="card-base">
          <p className="stat-label">Mostrando</p>
          <p className="stat-value">{filtered.length} <span className="stat-light">registros</span></p>
        </div>
        <div className="card-base">
          <p className="stat-label">Suma filtrada</p>
          <p className="stat-value">${totalCost.toLocaleString()}</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="card-base filters-bar">
        <div className="filter-group">
          <label className="filter-label">Buscar</label>
          <input className="form-control filter-input" placeholder="Servicio o vehículo..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          <label className="filter-label">Vehículo</label>
          <select className="form-select filter-input" value={filterVehicle} onChange={e => setFilterVehicle(e.target.value)}>
            {vehicleOptions.map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Estado</label>
          <select className="form-select filter-input" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="Todos">Todos</option>
            <option value="ok">Completado</option>
            <option value="warn">Pendiente</option>
          </select>
        </div>
        <button className="btn-outline"
          onClick={() => { setSearch(''); setFilterVehicle('Todos'); setFilterStatus('Todos') }}>
          Limpiar
        </button>
      </div>

      {/* Tabla */}
      <div className="card-base">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Vehículo</th>
                <th>Servicio</th>
                <th>Fecha</th>
                <th>Kilometraje</th>
                <th>Taller</th>
                <th>Costo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-4 text-muted">Sin resultados.</td></tr>
              ) : filtered.map(s => (
                <tr key={s.id}>
                  <td style={{ fontSize: 12, color: 'var(--gray-400)' }}>{s.id}</td>
                  <td className="fw-medium">{s.vehicle}</td>
                  <td>{s.service}</td>
                  <td className="text-muted">{s.date}</td>
                  <td>{s.km > 0 ? `${s.km.toLocaleString()} km` : '—'}</td>
                  <td className="text-muted">{s.workshop}</td>
                  <td className="fw-medium">{s.cost > 0 ? `$${s.cost.toLocaleString()}` : '—'}</td>
                  <td>
                    <span className={s.status === 'ok' ? 'badge-ok' : 'badge-warn'}>
                      {s.status === 'ok' ? 'Completado' : 'Pendiente'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}