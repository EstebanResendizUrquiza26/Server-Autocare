
const BASE_URL = 'http://136.114.99.209:3000/api'

const request = async(endpoint, options = {}) => {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    })
    if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error en la petición')
    }
    return res.json()
}

export const api = {
    // Usuarios
    login: (email, password) => request('/usuarios/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    getUsuarios: () => request('/usuarios'),

    // Vehículos
    getVehiculos: (clienteId) => request(`/vehiculos?cliente_id=${clienteId}`),
    createVehiculo: (data) => request('/vehiculos', { method: 'POST', body: JSON.stringify(data) }),
    updateVehiculo: (id, data) => request(`/vehiculos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteVehiculo: (id) => request(`/vehiculos/${id}`, { method: 'DELETE' }),

    // Tickets
    getTickets: (params = {}) => request(`/tickets?${new URLSearchParams(params)}`),
    getTicket: (id) => request(`/tickets/${id}`),
    createTicket: (data) => request('/tickets', { method: 'POST', body: JSON.stringify(data) }),
    updateTicket: (id, data) => request(`/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteTicket: (id) => request(`/tickets/${id}`, { method: 'DELETE' }),

    // Historial
    getHistorial: (vehiculoId) => request(`/historial?vehiculo_id=${vehiculoId}`),
    createHistorial: (data) => request('/historial', { method: 'POST', body: JSON.stringify(data) }),

    // Notificaciones
    getNotificaciones: (clienteId) => request(`/notificaciones?cliente_id=${clienteId}`),
    sendNotificacion: (data) => request('/notificaciones', { method: 'POST', body: JSON.stringify(data) }),
    markAsRead: (id) => request(`/notificaciones/${id}`, { method: 'PUT' }),
    markAllRead: (clienteId) => request(`/notificaciones/todas/${clienteId}`, { method: 'PUT' }),

    // Checklists
    getChecklists: () => request('/checklists'),
    createChecklist: (data) => request('/checklists', { method: 'POST', body: JSON.stringify(data) }),
}