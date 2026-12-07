import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Database,
  Headphones,
  LifeBuoy,
  Lock,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
  XCircle,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const PORTAL_SECTIONS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'modulos', label: 'Módulos' },
  { id: 'flujo', label: 'Flujo de tickets' },
  { id: 'seguridad', label: 'Seguridad e IA' },
];

const FEATURE_MODULES = [
  {
    id: 'registro',
    tag: 'HU-01 · HU-03 · HU-04',
    title: 'Registro y seguimiento con trazabilidad completa',
    description:
      'El solicitante crea reportes validados con número único HD-XXXX, filtra su historial por estado y puede editar o cancelar lógicamente mientras el ticket permanezca abierto.',
    points: [
      'Validación por campo con conservación de texto válido (CA-02)',
      'Historial cronológico inmutable con actor, acción y fecha (RNF-09)',
      'Aislamiento estricto por cuenta: cada solicitante solo consulta sus tickets',
    ],
    image: '/images/module-tickets.png',
    alt: 'Panel de gestión de tickets y seguimiento cronológico de solicitudes',
  },
  {
    id: 'ia',
    tag: 'HU-06 · RF-06 · RNF-04',
    title: 'Clasificación asistida por IA con confirmación humana',
    description:
      'El agente asignado solicita una sugerencia entre cinco categorías técnicas usando heurística determinista local o Google Gemini cifrado. La IA propone, el agente confirma.',
    points: [
      'Catálogo validado: hardware, software, red, acceso y otro',
      'Abstención controlada ante ambigüedad y selector manual siempre activo',
      'Clave API de Gemini protegida en PostgreSQL con cifrado AES-256-GCM',
    ],
    image: '/images/module-ai.jpg',
    alt: 'Ilustración de clasificación inteligente de solicitudes en cinco categorías técnicas',
    reverse: true,
  },
  {
    id: 'seguridad',
    tag: 'HU-02 · HU-05 · HU-31',
    title: 'Control por roles, concurrencia atómica y PostgreSQL',
    description:
      'Las sesiones usan cookies httpOnly con hash SHA-256 y contraseñas con scrypt. Al tomar un ticket abierto, PostgreSQL bloquea la fila con FOR UPDATE para evitar dobles asignaciones.',
    points: [
      'Esquema relacional de 5 tablas, 12 índices y 3 vistas operativas',
      'Transacciones BEGIN/COMMIT que garantizan consistencia entre ticket y evento',
      'Protección contra fuerza bruta (rate limiting) y validación de origen',
    ],
    image: '/images/module-security.png',
    alt: 'Arquitectura de seguridad, auditoría y persistencia en PostgreSQL',
  },
];

const WORKFLOW_STATES = [
  {
    name: 'Abierto',
    role: 'Solicitante',
    detail: 'Se registra el asunto y descripción con código HD-XXXX y evento inicial.',
    icon: CircleDot,
    tone: 'open',
  },
  {
    name: 'En atención',
    role: 'Agente asignado',
    detail: 'Un único agente toma el ticket de forma atómica y puede pedir sugerencia de IA.',
    icon: Headphones,
    tone: 'progress',
  },
  {
    name: 'Resuelto',
    role: 'Agente asignado',
    detail: 'Se confirma categoría técnica, se cierra el caso y el solicitante consulta el historial.',
    icon: CheckCircle2,
    tone: 'resolved',
  },
  {
    name: 'Cancelado',
    role: 'Solicitante',
    detail: 'Cancelación lógica permitida solo en estado Abierto conservando la auditoría.',
    icon: XCircle,
    tone: 'cancelled',
  },
];

