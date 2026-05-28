import { useApp } from './context/AppContext'

import Login        from './components/Login/Login'
import Navbar       from './components/Navbar/Navbar'
import LandingPage  from './components/Landing/LandingPage'

// Vistas Cliente
import Dashboard    from './components/Dashboard/Dashboard'
import Vehicles     from './components/Vehicles/Vehicles'
import History      from './components/History/History'
import Tickets      from './components/Tickets/Tickets'
import Notifications from './components/Notifications/Notifications'
import ChatBot      from './components/ChatBot/ChatBot'

// Vistas Admin
import AdminDashboard from './components/Admin/AdminDashboard'
import AdminTickets   from './components/Admin/AdminTickets'
import AdminUsers     from './components/Admin/AdminUsers'

// Vistas Mecánico
import MechanicDashboard from './components/Mechanic/MechanicDashboard'
import MechanicTickets   from './components/Mechanic/MechanicTickets'
import MechanicChecklist from './components/Mechanic/MechanicChecklist'

import './App.css'
import { useState } from 'react'

// ── páginas disponibles por rol ──────────────────────────────
const clientPages  = ['dashboard','vehicles','history','tickets','notifications','chatbot']
const adminPages   = ['admin-dashboard','admin-tickets','admin-users']
const mechanicPages= ['mechanic-dashboard','mechanic-tickets','mechanic-checklist']

export default function App() {
  const { currentUser } = useApp()
  const [currentPage, setCurrentPage] = useState('landing')
  const [showLogin, setShowLogin]     = useState(false)

  // Cuando el usuario hace login redirige a su dashboard
  const handleLoginSuccess = (user) => {
    console.log('handleLoginSuccess llamado con:', user)
    setShowLogin(false)
    if (user.rol === 'admin')    setCurrentPage('admin-dashboard')
    if (user.rol === 'mecanico') setCurrentPage('mechanic-dashboard')
    if (user.rol === 'cliente')  setCurrentPage('dashboard')
  }

  const handleLogout = () => setCurrentPage('landing')

  // ── render de página según rol ───────────────────────────────
  const renderPage = () => {
    // Cliente
    if (clientPages.includes(currentPage)) {
      switch (currentPage) {
        case 'dashboard':      return <Dashboard      setCurrentPage={setCurrentPage} />
        case 'vehicles':       return <Vehicles />
        case 'history':        return <History />
        case 'tickets':        return <Tickets />
        case 'notifications':  return <Notifications />
        case 'chatbot':        return <ChatBot />
      }
    }
    // Admin
    if (adminPages.includes(currentPage)) {
      switch (currentPage) {
        case 'admin-dashboard': return <AdminDashboard setCurrentPage={setCurrentPage} />
        case 'admin-tickets':   return <AdminTickets />
        case 'admin-users':     return <AdminUsers />
      }
    }
    // Mecánico
    if (mechanicPages.includes(currentPage)) {
      switch (currentPage) {
        case 'mechanic-dashboard':  return <MechanicDashboard setCurrentPage={setCurrentPage} />
        case 'mechanic-tickets':    return <MechanicTickets />
        case 'mechanic-checklist':  return <MechanicChecklist />
      }
    }
    // Landing
    return <LandingPage setCurrentPage={setCurrentPage} setShowLogin={setShowLogin} />
  }

  const isInsideApp = currentUser && currentPage !== 'landing'

  return (
    <div className="app-wrapper">
      {showLogin && !currentUser && (
        <Login onSuccess={handleLoginSuccess} onClose={() => setShowLogin(false)} />
      )}

      {isInsideApp && (
        <Navbar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          onLogout={handleLogout}
        />
      )}

      <main className={isInsideApp ? 'with-sidebar' : ''}>
        {renderPage()}
      </main>
    </div>
  )
}