import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import {
  FolderOpen, Plus, Search, Archive, Trash2, MoreVertical,
  Users, X, ChevronRight, FolderX, UserCheck, AlertCircle,
} from 'lucide-react';

const V = { purple: '#7c3aed', indigo: '#4f46e5' };

const COLORS = [
  { dot: '#7c3aed', bg: '#f5f3ff', border: '#ede9fe' },
  { dot: '#0ea5e9', bg: '#f0f9ff', border: '#e0f2fe' },
  { dot: '#10b981', bg: '#ecfdf5', border: '#d1fae5' },
  { dot: '#f59e0b', bg: '#fffbeb', border: '#fef3c7' },
  { dot: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
  { dot: '#8b5cf6', bg: '#f5f3ff', border: '#ede9fe' },
];

/* ─────────────────────────────────────────
   SPINNER
───────────────────────────────────────── */
function Spinner() {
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

/* ─────────────────────────────────────────
   STAT PILL
───────────────────────────────────────── */
function StatPill({ label, value, color, bg }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      background: 'white', border: '1px solid #f0eeff',
      borderRadius: '14px', padding: '10px 18px',
      boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
    }}>
      <div style={{
        width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0,
      }} />
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#6b7280' }}>{label}</span>
      <span style={{
        fontSize: '15px', fontWeight: 900, color,
        background: bg, padding: '1px 9px', borderRadius: '100px', marginLeft: '2px',
      }}>{value}</span>
    </div>
  );
}

