import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api/client'

const AppContext = createContext()

export function AppProvider({ children }) {
  const [currentUser,   setCurrentUser]   = useState(null)
  const [vehicles,      setVehicles]      = useState([])
  const [tickets,       setTickets]       = useState([])
  const [notifications, setNotifications] = useState([])
  const [checklists,    setChecklists]    = useState([])
  const [users,         setUsers]         = useState([])

  // ── LOGIN ────────────────────────────────────────────────
  async function login(email, password) {
    try {
      const user = await api.login(email, password)
      setCurrentUser(user)
      return { ok: true, user }
    } catch {
      return { ok: false }
    }
  }

  function logout() {
    setCurrentUser(null)
    setVehicles([])
    setTickets([])
    setNotifications([])
    setChecklists([])
    setUsers([])
  }

  // ── CARGAR TODO al hacer login ───────────────────────────
  useEffect(() => {
    if (!currentUser) return
    fetchVehicles()
    fetchTickets()
    fetchNotifications()
    fetchChecklists()
    fetchUsers()
  }, [currentUser])

  // ── USUARIOS ─────────────────────────────────────────────
  const fetchUsers = async () => {
    try {
      const data = await fetch('http://136.114.99.209:3000/api/usuarios').then(r => r.json())
      setUsers(data)
    } catch (e) { console.error('Error usuarios:', e) }
  }

  // ── VEHÍCULOS ────────────────────────────────────────────
  const fetchVehicles = async () => {
    try {
      // Todos los roles cargan vehículos del cliente 1 por ahora
      const clienteId = currentUser.rol === 'cliente' ? currentUser.id : 1
      const data = await fetch(`http://136.114.99.209:3000/api/vehiculos?cliente_id=${clienteId}`)
        .then(r => r.json())
      setVehicles(data)
    } catch (e) { console.error('Error vehículos:', e) }
  }

  const addVehicle = async (vehicle) => {
    try {
      await fetch('http://136.114.99.209:3000/api/vehiculos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...vehicle, cliente_id: currentUser.id }),
      })
      await fetchVehicles()
    } catch (e) { console.error('Error agregando vehículo:', e) }
  }

  // ── TICKETS ──────────────────────────────────────────────
  const fetchTickets = async () => {
    try {
      let url = 'http://136.114.99.209:3000/api/tickets'
      if (currentUser.rol === 'cliente')  url += `?cliente_id=${currentUser.id}`
      if (currentUser.rol === 'mecanico') url += `?mecanico_id=${currentUser.id}`

      const data = await fetch(url).then(r => r.json())
      setTickets(data)
    } catch (e) { console.error('Error tickets:', e) }
  }

  const addTicket = async (ticket) => {
    try {
      const codigo = `TK-${String(tickets.length + 1).padStart(3, '0')}`
      await fetch('http://136.114.99.209:3000/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo,
          cliente_id:  1,
          mecanico_id: ticket.mechanicId || 3,
          creado_por:  currentUser.id,
          vehiculo_id: ticket.vehiculo_id,
          servicio:    ticket.service,
          prioridad:   ticket.priority || 'Media',
          taller:      ticket.workshop || 'Por asignar',
          notas:       ticket.notes    || '',
        }),
      })
      await fetchTickets()
    } catch (e) { console.error('Error creando ticket:', e) }
  }

  const updateTicketStatus = async (id, status) => {
    try {
      await fetch(`http://136.114.99.209:3000/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: status, taller: 'Taller Express', mecanico_id: 3 }),
      })
      await fetchTickets()
    } catch (e) { console.error('Error actualizando ticket:', e) }
  }

  // ── NOTIFICACIONES ───────────────────────────────────────
  const fetchNotifications = async () => {
    try {
      const clienteId = currentUser.rol === 'cliente' ? currentUser.id : 1
      const data = await fetch(`http://136.114.99.209:3000/api/notificaciones?cliente_id=${clienteId}`)
        .then(r => r.json())
      setNotifications(data.map(n => ({
        ...n,
        read:    n.leida,
        from:    `${n.enviado_por_nombre}${n.enviado_por_rol === 'mecanico' ? ' (Mecánico)' : ''}`,
        date:    new Date(n.fecha).toLocaleDateString('es-MX'),
        message: n.mensaje,
      })))
    } catch (e) { console.error('Error notificaciones:', e) }
  }

  const sendNotification = async (notification) => {
    try {
      await fetch('http://136.114.99.209:3000/api/notificaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente_id:  notification.clientId || 1,
          enviado_por: currentUser.id,
          mensaje:     notification.message,
        }),
      })
      await fetchNotifications()
    } catch (e) { console.error('Error enviando notificación:', e) }
  }

  const markAsRead = async (id) => {
    try {
      await fetch(`http://136.114.99.209:3000/api/notificaciones/${id}`, { method: 'PUT' })
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true, leida: true } : n))
    } catch (e) { console.error('Error marcando notificación:', e) }
  }

  const markAllRead = async () => {
    try {
      await fetch(`http://136.114.99.209:3000/api/notificaciones/todas/${currentUser.id}`, { method: 'PUT' })
      setNotifications(prev => prev.map(n => ({ ...n, read: true, leida: true })))
    } catch (e) { console.error('Error marcando todas:', e) }
  }

  // ── CHECKLISTS ───────────────────────────────────────────
  const fetchChecklists = async () => {
    try {
      const data = await fetch('http://136.114.99.209:3000/api/checklists').then(r => r.json())
      setChecklists(data)
    } catch (e) { console.error('Error checklists:', e) }
  }

  const addChecklist = async (checklist) => {
    try {
      await fetch('http://136.114.99.209:3000/api/checklists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id:       checklist.ticketId    || null,
          mecanico_id:     currentUser.id,
          vehiculo_id:     checklist.vehiculo_id || 1,
          notas_generales: checklist.generalNotes || '',
          items:           checklist.items || [],
        }),
      })
      await fetchChecklists()
      await sendNotification({
        clientId: 1,
        message: 'Se ha registrado el checklist de ingreso de tu vehículo al taller.',
      })
    } catch (e) { console.error('Error creando checklist:', e) }
  }

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      vehicles,      addVehicle,    fetchVehicles,
      tickets,       addTicket,     updateTicketStatus, fetchTickets,
      notifications, sendNotification, markAsRead, markAllRead,
      checklists,    addChecklist,
      users,         fetchUsers,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}