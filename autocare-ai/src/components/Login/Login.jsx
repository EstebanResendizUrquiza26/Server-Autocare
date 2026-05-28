import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import './Login.css'

export default function Login({ onSuccess, onClose }) {
  const { login } = useApp()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async () => {
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    
    const result = await login(email, password)  // ← solo una vez, con await
    console.log('resultado del login:', result)
    
    setLoading(false)
    
    if (result.ok) {
      console.log('llamando onSuccess')
      onSuccess(result.user)
    } else {
      setError('Correo o contraseña incorrectos.')
    }
  }

  const fillDemo = (role) => {
    const creds = {
      cliente:  { email: 'cliente@autocare.com',  password: 'cliente123'  },
      admin:    { email: 'admin@autocare.com',     password: 'admin123'    },
      mecanico: { email: 'mecanico@autocare.com',  password: 'mecanico123' },
    }
    setEmail(creds[role].email)
    setPassword(creds[role].password)
    setError('')
  }

  return (
    <div className="login-overlay">
      <div className="login-modal">
        <button className="login-close" onClick={onClose}>✕</button>

        <div className="login-header">
          <div className="login-logo">Auto<span>Care</span> AI</div>
          <p>Inicia sesión para continuar</p>
        </div>

        {/* Acceso rápido por rol */}
        <div className="demo-roles">
          <p className="demo-label">Acceso rápido:</p>
          <div className="demo-btns">
            <button className="demo-btn demo-cliente"  onClick={() => fillDemo('cliente')}>👤 Cliente</button>
            <button className="demo-btn demo-admin"    onClick={() => fillDemo('admin')}>🛡 Admin</button>
            <button className="demo-btn demo-mecanico" onClick={() => fillDemo('mecanico')}>🔧 Mecánico</button>
          </div>
        </div>

        <div className="login-form">
          <div className="login-field">
            <label>Correo electrónico</label>
            <input
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>
          <div className="login-field">
            <label>Contraseña</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button
            className="btn-primary w-100 login-submit"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Verificando...' : 'Iniciar sesión →'}
          </button>
        </div>
      </div>
    </div>
  )
}