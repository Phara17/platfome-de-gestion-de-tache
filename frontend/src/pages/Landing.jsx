import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  CheckSquare, ArrowRight, Users, Kanban, Bell,
  Shield, Zap, BarChart3, ChevronRight, Check, Star,
  Menu, X, LayoutDashboard,
} from 'lucide-react';

/* ══════════════════════════════════════════════
   LOGO
══════════════════════════════════════════════ */
function Logo({ dark = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ position: 'relative', width: '36px', height: '36px' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          borderRadius: '10px',
          transform: 'rotate(6deg)',
          opacity: 0.7,
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <CheckSquare size={18} color="white" strokeWidth={2.5} />
        </div>
      </div>
      <span style={{
        fontFamily: "'Work Sans',sans-serif",
        fontWeight: 800,
        fontSize: '20px',
        letterSpacing: '-0.3px',
        color: dark ? '#111827' : '#111827',
      }}>
        Task<span style={{ color: '#7c3aed' }}>Flow</span>
      </span>
    </div>
  );
}

/* ══════════════════════════════════════════════
   HOOK: animation au scroll
══════════════════════════════════════════════ */
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return [ref, visible];
}

function Reveal({ children, delay = 0, from = 'bottom' }) {
  const [ref, visible] = useInView();
  const translate = from === 'bottom' ? 'translateY(36px)' : from === 'left' ? 'translateX(-36px)' : 'translateX(36px)';
  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate(0)' : translate,
        transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/* ══════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════ */
function Navbar() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      background: scrolled ? 'rgba(255,255,255,0.92)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid #f3f4f6' : 'none',
      transition: 'all 0.3s ease',
    }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto',
        padding: '0 24px',
        height: '68px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Logo />

        {/* Liens desktop */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }} className="hidden md:flex">
          <a href="#fonctionnalités" style={{ fontSize: '15px', fontWeight: 500, color: '#374151', textDecoration: 'none', transition: 'color 0.2s', fontFamily: "'Work Sans',sans-serif" }} onMouseEnter={e => e.target.style.color = '#7c3aed'} onMouseLeave={e => e.target.style.color = '#374151'}>Fonctionnalités</a>
          <Link to="/comment-ca-marche" style={{ fontSize: '15px', fontWeight: 500, color: '#374151', textDecoration: 'none', transition: 'color 0.2s', fontFamily: "'Work Sans',sans-serif" }} onMouseEnter={e => e.target.style.color = '#7c3aed'} onMouseLeave={e => e.target.style.color = '#374151'}>Comment ça marche</Link>
          <a href="#témoignages" style={{ fontSize: '15px', fontWeight: 500, color: '#374151', textDecoration: 'none', transition: 'color 0.2s', fontFamily: "'Work Sans',sans-serif" }} onMouseEnter={e => e.target.style.color = '#7c3aed'} onMouseLeave={e => e.target.style.color = '#374151'}>Témoignages</a>
        </div>

        {/* CTA desktop */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} className="hidden md:flex">
          {user ? (
            <Link
              to="/dashboard"
              style={{
                fontSize: '15px', fontWeight: 700,
                color: 'white', textDecoration: 'none',
                padding: '10px 22px', borderRadius: '12px',
                background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                boxShadow: '0 4px 14px rgba(124,58,237,0.35)',
                transition: 'all 0.25s ease',
                fontFamily: "'Work Sans',sans-serif",
                display: 'flex', alignItems: 'center', gap: '8px',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 22px rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.35)'; }}
            >
              <LayoutDashboard size={16} /> Mon tableau de bord
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                style={{
                  fontSize: '15px', fontWeight: 600,
                  color: '#374151', textDecoration: 'none',
                  padding: '8px 18px', borderRadius: '10px',
                  transition: 'color 0.2s',
                  fontFamily: "'Work Sans',sans-serif",
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#7c3aed'}
                onMouseLeave={e => e.currentTarget.style.color = '#374151'}
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                style={{
                  fontSize: '15px', fontWeight: 700,
                  color: 'white', textDecoration: 'none',
                  padding: '10px 22px', borderRadius: '12px',
                  background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                  boxShadow: '0 4px 14px rgba(124,58,237,0.35)',
                  transition: 'all 0.25s ease',
                  fontFamily: "'Work Sans',sans-serif",
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 22px rgba(124,58,237,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.35)'; }}
              >
                Commencer gratuitement
              </Link>
            </>
          )}
        </div>

        {/* Burger mobile */}
        <button
          className="md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
        >
          {menuOpen ? <X size={24} color="#111827" /> : <Menu size={24} color="#111827" />}
        </button>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div style={{
          background: 'white', borderTop: '1px solid #f3f4f6',
          padding: '20px 24px',
          display: 'flex', flexDirection: 'column', gap: '16px',
        }}>
          {['Fonctionnalités', 'Comment ça marche', 'Témoignages'].map(item => {
            if (item === 'Comment ça marche') {
              return (
                <Link key={item} to="/comment-ca-marche"
                  onClick={() => setMenuOpen(false)}
                  style={{ fontSize: '15px', fontWeight: 500, color: '#374151', textDecoration: 'none', fontFamily: "'Work Sans',sans-serif" }}
                >{item}</Link>
              );
            }
            return (
              <a key={item} href="#"
                onClick={() => setMenuOpen(false)}
                style={{ fontSize: '15px', fontWeight: 500, color: '#374151', textDecoration: 'none', fontFamily: "'Work Sans',sans-serif" }}
              >{item}</a>
            );
          })}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '8px', borderTop: '1px solid #f3f4f6' }}>
            {user ? (
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} style={{ textAlign: 'center', padding: '12px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', borderRadius: '12px', color: 'white', textDecoration: 'none', fontWeight: 700, fontFamily: "'Work Sans',sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><LayoutDashboard size={15} /> Mon tableau de bord</Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} style={{ textAlign: 'center', padding: '12px', border: '1.5px solid #e5e7eb', borderRadius: '12px', color: '#374151', textDecoration: 'none', fontWeight: 600, fontFamily: "'Work Sans',sans-serif" }}>Se connecter</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} style={{ textAlign: 'center', padding: '12px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', borderRadius: '12px', color: 'white', textDecoration: 'none', fontWeight: 700, fontFamily: "'Work Sans',sans-serif" }}>Commencer gratuitement</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

/* ══════════════════════════════════════════════
   HERO SECTION
══════════════════════════════════════════════ */
function Hero() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const fade = (delay = 0) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? 'translateY(0)' : 'translateY(28px)',
    transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
  });

  return (
    <section style={{
      minHeight: '100vh',
      background: 'white',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '100px 24px 60px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Fond décoratif subtil */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124,58,237,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '1px', background: 'linear-gradient(90deg, transparent, #e5e7eb 30%, #e5e7eb 70%, transparent)',
      }} />

      <div style={{ maxWidth: '780px', textAlign: 'center', position: 'relative', zIndex: 1 }}>

        {/* Badge */}
        <div style={{ ...fade(0), display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '28px' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '6px 14px 6px 8px',
            background: '#f5f3ff',
            border: '1px solid #ede9fe',
            borderRadius: '100px',
            fontSize: '13px', fontWeight: 600,
            color: '#7c3aed',
            fontFamily: "'Work Sans',sans-serif",
          }}>
            <span style={{
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              color: 'white', borderRadius: '100px',
              padding: '2px 10px', fontSize: '12px', fontWeight: 700,
            }}>Nouveau</span>
            Gestion de tâches pour équipes modernes
          </span>
        </div>

        {/* Titre principal */}
        <h1 style={{
          ...fade(0.12),
          fontSize: 'clamp(38px, 6vw, 68px)',
          fontWeight: 900,
          color: '#0f172a',
          letterSpacing: '-1.5px',
          lineHeight: 1.1,
          marginBottom: '24px',
          fontFamily: "'Work Sans',sans-serif",
        }}>
          Gérez vos projets.<br />
          <span style={{
            position: 'relative',
            display: 'inline-block',
            backgroundImage: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Boostez votre équipe.
          </span>
        </h1>

        {/* Description */}
        <p style={{
          ...fade(0.22),
          fontSize: 'clamp(16px, 2vw, 19px)',
          color: '#6b7280',
          lineHeight: 1.75,
          marginBottom: '40px',
          maxWidth: '580px',
          margin: '0 auto 40px',
          fontFamily: "'Work Sans',sans-serif",
        }}>
          TaskFlow vous permet de créer, assigner et suivre vos tâches en équipe. Simple comme Trello, puissant comme Jira — sans la complexité.
        </p>

        {/* CTA buttons */}
        <div style={{ ...fade(0.32), display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '56px' }}>
          {user ? (
            <HeroButton to="/dashboard" primary>
              <LayoutDashboard size={18} /> Mon tableau de bord
            </HeroButton>
          ) : (
            <>
              <HeroButton to="/register" primary>
                Commencer gratuitement
                <ArrowRight size={18} style={{ transition: 'transform 0.2s' }} />
              </HeroButton>
              <HeroButton to="/login" secondary>
                Se connecter
              </HeroButton>
            </>
          )}
        </div>

        {/* Social proof */}
        <div style={{ ...fade(0.42), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex' }}>
              {['#7c3aed','#4f46e5','#818cf8','#a78bfa'].map((c, i) => (
                <div key={i} style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: c,
                  border: '2px solid white',
                  marginLeft: i > 0 ? '-8px' : 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '11px', color: 'white', fontWeight: 700,
                }}>
                  {['A','B','C','D'][i]}
                </div>
              ))}
            </div>
            <span style={{ fontSize: '14px', color: '#6b7280', fontFamily: "'Work Sans',sans-serif", fontWeight: 500 }}>
              +2 000 utilisateurs actifs
            </span>
          </div>
          <div style={{ width: '1px', height: '20px', background: '#e5e7eb' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {[1,2,3,4,5].map(i => (
              <Star key={i} size={15} fill="#fbbf24" color="#fbbf24" />
            ))}
            <span style={{ fontSize: '14px', color: '#6b7280', marginLeft: '4px', fontFamily: "'Work Sans',sans-serif", fontWeight: 500 }}>
              4.9/5 — 300+ avis
            </span>
          </div>
        </div>
      </div>

      {/* Screenshot simulé */}
      <div style={{ ...fade(0.5), marginTop: '64px', width: '100%', maxWidth: '960px', position: 'relative' }}>
        <div style={{
          borderRadius: '20px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 32px 80px rgba(0,0,0,0.1), 0 8px 20px rgba(0,0,0,0.06)',
          overflow: 'hidden',
          background: 'white',
        }}>
          {/* Barre de navigateur */}
          <div style={{
            background: '#f9fafb',
            borderBottom: '1px solid #e5e7eb',
            padding: '12px 16px',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['#ef4444','#f59e0b','#22c55e'].map(c => (
                <div key={c} style={{ width: '12px', height: '12px', borderRadius: '50%', background: c }} />
              ))}
            </div>
            <div style={{
              flex: 1, margin: '0 12px',
              background: 'white', border: '1px solid #e5e7eb',
              borderRadius: '8px', padding: '6px 12px',
              fontSize: '12px', color: '#9ca3af',
              fontFamily: "'Work Sans',sans-serif",
            }}>
              taskflow.app/dashboard
            </div>
          </div>

          {/* Aperçu du Kanban */}
          <div style={{ background: '#f8fafc', padding: '24px', display: 'flex', gap: '16px', minHeight: '280px', overflowX: 'auto' }}>
            {[
              { label: 'À faire', color: '#6b7280', dot: '#9ca3af', tasks: ['Créer la maquette UI', 'Rédiger le cahier des charges', 'Analyser les besoins'] },
              { label: 'En cours', color: '#2563eb', dot: '#3b82f6', tasks: ['Développer le backend', 'Intégrer l\'API REST'] },
              { label: 'Terminé', color: '#16a34a', dot: '#22c55e', tasks: ['Configuration serveur', 'Base de données', 'Authentification'] },
            ].map((col) => (
              <div key={col.label} style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: col.dot, flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#374151', fontFamily: "'Work Sans',sans-serif" }}>{col.label}</span>
                  <span style={{
                    marginLeft: 'auto', fontSize: '11px', fontWeight: 700,
                    background: 'white', color: '#6b7280',
                    border: '1px solid #e5e7eb',
                    borderRadius: '100px', padding: '1px 8px',
                  }}>{col.tasks.length}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {col.tasks.map(task => (
                    <div key={task} style={{
                      background: 'white', borderRadius: '10px',
                      padding: '12px 14px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    }}>
                      <p style={{ fontSize: '12px', fontWeight: 600, color: '#111827', margin: 0, fontFamily: "'Work Sans',sans-serif" }}>{task}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                        <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: '9px', color: 'white', fontWeight: 700 }}>T</span>
                        </div>
                        <span style={{ fontSize: '11px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>Assignée</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Ombre portée décorative */}
        <div style={{
          position: 'absolute', bottom: '-30px', left: '10%', right: '10%',
          height: '40px',
          background: 'radial-gradient(ellipse, rgba(0,0,0,0.15) 0%, transparent 70%)',
          filter: 'blur(8px)',
          zIndex: -1,
        }} />
      </div>
    </section>
  );
}

function HeroButton({ children, to, primary, secondary }) {
  const [hover, setHover] = useState(false);
  return (
    <Link
      to={to}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        padding: '14px 28px',
        borderRadius: '14px',
        fontSize: '16px', fontWeight: 700,
        textDecoration: 'none',
        fontFamily: "'Work Sans',sans-serif",
        transition: 'all 0.25s ease',
        ...(primary ? {
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          color: 'white',
          boxShadow: hover ? '0 12px 36px rgba(124,58,237,0.55)' : '0 6px 18px rgba(124,58,237,0.35)',
          transform: hover ? 'translateY(-2px)' : 'translateY(0)',
        } : {
          background: 'white',
          color: '#374151',
          border: '1.5px solid #e5e7eb',
          boxShadow: hover ? '0 6px 20px rgba(0,0,0,0.08)' : '0 2px 6px rgba(0,0,0,0.04)',
          transform: hover ? 'translateY(-1px)' : 'translateY(0)',
        }),
      }}
    >
      {children}
    </Link>
  );
}

/* ══════════════════════════════════════════════
   FEATURES SECTION
══════════════════════════════════════════════ */
const FEATURES = [
  {
    icon: Kanban, color: '#7c3aed', bg: '#f5f3ff',
    title: 'Vue Kanban intuitive',
    desc: 'Visualisez l\'avancement de vos projets en un coup d\'œil avec des colonnes personnalisables : À faire, En cours, Terminé.',
  },
  {
    icon: Users, color: '#0ea5e9', bg: '#f0f9ff',
    title: 'Collaboration en équipe',
    desc: 'Invitez des membres, assignez les tâches et suivez les contributions de chacun en temps réel.',
  },
  {
    icon: Bell, color: '#f59e0b', bg: '#fffbeb',
    title: 'Notifications intelligentes',
    desc: 'Recevez des alertes lors d\'assignations, de modifications ou quand une échéance approche.',
  },
  {
    icon: Shield, color: '#10b981', bg: '#ecfdf5',
    title: 'Sécurité garantie',
    desc: 'Authentification sécurisée par tokens, mots de passe hachés et accès strictement contrôlé par projet.',
  },
  {
    icon: Zap, color: '#f97316', bg: '#fff7ed',
    title: 'Rapide et réactif',
    desc: 'Interface conçue pour être fluide et instantanée, même avec des centaines de tâches.',
  },
  {
    icon: BarChart3, color: '#8b5cf6', bg: '#faf5ff',
    title: 'Suivi des tâches',
    desc: 'Filtrez, recherchez et visualisez les tâches par statut, priorité ou membre assigné.',
  },
];

function Features() {
  return (
    <section id="fonctionnalités" style={{ background: '#fafafa', padding: '100px 24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Reveal>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <span style={{
              display: 'inline-block',
              fontSize: '13px', fontWeight: 700,
              color: '#7c3aed', letterSpacing: '1px',
              textTransform: 'uppercase',
              marginBottom: '12px',
              fontFamily: "'Work Sans',sans-serif",
            }}>Fonctionnalités</span>
            <h2 style={{
              fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800,
              color: '#0f172a', letterSpacing: '-0.8px',
              fontFamily: "'Work Sans',sans-serif",
            }}>
              Tout ce dont votre équipe a besoin
            </h2>
            <p style={{
              color: '#6b7280', fontSize: '18px', marginTop: '16px',
              maxWidth: '500px', margin: '16px auto 0',
              fontFamily: "'Work Sans',sans-serif", lineHeight: 1.65,
            }}>
              Une suite d'outils pensée pour simplifier la gestion de projet collaboratif.
            </p>
          </div>
        </Reveal>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '24px',
        }}>
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <FeatureCard {...f} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ icon: Icon, color, bg, title, desc }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: 'white',
        border: `1px solid ${hover ? color + '40' : '#e5e7eb'}`,
        borderRadius: '20px',
        padding: '28px',
        transition: 'all 0.25s ease',
        boxShadow: hover ? `0 12px 40px rgba(0,0,0,0.08), 0 0 0 1px ${color}25` : '0 1px 3px rgba(0,0,0,0.04)',
        transform: hover ? 'translateY(-4px)' : 'translateY(0)',
        cursor: 'default',
      }}
    >
      <div style={{
        width: '48px', height: '48px', borderRadius: '14px',
        background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '18px',
        transition: 'transform 0.25s ease',
        transform: hover ? 'scale(1.1)' : 'scale(1)',
      }}>
        <Icon size={22} color={color} strokeWidth={2} />
      </div>
      <h3 style={{
        fontSize: '17px', fontWeight: 700,
        color: '#0f172a', marginBottom: '10px',
        fontFamily: "'Work Sans',sans-serif",
      }}>{title}</h3>
      <p style={{
        fontSize: '15px', color: '#6b7280',
        lineHeight: 1.65, margin: 0,
        fontFamily: "'Work Sans',sans-serif",
      }}>{desc}</p>
    </div>
  );
}

/* ══════════════════════════════════════════════
   HOW IT WORKS
══════════════════════════════════════════════ */
const STEPS = [
  { num: '01', title: 'Créez votre projet', desc: 'Donnez un nom, une description et invitez vos collaborateurs en quelques secondes.' },
  { num: '02', title: 'Ajoutez des tâches', desc: 'Créez des tâches avec titre, description, priorité et date d\'échéance.' },
  { num: '03', title: 'Assignez et suivez', desc: 'Attribuez chaque tâche à un membre et suivez l\'avancement en temps réel.' },
  { num: '04', title: 'Livrez à temps', desc: 'Recevez des notifications, visualisez le Kanban et livrez vos projets dans les délais.' },
];

function HowItWorks() {
  return (
    <section id="comment-ca-marche" style={{ background: 'white', padding: '100px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <Reveal>
          <div style={{ textAlign: 'center', marginBottom: '72px' }}>
            <span style={{
              display: 'inline-block', fontSize: '13px', fontWeight: 700,
              color: '#7c3aed', letterSpacing: '1px', textTransform: 'uppercase',
              marginBottom: '12px', fontFamily: "'Work Sans',sans-serif",
            }}>Comment ça marche</span>
            <h2 style={{
              fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800,
              color: '#0f172a', letterSpacing: '-0.8px',
              fontFamily: "'Work Sans',sans-serif",
            }}>En 4 étapes simples</h2>
          </div>
        </Reveal>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '32px',
          position: 'relative',
        }}>
          {STEPS.map((step, i) => (
            <Reveal key={step.num} delay={i * 0.12}>
              <div style={{ position: 'relative' }}>
                <div style={{
                  fontSize: '56px', fontWeight: 900,
                  color: '#f3f4f6',
                  letterSpacing: '-2px',
                  fontFamily: "'Work Sans',sans-serif",
                  lineHeight: 1,
                  marginBottom: '16px',
                }}>{step.num}</div>
                <h3 style={{
                  fontSize: '18px', fontWeight: 700,
                  color: '#0f172a', marginBottom: '10px',
                  fontFamily: "'Work Sans',sans-serif",
                }}>{step.title}</h3>
                <p style={{
                  fontSize: '15px', color: '#6b7280',
                  lineHeight: 1.65, margin: 0,
                  fontFamily: "'Work Sans',sans-serif",
                }}>{step.desc}</p>
                {i < STEPS.length - 1 && (
                  <div style={{
                    position: 'absolute', top: '28px', right: '-16px',
                    color: '#d1d5db',
                  }} className="hidden lg:block">
                    <ChevronRight size={24} />
                  </div>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   TESTIMONIALS
══════════════════════════════════════════════ */
const TESTIMONIALS = [
  {
    name: 'Amara Diallo', role: 'Chef de projet, AgenceWeb',
    avatar: 'A', color: '#7c3aed',
    text: '"TaskFlow a complètement transformé la façon dont notre équipe travaille. Plus de confusion, tout est clair et organisé."',
    stars: 5,
  },
  {
    name: 'Kevin Mbarga', role: 'Lead Developer, StartupTech',
    avatar: 'K', color: '#0ea5e9',
    text: '"Interface propre, fonctionnalités essentielles bien pensées. On a abandonné Trello pour TaskFlow et on ne regrette pas."',
    stars: 5,
  },
  {
    name: 'Fatoumata Koné', role: 'Responsable RH, CorpGroup',
    avatar: 'F', color: '#10b981',
    text: '"Très facile à prendre en main même pour des non-techniciens. La vue Kanban est une révélation pour la gestion d\'équipe."',
    stars: 5,
  },
];

function Testimonials() {
  return (
    <section id="témoignages" style={{ background: '#fafafa', padding: '100px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <Reveal>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <span style={{
              display: 'inline-block', fontSize: '13px', fontWeight: 700,
              color: '#7c3aed', letterSpacing: '1px', textTransform: 'uppercase',
              marginBottom: '12px', fontFamily: "'Work Sans',sans-serif",
            }}>Témoignages</span>
            <h2 style={{
              fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800,
              color: '#0f172a', letterSpacing: '-0.8px',
              fontFamily: "'Work Sans',sans-serif",
            }}>Ce que disent nos utilisateurs</h2>
          </div>
        </Reveal>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
          gap: '24px',
        }}>
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <div style={{
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              }}>
                <div style={{ display: 'flex', gap: '2px', marginBottom: '16px' }}>
                  {Array(t.stars).fill(0).map((_, j) => (
                    <Star key={j} size={15} fill="#fbbf24" color="#fbbf24" />
                  ))}
                </div>
                <p style={{
                  fontSize: '15px', color: '#374151',
                  lineHeight: 1.7, marginBottom: '20px',
                  fontFamily: "'Work Sans',sans-serif",
                  fontStyle: 'italic',
                }}>{t.text}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: t.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 800, fontSize: '16px',
                    flexShrink: 0,
                    fontFamily: "'Work Sans',sans-serif",
                  }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827', fontFamily: "'Work Sans',sans-serif" }}>{t.name}</div>
                    <div style={{ fontSize: '13px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>{t.role}</div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   CTA FINAL
══════════════════════════════════════════════ */
function FinalCTA() {
  return (
    <section style={{ background: 'white', padding: '100px 24px' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <Reveal>
          <div style={{
            background: 'linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)',
            borderRadius: '28px',
            padding: 'clamp(40px, 6vw, 72px)',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Déco */}
            <div style={{
              position: 'absolute', top: '-80px', right: '-80px',
              width: '260px', height: '260px', borderRadius: '50%',
              background: 'rgba(255,255,255,0.07)',
            }} />
            <div style={{
              position: 'absolute', bottom: '-60px', left: '-60px',
              width: '200px', height: '200px', borderRadius: '50%',
              background: 'rgba(255,255,255,0.05)',
            }} />

            <h2 style={{
              fontSize: 'clamp(26px, 4vw, 40px)', fontWeight: 900,
              color: 'white', letterSpacing: '-0.8px', marginBottom: '16px',
              fontFamily: "'Work Sans',sans-serif",
              position: 'relative', zIndex: 1,
            }}>
              Prêt à améliorer<br />votre productivité ?
            </h2>
            <p style={{
              color: 'rgba(255,255,255,0.75)', fontSize: '17px',
              marginBottom: '36px', lineHeight: 1.65,
              fontFamily: "'Work Sans',sans-serif",
              position: 'relative', zIndex: 1,
            }}>
              Rejoignez des milliers d'équipes qui font confiance à TaskFlow.<br />
              Gratuit — sans carte bancaire requise.
            </p>

            {/* Checklist */}
            <div style={{
              display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
              gap: '12px 24px', marginBottom: '36px',
              position: 'relative', zIndex: 1,
            }}>
              {['Création de compte gratuite', 'Aucune carte requise', 'Support réactif'].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '20px', height: '20px', borderRadius: '50%',
                    background: 'rgba(255,255,255,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Check size={12} color="white" strokeWidth={3} />
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '14px', fontFamily: "'Work Sans',sans-serif", fontWeight: 500 }}>
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/register"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '16px 36px',
                background: 'white',
                borderRadius: '14px',
                fontSize: '16px', fontWeight: 800,
                color: '#7c3aed',
                textDecoration: 'none',
                transition: 'all 0.25s ease',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                position: 'relative', zIndex: 1,
                fontFamily: "'Work Sans',sans-serif",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 14px 36px rgba(0,0,0,0.3)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)';
              }}
            >
              Créer mon compte gratuitement
              <ArrowRight size={18} />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   FOOTER
══════════════════════════════════════════════ */
function Footer() {
  return (
    <footer style={{
      background: '#0f172a',
      padding: '48px 24px 32px',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          display: 'flex', flexWrap: 'wrap',
          justifyContent: 'space-between', alignItems: 'center',
          gap: '24px', paddingBottom: '32px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{
                width: '30px', height: '30px',
                background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckSquare size={15} color="white" strokeWidth={2.5} />
              </div>
              <span style={{ color: 'white', fontWeight: 800, fontFamily: "'Work Sans',sans-serif", fontSize: '18px' }}>
                Task<span style={{ color: '#a78bfa' }}>Flow</span>
              </span>
            </div>
            <p style={{ color: '#6b7280', fontSize: '14px', fontFamily: "'Work Sans',sans-serif", margin: 0 }}>
              Plateforme de gestion de tâches en équipe
            </p>
          </div>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {['Fonctionnalités', 'Comment ça marche', 'Se connecter', 'S\'inscrire'].map(item => (
              <a key={item} href="#"
                style={{ color: '#9ca3af', fontSize: '14px', textDecoration: 'none', fontFamily: "'Work Sans',sans-serif", transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#e5e7eb'}
                onMouseLeave={e => e.target.style.color = '#9ca3af'}
              >{item}</a>
            ))}
          </div>
        </div>
        <div style={{ paddingTop: '24px', textAlign: 'center' }}>
          <p style={{ color: '#4b5563', fontSize: '13px', margin: 0, fontFamily: "'Work Sans',sans-serif" }}>
            © 2026 TaskFlow — Projet académique de développement d'applications
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ══════════════════════════════════════════════
   PAGE PRINCIPALE
══════════════════════════════════════════════ */
export default function Landing() {
  return (
    <div style={{ fontFamily: "'Work Sans', sans-serif" }}>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </div>
  );
}
