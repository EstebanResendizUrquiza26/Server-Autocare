import { useState } from 'react'
import { useApp } from '../../context/AppContext'

const defaultItems = [
  { label: 'Quemacocos',               status: 'ok', note: '' },
  { label: 'Faro delantero derecho',   status: 'ok', note: '' },
  { label: 'Faro delantero izquierdo', status: 'ok', note: '' },
  { label: 'Faro trasero derecho',     status: 'ok', note: '' },
  { label: 'Faro trasero izquierdo',   status: 'ok', note: '' },
  { label: 'Tanque de gasolina',       status: 'ok', note: '' },
  { label: 'Nivel de aceite',          status: 'ok', note: '' },
  { label: 'Nivel de agua/radiador',   status: 'ok', note: '' },
  { label: 'Frenos',                   status: 'ok', note: '' },
  { label: 'Llantas',                  status: 'ok', note: '' },
  { label: 'Carrocería exterior',      status: 'ok', note: '' },
  { label: 'Vidrios / parabrisas',     status: 'ok', note: '' },
]

export default function MechanicChecklist() {
  const { tickets, addChecklist, checklists, sendNotification, vehicles } = useApp()
  const [step, setStep]       = useState(1)
  const [vehicle, setVehicle] = useState('')
  const [ticketId, setTicketId] = useState('')
  const [items, setItems]     = useState(defaultItems.map(i => ({ ...i })))
  const [notes, setNotes]     = useState('')
  const [images, setImages]   = useState([])
  const [saved, setSaved]     = useState(false)


  const updateItem = (idx, field, value) => {
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item))
  }

  const handleImage = (e) => {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        setImages(prev => [...prev, { name: file.name, src: ev.target.result }])
      }
      reader.readAsDataURL(file)
    })
  }

  const handleSave = () => {
    addChecklist({ ticketId, vehicle, mechanicName: 'Carlos Méndez', items, generalNotes: notes, images })
    sendNotification({
      clientId: 1,
      from: 'Carlos Méndez (Mecánico)',
      message: `Se ha registrado el checklist de ingreso para tu ${vehicle}. Puedes revisar el estado de tu auto en el sistema.`,
    })
    setSaved(true)
  }

  if (saved) return (
    <div className="mechanic-page">
      <div className="card-base" style={{textAlign:'center',padding:'60px 40px'}}>
        <p style={{fontSize:48,marginBottom:16}}>✅</p>
        <h2 className="section-title">Checklist guardado</h2>
        <p className="section-sub">El cliente ha sido notificado del ingreso de su vehículo.</p>
        <button className="btn-primary" style={{marginTop:16}} onClick={() => { setSaved(false); setStep(1); setItems(defaultItems.map(i=>({...i}))); setImages([]); setNotes('') }}>
          Nuevo checklist
        </button>
      </div>
    </div>
  )

  return (
    <div className="mechanic-page">
      <div className="page-header">
        <div>
          <h1 className="section-title">Checklist de ingreso</h1>
          <p className="section-sub">Registra el estado del vehículo al momento de entrar al taller.</p>
        </div>
        <div style={{display:'flex',gap:8}}>
          {[1,2,3].map(s => (
            <div key={s} className={`checklist-step ${step === s ? 'active' : step > s ? 'done' : ''}`}>{s}</div>
          ))}
        </div>
      </div>

      {/* Paso 1: Datos del vehículo */}
      {step === 1 && (
        <div className="card-base">
          <p className="card-title">Paso 1 — Identificación del vehículo</p>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Vehículo *</label>
              <input className="form-control" placeholder="Ej. Nissan Sentra 2019"
                value={vehicle} onChange={e => setVehicle(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Ticket asociado</label>
              <select className="form-select" value={ticketId} onChange={e => setTicketId(e.target.value)}>
                <option value="">Sin ticket</option>
                {tickets.map(t => <option key={t.id} value={t.id}>{t.id} — {t.vehicle}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-3">
            <button className="btn-primary" onClick={() => vehicle && setStep(2)}>Siguiente →</button>
          </div>
        </div>
      )}

      {/* Paso 2: Checklist + imágenes */}
      {step === 2 && (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div className="card-base">
            <p className="card-title">Paso 2 — Estado del vehículo</p>
            <div className="checklist-grid">
              {items.map((item, idx) => (
                <div key={idx} className="checklist-item">
                  <div className="checklist-item-header">
                    <span className="checklist-label">{item.label}</span>
                    <div className="checklist-toggle">
                      <button
                        className={`toggle-btn ${item.status === 'ok' ? 'active-ok' : ''}`}
                        onClick={() => updateItem(idx, 'status', 'ok')}
                      >✓ Ok</button>
                      <button
                        className={`toggle-btn ${item.status === 'mal' ? 'active-mal' : ''}`}
                        onClick={() => updateItem(idx, 'status', 'mal')}
                      >✕ Mal</button>
                    </div>
                  </div>
                  <input
                    className="form-control"
                    style={{marginTop:6,fontSize:13}}
                    placeholder="Nota (opcional)"
                    value={item.note}
                    onChange={e => updateItem(idx, 'note', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Imágenes */}
          <div className="card-base">
            <p className="card-title">Evidencia fotográfica</p>
            <label className="image-upload-zone">
              <input type="file" accept="image/*" multiple onChange={handleImage} style={{display:'none'}} />
              <span style={{fontSize:32}}>📷</span>
              <p style={{margin:'8px 0 4px',fontWeight:500}}>Agregar fotos del vehículo</p>
              <p style={{fontSize:12,color:'var(--gray-400)'}}>Haz clic para seleccionar imágenes</p>
            </label>
            {images.length > 0 && (
              <div className="image-preview-grid">
                {images.map((img, i) => (
                  <div key={i} className="image-preview">
                    <img src={img.src} alt={img.name} />
                    <button className="image-remove" onClick={() => setImages(prev => prev.filter((_,j) => j !== i))}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{display:'flex',gap:10}}>
            <button className="btn-outline" onClick={() => setStep(1)}>← Atrás</button>
            <button className="btn-primary" onClick={() => setStep(3)}>Siguiente →</button>
          </div>
        </div>
      )}

      {/* Paso 3: Notas y confirmar */}
      {step === 3 && (
        <div className="card-base">
          <p className="card-title">Paso 3 — Notas generales y confirmación</p>
          <div className="checklist-summary">
            <div className="summary-row">
              <span>Vehículo:</span><strong>{vehicle}</strong>
            </div>
            <div className="summary-row">
              <span>Items Ok:</span><strong style={{color:'var(--green-600)'}}>{items.filter(i=>i.status==='ok').length}</strong>
            </div>
            <div className="summary-row">
              <span>Items con problema:</span><strong style={{color:'var(--red-600)'}}>{items.filter(i=>i.status==='mal').length}</strong>
            </div>
            <div className="summary-row">
              <span>Fotografías:</span><strong>{images.length}</strong>
            </div>
          </div>
          <label className="form-label" style={{marginTop:16}}>Notas generales del mecánico</label>
          <textarea
            className="form-control"
            rows={4}
            placeholder="Observaciones generales sobre el estado del vehículo al ingresar..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
          <div style={{display:'flex',gap:10,marginTop:16}}>
            <button className="btn-outline" onClick={() => setStep(2)}>← Atrás</button>
            <button className="btn-primary" onClick={handleSave}>✓ Guardar y notificar cliente</button>
          </div>
        </div>
      )}

      {/* Historial de checklists */}
      {checklists.length > 0 && (
        <div className="card-base">
          <p className="card-title">Checklists anteriores</p>
          {checklists.map(c => {
            const items     = c.items     || c.checklist_items || []
            const problemas = items.filter(i => i.estado === 'mal' || i.status === 'mal').length
            const vehiculo  = c.vehiculo_nombre || c.vehicle || 'Vehículo'
            const mecanico  = c.mecanico_nombre || c.mechanicName || 'Mecánico'
            const fecha     = c.fecha_ingreso
              ? new Date(c.fecha_ingreso).toLocaleDateString('es-MX')
              : c.date || '—'

            return (
              <div key={c.id} className="mechanic-ticket-row">
                <div>
                  <p className="ticket-service">{vehiculo}</p>
                  <p style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                    {fecha} · {mecanico} · {items.length} ítems revisados
                  </p>
                  {c.notas_generales || c.generalNotes ? (
                    <p style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 4 }}>
                      📝 {c.notas_generales || c.generalNotes}
                    </p>
                  ) : null}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span className={problemas > 0 ? 'badge-warn' : 'badge-ok'}>
                    {problemas > 0 ? `${problemas} problema${problemas > 1 ? 's' : ''}` : 'Sin problemas'}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--gray-400)' }}>
                    {items.length} ítems · {c.fotos?.length || 0} fotos
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}