export function LandingView({
  usuario,
  onGoToLogin,
  onGoToRegister,
  onGoToWorkspace,
  theme,
  onToggleTheme,
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    const handleRegisterCta = () => {
    setMobileNavOpen(false);
    if (usuario && onGoToWorkspace) {
      onGoToWorkspace();
    } else if (onGoToRegister) {
      onGoToRegister();
    } else if (onGoToLogin) {
      onGoToLogin();
    }
  };

  return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '[data-hero-enter]',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );

        const heroImg = rootRef.current?.querySelector('[data-parallax-hero]');
        if (heroImg) {
          gsap.fromTo(
            heroImg,
            { yPercent: -5, scale: 1.06 },
            {
              yPercent: 5,
              scale: 1.01,
              ease: 'none',
              scrollTrigger: {
                trigger: '.portal-hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        }

        gsap.utils.toArray('[data-parallax-media]', rootRef.current).forEach((imgEl) => {
          gsap.fromTo(
            imgEl,
            { yPercent: -5, scale: 1.05 },
            {
              yPercent: 5,
              scale: 1.0,
              ease: 'none',
              scrollTrigger: {
                trigger: imgEl.closest('.portal-module-media'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.55,
              },
            }
          );
        });

        gsap.utils.toArray('[data-scroll-section]', rootRef.current).forEach((sectionEl) => {
          gsap.fromTo(
            sectionEl,
            { y: 26, opacity: 0.2 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: sectionEl,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });
      }, rootRef);

      const handleRegisterCta = () => {
    setMobileNavOpen(false);
    if (usuario && onGoToWorkspace) {
      onGoToWorkspace();
    } else if (onGoToRegister) {
      onGoToRegister();
    } else if (onGoToLogin) {
      onGoToLogin();
    }
  };

  return () => ctx.revert();
    });

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    const handleRegisterCta = () => {
    setMobileNavOpen(false);
    if (usuario && onGoToWorkspace) {
      onGoToWorkspace();
    } else if (onGoToRegister) {
      onGoToRegister();
    } else if (onGoToLogin) {
      onGoToLogin();
    }
  };

  return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, []);

  const handlePrimaryCta = () => {
    setMobileNavOpen(false);
    if (usuario && onGoToWorkspace) {
      onGoToWorkspace();
    } else if (onGoToLogin) {
      onGoToLogin();
    }
  };

  const handleRegisterCta = () => {
    setMobileNavOpen(false);
    if (usuario && onGoToWorkspace) {
      onGoToWorkspace();
    } else if (onGoToRegister) {
      onGoToRegister();
    } else if (onGoToLogin) {
      onGoToLogin();
    }
  };

  return (
    <div ref={rootRef} className="portal-page">
      <header className={`portal-navbar ${scrolled ? 'is-scrolled' : ''}`} role="banner">
        <div className="portal-navbar-inner">
          <a href="#inicio" className="portal-brand" aria-label="Help Desk con IA - Inicio">
            <span className="sidebar-brand-mark" aria-hidden="true">
              <LifeBuoy size={19} strokeWidth={2.2} />
            </span>
            <span className="portal-brand-copy">
              <strong>Help Desk con IA</strong>
              <span>Equipo 5 · Plataforma de soporte</span>
            </span>
          </a>

          <nav className="portal-nav-links" aria-label="Navegación principal del portal">
            {PORTAL_SECTIONS.map((item) => (
              <a key={item.id} href={`#${item.id}`} className="portal-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="portal-nav-actions">
            {typeof onToggleTheme === 'function' && (
              <button
                type="button"
                className="topbar-icon-btn"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
                title={isDark ? 'Tema claro' : 'Tema oscuro'}
              >
                {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              </button>
            )}
            {!usuario && (
              <button
                type="button"
                className="portal-nav-register-btn portal-cta-nav"
                onClick={handleRegisterCta}
              >
                Crear cuenta
              </button>
            )}
            <button
              type="button"
              className="btn-primary btn-with-icon portal-cta-nav"
              onClick={handlePrimaryCta}
            >
              <span>{usuario ? 'Ir a mi panel' : 'Iniciar sesión'}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="portal-mobile-toggle"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-controls="portal-mobile-nav"
              aria-label={mobileNavOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav id="portal-mobile-nav" className="portal-mobile-menu" aria-label="Menú móvil del portal">
            {PORTAL_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="portal-mobile-link"
                onClick={() => setMobileNavOpen(false)}
              >
                {item.label}
              </a>
            ))}
            {!usuario && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleRegisterCta}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Crear cuenta
              </button>
            )}
            <button
              type="button"
              className="btn-primary btn-with-icon"
              onClick={handlePrimaryCta}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <span>{usuario ? 'Ir a mi panel' : 'Iniciar sesión'}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </nav>
        )}
      </header>

      <main id="inicio" role="main">
        {/* HERO BANNER WITH PARALLAX */}
        <section className="portal-hero" aria-labelledby="portal-hero-title">
          <div className="portal-hero-media" aria-hidden="true">
            <img
              src="/images/hero-banner.jpg"
              alt=""
              className="portal-hero-img"
              data-parallax-hero
            />
            <div className="portal-hero-scrim" />
          </div>

          <div className="portal-container portal-hero-content">
            <div className="portal-hero-copy">
              <div className="portal-status-badge" data-hero-enter>
                <Sparkles size={14} aria-hidden="true" />
                <span>Mesa de ayuda inteligente · React, Express y PostgreSQL</span>
              </div>

              <h1 id="portal-hero-title" className="portal-hero-title" data-hero-enter>
                Centraliza cada solicitud técnica desde el primer reporte hasta su cierre.
              </h1>

              <p className="portal-hero-lead" data-hero-enter>
                Organiza incidentes en tickets verificables, asigna agentes sin conflictos de concurrencia y apoya la clasificación con inteligencia artificial bajo confirmación humana.
              </p>

              <div className="portal-hero-actions" data-hero-enter>
                <button
                  type="button"
                  className="btn-primary btn-with-icon portal-hero-primary"
                  onClick={handlePrimaryCta}
                >
                  <span>{usuario ? 'Entrar al espacio de trabajo' : 'Ingresar a la mesa de ayuda'}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                {!usuario && (
                  <button
                    type="button"
                    className="portal-hero-secondary"
                    onClick={handleRegisterCta}
                  >
                    Crear cuenta gratis
                  </button>
                )}
                <a href="#modulos" className="portal-hero-secondary">
                  Explorar módulos
                </a>
              </div>
            </div>

            <div className="portal-hero-metrics" data-hero-enter aria-label="Indicadores del sistema">
              <div className="portal-metric-item">
                <strong className="mono-num">42</strong>
                <span>Historias y casos de uso trazados</span>
              </div>
              <div className="portal-metric-item">
                <strong className="mono-num">4</strong>
                <span>Estados auditados en tiempo real</span>
              </div>
              <div className="portal-metric-item">
                <strong className="mono-num">5</strong>
                <span>Tablas PostgreSQL con 12 índices</span>
              </div>
              <div className="portal-metric-item">
                <strong className="mono-num">100%</strong>
                <span>Control humano sobre sugerencias IA</span>
              </div>
            </div>
          </div>
        </section>

        {/* MODULES WITH SCROLL-DRIVEN PARALLAX IMAGES */}
        <section id="modulos" className="portal-section" aria-labelledby="portal-modulos-title">
          <div className="portal-container">
            <header className="portal-section-header" data-scroll-section>
              <span className="portal-section-kicker">Módulos principales</span>
              <h2 id="portal-modulos-title" className="portal-section-title">
                Diseñado para solicitantes que necesitan claridad y agentes que resuelven rápido.
              </h2>
              <p className="portal-section-desc">
                Cada módulo responde a requisitos verificables del SRS y opera sobre el mismo contrato REST y esquema transaccional.
              </p>
            </header>

            <div className="portal-modules-stack">
              {FEATURE_MODULES.map((mod) => (
                <article
                  key={mod.id}
                  className={`portal-module-row ${mod.reverse ? 'is-reversed' : ''}`}
                  data-scroll-section
                >
                  <div className="portal-module-media">
                    <img
                      src={mod.image}
                      alt={mod.alt}
                      className="portal-module-img"
                      data-parallax-media
                      loading="lazy"
                    />
                  </div>

                  <div className="portal-module-body">
                    <span className="portal-module-tag">{mod.tag}</span>
                    <h3>{mod.title}</h3>
                    <p>{mod.description}</p>
                    <ul className="portal-module-list">
                      {mod.points.map((point) => (
                        <li key={point}>
                          <CheckCircle2 size={17} aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WORKFLOW 4 STATES */}
        <section id="flujo" className="portal-section portal-section-tinted" aria-labelledby="portal-flujo-title">
          <div className="portal-container">
            <header className="portal-section-header" data-scroll-section>
              <span className="portal-section-kicker">Ciclo de vida del ticket</span>
              <h2 id="portal-flujo-title" className="portal-section-title">
                Cuatro estados claros, sin zonas grises ni pérdidas de contexto.
              </h2>
            </header>

            <div className="portal-states-grid" data-scroll-section>
              {WORKFLOW_STATES.map((st, idx) => {
                const Icon = st.icon;
                const handleRegisterCta = () => {
    setMobileNavOpen(false);
    if (usuario && onGoToWorkspace) {
      onGoToWorkspace();
    } else if (onGoToRegister) {
      onGoToRegister();
    } else if (onGoToLogin) {
      onGoToLogin();
    }
  };

  return (
                  <div key={st.name} className={`portal-state-card tone-${st.tone}`}>
                    <div className="portal-state-top">
                      <span className="portal-state-icon" aria-hidden="true">
                        <Icon size={20} />
                      </span>
                      <span className="portal-state-step mono-num">0{idx + 1}</span>
                    </div>
                    <h3>{st.name}</h3>
                    <span className="portal-state-role">{st.role}</span>
                    <p>{st.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECURITY & ARCHITECTURE BANNER */}
        <section id="seguridad" className="portal-section" aria-labelledby="portal-seguridad-title">
          <div className="portal-container">
            <div className="portal-cta-banner" data-scroll-section>
              <div className="portal-cta-banner-copy">
                <span className="portal-section-kicker is-light">Arquitectura verificada</span>
                <h2 id="portal-seguridad-title">
                  Seguridad en capas, base de datos PostgreSQL y acceso listo para demostración.
                </h2>
                <p>
                  Ingresa con una cuenta demostrativa de Solicitante o Agente de soporte para recorrer el registro, la toma concurrente, la clasificación con IA y el historial completo.
                </p>
                <div className="portal-trust-row">
                  <span><Lock size={15} aria-hidden="true" /> Cookies httpOnly + scrypt</span>
                  <span><Database size={15} aria-hidden="true" /> PostgreSQL 18 + vistas SQL</span>
                  <span><ShieldCheck size={15} aria-hidden="true" /> Validación estricta en cliente y servidor</span>
                </div>
              </div>

              <div className="portal-cta-banner-action">
                <button
                  type="button"
                  className="btn-primary btn-with-icon portal-hero-primary"
                  onClick={handlePrimaryCta}
                >
                  <span>{usuario ? 'Abrir espacio de trabajo' : 'Acceder ahora'}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="portal-footer" role="contentinfo">
        <div className="portal-container portal-footer-inner">
          <div className="portal-footer-brand">
            <strong>Help Desk con IA · Equipo 5</strong>
            <span>Proyecto de formación en Desarrollo de Software · Sprints 1 a 4</span>
          </div>
          <div className="portal-footer-meta">
            <span>Node.js · Express 5 · React 19 · PostgreSQL 18</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
