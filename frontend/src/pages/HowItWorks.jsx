import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  CheckSquare, ArrowRight, UserPlus, FolderPlus,
  ListTodo, Users, Kanban, Bell, Check,
  ChevronRight, Plus, Menu, X, MessageSquare,
  MoveRight, BarChart3, Shield,
} from 'lucide-react';

/* ══════════════════════════════════════════════
   LOGO
══════════════════════════════════════════════ */
function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ position: 'relative', width: '36px', height: '36px' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          borderRadius: '10px', transform: 'rotate(6deg)', opacity: 0.7,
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
        fontWeight: 800, fontSize: '20px', letterSpacing: '-0.3px', color: '#111827',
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
  const translate =
    from === 'bottom' ? 'translateY(32px)'
    : from === 'left'  ? 'translateX(-32px)'
    : 'translateX(32px)';
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translate(0)' : translate,
      transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`,
    }}>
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
      background: scrolled ? 'rgba(255,255,255,0.92)' : 'white',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: '1px solid #f3f4f6',
      transition: 'all 0.3s ease',
    }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto',
        padding: '0 24px', height: '68px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Link to="/" style={{ textDecoration: 'none' }}><Logo /></Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }} className="hidden md:flex">
          {[
            { label: 'Fonctionnalités', href: '/#fonctionnalités' },
            { label: 'Comment ça marche', href: '/comment-ca-marche' },
            { label: 'Témoignages', href: '/#témoignages' },
          ].map(item => (
            <Link key={item.label} to={item.href} style={{
              fontSize: '15px', fontWeight: 500, color: '#374151',
              textDecoration: 'none', transition: 'color 0.2s',
              fontFamily: "'Work Sans',sans-serif",
              ...(item.href === '/comment-ca-marche' ? { color: '#7c3aed', fontWeight: 700 } : {}),
            }}
              onMouseEnter={e => e.target.style.color = '#7c3aed'}
              onMouseLeave={e => {
                if (item.href !== '/comment-ca-marche') e.target.style.color = '#374151';
              }}
            >{item.label}</Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} className="hidden md:flex">
          {user ? (
            <Link to="/dashboard" style={{
              fontSize: '15px', fontWeight: 700, color: 'white',
              textDecoration: 'none', padding: '10px 22px', borderRadius: '12px',
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              boxShadow: '0 4px 14px rgba(124,58,237,0.35)',
              transition: 'all 0.25s ease', fontFamily: "'Work Sans',sans-serif",
              display: 'inline-flex', alignItems: 'center', gap: '7px',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 22px rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.35)'; }}
            >
              <BarChart3 size={15} /> Mon dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" style={{
                fontSize: '15px', fontWeight: 600, color: '#374151',
                textDecoration: 'none', padding: '8px 18px', borderRadius: '10px',
                transition: 'color 0.2s', fontFamily: "'Work Sans',sans-serif",
              }}
                onMouseEnter={e => e.currentTarget.style.color = '#7c3aed'}
                onMouseLeave={e => e.currentTarget.style.color = '#374151'}
              >Se connecter</Link>
              <Link to="/register" style={{
                fontSize: '15px', fontWeight: 700, color: 'white',
                textDecoration: 'none', padding: '10px 22px', borderRadius: '12px',
                background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                boxShadow: '0 4px 14px rgba(124,58,237,0.35)',
                transition: 'all 0.25s ease', fontFamily: "'Work Sans',sans-serif",
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 22px rgba(124,58,237,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.35)'; }}
              >Commencer gratuitement</Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
          {menuOpen ? <X size={24} color="#111827" /> : <Menu size={24} color="#111827" />}
        </button>
      </div>

      {menuOpen && (
        <div style={{
          background: 'white', borderTop: '1px solid #f3f4f6',
          padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px',
        }}>
          <Link to="/#fonctionnalités" onClick={() => setMenuOpen(false)} style={{ fontSize: '15px', fontWeight: 500, color: '#374151', textDecoration: 'none', fontFamily: "'Work Sans',sans-serif" }}>Fonctionnalités</Link>
          <Link to="/comment-ca-marche" onClick={() => setMenuOpen(false)} style={{ fontSize: '15px', fontWeight: 700, color: '#7c3aed', textDecoration: 'none', fontFamily: "'Work Sans',sans-serif" }}>Comment ça marche</Link>
          <Link to="/#témoignages" onClick={() => setMenuOpen(false)} style={{ fontSize: '15px', fontWeight: 500, color: '#374151', textDecoration: 'none', fontFamily: "'Work Sans',sans-serif" }}>Témoignages</Link>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '8px', borderTop: '1px solid #f3f4f6' }}>
            {user ? (
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} style={{ textAlign: 'center', padding: '12px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', borderRadius: '12px', color: 'white', textDecoration: 'none', fontWeight: 700, fontFamily: "'Work Sans',sans-serif" }}>Mon dashboard</Link>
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
   HERO
══════════════════════════════════════════════ */
function Hero() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);
  const fade = (delay = 0) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? 'translateY(0)' : 'translateY(24px)',
    transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`,
  });

  return (
    <section style={{
      background: 'white', paddingTop: '120px', paddingBottom: '80px',
      paddingLeft: '24px', paddingRight: '24px',
      textAlign: 'center', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(124,58,237,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: '680px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <div style={{ ...fade(0), marginBottom: '20px' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: '#f5f3ff', border: '1px solid #ede9fe',
            borderRadius: '100px', padding: '5px 14px',
            fontSize: '12px', fontWeight: 700, color: '#7c3aed',
            letterSpacing: '0.8px', textTransform: 'uppercase',
            fontFamily: "'Work Sans',sans-serif",
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#7c3aed' }} />
            Guide utilisateur
          </span>
        </div>

        <h1 style={{
          ...fade(0.1),
          fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 900,
          color: '#0f172a', letterSpacing: '-1.2px', lineHeight: 1.1,
          marginBottom: '20px', fontFamily: "'Work Sans',sans-serif",
        }}>
          Comment ça marche ?
        </h1>

        <p style={{
          ...fade(0.2),
          fontSize: 'clamp(16px, 2vw, 18px)', color: '#6b7280',
          lineHeight: 1.75, marginBottom: '36px',
          fontFamily: "'Work Sans',sans-serif",
        }}>
          De la création de votre compte jusqu'à la livraison de vos projets,
          découvrez comment TaskFlow simplifie chaque étape de votre workflow.
        </p>

        <div style={{ ...fade(0.3), display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {user ? (
            <Link to="/dashboard" style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '13px 26px', borderRadius: '13px', fontSize: '15px', fontWeight: 700,
              color: 'white', textDecoration: 'none', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              boxShadow: '0 6px 18px rgba(124,58,237,0.35)', fontFamily: "'Work Sans',sans-serif",
              transition: 'all 0.25s ease',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(124,58,237,0.35)'; }}
            >
              <BarChart3 size={16} /> Aller au dashboard
            </Link>
          ) : (
            <Link to="/register" style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '13px 26px', borderRadius: '13px', fontSize: '15px', fontWeight: 700,
              color: 'white', textDecoration: 'none', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              boxShadow: '0 6px 18px rgba(124,58,237,0.35)', fontFamily: "'Work Sans',sans-serif",
              transition: 'all 0.25s ease',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(124,58,237,0.35)'; }}
            >
              Démarrer maintenant <ArrowRight size={16} />
            </Link>
          )}
          <Link to="/" style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '13px 26px', borderRadius: '13px', fontSize: '15px', fontWeight: 600,
            color: '#374151', textDecoration: 'none',
            background: 'white', border: '1.5px solid #e5e7eb',
            boxShadow: '0 2px 6px rgba(0,0,0,0.04)', fontFamily: "'Work Sans',sans-serif",
          }}>
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   ÉTAPES PRINCIPALES
══════════════════════════════════════════════ */
const STEPS = [
  {
    num: '01',
    icon: UserPlus,
    color: '#7c3aed',
    bg: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
    title: 'Créez votre compte',
    subtitle: 'Gratuit, sans carte bancaire',
    desc: "Inscrivez-vous en 30 secondes avec votre nom et adresse email. Aucune carte bancaire n'est requise. Votre espace de travail est immédiatement disponible.",
    details: [
      'Renseignez votre nom et email',
      'Choisissez un mot de passe sécurisé',
      'Votre tableau de bord est prêt',
    ],
    side: 'left',
  },
  {
    num: '02',
    icon: FolderPlus,
    color: '#0ea5e9',
    bg: 'linear-gradient(135deg,#0ea5e9,#0284c7)',
    title: 'Créez un projet',
    subtitle: 'Organisez votre travail',
    desc: "Donnez un nom et une description à votre projet. Chaque projet dispose de son propre tableau Kanban avec des colonnes À faire, En cours et Terminé.",
    details: [
      'Nommez et décrivez votre projet',
      'Tableau Kanban créé automatiquement',
      'Accès instantané depuis le dashboard',
    ],
    side: 'right',
  },
  {
    num: '03',
    icon: Users,
    color: '#10b981',
    bg: 'linear-gradient(135deg,#10b981,#059669)',
    title: 'Invitez votre équipe',
    subtitle: 'Collaboration en temps réel',
    desc: "Ajoutez vos collaborateurs par email. Chaque membre peut voir les tâches, les commenter et mettre à jour leur statut selon les droits accordés.",
    details: [
      'Recherchez des membres par email',
      'Assignez des rôles (admin / membre)',
      'Collaboration immédiate dès l\'invitation',
    ],
    side: 'left',
  },
  {
    num: '04',
    icon: ListTodo,
    color: '#f59e0b',
    bg: 'linear-gradient(135deg,#f59e0b,#d97706)',
    title: 'Créez et assignez des tâches',
    subtitle: 'Claires et traçables',
    desc: "Ajoutez des tâches avec un titre, une description, une priorité et une date d'échéance. Assignez chaque tâche à un membre et suivez l'avancement en temps réel.",
    details: [
      'Titre, description, priorité, date',
      'Assignation à un ou plusieurs membres',
      'Suivi de l\'avancement par statut',
    ],
    side: 'right',
  },
  {
    num: '05',
    icon: Kanban,
    color: '#8b5cf6',
    bg: 'linear-gradient(135deg,#8b5cf6,#7c3aed)',
    title: 'Suivez avec le Kanban',
    subtitle: 'Vue d\'ensemble claire',
    desc: "Déplacez vos tâches entre les colonnes du tableau Kanban selon leur avancement. Filtrez par membre, priorité ou statut pour une vue ciblée.",
    details: [
      'Colonnes : À faire / En cours / Terminé',
      'Filtres par statut, priorité, membre',
      'Mise à jour instantanée pour tous',
    ],
    side: 'left',
  },
  {
    num: '06',
    icon: Bell,
    color: '#ef4444',
    bg: 'linear-gradient(135deg,#ef4444,#dc2626)',
    title: 'Recevez des notifications',
    subtitle: 'Ne manquez rien',
    desc: "Soyez alerté en temps réel lorsqu'une tâche vous est assignée, modifiée ou quand une échéance approche. Gérez toutes vos notifications depuis votre espace.",
    details: [
      'Assignation de tâche → notification',
      'Modification ou commentaire → alerte',
      'Centre de notifications dédié',
    ],
    side: 'right',
  },
];

function StepCard({ step, index }) {
  const [ref, visible] = useInView(0.1);
  const isLeft = step.side === 'left';

  return (
    <div
      ref={ref}
      style={{
        display: 'flex', alignItems: 'center',
        gap: 'clamp(32px, 5vw, 80px)',
        flexDirection: isLeft ? 'row' : 'row-reverse',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(40px)',
        transition: `opacity 0.7s ease ${index * 0.08}s, transform 0.7s ease ${index * 0.08}s`,
      }}
      className="step-row"
    >
      {/* Visuel */}
      <div style={{ flex: '0 0 auto', width: 'clamp(260px, 35vw, 360px)' }}>
        <div style={{
          borderRadius: '24px', overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)',
          border: '1px solid #e5e7eb',
          background: 'white',
        }}>
          {/* Barre navigateur */}
          <div style={{
            background: '#f9fafb', borderBottom: '1px solid #e5e7eb',
            padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            <div style={{ display: 'flex', gap: '5px' }}>
              {['#ef4444', '#f59e0b', '#22c55e'].map(c => (
                <div key={c} style={{ width: '10px', height: '10px', borderRadius: '50%', background: c }} />
              ))}
            </div>
            <div style={{
              flex: 1, marginLeft: '8px', background: 'white',
              border: '1px solid #e5e7eb', borderRadius: '6px',
              padding: '4px 10px', fontSize: '11px', color: '#9ca3af',
              fontFamily: "'Work Sans',sans-serif",
            }}>
              taskflow.app/{step.title.toLowerCase().replace(/[^a-z]/g, '-')}
            </div>
          </div>
          {/* Contenu simulé */}
          <StepVisual step={step} />
        </div>
      </div>

      {/* Texte */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '16px',
            background: step.bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 8px 20px ${step.color}40`,
            flexShrink: 0,
          }}>
            <step.icon size={24} color="white" strokeWidth={2} />
          </div>
          <div>
            <span style={{
              fontSize: '12px', fontWeight: 700, color: step.color,
              textTransform: 'uppercase', letterSpacing: '0.8px',
              fontFamily: "'Work Sans',sans-serif",
            }}>
              Étape {step.num}
            </span>
            <div style={{ fontSize: '13px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>
              {step.subtitle}
            </div>
          </div>
        </div>

        <h3 style={{
          fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 800,
          color: '#0f172a', letterSpacing: '-0.5px', lineHeight: 1.2,
          marginBottom: '14px', fontFamily: "'Work Sans',sans-serif",
        }}>{step.title}</h3>

        <p style={{
          fontSize: '16px', color: '#6b7280', lineHeight: 1.75,
          marginBottom: '24px', fontFamily: "'Work Sans',sans-serif",
        }}>{step.desc}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {step.details.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '22px', height: '22px', borderRadius: '50%',
                background: step.bg, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Check size={12} color="white" strokeWidth={3} />
              </div>
              <span style={{
                fontSize: '14px', fontWeight: 600, color: '#374151',
                fontFamily: "'Work Sans',sans-serif",
              }}>{d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Visuels simulés pour chaque étape */
function StepVisual({ step }) {
  const visuals = {
    '01': (
      <div style={{ padding: '24px', background: '#fafafa' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '14px', margin: '0 auto 12px',
            background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <UserPlus size={22} color="white" strokeWidth={2.5} />
          </div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', fontFamily: "'Work Sans',sans-serif" }}>Créer un compte</div>
        </div>
        {[
          { label: 'Nom complet', value: 'Jean Dupont', type: 'text' },
          { label: 'Email', value: 'jean@exemple.com', type: 'email' },
          { label: 'Mot de passe', value: '••••••••', type: 'password' },
        ].map((f, i) => (
          <div key={i} style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#9ca3af', marginBottom: '4px', fontFamily: "'Work Sans',sans-serif" }}>{f.label}</div>
            <div style={{ background: 'white', border: '1.5px solid #e5e7eb', borderRadius: '8px', padding: '8px 12px', fontSize: '12px', color: '#374151', fontFamily: "'Work Sans',sans-serif" }}>{f.value}</div>
          </div>
        ))}
        <div style={{
          marginTop: '14px', padding: '10px', borderRadius: '10px',
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          color: 'white', fontSize: '13px', fontWeight: 700,
          textAlign: 'center', fontFamily: "'Work Sans',sans-serif",
        }}>Créer mon compte →</div>
      </div>
    ),
    '02': (
      <div style={{ padding: '24px', background: '#fafafa' }}>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '12px', fontFamily: "'Work Sans',sans-serif" }}>Mes projets</div>
          {['Refonte site web', 'App mobile v2'].map((p, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 12px', background: 'white',
              border: '1px solid #e5e7eb', borderRadius: '10px', marginBottom: '8px',
            }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: i === 0 ? '#7c3aed' : '#0ea5e9', flexShrink: 0 }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151', fontFamily: "'Work Sans',sans-serif" }}>{p}</span>
              <span style={{ marginLeft: 'auto', fontSize: '10px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>{i === 0 ? '5 tâches' : '3 tâches'}</span>
            </div>
          ))}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px',
          border: '1.5px dashed #e5e7eb', borderRadius: '10px', cursor: 'pointer',
        }}>
          <Plus size={14} color="#9ca3af" />
          <span style={{ fontSize: '12px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>Nouveau projet</span>
        </div>
      </div>
    ),
    '03': (
      <div style={{ padding: '24px', background: '#fafafa' }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '12px', fontFamily: "'Work Sans',sans-serif" }}>Membres du projet</div>
        {[
          { name: 'Jean Dupont', role: 'Admin', color: '#7c3aed' },
          { name: 'Marie Martin', role: 'Membre', color: '#0ea5e9' },
          { name: 'Luc Bernard', role: 'Membre', color: '#10b981' },
        ].map((m, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '8px 10px', background: 'white',
            border: '1px solid #e5e7eb', borderRadius: '10px', marginBottom: '8px',
          }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%', background: m.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', color: 'white', fontWeight: 700, flexShrink: 0,
              fontFamily: "'Work Sans',sans-serif",
            }}>{m.name[0]}</div>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151', fontFamily: "'Work Sans',sans-serif" }}>{m.name}</span>
            <span style={{
              marginLeft: 'auto', fontSize: '10px', fontWeight: 600, color: m.color,
              background: m.color + '15', padding: '2px 8px', borderRadius: '100px',
              fontFamily: "'Work Sans',sans-serif",
            }}>{m.role}</span>
          </div>
        ))}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px',
          border: '1.5px dashed #e5e7eb', borderRadius: '10px',
        }}>
          <Plus size={13} color="#9ca3af" />
          <span style={{ fontSize: '11px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>Inviter un membre…</span>
        </div>
      </div>
    ),
    '04': (
      <div style={{ padding: '24px', background: '#fafafa' }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '12px', fontFamily: "'Work Sans',sans-serif" }}>Nouvelle tâche</div>
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '8px', fontFamily: "'Work Sans',sans-serif" }}>Développer le backend API</div>
          {[
            { label: 'Priorité', value: '🔴 Haute', bg: '#fef2f2', color: '#dc2626' },
            { label: 'Échéance', value: '28 fév. 2026', bg: '#f5f3ff', color: '#7c3aed' },
            { label: 'Assignée à', value: 'Luc Bernard', bg: '#ecfdf5', color: '#10b981' },
          ].map((tag, i) => (
            <div key={i} style={{ display: 'flex', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
              <span style={{ fontSize: '10px', color: '#9ca3af', width: '56px', flexShrink: 0, fontFamily: "'Work Sans',sans-serif" }}>{tag.label}</span>
              <span style={{
                fontSize: '10px', fontWeight: 600, color: tag.color,
                background: tag.bg, padding: '2px 8px', borderRadius: '100px',
                fontFamily: "'Work Sans',sans-serif",
              }}>{tag.value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    '05': (
      <div style={{ padding: '16px', background: '#f8fafc', minHeight: '200px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            { label: 'À faire', dot: '#9ca3af', tasks: ['Maquette UI', 'Cahier charges'] },
            { label: 'En cours', dot: '#3b82f6', tasks: ['Backend API'] },
            { label: 'Terminé', dot: '#22c55e', tasks: ['BDD', 'Auth'] },
          ].map((col) => (
            <div key={col.label} style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: col.dot, flexShrink: 0 }} />
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#374151', fontFamily: "'Work Sans',sans-serif" }}>{col.label}</span>
              </div>
              {col.tasks.map(t => (
                <div key={t} style={{
                  background: 'white', borderRadius: '7px', padding: '8px 9px',
                  border: '1px solid #e5e7eb', marginBottom: '6px',
                  fontSize: '10px', fontWeight: 600, color: '#374151',
                  fontFamily: "'Work Sans',sans-serif",
                }}>{t}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    '06': (
      <div style={{ padding: '24px', background: '#fafafa' }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '12px', fontFamily: "'Work Sans',sans-serif" }}>Notifications récentes</div>
        {[
          { icon: ListTodo, text: 'Tâche "Backend API" assignée', time: 'Il y a 2 min', color: '#7c3aed', unread: true },
          { icon: MessageSquare, text: 'Commentaire sur "Maquette UI"', time: 'Il y a 1h', color: '#0ea5e9', unread: true },
          { icon: Bell, text: 'Échéance "Livraison" demain', time: 'Il y a 3h', color: '#f59e0b', unread: false },
        ].map((n, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'flex-start', gap: '10px',
            padding: '10px', background: n.unread ? '#faf5ff' : 'white',
            border: `1px solid ${n.unread ? '#ede9fe' : '#e5e7eb'}`,
            borderRadius: '10px', marginBottom: '8px',
          }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '8px',
              background: n.color + '15', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <n.icon size={13} color={n.color} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#374151', fontFamily: "'Work Sans',sans-serif" }}>{n.text}</div>
              <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '2px', fontFamily: "'Work Sans',sans-serif" }}>{n.time}</div>
            </div>
            {n.unread && <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#7c3aed', flexShrink: 0, marginTop: '4px' }} />}
          </div>
        ))}
      </div>
    ),
  };
  return visuals[step.num] || null;
}

function Steps() {
  return (
    <section style={{ background: 'white', padding: '80px 24px 100px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <Reveal>
          <div style={{ textAlign: 'center', marginBottom: '72px' }}>
            <span style={{
              display: 'inline-block', fontSize: '12px', fontWeight: 700,
              color: '#7c3aed', letterSpacing: '1px', textTransform: 'uppercase',
              marginBottom: '12px', fontFamily: "'Work Sans',sans-serif",
            }}>Les étapes</span>
            <h2 style={{
              fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800,
              color: '#0f172a', letterSpacing: '-0.8px',
              fontFamily: "'Work Sans',sans-serif",
            }}>6 étapes pour maîtriser TaskFlow</h2>
            <p style={{
              color: '#6b7280', fontSize: '17px', marginTop: '14px',
              maxWidth: '480px', margin: '14px auto 0', lineHeight: 1.65,
              fontFamily: "'Work Sans',sans-serif",
            }}>
              Un parcours simple et progressif pour prendre en main la plateforme et gagner en productivité.
            </p>
          </div>
        </Reveal>

        {/* Ligne de progression verticale */}
        <div style={{ position: 'relative' }}>
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 'clamp(60px, 8vw, 100px)',
          }}>
            {STEPS.map((step, i) => (
              <StepCard key={step.num} step={step} index={i} />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .step-row {
            flex-direction: column !important;
          }
        }
      `}</style>
    </section>
  );
}

/* ══════════════════════════════════════════════
   RÉSUMÉ VISUEL (timeline horizontale)
══════════════════════════════════════════════ */
function Timeline() {
  return (
    <section style={{ background: '#fafafa', padding: '80px 24px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <Reveal>
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <span style={{
              display: 'inline-block', fontSize: '12px', fontWeight: 700,
              color: '#7c3aed', letterSpacing: '1px', textTransform: 'uppercase',
              marginBottom: '12px', fontFamily: "'Work Sans',sans-serif",
            }}>Récapitulatif</span>
            <h2 style={{
              fontSize: 'clamp(26px, 3.5vw, 38px)', fontWeight: 800,
              color: '#0f172a', letterSpacing: '-0.6px',
              fontFamily: "'Work Sans',sans-serif",
            }}>Votre parcours en un coup d'œil</h2>
          </div>
        </Reveal>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: '0',
          position: 'relative',
        }}>
          {STEPS.map((step, i) => (
            <Reveal key={step.num} delay={i * 0.07}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                textAlign: 'center', padding: '20px 12px', position: 'relative',
              }}>
                {/* Connecteur */}
                {i < STEPS.length - 1 && (
                  <div style={{
                    position: 'absolute', top: '36px', right: '-12px',
                    color: '#d1d5db', zIndex: 1,
                  }} className="hidden lg:block">
                    <MoveRight size={20} />
                  </div>
                )}

                <div style={{
                  width: '52px', height: '52px', borderRadius: '16px',
                  background: step.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '12px',
                  boxShadow: `0 6px 16px ${step.color}30`,
                }}>
                  <step.icon size={22} color="white" strokeWidth={2} />
                </div>

                <div style={{
                  fontSize: '11px', fontWeight: 700, color: step.color,
                  marginBottom: '4px', fontFamily: "'Work Sans',sans-serif",
                }}>Étape {step.num}</div>
                <div style={{
                  fontSize: '13px', fontWeight: 700, color: '#0f172a',
                  lineHeight: 1.3, fontFamily: "'Work Sans',sans-serif",
                }}>{step.title}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   FAQ
══════════════════════════════════════════════ */
const FAQS = [
  {
    q: "TaskFlow est-il vraiment gratuit ?",
    a: "Oui, TaskFlow est entièrement gratuit. Aucune carte bancaire n'est requise pour créer un compte et commencer à utiliser la plateforme.",
  },
  {
    q: "Combien de membres puis-je inviter dans un projet ?",
    a: "Il n'y a pas de limite au nombre de membres par projet. Invitez autant de collaborateurs que nécessaire.",
  },
  {
    q: "Mes données sont-elles sécurisées ?",
    a: "Oui. Les mots de passe sont chiffrés (bcrypt), les accès sont contrôlés par tokens Sanctum et chaque utilisateur ne voit que ses propres projets.",
  },
  {
    q: "Puis-je utiliser TaskFlow sur mobile ?",
    a: "L'interface est responsive et fonctionne sur tous les appareils (téléphone, tablette, ordinateur).",
  },
  {
    q: "Comment fonctionne la vue Kanban ?",
    a: "Chaque projet possède un tableau avec 3 colonnes : À faire, En cours, Terminé. Vous pouvez déplacer les tâches entre les colonnes et filtrer par membre ou priorité.",
  },
];

function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section style={{ background: 'white', padding: '80px 24px 100px' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <Reveal>
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <span style={{
              display: 'inline-block', fontSize: '12px', fontWeight: 700,
              color: '#7c3aed', letterSpacing: '1px', textTransform: 'uppercase',
              marginBottom: '12px', fontFamily: "'Work Sans',sans-serif",
            }}>FAQ</span>
            <h2 style={{
              fontSize: 'clamp(26px, 3.5vw, 38px)', fontWeight: 800,
              color: '#0f172a', letterSpacing: '-0.6px',
              fontFamily: "'Work Sans',sans-serif",
            }}>Questions fréquentes</h2>
          </div>
        </Reveal>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {FAQS.map((faq, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div style={{
                border: `1.5px solid ${open === i ? '#c4b5fd' : '#e5e7eb'}`,
                borderRadius: '16px', overflow: 'hidden',
                background: open === i ? '#faf5ff' : 'white',
                transition: 'all 0.25s ease',
                boxShadow: open === i ? '0 4px 16px rgba(124,58,237,0.08)' : 'none',
              }}>
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', gap: '12px',
                    padding: '18px 20px', background: 'none', border: 'none',
                    cursor: 'pointer', textAlign: 'left',
                  }}
                >
                  <span style={{
                    fontSize: '15px', fontWeight: 700,
                    color: open === i ? '#7c3aed' : '#0f172a',
                    fontFamily: "'Work Sans',sans-serif",
                    transition: 'color 0.2s',
                  }}>{faq.q}</span>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: open === i ? '#7c3aed' : '#f3f4f6',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, transition: 'all 0.25s ease',
                  }}>
                    <ChevronRight
                      size={15}
                      color={open === i ? 'white' : '#6b7280'}
                      style={{ transform: open === i ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease' }}
                    />
                  </div>
                </button>
                {open === i && (
                  <div style={{ padding: '0 20px 18px' }}>
                    <p style={{
                      fontSize: '14px', color: '#6b7280', lineHeight: 1.7,
                      margin: 0, fontFamily: "'Work Sans',sans-serif",
                    }}>{faq.a}</p>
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
   CTA FINAL
══════════════════════════════════════════════ */
function FinalCTA() {
  const { user } = useAuth();
  return (
    <section style={{ background: '#fafafa', padding: '80px 24px 100px' }}>
      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        <Reveal>
          <div style={{
            background: 'linear-gradient(135deg,#7c3aed 0%,#4338ca 100%)',
            borderRadius: '28px', padding: 'clamp(40px, 6vw, 68px)',
            textAlign: 'center', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: '-70px', right: '-70px',
              width: '240px', height: '240px', borderRadius: '50%',
              background: 'rgba(255,255,255,0.07)',
            }} />
            <div style={{
              position: 'absolute', bottom: '-50px', left: '-50px',
              width: '180px', height: '180px', borderRadius: '50%',
              background: 'rgba(255,255,255,0.05)',
            }} />

            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: '56px', height: '56px', borderRadius: '18px',
              background: 'rgba(255,255,255,0.2)',
              marginBottom: '20px', position: 'relative', zIndex: 1,
            }}>
              <Shield size={26} color="white" strokeWidth={2} />
            </div>

            <h2 style={{
              fontSize: 'clamp(24px, 3.5vw, 36px)', fontWeight: 900,
              color: 'white', letterSpacing: '-0.6px', marginBottom: '14px',
              fontFamily: "'Work Sans',sans-serif",
              position: 'relative', zIndex: 1,
            }}>
              Prêt à vous lancer ?
            </h2>
            <p style={{
              color: 'rgba(255,255,255,0.75)', fontSize: '16px',
              marginBottom: '32px', lineHeight: 1.65,
              fontFamily: "'Work Sans',sans-serif",
              position: 'relative', zIndex: 1,
            }}>
              Créez votre compte en 30 secondes et commencez à organiser vos projets dès maintenant.
            </p>

            <div style={{
              display: 'flex', gap: '12px', justifyContent: 'center',
              flexWrap: 'wrap', position: 'relative', zIndex: 1,
            }}>
              {user ? (
                <Link to="/dashboard" style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  padding: '14px 28px', borderRadius: '14px', fontSize: '15px', fontWeight: 800,
                  color: '#7c3aed', textDecoration: 'none', background: 'white',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                  transition: 'all 0.25s ease', fontFamily: "'Work Sans',sans-serif",
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 32px rgba(0,0,0,0.25)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'; }}
                >
                  <BarChart3 size={16} /> Aller au dashboard
                </Link>
              ) : (
                <>
                  <Link to="/register" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '8px',
                    padding: '14px 28px', borderRadius: '14px', fontSize: '15px', fontWeight: 800,
                    color: '#7c3aed', textDecoration: 'none', background: 'white',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                    transition: 'all 0.25s ease', fontFamily: "'Work Sans',sans-serif",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 32px rgba(0,0,0,0.25)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'; }}
                  >
                    Créer mon compte <ArrowRight size={16} />
                  </Link>
                  <Link to="/login" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '8px',
                    padding: '14px 24px', borderRadius: '14px', fontSize: '15px', fontWeight: 700,
                    color: 'white', textDecoration: 'none',
                    background: 'rgba(255,255,255,0.15)',
                    border: '1.5px solid rgba(255,255,255,0.3)',
                    fontFamily: "'Work Sans',sans-serif",
                    transition: 'all 0.25s ease',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                  >
                    Se connecter
                  </Link>
                </>
              )}
            </div>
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
  const { user } = useAuth();
  return (
    <footer style={{ background: '#0f172a', padding: '48px 24px 32px' }}>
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
                width: '30px', height: '30px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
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
            {[
              { label: 'Accueil', to: '/' },
              { label: 'Fonctionnalités', to: '/#fonctionnalités' },
              { label: 'Comment ça marche', to: '/comment-ca-marche' },
              user
                ? { label: 'Dashboard', to: '/dashboard' }
                : { label: 'Se connecter', to: '/login' },
            ].map(item => (
              <Link key={item.label} to={item.to} style={{
                color: '#9ca3af', fontSize: '14px', textDecoration: 'none',
                fontFamily: "'Work Sans',sans-serif", transition: 'color 0.2s',
              }}
                onMouseEnter={e => e.target.style.color = '#e5e7eb'}
                onMouseLeave={e => e.target.style.color = '#9ca3af'}
              >{item.label}</Link>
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
export default function HowItWorks() {
  return (
    <div style={{ fontFamily: "'Work Sans', sans-serif" }}>
      <Navbar />
      <Hero />
      <Steps />
      <Timeline />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}
