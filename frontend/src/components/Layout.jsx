import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import {
  CheckSquare, LayoutDashboard, FolderOpen, Bell,
  User, LogOut, Menu, X, ChevronRight, Settings,
} from 'lucide-react';

const V = { purple: '#7c3aed', indigo: '#4f46e5' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    api.get('/notifications/unread-count')
      .then(res => setUnreadCount(res.data.count))
      .catch(() => {});
  }, [location.pathname]);

  /* Fermer le menu si clic extérieur */
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/projects',      icon: FolderOpen,      label: 'Projets' },
    { to: '/notifications', icon: Bell,            label: 'Notifications', badge: unreadCount },
  ];

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  /* initiales de l'utilisateur (ex: "Jean Dupont" → "JD") */
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f8f7ff', fontFamily: "'Work Sans',sans-serif" }}>

      {/* ── Overlay mobile ── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)',
            zIndex: 20, backdropFilter: 'blur(2px)',
          }}
          className="lg:hidden"
        />
      )}

      {/* ════════════════════════════════
          SIDEBAR
      ════════════════════════════════ */}
      <aside style={{
        width: '256px', flexShrink: 0,
        background: 'white',
        borderRight: '1px solid #f0eeff',
        display: 'flex', flexDirection: 'column',
        boxShadow: '3px 0 20px rgba(124,58,237,0.04)',
        zIndex: 30,
        /* Mobile: position fixe + slide */
        position: 'fixed', top: 0, left: 0, height: '100%',
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
      }}
        className="lg:static lg:translate-x-0 lg:flex"
        style2={{ /* overridden by className on lg */ }}
      >
        {/* Logo */}
        <div style={{
          padding: '24px 20px 20px',
          borderBottom: '1px solid #f5f3ff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{ position: 'relative', width: '34px', height: '34px', flexShrink: 0 }}>
              <div style={{
                position: 'absolute', inset: 0,
                background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                borderRadius: '10px', transform: 'rotate(6deg)', opacity: 0.6,
              }} />
              <div style={{
                position: 'absolute', inset: 0,
                background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                borderRadius: '10px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckSquare size={17} color="white" strokeWidth={2.5} />
              </div>
            </div>
            <span style={{ fontWeight: 800, fontSize: '18px', color: '#0f172a', letterSpacing: '-0.3px' }}>
              Task<span style={{ color: V.purple }}>Flow</span>
            </span>
          </Link>

          {/* Fermer sur mobile */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#9ca3af' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#c4b5fd', letterSpacing: '1px', textTransform: 'uppercase', padding: '6px 12px 8px' }}>
            Navigation
          </div>

          {navItems.map(({ to, icon: Icon, label, badge }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 12px', borderRadius: '12px',
                  textDecoration: 'none', position: 'relative',
                  fontSize: '14px', fontWeight: active ? 700 : 500,
                  color: active ? V.purple : '#6b7280',
                  background: active
                    ? 'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(79,70,229,0.06))'
                    : 'transparent',
                  border: active ? `1px solid rgba(124,58,237,0.12)` : '1px solid transparent',
                  transition: 'all 0.18s ease',
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.color = V.purple; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6b7280'; } }}
              >
                {/* Indicateur actif */}
                {active && (
                  <div style={{
                    position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                    width: '3px', height: '22px', borderRadius: '0 3px 3px 0',
                    background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                  }} />
                )}

                <div style={{
                  width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: active
                    ? `linear-gradient(135deg,${V.purple},${V.indigo})`
                    : '#f3f4f6',
                  transition: 'all 0.18s ease',
                }}>
                  <Icon size={15} color={active ? 'white' : '#9ca3af'} strokeWidth={2.2} />
                </div>

                <span style={{ flex: 1 }}>{label}</span>

                {badge > 0 && (
                  <span style={{
                    background: '#ef4444', color: 'white',
                    fontSize: '10px', fontWeight: 800,
                    padding: '2px 7px', borderRadius: '100px',
                    minWidth: '18px', textAlign: 'center',
                  }}>
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Section bas : profil */}
        <div style={{ padding: '12px', borderTop: '1px solid #f5f3ff' }}>
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 12px', borderRadius: '14px',
              textDecoration: 'none',
              background: isActive('/profile')
                ? 'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(79,70,229,0.06))'
                : '#fafaf9',
              border: isActive('/profile') ? `1px solid rgba(124,58,237,0.12)` : '1px solid #f3f4f6',
              transition: 'all 0.18s ease',
            }}
            onMouseEnter={e => { if (!isActive('/profile')) e.currentTarget.style.background = '#f5f3ff'; }}
            onMouseLeave={e => { if (!isActive('/profile')) e.currentTarget.style.background = '#fafaf9'; }}
          >
            {/* Avatar */}
            <div style={{
              width: '36px', height: '36px', borderRadius: '11px', flexShrink: 0,
              background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '13px', fontWeight: 800, color: 'white',
              boxShadow: '0 3px 10px rgba(124,58,237,0.3)',
            }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: '13px', fontWeight: 700,
                color: isActive('/profile') ? V.purple : '#0f172a',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {user?.name ?? 'Mon profil'}
              </div>
              <div style={{ fontSize: '11px', color: '#9ca3af', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email ?? ''}
              </div>
            </div>
            <ChevronRight size={14} color="#d1d5db" />
          </Link>
        </div>
      </aside>

      {/* ════════════════════════════════
          CONTENU PRINCIPAL
      ════════════════════════════════ */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, marginLeft: 0 }} className="lg:ml-0">

        {/* ── Header ── */}
        <header style={{
          background: 'white',
          borderBottom: '1px solid #f0eeff',
          padding: '0 24px',
          height: '64px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 1px 8px rgba(124,58,237,0.05)',
        }}>
          {/* Burger mobile */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '8px', borderRadius: '10px', color: '#6b7280',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Menu size={20} />
          </button>

          {/* Breadcrumb page courante */}
          <div className="hidden lg:flex" style={{ alignItems: 'center', gap: '8px' }}>
            <div style={{
              fontSize: '13px', fontWeight: 700, color: V.purple,
              background: '#f5f3ff', padding: '4px 12px', borderRadius: '100px',
              border: '1px solid #ede9fe',
            }}>
              {navItems.find(n => isActive(n.to))?.label ?? (isActive('/profile') ? 'Profil' : 'TaskFlow')}
            </div>
          </div>

          {/* Actions droite */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>

            {/* Cloche notifications */}
            <Link to="/notifications" style={{
              position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '38px', height: '38px', borderRadius: '11px',
              color: '#6b7280', textDecoration: 'none',
              background: 'transparent', border: '1px solid transparent',
              transition: 'all 0.18s ease',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.borderColor = '#ede9fe'; e.currentTarget.style.color = V.purple; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.color = '#6b7280'; }}
            >
              <Bell size={18} strokeWidth={2} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: '2px', right: '2px',
                  background: '#ef4444', color: 'white',
                  fontSize: '9px', fontWeight: 800,
                  minWidth: '16px', height: '16px',
                  borderRadius: '100px', textAlign: 'center',
                  lineHeight: '16px', padding: '0 3px',
                  border: '2px solid white',
                  fontFamily: "'Work Sans',sans-serif",
                }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Séparateur */}
            <div style={{ width: '1px', height: '24px', background: '#f0eeff' }} />

            {/* Menu utilisateur */}
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '9px',
                  padding: '5px 10px 5px 6px',
                  borderRadius: '12px', border: '1px solid transparent',
                  background: 'transparent', cursor: 'pointer',
                  transition: 'all 0.18s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.borderColor = '#ede9fe'; }}
                onMouseLeave={e => { if (!userMenuOpen) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; } }}
              >
                {/* Avatar */}
                <div style={{
                  width: '32px', height: '32px', borderRadius: '10px',
                  background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', fontWeight: 800, color: 'white',
                  flexShrink: 0, boxShadow: '0 3px 10px rgba(124,58,237,0.3)',
                }}>
                  {initials}
                </div>
                <div className="hidden sm:block" style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
                    {user?.name?.split(' ')[0]}
                  </div>
                  <div style={{ fontSize: '11px', color: '#9ca3af' }}>En ligne</div>
                </div>
                <div style={{
                  width: '16px', height: '16px', borderRadius: '50%',
                  background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <ChevronRight
                    size={10} color="#9ca3af"
                    style={{ transform: userMenuOpen ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                  />
                </div>
              </button>

              {/* Dropdown */}
              {userMenuOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                  width: '220px', background: 'white',
                  borderRadius: '16px', border: '1px solid #f0eeff',
                  boxShadow: '0 12px 40px rgba(124,58,237,0.12), 0 4px 12px rgba(0,0,0,0.06)',
                  overflow: 'hidden', zIndex: 50,
                  animation: 'fadeDown 0.18s ease',
                }}>
                  {/* Header dropdown */}
                  <div style={{
                    padding: '14px 16px',
                    background: 'linear-gradient(135deg,#f5f3ff,#ede9fe)',
                    borderBottom: '1px solid #f0eeff',
                    display: 'flex', alignItems: 'center', gap: '10px',
                  }}>
                    <div style={{
                      width: '38px', height: '38px', borderRadius: '11px', flexShrink: 0,
                      background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '14px', fontWeight: 800, color: 'white',
                      boxShadow: '0 3px 10px rgba(124,58,237,0.35)',
                    }}>
                      {initials}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user?.name}
                      </div>
                      <div style={{ fontSize: '11px', color: '#9ca3af', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user?.email}
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div style={{ padding: '6px' }}>
                    <DropdownItem
                      icon={User}
                      label="Mon profil"
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <DropdownItem
                      icon={Bell}
                      label="Notifications"
                      to="/notifications"
                      onClick={() => setUserMenuOpen(false)}
                      badge={unreadCount}
                    />
                    <div style={{ height: '1px', background: '#f5f3ff', margin: '4px 0' }} />
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '9px 10px', borderRadius: '10px',
                        background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: '13px', fontWeight: 600, color: '#ef4444',
                        transition: 'background 0.15s',
                        fontFamily: "'Work Sans',sans-serif",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <LogOut size={13} color="#ef4444" />
                      </div>
                      Se déconnecter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── Contenu de la page ── */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {children}
        </main>
      </div>

      <style>{`
        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (min-width: 1024px) {
          aside { position: static !important; transform: translateX(0) !important; }
        }
      `}</style>
    </div>
  );
}

/* ── Item du dropdown ── */
function DropdownItem({ icon: Icon, label, to, onClick, badge }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        padding: '9px 10px', borderRadius: '10px',
        textDecoration: 'none', color: '#374151',
        fontSize: '13px', fontWeight: 600,
        transition: 'background 0.15s',
        fontFamily: "'Work Sans',sans-serif",
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
      onMouseLeave={e => e.currentTarget.style.background = 'none'}
    >
      <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={13} color="#7c3aed" />
      </div>
      <span style={{ flex: 1 }}>{label}</span>
      {badge > 0 && (
        <span style={{ background: '#ef4444', color: 'white', fontSize: '10px', fontWeight: 800, padding: '1px 6px', borderRadius: '100px' }}>
          {badge}
        </span>
      )}
    </Link>
  );
}
