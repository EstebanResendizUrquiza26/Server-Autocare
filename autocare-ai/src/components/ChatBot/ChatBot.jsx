import { useState, useRef, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import './ChatBot.css'

const SYSTEM_PROMPT = `Eres AutoCare AI, un asistente especializado en mantenimiento vehicular. 
Ayudas a propietarios de vehículos a diagnosticar problemas, entender síntomas mecánicos y dar recomendaciones sobre el cuidado de su auto.
Responde siempre en español. Sé claro, amable y práctico. 
Si el problema parece grave o de seguridad, recomienda al usuario llevar su auto a un taller profesional.
Cuando des recomendaciones, organízalas en pasos claros y concisos.`

export default function ChatBot() {
  const { vehicles } = useApp()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '¡Hola! Soy AutoCare AI 🚗 Tu asistente de mantenimiento vehicular. Cuéntame qué problema tiene tu auto y te ayudo a diagnosticarlo o darte recomendaciones. Puedes describir sonidos, síntomas o cualquier cosa que notes rara en tu vehículo.',
    }
  ])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    const vehicleContext = selectedVehicle
      ? `\n\n[El usuario habla sobre su vehículo: ${selectedVehicle}]`
      : ''

    const userMsg = { role: 'user', content: text + vehicleContext }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      })

      const data = await response.json()
      const reply = data.content?.[0]?.text || 'Lo siento, no pude procesar tu consulta.'
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Hubo un error al conectar con la IA. Por favor intenta de nuevo.',
      }])
    } finally {
      setLoading(false)
    }
  }

  const suggestions = [
    'Mi auto hace un ruido extraño al frenar',
    'El motor tarda en encender por las mañanas',
    '¿Cada cuánto debo cambiar el aceite?',
    'El check engine está encendido',
    'Mi carro vibra mucho a alta velocidad',
  ]

  return (
    <div className="chatbot-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Chat con IA</h1>
          <p className="section-sub">Describe el problema de tu auto y recibe recomendaciones.</p>
        </div>
        <select
          className="vehicle-selector"
          value={selectedVehicle}
          onChange={e => setSelectedVehicle(e.target.value)}
        >
          <option value="">🚗 Selecciona tu vehículo (opcional)</option>
          {vehicles.map(v => (
            <option key={v.id} value={`${v.brand} ${v.model} ${v.year}`}>
              {v.brand} {v.model} {v.year}
            </option>
          ))}
        </select>
      </div>

      <div className="chat-container card-base">
        {/* Mensajes */}
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble-wrap ${m.role}`}>
              {m.role === 'assistant' && (
                <div className="chat-avatar">🤖</div>
              )}
              <div className={`chat-bubble ${m.role}`}>
                {m.content.split('\n').map((line, j) => (
                  <span key={j}>{line}{j < m.content.split('\n').length - 1 && <br />}</span>
                ))}
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-bubble-wrap assistant">
              <div className="chat-avatar">🤖</div>
              <div className="chat-bubble assistant typing">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Sugerencias */}
        {messages.length === 1 && (
          <div className="chat-suggestions">
            <p className="suggestions-label">Preguntas frecuentes:</p>
            <div className="suggestions-list">
              {suggestions.map((s, i) => (
                <button key={i} className="suggestion-chip" onClick={() => setInput(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="chat-input-bar">
          <textarea
            className="chat-input"
            placeholder="Describe el problema de tu auto..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            rows={2}
          />
          <button
            className="chat-send"
            onClick={sendMessage}
            disabled={loading || !input.trim()}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 10L17 3l-7 7m7-7l-4 14-3-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}