import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import {
  Bell, CheckCheck, Trash2, BellOff,
  UserPlus, ClipboardList, RefreshCw, Info, ArrowRight,
} from 'lucide-react';

const V = { purple: '#7c3aed', indigo: '#4f46e5' };

/* ─────────────────────────────────────────
   TYPE CONFIG
───────────────────────────────────────── */
const TYPE_CFG = {
  task_assigned: {
    label: 'Tâche assignée',
    icon:  ClipboardList,
    color: '#2563eb',
    bg:    '#eff6ff',
    dot:   '#3b82f6',
  },
  project_invitation: {
    label: 'Invitation',
    icon:  UserPlus,
    color: V.purple,
    bg:    '#f5f3ff',
    dot:   V.purple,
  },
  task_updated: {
    label: 'Mise à jour',
    icon:  RefreshCw,
    color: '#d97706',
    bg:    '#fffbeb',
    dot:   '#f59e0b',
  },
};

function getTypeCfg(type) {
  return TYPE_CFG[type] ?? {
    label: 'Notification',
    icon:  Info,
    color: '#6b7280',
    bg:    '#f3f4f6',
    dot:   '#9ca3af',
  };
}

/* ─────────────────────────────────────────
   RELATIVE TIME
───────────────────────────────────────── */
function relativeTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  <  1) return 'À l\'instant';
  if (mins  < 60) return `Il y a ${mins} min`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days  <  7) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/* ─────────────────────────────────────────
   NOTIFICATION ROW
───────────────────────────────────────── */
function NotifRow({ notif, onMarkRead, onDelete }) {
  const cfg      = getTypeCfg(notif.type);
  const Icon     = cfg.icon;
  const isUnread = !notif.read_at;

  // data peut arriver comme string JSON ou comme objet selon Laravel
  const data = typeof notif.data === 'string'
    ? (() => { try { return JSON.parse(notif.data); } catch { return {}; } })()
    : (notif.data ?? {});

  const projectId = data?.project_id ?? null;

  const handleRowClick = () => {
    if (isUnread) onMarkRead(notif.id);
  };

  return (
    <div
      onClick={handleRowClick}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: '14px',
        padding: '16px 20px',
        background: isUnread ? `linear-gradient(135deg,rgba(124,58,237,0.03),rgba(79,70,229,0.02))` : 'transparent',
        borderLeft: isUnread ? `3px solid ${V.purple}` : '3px solid transparent',
        cursor: isUnread ? 'pointer' : 'default',
        transition: 'background 0.15s',
        position: 'relative',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = isUnread ? 'rgba(124,58,237,0.05)' : '#f9fafb'; }}
      onMouseLeave={e => { e.currentTarget.style.background = isUnread ? `linear-gradient(135deg,rgba(124,58,237,0.03),rgba(79,70,229,0.02))` : 'transparent'; }}
    >
      {/* Icon */}
      <div style={{
        width: '40px', height: '40px', borderRadius: '12px',
        background: cfg.bg, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginTop: '1px',
      }}>
        <Icon size={17} color={cfg.color} strokeWidth={2} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Badges row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
          <span style={{
            fontSize: '11px', fontWeight: 700,
            color: cfg.color, background: cfg.bg,
            padding: '2px 9px', borderRadius: '100px',
          }}>
            {cfg.label}
          </span>
          <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 500 }}>
            {relativeTime(notif.created_at)}
          </span>
          {isUnread && (
            <span style={{
              width: '7px', height: '7px', borderRadius: '50%',
              background: V.purple, flexShrink: 0, display: 'inline-block',
            }} />
          )}
        </div>

        {/* Message */}
        <p style={{
          fontSize: '13px', lineHeight: 1.55,
          color: isUnread ? '#0f172a' : '#6b7280',
          fontWeight: isUnread ? 600 : 500,
          margin: '0 0 10px',
        }}>
          {notif.message}
        </p>

        {/* CTA — lien vers le projet si disponible */}
        {projectId && (
          <Link
            to={`/projects/${projectId}`}
            onClick={e => {
              e.stopPropagation();
              if (isUnread) onMarkRead(notif.id);
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '5px 12px', borderRadius: '8px',
              fontSize: '12px', fontWeight: 700,
              color: cfg.color, background: cfg.bg,
              textDecoration: 'none',
              border: `1px solid ${cfg.bg}`,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = cfg.color;
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = cfg.bg;
              e.currentTarget.style.color = cfg.color;
            }}
          >
            Voir le projet <ArrowRight size={11} />
          </Link>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={e => { e.stopPropagation(); onDelete(notif.id); }}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          padding: '6px', borderRadius: '8px', color: '#d1d5db',
          flexShrink: 0, transition: 'all 0.15s',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#d1d5db'; }}
        title="Supprimer"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────── */
export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | unread

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
    } catch (err) { console.error(err); }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) { console.error(err); }
  };

  const unreadCount = notifications.filter(n => !n.read_at).length;

  const displayed = filter === 'unread'
    ? notifications.filter(n => !n.read_at)
    : notifications;

  const TAB_STYLE = (active) => ({
    padding: '7px 18px', borderRadius: '100px', border: 'none',
    fontSize: '13px', fontWeight: 700, cursor: 'pointer',
    transition: 'all 0.18s ease', fontFamily: "'Work Sans',sans-serif",
    color:      active ? 'white' : '#6b7280',
    background: active ? `linear-gradient(135deg,${V.purple},${V.indigo})` : 'transparent',
    boxShadow:  active ? '0 3px 10px rgba(124,58,237,0.3)' : 'none',
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%',
          border: '3px solid #ede9fe', borderTopColor: V.purple,
          animation: 'spin 0.75s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Work Sans',sans-serif", maxWidth: '760px' }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '16px', marginBottom: '24px',
      }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '4px' }}>
            Notifications
          </h1>
          <p style={{ fontSize: '14px', color: '#9ca3af', fontWeight: 500 }}>
            {unreadCount > 0
              ? <><span style={{ color: V.purple, fontWeight: 700 }}>{unreadCount}</span> non lue{unreadCount > 1 ? 's' : ''}</>
              : 'Tout est à jour'
            }
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              padding: '9px 18px', borderRadius: '12px',
              border: '1px solid #ede9fe', background: '#f5f3ff',
              fontSize: '13px', fontWeight: 700, color: V.purple,
              cursor: 'pointer', transition: 'all 0.18s ease',
              fontFamily: "'Work Sans',sans-serif",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = V.purple; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = V.purple; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.color = V.purple; e.currentTarget.style.borderColor = '#ede9fe'; }}
          >
            <CheckCheck size={15} /> Tout marquer comme lu
          </button>
        )}
      </div>

      {/* ── Stats pills ── */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {[
          { label: 'Total',    value: notifications.length, color: '#6b7280', bg: '#f3f4f6' },
          { label: 'Non lues', value: unreadCount,          color: V.purple,  bg: '#f5f3ff' },
          { label: 'Lues',     value: notifications.length - unreadCount, color: '#10b981', bg: '#ecfdf5' },
        ].map(s => (
          <div key={s.label} style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'white', border: '1px solid #f0eeff',
            borderRadius: '14px', padding: '9px 16px',
            boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
          }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: s.color }} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#6b7280' }}>{s.label}</span>
            <span style={{ fontSize: '14px', fontWeight: 900, color: s.color, background: s.bg, padding: '1px 9px', borderRadius: '100px' }}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div style={{
        display: 'inline-flex', gap: '4px',
        background: 'white', border: '1px solid #f0eeff',
        borderRadius: '100px', padding: '4px', marginBottom: '20px',
      }}>
        <button onClick={() => setFilter('all')}    style={TAB_STYLE(filter === 'all')}>Toutes</button>
        <button onClick={() => setFilter('unread')} style={TAB_STYLE(filter === 'unread')}>
          Non lues {unreadCount > 0 && (
            <span style={{
              marginLeft: '5px', background: filter === 'unread' ? 'rgba(255,255,255,0.3)' : '#f5f3ff',
              color: filter === 'unread' ? 'white' : V.purple,
              fontSize: '11px', fontWeight: 800,
              padding: '1px 7px', borderRadius: '100px',
            }}>
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* ── List ── */}
      {displayed.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '18px', border: '1px solid #f0eeff',
          padding: '64px 24px', textAlign: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '18px',
            background: '#f5f3ff', margin: '0 auto 16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {filter === 'unread'
              ? <CheckCheck size={28} color="#c4b5fd" strokeWidth={1.8} />
              : <BellOff size={28} color="#c4b5fd" strokeWidth={1.8} />
            }
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
            {filter === 'unread' ? 'Tout est lu !' : 'Aucune notification'}
          </h3>
          <p style={{ fontSize: '13px', color: '#9ca3af' }}>
            {filter === 'unread'
              ? 'Vous avez lu toutes vos notifications.'
              : 'Vous n\'avez aucune notification pour l\'instant.'
            }
          </p>
        </div>
      ) : (
        <div style={{
          background: 'white', borderRadius: '18px', border: '1px solid #f0eeff',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          overflow: 'hidden',
        }}>
          {/* List header */}
          <div style={{
            padding: '14px 20px', borderBottom: '1px solid #f5f3ff',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: 'linear-gradient(135deg,#faf9ff,#f5f3ff)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <div style={{
                width: '30px', height: '30px', borderRadius: '9px',
                background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Bell size={14} color="white" strokeWidth={2.2} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                {displayed.length} notification{displayed.length > 1 ? 's' : ''}
              </span>
            </div>
            {unreadCount > 0 && filter === 'all' && (
              <span style={{
                fontSize: '11px', fontWeight: 700, color: V.purple,
                background: '#f5f3ff', padding: '3px 10px', borderRadius: '100px',
              }}>
                {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Rows */}
          <div style={{ divide: 'y' }}>
            {displayed.map((notif, i) => (
              <div key={notif.id}>
                {i > 0 && <div style={{ height: '1px', background: '#f5f3ff', margin: '0 20px' }} />}
                <NotifRow
                  notif={notif}
                  onMarkRead={handleMarkRead}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