/* ─────────────────────────────────────────
   PROJECT CARD
───────────────────────────────────────── */
function ProjectCard({ project, index, onArchive, onDelete, isOwner }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const c = COLORS[index % COLORS.length];
  const isMemberOnly = !isOwner;

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div style={{
      background: 'white', borderRadius: '18px',
      border: '1px solid #f0eeff',
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      display: 'flex', flexDirection: 'column',
      transition: 'box-shadow 0.2s ease, transform 0.2s ease',
      overflow: 'hidden', position: 'relative',
      fontFamily: "'Work Sans',sans-serif",
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 28px rgba(124,58,237,0.10)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* Color accent top bar */}
      <div style={{ height: '4px', background: `linear-gradient(90deg,${c.dot},${c.dot}88)` }} />

      <div style={{ padding: '20px 20px 16px' }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '13px',
            background: c.bg, border: `1px solid ${c.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <FolderOpen size={20} color={c.dot} strokeWidth={2} />
          </div>

          {/* Badge membre assigné (si pas propriétaire) */}
          {isMemberOnly && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '4px 10px', borderRadius: '100px',
              background: '#f0f9ff', border: '1px solid #e0f2fe',
              fontSize: '11px', fontWeight: 700, color: '#0ea5e9',
            }}>
              <UserCheck size={11} /> Assigné
            </div>
          )}

          {isOwner && (
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: '6px', borderRadius: '8px', color: '#9ca3af',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <MoreVertical size={16} />
              </button>

              {menuOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 4px)',
                  width: '170px', background: 'white',
                  borderRadius: '12px', border: '1px solid #f0eeff',
                  boxShadow: '0 8px 28px rgba(0,0,0,0.10)',
                  overflow: 'hidden', zIndex: 20,
                  animation: 'fadeDown 0.15s ease',
                }}>
                  {project.status === 'active' && (
                    <button
                      onClick={() => { onArchive(project.id); setMenuOpen(false); }}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '9px',
                        padding: '10px 13px', background: 'none', border: 'none',
                        cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#374151',
                        transition: 'background 0.13s', fontFamily: "'Work Sans',sans-serif",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <Archive size={14} color={V.purple} /> Archiver
                    </button>
                  )}
                  <button
                    onClick={() => { onDelete(project.id); setMenuOpen(false); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: '9px',
                      padding: '10px 13px', background: 'none', border: 'none',
                      cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#ef4444',
                      transition: 'background 0.13s', fontFamily: "'Work Sans',sans-serif",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <Trash2 size={14} color="#ef4444" /> Supprimer
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Name */}
        <h3 style={{
          fontSize: '15px', fontWeight: 800, color: '#0f172a',
          marginBottom: '6px', letterSpacing: '-0.2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {project.name}
        </h3>

        {/* Description */}
        <p style={{
          fontSize: '13px', color: '#9ca3af', lineHeight: 1.55,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
          marginBottom: '16px', minHeight: '40px',
        }}>
          {project.description || 'Aucune description renseignée.'}
        </p>

        {/* Footer row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <div style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={12} color={V.purple} />
            </div>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>
              {project.members?.length ?? 0} membre{(project.members?.length ?? 0) > 1 ? 's' : ''}
            </span>
          </div>

          <span style={{
            fontSize: '11px', fontWeight: 700,
            padding: '3px 10px', borderRadius: '100px',
            color: project.status === 'archived' ? '#9ca3af' : '#10b981',
            background: project.status === 'archived' ? '#f3f4f6' : '#ecfdf5',
          }}>
            {project.status === 'archived' ? 'Archivé' : 'Actif'}
          </span>
        </div>
      </div>

      {/* CTA */}
      <Link
        to={`/projects/${project.id}`}
        style={{
          margin: '0 16px 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          padding: '9px 14px', borderRadius: '11px',
          background: c.bg, border: `1px solid ${c.border}`,
          textDecoration: 'none',
          fontSize: '13px', fontWeight: 700, color: c.dot,
          transition: 'all 0.18s ease',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = c.dot; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = c.dot; }}
        onMouseLeave={e => { e.currentTarget.style.background = c.bg; e.currentTarget.style.color = c.dot; e.currentTarget.style.borderColor = c.border; }}
      >
        Voir le projet <ChevronRight size={13} />
      </Link>
    </div>
  );
}

/* ─────────────────────────────────────────
   CREATE MODAL
───────────────────────────────────────── */
function CreateModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/projects', form);
      onCreated(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '11px 14px', borderRadius: '12px',
    border: '1px solid #e5e7eb', fontSize: '14px', fontWeight: 500,
    color: '#0f172a', outline: 'none', fontFamily: "'Work Sans',sans-serif",
    boxSizing: 'border-box', transition: 'border-color 0.15s, box-shadow 0.15s',
    background: 'white',
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 50, padding: '16px', backdropFilter: 'blur(4px)',
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'white', borderRadius: '22px',
        width: '100%', maxWidth: '460px',
        boxShadow: '0 24px 60px rgba(0,0,0,0.16)',
        animation: 'fadeDown 0.2s ease',
        overflow: 'hidden',
      }}>
        {/* Modal header */}
        <div style={{
          padding: '22px 24px 18px',
          borderBottom: '1px solid #f5f3ff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(135deg,#faf9ff,#f5f3ff)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '11px', flexShrink: 0,
              background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
            }}>
              <FolderOpen size={17} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>Nouveau projet</div>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Remplissez les informations</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '6px', borderRadius: '9px', color: '#9ca3af',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: '10px', padding: '11px 14px',
              fontSize: '13px', fontWeight: 600, color: '#ef4444',
              marginBottom: '18px',
            }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Nom du projet <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Refonte du site web"
              style={inputStyle}
              onFocus={e => { e.target.style.borderColor = V.purple; e.target.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.1)`; }}
              onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
              Description <span style={{ fontSize: '12px', fontWeight: 500, color: '#9ca3af' }}>(optionnel)</span>
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Décrivez le projet..."
              style={{ ...inputStyle, resize: 'none' }}
              onFocus={e => { e.target.style.borderColor = V.purple; e.target.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.1)`; }}
              onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1, padding: '11px', borderRadius: '12px',
                border: '1px solid #e5e7eb', background: 'white',
                fontSize: '14px', fontWeight: 700, color: '#6b7280',
                cursor: 'pointer', transition: 'all 0.15s',
                fontFamily: "'Work Sans',sans-serif",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.borderColor = '#d1d5db'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#e5e7eb'; }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 1, padding: '11px', borderRadius: '12px',
                border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '14px', fontWeight: 700, color: 'white',
                background: loading ? '#c4b5fd' : `linear-gradient(135deg,${V.purple},${V.indigo})`,
                boxShadow: loading ? 'none' : '0 4px 14px rgba(124,58,237,0.35)',
                transition: 'all 0.15s', fontFamily: "'Work Sans',sans-serif",
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              }}
            >
              {loading ? (
                <><div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', animation: 'spin 0.7s linear infinite' }} /> Création...</>
              ) : (
                <><Plus size={15} /> Créer le projet</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────── */
function ConfirmModal({ message, onConfirm, onCancel, confirmLabel = 'Confirmer' }) {
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div style={{ background: 'white', borderRadius: '18px', width: '100%', maxWidth: '380px', boxShadow: '0 24px 60px rgba(0,0,0,0.16)', padding: '24px', fontFamily: "'Work Sans',sans-serif" }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <AlertCircle size={18} color="#ef4444" />
          </div>
          <p style={{ fontSize: '14px', fontWeight: 600, color: '#374151', margin: 0, lineHeight: 1.5 }}>{message}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={{ padding: '8px 16px', borderRadius: '10px', border: '1px solid #e5e7eb', background: 'white', fontSize: '13px', fontWeight: 700, color: '#6b7280', cursor: 'pointer', fontFamily: "'Work Sans',sans-serif" }}>
            Annuler
          </button>
          <button onClick={onConfirm} style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', background: '#ef4444', fontSize: '13px', fontWeight: 700, color: 'white', cursor: 'pointer', fontFamily: "'Work Sans',sans-serif" }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ searching, assigned, onNew }) {
  const icon = assigned ? UserCheck : (searching ? FolderX : FolderOpen);
  const title = assigned
    ? 'Aucun projet assigné'
    : (searching ? 'Aucun résultat' : 'Aucun projet pour l\'instant');
  const desc = assigned
    ? 'Vous n\'avez pas encore été ajouté à un projet par quelqu\'un d\'autre.'
    : (searching ? 'Essayez un autre terme de recherche.' : 'Créez votre premier projet et commencez à collaborer.');
  const IconComp = icon;

  return (
    <div style={{
      background: 'white', borderRadius: '18px', border: '1px solid #f0eeff',
      padding: '64px 24px', textAlign: 'center',
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      fontFamily: "'Work Sans',sans-serif",
    }}>
      <div style={{
        width: '64px', height: '64px', borderRadius: '18px',
        background: assigned ? '#f0f9ff' : '#f5f3ff', margin: '0 auto 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <IconComp size={28} color={assigned ? '#7dd3fc' : '#c4b5fd'} strokeWidth={1.8} />
      </div>
      <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
        {title}
      </h3>
      <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: (!searching && !assigned) ? '20px' : 0 }}>
        {desc}
      </p>
      {!searching && !assigned && (
        <button
          onClick={onNew}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '10px 20px', borderRadius: '12px',
            border: 'none', cursor: 'pointer',
            fontSize: '14px', fontWeight: 700, color: 'white',
            background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
            boxShadow: '0 4px 14px rgba(124,58,237,0.3)',
            fontFamily: "'Work Sans',sans-serif",
          }}
        >
          <Plus size={15} /> Créer un projet
        </button>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────── */
export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | active | archived | assigned
  const [confirm, setConfirm] = useState(null); // { message, onConfirm }

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (id) => {
    try {
      await api.put(`/projects/${id}`, { status: 'archived' });
      setProjects(prev => prev.map(p => p.id === id ? { ...p, status: 'archived' } : p));
    } catch (err) { console.error(err); }
  };

  const handleDelete = (id) => {
    setConfirm({
      message: 'Supprimer ce projet ? Cette action est irréversible.',
      onConfirm: async () => {
        setConfirm(null);
        try {
          await api.delete(`/projects/${id}`);
          setProjects(prev => prev.filter(p => p.id !== id));
        } catch (err) { console.error(err); }
      },
    });
  };

  const filtered = projects.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const isOwned    = p.user_role === 'admin' || p.owner_id === user?.id;
    const matchFilter =
      filter === 'all'      ? true :
      filter === 'active'   ? p.status !== 'archived' :
      filter === 'archived' ? p.status === 'archived' :
      filter === 'assigned' ? !isOwned :
      true;
    return matchSearch && matchFilter;
  });

  const activeCount   = projects.filter(p => p.status !== 'archived').length;
  const archivedCount = projects.filter(p => p.status === 'archived').length;
  const assignedCount = projects.filter(p => p.user_role !== 'admin' && p.owner_id !== user?.id).length;

  const TAB_STYLE = (active) => ({
    padding: '7px 16px', borderRadius: '100px', border: 'none',
    fontSize: '13px', fontWeight: 700, cursor: 'pointer',
    transition: 'all 0.18s ease', fontFamily: "'Work Sans',sans-serif",
    color:      active ? 'white'    : '#6b7280',
    background: active ? `linear-gradient(135deg,${V.purple},${V.indigo})` : 'transparent',
    boxShadow:  active ? '0 3px 10px rgba(124,58,237,0.3)' : 'none',
  });

  if (loading) return <Spinner />;

  return (
    <div style={{ fontFamily: "'Work Sans',sans-serif", maxWidth: '1200px' }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '16px', marginBottom: '24px',
      }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '4px' }}>
            Mes projets
          </h1>
          <p style={{ fontSize: '14px', color: '#9ca3af', fontWeight: 500 }}>
            {projects.length} projet{projects.length > 1 ? 's' : ''} au total
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            padding: '10px 20px', borderRadius: '12px', border: 'none',
            fontSize: '14px', fontWeight: 700, color: 'white', cursor: 'pointer',
            background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
            boxShadow: '0 4px 14px rgba(124,58,237,0.3)',
            transition: 'all 0.2s ease', fontFamily: "'Work Sans',sans-serif",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(124,58,237,0.45)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.3)'; }}
        >
          <Plus size={16} /> Nouveau projet
        </button>
      </div>

      {/* ── Stats pills ── */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <StatPill label="Total"    value={projects.length} color={V.purple}  bg="#f5f3ff" />
        <StatPill label="Actifs"   value={activeCount}     color="#10b981"   bg="#ecfdf5" />
        <StatPill label="Archivés" value={archivedCount}   color="#9ca3af"   bg="#f3f4f6" />
        {assignedCount > 0 && (
          <StatPill label="Assignés" value={assignedCount} color="#0ea5e9" bg="#f0f9ff" />
        )}
      </div>

      {/* ── Search + Filter bar ── */}
      <div style={{
        display: 'flex', gap: '12px', alignItems: 'center',
        flexWrap: 'wrap', marginBottom: '24px',
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={15} color="#9ca3af" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un projet..."
            style={{
              width: '100%', padding: '11px 14px 11px 38px',
              borderRadius: '12px', border: '1px solid #e5e7eb',
              fontSize: '14px', fontWeight: 500, color: '#0f172a',
              outline: 'none', fontFamily: "'Work Sans',sans-serif",
              background: 'white', boxSizing: 'border-box',
              transition: 'border-color 0.15s, box-shadow 0.15s',
            }}
            onFocus={e => { e.target.style.borderColor = V.purple; e.target.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.1)`; }}
            onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
          />
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: '4px', background: 'white',
          border: '1px solid #f0eeff', borderRadius: '100px', padding: '4px',
        }}>
          {[
            { key: 'all',      label: 'Tous' },
            { key: 'active',   label: 'Actifs' },
            { key: 'archived', label: 'Archivés' },
            { key: 'assigned', label: 'Assignés' },
          ].map(t => (
            <button key={t.key} onClick={() => setFilter(t.key)} style={TAB_STYLE(filter === t.key)}>
              {t.label}
              {t.key === 'assigned' && assignedCount > 0 && (
                <span style={{
                  marginLeft: '5px',
                  background: filter === 'assigned' ? 'rgba(255,255,255,0.3)' : '#f0f9ff',
                  color: filter === 'assigned' ? 'white' : '#0ea5e9',
                  fontSize: '11px', fontWeight: 800,
                  padding: '1px 7px', borderRadius: '100px',
                }}>
                  {assignedCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <EmptyState
          searching={search.length > 0 || (filter !== 'all' && filter !== 'assigned')}
          assigned={filter === 'assigned'}
          onNew={() => setShowModal(true)}
        />
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap: '18px',
        }}>
          {filtered.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={i}
              onArchive={handleArchive}
              onDelete={handleDelete}
              isOwner={project.user_role === 'admin' || project.owner_id === user?.id}
            />
          ))}
        </div>
      )}

      {showModal && (
        <CreateModal
          onClose={() => setShowModal(false)}
          onCreated={(project) => {
            setProjects(prev => [project, ...prev]);
            setShowModal(false);
          }}
        />
      )}

      {confirm && (
        <ConfirmModal
          message={confirm.message}
          confirmLabel="Supprimer"
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}

      <style>{`
        @keyframes spin     { to { transform: rotate(360deg); } }
        @keyframes fadeDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
