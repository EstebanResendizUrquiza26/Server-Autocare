import { useEffect } from 'react'
import './LandingPage.css'

const slides = [
  {
    tag: 'Control total',
    title: 'Tu vehículo,\nbajo control.',
    desc: 'Registra todos tus autos en un solo lugar y lleva un historial digital completo de cada servicio realizado.',
    color: '#378ADD',
    img: '🚗',
  },
  {
    tag: 'Alertas inteligentes',
    title: 'Nunca olvides\nun mantenimiento.',
    desc: 'AutoCare AI te recuerda cuándo hacer cambio de aceite, frenos, afinación y mucho más, antes de que sea tarde.',
    color: '#EF9F27',
    img: '🔔',
  },
  {
    tag: 'Análisis visual',
    title: 'Visualiza tus\ngastos automotrices.',
    desc: 'Dashboards interactivos con estadísticas claras. Sabe exactamente cuánto gastas y en qué cada mes.',
    color: '#639922',
    img: '📊',
  },
  {
    tag: 'Tickets de servicio',
    title: 'Gestiona tus\nvisitas al taller.',
    desc: 'Crea y sigue tickets de servicio mecánico. Mantén el historial verificable listo para cuando vendas tu auto.',
    color: '#185FA5',
    img: '🔧',
  },
]

export default function LandingPage({ setCurrentPage, setShowLogin }) {
  useEffect(() => {
    const el = document.getElementById('heroCarousel')
    if (el && window.bootstrap) {
      new window.bootstrap.Carousel(el, { interval: 4000, ride: 'carousel' })
    }
  }, [])

  return (
    <div className="landing-page">

      {/* NAV */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">
          <span>Auto</span><span className="blue">Care</span> AI
        </div>
        <div className="landing-nav-links">
          <a href="#features">Funciones</a>
          <a href="#how">¿Cómo funciona?</a>
          <button className="btn-outline" onClick={() => setShowLogin(true)}>
            Iniciar sesión
          </button>
          <button className="btn-primary" onClick={() => setShowLogin(true)}>
            Comenzar gratis
          </button>
        </div>
      </nav>

      {/* CARRUSEL */}
      <section className="hero-section">
        <div
          id="heroCarousel"
          className="carousel slide"
          data-bs-ride="carousel"
          data-bs-interval="4500"
        >
          {/* Indicadores */}
          <div className="carousel-indicators">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                data-bs-target="#heroCarousel"
                data-bs-slide-to={i}
                className={i === 0 ? 'active' : ''}
                aria-current={i === 0 ? 'true' : undefined}
              />
            ))}
          </div>

          {/* Slides */}
          <div className="carousel-inner">
            {slides.map((slide, i) => (
              <div key={i} className={`carousel-item ${i === 0 ? 'active' : ''}`}>
                <div className="hero-slide" style={{ '--accent': slide.color }}>
                  <div className="hero-content">
                    <span
                      className="hero-tag"
                      style={{ background: slide.color + '22', color: slide.color }}
                    >
                      {slide.tag}
                    </span>
                    <h1 className="hero-title">
                      {slide.title.split('\n').map((line, j) => (
                        <span key={j}>{line}<br /></span>
                      ))}
                    </h1>
                    <p className="hero-desc">{slide.desc}</p>
                    <div className="hero-actions">
                      <button
                        className="btn-primary btn-lg"
                        onClick={() => setCurrentPage('dashboard')}
                      >
                        Ver demo →
                      </button>
                      <button className="btn-outline btn-lg">
                        Saber más
                      </button>
                    </div>
                  </div>
                  <div className="hero-visual">
                    <div
                      className="hero-emoji-bg"
                      style={{ background: slide.color + '18' }}
                    >
                      <span className="hero-emoji">{slide.img}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Controles */}
          <button className="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" aria-hidden="true" />
            <span className="visually-hidden">Anterior</span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next">
            <span className="carousel-control-next-icon" aria-hidden="true" />
            <span className="visually-hidden">Siguiente</span>
          </button>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="features-header">
            <h2>Todo lo que necesitas para cuidar tu auto</h2>
            <p>Una plataforma completa para propietarios que quieren tomar decisiones inteligentes.</p>
          </div>
          <div className="row g-4">
            {[
              { icon: '🚗', title: 'Multi-vehículo',         desc: 'Registra todos tus autos con su marca, modelo, año y kilometraje.' },
              { icon: '📅', title: 'Mantenimiento preventivo',desc: 'Programa recordatorios y recibe alertas antes de que venzan.' },
              { icon: '💰', title: 'Control de gastos',       desc: 'Registra cada gasto y visualiza en qué se va tu dinero cada mes.' },
              { icon: '🎫', title: 'Tickets de taller',       desc: 'Crea solicitudes de servicio y sigue cada visita al mecánico.' },
              { icon: '📄', title: 'Reportes PDF / Excel',    desc: 'Genera reportes descargables del historial de tu vehículo.' },
              { icon: '📊', title: 'Dashboard interactivo',   desc: 'Visualiza el estado general de todos tus autos con estadísticas.' },
            ].map((f, i) => (
              <div key={i} className="col-md-4 col-sm-6">
                <div className="feature-card">
                  <span className="feature-icon">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section className="how-section" id="how">
        <div className="container">
          <div className="features-header">
            <h2>¿Cómo funciona?</h2>
            <p>En tres pasos ya tienes el control de tu vehículo.</p>
          </div>
          <div className="row g-4">
            {[
              { num: '01', title: 'Registra tu vehículo',      desc: 'Agrega tu auto con marca, modelo, año y kilometraje actual.' },
              { num: '02', title: 'Agrega servicios y gastos', desc: 'Registra cada mantenimiento con fecha, costo y descripción.' },
              { num: '03', title: 'Consulta tu dashboard',     desc: 'Visualiza estadísticas, alertas y el estado de tu automóvil.' },
            ].map((step, i) => (
              <div key={i} className="col-md-4">
                <div className="how-card">
                  <div className="how-num">{step.num}</div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2>¿Listo para llevar el control de tu auto?</h2>
          <p>Únete y empieza a gestionar el mantenimiento de forma inteligente.</p>
          <button
            className="btn-primary btn-lg"
            onClick={() => setCurrentPage('dashboard')}
          >
            Comenzar ahora — es gratis
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <p>AutoCare AI — Instituto Tecnológico de San Juan del Río · Programación Web 2026</p>
        <p className="footer-sub">Esteban Resendiz Urquiza · 22590353</p>
      </footer>

    </div>
  )
}