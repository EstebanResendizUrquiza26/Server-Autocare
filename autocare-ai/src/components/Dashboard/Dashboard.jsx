import './Dashboard.css'

const stats = [
  { label: 'Vehículos registrados', value: '3',      sub: '↑ 1 este mes',        subClass: 'up'   },
  { label: 'Gasto del mes',         value: '$2,840',  sub: 'MXN total',            subClass: ''     },
  { label: 'Servicios realizados',  value: '12',      sub: '↑ 3 vs mes anterior', subClass: 'up'   },
  { label: 'Próximo servicio',      value: '5 días',  sub: 'Cambio de aceite',    subClass: 'warn' },
]

const vehicles = [
  { name: 'Nissan Sentra 2019',  km: '85,400 km',  status: 'Al día',    statusClass: 'ok'   },
  { name: 'VW Jetta 2021',       km: '42,100 km',  status: 'Pendiente', statusClass: 'warn' },
  { name: 'Toyota Corolla 2017', km: '120,800 km', status: 'Al día',    statusClass: 'ok'   },
]

const alerts = [
  { dot: 'danger', text: 'Cambio de aceite vencido — VW Jetta',        date: 'Venció hace 3 días'  },
  { dot: 'warn',   text: 'Revisión de frenos próxima — Nissan Sentra', date: 'En 5 días · 28 mar'  },
  { dot: 'ok',     text: 'Verificación programada — Toyota Corolla',   date: 'En 18 días · 11 abr' },
  { dot: 'ok',     text: 'Afinación mayor — Nissan Sentra',            date: 'En 30 días · 23 abr' },
]

const expenses = [
  { label: 'Aceite',     pct: 72, val: '$980', color: '#378ADD' },
  { label: 'Frenos',    pct: 55, val: '$750', color: '#378ADD' },
  { label: 'Afinación', pct: 40, val: '$560', color: '#EF9F27' },
  { label: 'Llantas',   pct: 25, val: '$350', color: '#EF9F27' },
  { label: 'Otros',     pct: 14, val: '$200', color: '#B4B2A9' },
]

const recentServices = [
  { vehicle: 'Nissan Sentra',  service: 'Cambio de aceite',   date: '14 mar 2026', cost: '$380', status: 'ok'   },
  { vehicle: 'VW Jetta',       service: 'Alineación',          date: '08 mar 2026', cost: '$320', status: 'ok'   },
  { vehicle: 'Toyota Corolla', service: 'Frenos delanteros',   date: '01 mar 2026', cost: '$750', status: 'ok'   },
  { vehicle: 'VW Jetta',       service: 'Cambio de aceite',    date: 'Pendiente',   cost: '—',    status: 'warn' },
]

export default function Dashboard() {
  return (
    <div className="dashboard">

      {/* Header */}
      <div className="dash-header">
        <div>
          <h1 className="section-title">Dashboard</h1>
          <p className="section-sub">Bienvenido de vuelta, Esteban — aquí está el resumen de hoy.</p>
        </div>
        <div className="dash-header-actions">
          <span className="badge-warn">2 alertas</span>
          <span className="badge-blue">Marzo 2026</span>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card card-base">
            <p className="stat-label">{s.label}</p>
            <p className={`stat-value ${s.subClass}`}>{s.value}</p>
            <p className={`stat-sub ${s.subClass}`}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Vehículos y Alertas */}
      <div className="dash-mid">
        <div className="card-base">
          <p className="card-title">Mis vehículos</p>
          {vehicles.map((v, i) => (
            <div key={i} className="vehicle-row">
              <div className="vehicle-icon">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M2 12L4.5 6h9L16 12H2z" stroke="#378ADD" strokeWidth="1.5" strokeLinejoin="round"/>
                  <circle cx="5" cy="14" r="1.5" stroke="#378ADD" strokeWidth="1.5"/>
                  <circle cx="13" cy="14" r="1.5" stroke="#378ADD" strokeWidth="1.5"/>
                </svg>
              </div>
              <div className="vehicle-info">
                <p className="vehicle-name">{v.name}</p>
                <p className="vehicle-km">{v.km}</p>
              </div>
              <span className={`badge-${v.statusClass}`}>{v.status}</span>
            </div>
          ))}
        </div>

        <div className="card-base">
          <p className="card-title">Alertas y recordatorios</p>
          {alerts.map((a, i) => (
            <div key={i} className="alert-row">
              <div className={`alert-dot dot-${a.dot}`} />
              <div>
                <p className="alert-text">{a.text}</p>
                <p className="alert-date">{a.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Barras de gastos */}
      <div className="card-base">
        <p className="card-title">Gastos por tipo de servicio — este mes</p>
        <div className="expense-bars">
          {expenses.map((e, i) => (
            <div key={i} className="bar-row">
              <span className="bar-label">{e.label}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${e.pct}%`, background: e.color }} />
              </div>
              <span className="bar-val">{e.val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla de servicios recientes */}
      <div className="card-base">
        <p className="card-title">Servicios recientes</p>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Vehículo</th>
                <th>Servicio</th>
                <th>Fecha</th>
                <th>Costo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {recentServices.map((r, i) => (
                <tr key={i}>
                  <td className="fw-medium">{r.vehicle}</td>
                  <td>{r.service}</td>
                  <td className="text-muted">{r.date}</td>
                  <td className="fw-medium">{r.cost}</td>
                  <td>
                    <span className={r.status === 'ok' ? 'badge-ok' : 'badge-warn'}>
                      {r.status === 'ok' ? 'Completado' : 'Pendiente'}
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