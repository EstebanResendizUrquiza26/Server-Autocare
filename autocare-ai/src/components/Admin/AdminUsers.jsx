import { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { api } from '../../api/client'


const roleLabel = { cliente: 'Cliente', admin: 'Administrador', mecanico: 'Mecánico' }
const roleClass = { cliente: 'blue', admin: 'danger', mecanico: 'ok' }



export default function AdminUsers() {
  const { users, vehicles, tickets, fetchTickets } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ nombre: '', email: '', password_hash: '', rol: 'cliente' })
  const [localUsers, setLocalUsers] = useState(null)
  const [saving, setSaving]     = useState(false)
  const [msg, setMsg]           = useState('')

  useEffect(() => {
    fetch('http://localhost:3000/api/usuarios')
      .then(r => r.json())
      .then(data => setLocalUsers(data))
      .catch(e => console.error('Error cargando usuarios:', e))
  }, [])

  const displayUsers = localUsers || users

  const handleCreate = async () => {
    if (!form.nombre || !form.email || !form.password_hash) {
      setMsg('❌ Todos los campos son obligatorios')
      return
    }
    setSaving(true)
    try {
      const result = await fetch('http://localhost:3000/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).then(r => r.json())

      if (result.error) {
        setMsg('❌ ' + result.error)
      } else {
        const updated = await fetch('http://localhost:3000/api/usuarios').then(r => r.json())
        setLocalUsers(updated)
        setForm({ nombre: '', email: '', password_hash: '', rol: 'cliente' })
        setShowForm(false)
        setMsg('✅ Usuario creado correctamente')
        setTimeout(() => setMsg(''), 3000)
      }
    } catch (e) {
      setMsg('❌ Error al conectar con el servidor')
    }
    setSaving(false)
  }

  return (
    
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Usuarios del sistema</h1>
          <p className="section-sub">Gestiona los usuarios registrados en AutoCare AI.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancelar' : '+ Nuevo usuario'}
        </button>
      </div>

      {msg && (
        <div className={`card-base`} style={{
          background: msg.includes('✅') ? 'var(--green-50)' : 'var(--red-50)',
          border: `1px solid ${msg.includes('✅') ? 'var(--green-400)' : 'var(--red-400)'}`,
          color: msg.includes('✅') ? 'var(--green-600)' : 'var(--red-600)',
          padding: '12px 16px', fontSize: 14
        }}>
          {msg}
        </div>
      )}

      {showForm && (
        <div className="card-base">
          <p className="card-title">Crear nuevo usuario</p>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Nombre completo *</label>
              <input className="form-control" placeholder="Ej. Juan Pérez"
                value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label">Correo electrónico *</label>
              <input className="form-control" type="email" placeholder="correo@ejemplo.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Contraseña *</label>
              <input className="form-control" placeholder="Contraseña"
                value={form.password_hash} onChange={e => setForm({ ...form, password_hash: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label">Rol</label>
              <select className="form-select" value={form.rol}
                onChange={e => setForm({ ...form, rol: e.target.value })}>
                <option value="cliente">Cliente</option>
                <option value="mecanico">Mecánico</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn-primary w-100" onClick={handleCreate} disabled={saving}>
                {saving ? 'Guardando...' : 'Crear usuario'}
              </button>
            </div>
          </div>
        </div>
      )}

      {displayUsers.length === 0 ? (
        <div className="card-base" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: 32, marginBottom: 8 }}>👥</p>
          <p style={{ color: 'var(--gray-400)', fontSize: 14 }}>
            No hay usuarios registrados o aún están cargando.
          </p>
          <button className="btn-outline" style={{ marginTop: 12 }}
            onClick={async () => {
              const data = await fetch('http://localhost:3000/api/usuarios').then(r => r.json())
              setLocalUsers(data)
            }}>
            🔄 Recargar usuarios
          </button>
        </div>
      ) : (



        <div className="users-grid">
          {displayUsers.map(u => (
            <div key={u.id} className="user-card card-base">
              <div className="user-card-header">
                <div className="user-card-avatar">
                  {(u.nombre || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <span className={`badge-${roleClass[u.rol] || 'blue'}`}>
                  {roleLabel[u.rol] || u.rol}
                </span>
              </div>
              <h3 className="user-card-name">{u.nombre}</h3>
              <p className="user-card-email">{u.email}</p>
              <div className="user-card-stats">
                {u.rol === 'cliente' && (
                  <>
                    <div className="uc-stat">
                      <span className="vc-stat-val">{vehicles.filter(v => v.cliente_id === u.id).length}</span>
                      <span className="vc-stat-lbl">vehículos</span>
                    </div>
                    <div className="vc-stat-divider" />
                    <div className="uc-stat">
                      <span className="vc-stat-val">{tickets.filter(t => t.cliente_id === u.id).length}</span>
                      <span className="vc-stat-lbl">tickets</span>
                    </div>
                  </>
                )}
                {u.rol === 'mecanico' && (
                  <div className="uc-stat">
                    <span className="vc-stat-val">{tickets.filter(t => t.mecanico_id === u.id).length}</span>
                    <span className="vc-stat-lbl">tickets asignados</span>
                  </div>
                )}
                {u.rol === 'admin' && (
                  <div className="uc-stat">
                    <span className="vc-stat-val">—</span>
                    <span className="vc-stat-lbl">acceso total</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}