import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import {
  ArrowLeft, Plus, Users, Search, CheckCircle, Clock,
  Trash2, Edit2, X, Calendar, Flag, User, Mail,
  AlertCircle, ChevronRight, Crown, UserPlus, Zap,
  MessageSquare, Send, Archive, RotateCcw, ChevronLeft,
  TrendingUp, AlertTriangle, BarChart2,
} from 'lucide-react';
import {
  DndContext, closestCorners, DragOverlay, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const V = { purple: '#7c3aed', indigo: '#4f46e5' };

/* ══════════════════════════════════════
   COLUMN CONFIG
══════════════════════════════════════ */
const COLUMNS = [
  {
    key: 'todo',
    label: 'À faire',
    color: '#6b7280',
    bg: '#f9fafb',
    border: '#e5e7eb',
    dotBg: '#e5e7eb',
    dot: '#9ca3af',
    icon: Clock,
  },
  {
    key: 'in_progress',
    label: 'En cours',
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#dbeafe',
    dotBg: '#dbeafe',
    dot: '#3b82f6',
    icon: Zap,
  },
  {
    key: 'done',
    label: 'Terminées',
    color: '#059669',
    bg: '#ecfdf5',
    border: '#d1fae5',
    dotBg: '#d1fae5',
    dot: '#10b981',
    icon: CheckCircle,
  },
];

const PRIORITY = {
  low:    { label: 'Faible',  color: '#6b7280', bg: '#f3f4f6' },
  medium: { label: 'Moyenne', color: '#d97706', bg: '#fffbeb' },
  high:   { label: 'Haute',   color: '#dc2626', bg: '#fef2f2' },
};

/* ══════════════════════════════════════
   HELPERS
══════════════════════════════════════ */
function initials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function Avatar({ name, size = 28, radius = '9px', fontSize = '11px' }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: radius, flexShrink: 0,
      background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize, fontWeight: 800, color: 'white',
      boxShadow: '0 2px 8px rgba(124,58,237,0.25)',
    }}>
      {initials(name)}
    </div>
  );
}

/* ══════════════════════════════════════
   CONFIRM MODAL
══════════════════════════════════════ */
function ConfirmModal({ message, onConfirm, onCancel, confirmLabel = 'Confirmer', danger = true }) {
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div style={{ background: 'white', borderRadius: '18px', width: '100%', maxWidth: '380px', boxShadow: '0 24px 60px rgba(0,0,0,0.16)', animation: 'fadeDown 0.2s ease', padding: '24px', fontFamily: "'Work Sans',sans-serif" }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: danger ? '#fef2f2' : '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <AlertCircle size={18} color={danger ? '#ef4444' : '#10b981'} />
          </div>
          <p style={{ fontSize: '14px', fontWeight: 600, color: '#374151', margin: 0, lineHeight: 1.5 }}>{message}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button onClick={onCancel}
            style={{ padding: '8px 16px', borderRadius: '10px', border: '1px solid #e5e7eb', background: 'white', fontSize: '13px', fontWeight: 700, color: '#6b7280', cursor: 'pointer', fontFamily: "'Work Sans',sans-serif" }}
          >
            Annuler
          </button>
          <button onClick={onConfirm}
            style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', background: danger ? '#ef4444' : '#10b981', fontSize: '13px', fontWeight: 700, color: 'white', cursor: 'pointer', fontFamily: "'Work Sans',sans-serif" }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   TASK CARD
══════════════════════════════════════ */
function TaskCard({ task, column, onDelete, onMove, onEdit, onView, isOwner, currentUserId }) {
  const [hovered, setHovered] = useState(false);
  const pri = PRIORITY[task.priority] || PRIORITY.medium;
  const overdue = task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date();
  const isDone = task.status === 'done';

  // Un membre ne peut déplacer que sa propre tâche non terminée
  const isAssignedToMe = task.assignee?.id === currentUserId || task.assigned_to === currentUserId;
  const canMove = isOwner
    ? !isDone                              // owner peut tout bouger sauf les "done"
    : isAssignedToMe && !isDone;           // membre : seulement sa tâche, pas terminée

  // Colonnes cibles autorisées selon le rôle
  // Membre : seulement avancer (todo→in_progress, in_progress→done), jamais reculer
  const STATUS_ORDER = { todo: 0, in_progress: 1, done: 2 };
  const otherCols = COLUMNS.filter(c => {
    if (c.key === column.key) return false;
    if (!isOwner) {
      // le membre ne peut qu'avancer
      return STATUS_ORDER[c.key] > STATUS_ORDER[column.key];
    }
    return true;
  });

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onView && onView(task)}
      style={{
        background: isDone ? '#fafafa' : 'white',
        borderRadius: '14px',
        border: `1px solid ${hovered && !isDone ? column.border : '#f0eeff'}`,
        boxShadow: hovered && !isDone ? `0 6px 20px rgba(124,58,237,0.08)` : '0 1px 4px rgba(0,0,0,0.04)',
        padding: '14px', marginBottom: '10px',
        transition: 'all 0.18s ease', position: 'relative',
        fontFamily: "'Work Sans',sans-serif",
        opacity: isDone ? 0.75 : 1,
        cursor: 'pointer',
      }}
    >
      {/* Top row: title + actions (owner uniquement) */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            fontSize: '13px', fontWeight: 700,
            color: isDone ? '#9ca3af' : '#0f172a',
            textDecoration: isDone ? 'line-through' : 'none',
            lineHeight: 1.4, marginBottom: task.description ? '5px' : 0,
          }}>
            {task.title}
          </p>
          {task.description && (
            <p style={{
              fontSize: '12px', color: '#9ca3af', lineHeight: 1.5,
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}>
              {task.description}
            </p>
          )}
        </div>

        {/* Modifier / Supprimer — propriétaire seulement, tâche non terminée */}
        {isOwner && !isDone && (
          <div style={{
            display: 'flex', gap: '2px', flexShrink: 0,
            opacity: hovered ? 1 : 0, transition: 'opacity 0.15s',
          }}>
            <button
              onClick={e => { e.stopPropagation(); onEdit(task); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '6px', color: '#9ca3af', transition: 'all 0.13s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.color = V.purple; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#9ca3af'; }}
            >
              <Edit2 size={12} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); onDelete(task.id); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '6px', color: '#9ca3af', transition: 'all 0.13s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#9ca3af'; }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}
      </div>

      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
        <span style={{
          fontSize: '10px', fontWeight: 700,
          color: pri.color, background: pri.bg,
          padding: '2px 8px', borderRadius: '100px',
          display: 'flex', alignItems: 'center', gap: '3px',
        }}>
          <Flag size={9} strokeWidth={2.5} /> {pri.label}
        </span>
        {task.due_date && (
          <span style={{
            fontSize: '10px', fontWeight: 600,
            color: overdue ? '#ef4444' : '#9ca3af',
            display: 'flex', alignItems: 'center', gap: '3px',
          }}>
            <Calendar size={9} />
            {new Date(task.due_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            {overdue && ' · Retard'}
          </span>
        )}
      </div>

      {/* Assignee */}
      {task.assignee && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '10px' }}>
          <Avatar name={task.assignee.name} size={22} radius="7px" fontSize="9px" />
          <span style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280' }}>{task.assignee.name}</span>
        </div>
      )}

      {/* Badge "Terminée" si done */}
      {isDone && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', paddingTop: '10px', borderTop: '1px solid #f0fdf4' }}>
          <CheckCircle size={13} color="#10b981" />
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#10b981' }}>Tâche terminée</span>
        </div>
      )}

      {/* Boutons de déplacement — selon les droits */}
      {canMove && otherCols.length > 0 && (
        <div style={{ display: 'flex', gap: '4px', paddingTop: '10px', borderTop: '1px solid #f5f3ff' }}>
          {otherCols.map(c => (
            <button
              key={c.key}
              onClick={e => { e.stopPropagation(); onMove(task, c.key); }}
              style={{
                flex: 1, padding: '5px 4px', borderRadius: '8px', border: 'none',
                fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                color: c.color, background: c.bg, transition: 'all 0.15s',
                fontFamily: "'Work Sans',sans-serif",
              }}
              onMouseEnter={e => { e.currentTarget.style.opacity = '0.75'; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
            >
              → {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Sortable wrapper pour DnD ── */
function SortableTaskCard(props) {
  const { task, isOwner } = props;
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({
    id: task.id,
    disabled: !isOwner || task.status === 'done',
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    cursor: isOwner && task.status !== 'done' ? 'grab' : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard {...props} />
    </div>
  );
}

/* ══════════════════════════════════════
   KANBAN COLUMN
══════════════════════════════════════ */
function KanbanColumn({ column, tasks, onDelete, onMove, onEdit, onView, onAddTask, isOwner, currentUserId }) {
  const Icon = column.icon;
  const taskIds = tasks.map(t => t.id);
  const overdueCount = column.key !== 'done'
    ? tasks.filter(t => t.due_date && new Date(t.due_date) < new Date()).length
    : 0;
  return (
    <div style={{
      background: column.bg, borderRadius: '18px',
      border: `1px solid ${column.border}`,
      padding: '16px', display: 'flex', flexDirection: 'column',
      minHeight: '200px',
      fontFamily: "'Work Sans',sans-serif",
    }}>
      {/* Column header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '8px',
          background: 'white', border: `1px solid ${column.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Icon size={13} color={column.color} strokeWidth={2.2} />
        </div>
        <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', flex: 1 }}>
          {column.label}
        </span>
        {overdueCount > 0 && (
          <span style={{
            fontSize: '10px', fontWeight: 800,
            color: '#dc2626', background: '#fef2f2',
            border: '1px solid #fecaca',
            padding: '2px 7px', borderRadius: '100px',
            display: 'flex', alignItems: 'center', gap: '3px',
          }}>
            <AlertTriangle size={9} /> {overdueCount}
          </span>
        )}
        <span style={{
          fontSize: '11px', fontWeight: 800,
          color: column.color, background: 'white',
          border: `1px solid ${column.border}`,
          padding: '2px 9px', borderRadius: '100px',
        }}>
          {tasks.length}
        </span>
      </div>

      {/* Cards */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div style={{ flex: 1 }}>
          {tasks.map(task => (
            <SortableTaskCard
              key={task.id}
              task={task}
              column={column}
              onDelete={onDelete}
              onMove={onMove}
              onEdit={onEdit}
              onView={onView}
              isOwner={isOwner}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      </SortableContext>

      {/* Bouton Ajouter — propriétaire, colonne "À faire" uniquement */}
      {isOwner && column.key === 'todo' && (
        <button
          onClick={() => onAddTask(column.key)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            padding: '9px', borderRadius: '10px', border: `1px dashed ${column.border}`,
            background: 'transparent', cursor: 'pointer',
            fontSize: '12px', fontWeight: 700, color: column.color,
            transition: 'all 0.15s', marginTop: '4px',
            fontFamily: "'Work Sans',sans-serif",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'white'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          <Plus size={13} /> Ajouter
        </button>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   TASK MODAL
══════════════════════════════════════ */
function TaskModal({ projectId, project, editingTask, defaultStatus = 'todo', onClose, onSaved }) {
  const [form, setForm] = useState({
    title:       editingTask?.title       || '',
    description: editingTask?.description || '',
    due_date:    editingTask?.due_date    || '',
    priority:    editingTask?.priority    || 'medium',
    assigned_to: editingTask?.assigned_to || '',
    status:      editingTask?.status      || defaultStatus,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const members = [
    { id: project.owner?.id, name: project.owner?.name },
    ...(project.members || []).map(m => ({ id: m.id, name: m.name })),
  ].filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = { ...form, assigned_to: form.assigned_to || null };
      const res = editingTask
        ? await api.put(`/projects/${projectId}/tasks/${editingTask.id}`, payload)
        : await api.post(`/projects/${projectId}/tasks`, payload);
      onSaved(res.data, !!editingTask);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '10px 13px', borderRadius: '11px',
    border: '1px solid #e5e7eb', fontSize: '13px', fontWeight: 500,
    color: '#0f172a', outline: 'none', background: 'white',
    fontFamily: "'Work Sans',sans-serif", boxSizing: 'border-box',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  };
  const focusCss = (e) => { e.target.style.borderColor = V.purple; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)'; };
  const blurCss  = (e) => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; };

  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '5px' };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 50, padding: '16px', backdropFilter: 'blur(4px)',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'white', borderRadius: '22px',
        width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 24px 60px rgba(0,0,0,0.16)',
        animation: 'fadeDown 0.2s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px', borderBottom: '1px solid #f5f3ff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(135deg,#faf9ff,#f5f3ff)',
          position: 'sticky', top: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 3px 10px rgba(124,58,237,0.3)',
            }}>
              {editingTask ? <Edit2 size={15} color="white" /> : <Plus size={15} color="white" />}
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                {editingTask ? 'Modifier la tâche' : 'Nouvelle tâche'}
              </div>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>{project.name}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '9px', color: '#9ca3af', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '22px 24px' }}>
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 13px', borderRadius: '10px', marginBottom: '16px',
              background: '#fef2f2', border: '1px solid #fecaca',
              fontSize: '13px', fontWeight: 600, color: '#dc2626',
            }}>
              <AlertCircle size={14} /> {error}
            </div>
          )}

          {/* Title */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Titre <span style={{ color: '#ef4444' }}>*</span></label>
            <input type="text" required value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Nom de la tâche"
              style={inputStyle} onFocus={focusCss} onBlur={blurCss}
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Description <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 500 }}>(optionnel)</span></label>
            <textarea value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={2} placeholder="Décrivez la tâche..."
              style={{ ...inputStyle, resize: 'none' }} onFocus={focusCss} onBlur={blurCss}
            />
          </div>

          {/* Row: date + priority */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
            <div>
              <label style={labelStyle}>Date d'échéance</label>
              <input type="date" value={form.due_date}
                onChange={e => setForm({ ...form, due_date: e.target.value })}
                style={inputStyle} onFocus={focusCss} onBlur={blurCss}
              />
            </div>
            <div>
              <label style={labelStyle}>Priorité</label>
              <select value={form.priority}
                onChange={e => setForm({ ...form, priority: e.target.value })}
                style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focusCss} onBlur={blurCss}
              >
                <option value="low">Faible</option>
                <option value="medium">Moyenne</option>
                <option value="high">Haute</option>
              </select>
            </div>
          </div>

          {/* Row: status + assign */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '22px' }}>
            <div>
              <label style={labelStyle}>Statut</label>
              <select value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
                style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focusCss} onBlur={blurCss}
              >
                <option value="todo">À faire</option>
                <option value="in_progress">En cours</option>
                <option value="done">Terminée</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Assigner à</label>
              <select value={form.assigned_to}
                onChange={e => setForm({ ...form, assigned_to: e.target.value })}
                style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focusCss} onBlur={blurCss}
              >
                <option value="">Non assignée</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" onClick={onClose}
              style={{
                flex: 1, padding: '10px', borderRadius: '11px',
                border: '1px solid #e5e7eb', background: 'white',
                fontSize: '13px', fontWeight: 700, color: '#6b7280',
                cursor: 'pointer', fontFamily: "'Work Sans',sans-serif", transition: 'all 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
              onMouseLeave={e => e.currentTarget.style.background = 'white'}
            >
              Annuler
            </button>
            <button type="submit" disabled={loading}
              style={{
                flex: 1, padding: '10px', borderRadius: '11px', border: 'none',
                fontSize: '13px', fontWeight: 700, color: 'white',
                cursor: loading ? 'not-allowed' : 'pointer',
                background: loading ? '#c4b5fd' : `linear-gradient(135deg,${V.purple},${V.indigo})`,
                boxShadow: loading ? 'none' : '0 4px 14px rgba(124,58,237,0.3)',
                fontFamily: "'Work Sans',sans-serif", transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
              }}
            >
              {loading
                ? <><div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', animation: 'spin 0.7s linear infinite' }} /> Sauvegarde...</>
                : editingTask ? 'Modifier' : 'Créer la tâche'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   MEMBERS MODAL
══════════════════════════════════════ */
function MembersModal({ project, isOwner, onClose, onUpdated }) {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg]         = useState(null);    // { type, text }
  const [confirm, setConfirm] = useState(null);    // { userId }

  const allMembers = [
    { ...project.owner, role: 'owner' },
    ...(project.members || []).map(m => ({ ...m, role: m.pivot?.role || 'member' })),
  ];

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await api.post(`/projects/${project.id}/members`, { email });
      setMsg({ type: 'success', text: 'Membre ajouté avec succès.' });
      setEmail('');
      onUpdated();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Erreur lors de l\'ajout.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = (userId) => {
    setConfirm({ userId });
  };

  const confirmRemove = async () => {
    const userId = confirm.userId;
    setConfirm(null);
    try {
      await api.delete(`/projects/${project.id}/members/${userId}`);
      onUpdated();
    } catch (err) { console.error(err); }
  };

  const ROLE_CFG = {
    owner:  { label: 'Propriétaire', color: V.purple,  bg: '#f5f3ff', icon: Crown },
    admin:  { label: 'Admin',        color: '#0ea5e9', bg: '#f0f9ff', icon: User  },
    member: { label: 'Membre',       color: '#6b7280', bg: '#f3f4f6', icon: User  },
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'white', borderRadius: '22px', width: '100%', maxWidth: '440px',
        boxShadow: '0 24px 60px rgba(0,0,0,0.16)', animation: 'fadeDown 0.2s ease',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px', borderBottom: '1px solid #f5f3ff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(135deg,#faf9ff,#f5f3ff)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 3px 10px rgba(124,58,237,0.3)',
            }}>
              <Users size={16} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>Membres</div>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>{allMembers.length} personne{allMembers.length > 1 ? 's' : ''}</div>
            </div>
          </div>
          <button onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '9px', color: '#9ca3af', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '20px 24px' }}>
          {/* Members list */}
          <div style={{ maxHeight: '220px', overflowY: 'auto', marginBottom: '20px' }}>
            {allMembers.map(member => {
              const rcfg = ROLE_CFG[member.role] || ROLE_CFG.member;
              const RoleIcon = rcfg.icon;
              return (
                <div key={member.id} style={{
                  display: 'flex', alignItems: 'center', gap: '11px',
                  padding: '10px', borderRadius: '12px', marginBottom: '4px',
                  transition: 'background 0.13s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <Avatar name={member.name} size={36} radius="11px" fontSize="13px" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {member.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#9ca3af', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {member.email}
                    </div>
                  </div>
                  <span style={{
                    fontSize: '10px', fontWeight: 700, flexShrink: 0,
                    color: rcfg.color, background: rcfg.bg,
                    padding: '3px 9px', borderRadius: '100px',
                    display: 'flex', alignItems: 'center', gap: '4px',
                  }}>
                    <RoleIcon size={9} /> {rcfg.label}
                  </span>
                  {isOwner && member.role !== 'owner' && (
                    <button onClick={() => handleRemove(member.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '6px', color: '#d1d5db', flexShrink: 0, transition: 'all 0.13s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#d1d5db'; }}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Invite form */}
          {isOwner && (
            <div style={{ borderTop: '1px solid #f5f3ff', paddingTop: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <div style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserPlus size={13} color={V.purple} />
                </div>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>Inviter un membre</span>
              </div>

              {msg && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '9px 12px', borderRadius: '10px', marginBottom: '12px',
                  background: msg.type === 'success' ? '#ecfdf5' : '#fef2f2',
                  border: `1px solid ${msg.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
                  fontSize: '12px', fontWeight: 600,
                  color: msg.type === 'success' ? '#059669' : '#dc2626',
                }}>
                  {msg.type === 'success' ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
                  {msg.text}
                </div>
              )}

              <form onSubmit={handleAdd} style={{ display: 'flex', gap: '8px' }}>
                <div style={{
                  flex: 1, display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '9px 12px', borderRadius: '11px', border: '1px solid #e5e7eb',
                  background: 'white', transition: 'all 0.15s',
                }}>
                  <Mail size={13} color="#9ca3af" style={{ flexShrink: 0 }} />
                  <input
                    type="email" required value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="email@exemple.com"
                    onFocus={e => { e.target.parentElement.style.borderColor = V.purple; e.target.parentElement.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)'; }}
                    onBlur={e => { e.target.parentElement.style.borderColor = '#e5e7eb'; e.target.parentElement.style.boxShadow = 'none'; }}
                    style={{ flex: 1, border: 'none', outline: 'none', fontSize: '13px', color: '#0f172a', background: 'transparent', fontFamily: "'Work Sans',sans-serif" }}
                  />
                </div>
                <button type="submit" disabled={loading}
                  style={{
                    padding: '9px 18px', borderRadius: '11px', border: 'none',
                    fontSize: '13px', fontWeight: 700, color: 'white', cursor: loading ? 'not-allowed' : 'pointer',
                    background: loading ? '#c4b5fd' : `linear-gradient(135deg,${V.purple},${V.indigo})`,
                    boxShadow: loading ? 'none' : '0 3px 10px rgba(124,58,237,0.3)',
                    fontFamily: "'Work Sans',sans-serif", transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0,
                  }}
                >
                  {loading
                    ? <div style={{ width: '13px', height: '13px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', animation: 'spin 0.7s linear infinite' }} />
                    : <><UserPlus size={13} /> Ajouter</>
                  }
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
      {confirm && (
        <ConfirmModal
          message="Retirer ce membre du projet ?"
          confirmLabel="Retirer"
          onConfirm={confirmRemove}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   TASK DETAIL MODAL (sous-tâches + commentaires)
══════════════════════════════════════ */
function TaskDetailModal({ task, projectId, project, isOwner, currentUserId, onClose, onEdit }) {
  const { user } = useAuth();
  const [subtasks,  setSubtasks]  = useState([]);
  const [comments,  setComments]  = useState([]);
  const [loadSub,   setLoadSub]   = useState(true);
  const [loadCom,   setLoadCom]   = useState(true);
  const [newSubtask,  setNewSubtask]  = useState('');
  const [newComment,  setNewComment]  = useState('');
  const [savingSub,   setSavingSub]   = useState(false);
  const [savingCom,   setSavingCom]   = useState(false);

  const pri = PRIORITY[task.priority] || PRIORITY.medium;
  const isDone = task.status === 'done';

  useEffect(() => {
    api.get(`/projects/${projectId}/tasks/${task.id}/subtasks`)
      .then(r => setSubtasks(r.data)).catch(() => {}).finally(() => setLoadSub(false));
    api.get(`/projects/${projectId}/tasks/${task.id}/comments`)
      .then(r => setComments(r.data)).catch(() => {}).finally(() => setLoadCom(false));
  }, [task.id, projectId]);

  const doneCount = subtasks.filter(s => s.completed).length;
  const subPct    = subtasks.length > 0 ? Math.round((doneCount / subtasks.length) * 100) : 0;

  const toggleSubtask = async (sub) => {
    const updated = { completed: !sub.completed };
    const res = await api.patch(`/projects/${projectId}/tasks/${task.id}/subtasks/${sub.id}`, updated).catch(() => null);
    if (res) setSubtasks(prev => prev.map(s => s.id === sub.id ? res.data : s));
  };

  const addSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setSavingSub(true);
    const res = await api.post(`/projects/${projectId}/tasks/${task.id}/subtasks`, { title: newSubtask.trim() }).catch(() => null);
    if (res) { setSubtasks(prev => [...prev, res.data]); setNewSubtask(''); }
    setSavingSub(false);
  };

  const deleteSubtask = async (subId) => {
    await api.delete(`/projects/${projectId}/tasks/${task.id}/subtasks/${subId}`).catch(() => {});
    setSubtasks(prev => prev.filter(s => s.id !== subId));
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSavingCom(true);
    const res = await api.post(`/projects/${projectId}/tasks/${task.id}/comments`, { content: newComment.trim() }).catch(() => null);
    if (res) { setComments(prev => [res.data, ...prev]); setNewComment(''); }
    setSavingCom(false);
  };

  const deleteComment = async (comId) => {
    await api.delete(`/projects/${projectId}/tasks/${task.id}/comments/${comId}`).catch(() => {});
    setComments(prev => prev.filter(c => c.id !== comId));
  };

  const inputStyle = {
    flex: 1, border: 'none', outline: 'none', fontSize: '13px',
    color: '#0f172a', background: 'transparent',
    fontFamily: "'Work Sans',sans-serif",
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60, padding: '16px', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'white', borderRadius: '22px',
        width: '100%', maxWidth: '760px', maxHeight: '90vh',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
        animation: 'fadeDown 0.2s ease', overflow: 'hidden',
      }}>
        {/* ── Header ── */}
        <div style={{
          padding: '18px 24px', borderBottom: '1px solid #f5f3ff',
          background: 'linear-gradient(135deg,#faf9ff,#f5f3ff)',
          display: 'flex', alignItems: 'flex-start', gap: '12px',
          flexShrink: 0,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: pri.color, background: pri.bg, padding: '2px 8px', borderRadius: '100px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Flag size={9} strokeWidth={2.5} /> {pri.label}
              </span>
              {task.due_date && (
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={10} />
                  {new Date(task.due_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              )}
              {isDone && (
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '2px 8px', borderRadius: '100px' }}>
                  ✓ Terminée
                </span>
              )}
            </div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.3px', margin: 0, lineHeight: 1.3, textDecoration: isDone ? 'line-through' : 'none', color: isDone ? '#9ca3af' : '#0f172a' }}>
              {task.title}
            </h2>
            {task.description && (
              <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '6px', lineHeight: 1.6 }}>
                {task.description}
              </p>
            )}
            {task.assignee && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                <Avatar name={task.assignee.name} size={20} radius="6px" fontSize="8px" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#9ca3af' }}>{task.assignee.name}</span>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
            {isOwner && !isDone && (
              <button
                onClick={() => { onClose(); onEdit(task); }}
                style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 13px', borderRadius: '9px', background: '#f5f3ff', border: '1px solid #ede9fe', color: V.purple, fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Work Sans',sans-serif" }}
              >
                <Edit2 size={12} /> Modifier
              </button>
            )}
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '9px', color: '#9ca3af' }}
              onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ── Body (scrollable, 2 cols) ── */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0' }}>

          {/* ── Sous-tâches ── */}
          <div style={{ padding: '20px 20px 20px 24px', borderRight: '1px solid #f5f3ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle size={14} color={V.purple} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', fontFamily: "'Work Sans',sans-serif" }}>Sous-tâches</span>
              {subtasks.length > 0 && (
                <span style={{ fontSize: '11px', fontWeight: 700, color: V.purple, background: '#f5f3ff', padding: '2px 8px', borderRadius: '100px', marginLeft: 'auto' }}>
                  {doneCount}/{subtasks.length} · {subPct}%
                </span>
              )}
            </div>

            {/* Progress bar */}
            {subtasks.length > 0 && (
              <div style={{ height: '4px', borderRadius: '2px', background: '#f3f4f6', marginBottom: '12px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${subPct}%`, background: `linear-gradient(90deg,${V.purple},${V.indigo})`, borderRadius: '2px', transition: 'width 0.3s' }} />
              </div>
            )}

            {/* List */}
            {loadSub ? (
              <div style={{ padding: '12px 0', textAlign: 'center' }}>
                <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: `2px solid #ede9fe`, borderTopColor: V.purple, animation: 'spin 0.75s linear infinite', margin: '0 auto' }} />
              </div>
            ) : subtasks.length === 0 ? (
              <p style={{ fontSize: '12px', color: '#9ca3af', fontStyle: 'italic', fontFamily: "'Work Sans',sans-serif" }}>Aucune sous-tâche.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
                {subtasks.map(sub => (
                  <SubtaskRow key={sub.id} sub={sub} onToggle={toggleSubtask} onDelete={deleteSubtask} />
                ))}
              </div>
            )}

            {/* Add subtask form */}
            <form onSubmit={addSubtask} style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '7px 11px', borderRadius: '9px', border: '1px solid #e5e7eb', background: 'white', transition: 'all 0.15s' }}>
                <input
                  value={newSubtask}
                  onChange={e => setNewSubtask(e.target.value)}
                  placeholder="Ajouter une sous-tâche..."
                  style={inputStyle}
                  onFocus={e => { e.target.parentElement.style.borderColor = V.purple; e.target.parentElement.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)'; }}
                  onBlur={e => { e.target.parentElement.style.borderColor = '#e5e7eb'; e.target.parentElement.style.boxShadow = 'none'; }}
                />
              </div>
              <button type="submit" disabled={savingSub || !newSubtask.trim()}
                style={{ padding: '7px 12px', borderRadius: '9px', border: 'none', background: newSubtask.trim() ? `linear-gradient(135deg,${V.purple},${V.indigo})` : '#f3f4f6', color: newSubtask.trim() ? 'white' : '#9ca3af', cursor: newSubtask.trim() ? 'pointer' : 'default', fontSize: '12px', fontFamily: "'Work Sans',sans-serif", display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, transition: 'all 0.15s' }}
              >
                <Plus size={13} />
              </button>
            </form>
          </div>

          {/* ── Commentaires ── */}
          <div style={{ padding: '20px 24px 20px 20px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MessageSquare size={14} color="#0ea5e9" />
              </div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', fontFamily: "'Work Sans',sans-serif" }}>Commentaires</span>
              {comments.length > 0 && (
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0ea5e9', background: '#f0f9ff', padding: '2px 8px', borderRadius: '100px', marginLeft: 'auto' }}>
                  {comments.length}
                </span>
              )}
            </div>

            {/* Comments list */}
            <div style={{ flex: 1, overflow: 'auto', maxHeight: '260px', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              {loadCom ? (
                <div style={{ textAlign: 'center', padding: '12px' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: `2px solid #ede9fe`, borderTopColor: V.purple, animation: 'spin 0.75s linear infinite', margin: '0 auto' }} />
                </div>
              ) : comments.length === 0 ? (
                <p style={{ fontSize: '12px', color: '#9ca3af', fontStyle: 'italic', fontFamily: "'Work Sans',sans-serif" }}>Aucun commentaire. Soyez le premier !</p>
              ) : (
                comments.map(com => (
                  <CommentRow
                    key={com.id}
                    comment={com}
                    canDelete={com.user_id === user?.id || isOwner}
                    onDelete={deleteComment}
                  />
                ))
              )}
            </div>

            {/* Add comment form */}
            <form onSubmit={addComment} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '10px 12px', borderRadius: '11px', border: '1px solid #e5e7eb', background: 'white', gap: '8px', transition: 'all 0.15s' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '7px', background: `linear-gradient(135deg,${V.purple},${V.indigo})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 800, color: 'white', flexShrink: 0, marginTop: '1px' }}>
                  {user?.name?.[0]?.toUpperCase() ?? '?'}
                </div>
                <textarea
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Écrire un commentaire..."
                  rows={2}
                  style={{ ...inputStyle, resize: 'none', flex: 1 }}
                  onFocus={e => { e.target.closest('div').style.borderColor = V.purple; e.target.closest('div').style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)'; }}
                  onBlur={e => { e.target.closest('div').style.borderColor = '#e5e7eb'; e.target.closest('div').style.boxShadow = 'none'; }}
                  onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) addComment(e); }}
                />
              </div>
              <button type="submit" disabled={savingCom || !newComment.trim()}
                style={{
                  alignSelf: 'flex-end', display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '7px 14px', borderRadius: '9px', border: 'none',
                  background: newComment.trim() ? `linear-gradient(135deg,${V.purple},${V.indigo})` : '#f3f4f6',
                  color: newComment.trim() ? 'white' : '#9ca3af',
                  cursor: newComment.trim() ? 'pointer' : 'default',
                  fontSize: '12px', fontWeight: 700, fontFamily: "'Work Sans',sans-serif",
                  transition: 'all 0.15s',
                }}
              >
                <Send size={12} /> Envoyer
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Ligne de sous-tâche ── */
function SubtaskRow({ sub, onToggle, onDelete }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '6px 8px', borderRadius: '9px', background: hovered ? '#fafafa' : 'transparent', transition: 'background 0.15s' }}
    >
      <button
        onClick={() => onToggle(sub)}
        style={{
          width: '18px', height: '18px', borderRadius: '5px', flexShrink: 0, cursor: 'pointer',
          background: sub.completed ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'white',
          border: `1.5px solid ${sub.completed ? '#7c3aed' : '#d1d5db'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s',
        }}
      >
        {sub.completed && <CheckCircle size={11} color="white" strokeWidth={2.5} style={{ display: 'block' }} />}
      </button>
      <span style={{
        flex: 1, fontSize: '13px', fontWeight: 500, fontFamily: "'Work Sans',sans-serif",
        color: sub.completed ? '#9ca3af' : '#374151',
        textDecoration: sub.completed ? 'line-through' : 'none',
        transition: 'all 0.2s',
      }}>
        {sub.title}
      </span>
      {hovered && (
        <button onClick={() => onDelete(sub.id)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', borderRadius: '4px', color: '#d1d5db', display: 'flex', transition: 'all 0.13s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#d1d5db'; }}
        >
          <Trash2 size={12} />
        </button>
      )}
    </div>
  );
}

/* ── Ligne de commentaire ── */
function CommentRow({ comment, canDelete, onDelete }) {
  const [hovered, setHovered] = useState(false);
  const authorName = comment.author?.name ?? 'Inconnu';
  const createdAt = comment.created_at
    ? new Date(comment.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', gap: '9px', padding: '10px', borderRadius: '11px', background: hovered ? '#fafafa' : 'white', border: '1px solid #f3f4f6', transition: 'background 0.15s' }}
    >
      <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 800, color: 'white', flexShrink: 0 }}>
        {authorName[0].toUpperCase()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', fontFamily: "'Work Sans',sans-serif" }}>{authorName}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '10px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>{createdAt}</span>
            {canDelete && hovered && (
              <button onClick={() => onDelete(comment.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', borderRadius: '4px', color: '#d1d5db', display: 'flex', transition: 'all 0.13s' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#d1d5db'; }}
              >
                <Trash2 size={11} />
              </button>
            )}
          </div>
        </div>
        <p style={{ fontSize: '13px', color: '#374151', lineHeight: 1.55, margin: 0, fontFamily: "'Work Sans',sans-serif", whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {comment.content}
        </p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   STATS PANEL
══════════════════════════════════════ */
function StatsPanel({ tasks, project, open, onToggle }) {
  const now = new Date();

  /* ── 1. Activité de la semaine (tâches terminées par jour) ── */
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    return d;
  });
  const dayLabels = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const doneTasks = tasks.filter(t => t.status === 'done');
  const activityCounts = days.map(d => {
    const ds = d.toDateString();
    return doneTasks.filter(t => {
      const td = t.updated_at ? new Date(t.updated_at) : null;
      return td && td.toDateString() === ds;
    }).length;
  });
  const maxActivity = Math.max(...activityCounts, 1);

  /* ── 2. Rapport par membre ── */
  const allMembers = [
    { id: project.owner?.id, name: project.owner?.name },
    ...(project.members || []).map(m => ({ id: m.id, name: m.name })),
  ].filter(Boolean);

  const memberStats = allMembers.map(m => {
    const assigned = tasks.filter(t => {
      // Normalisation : comparaison stricte en Number
      return (t.assignee?.id ?? t.assigned_to) === m.id;
    });
    return {
      ...m,
      done: assigned.filter(t => t.status === 'done').length,
      inProgress: assigned.filter(t => t.status === 'in_progress').length,
      todo: assigned.filter(t => t.status === 'todo').length,
      total: assigned.length,
    };
  }).filter(m => m.total > 0);

  /* ── 3. Tâches en retard ── */
  const overdueTasks = tasks.filter(t =>
    t.due_date && t.status !== 'done' && new Date(t.due_date) < now
  ).sort((a, b) => new Date(a.due_date) - new Date(b.due_date));

  const daysDiff = (d) => Math.floor((now - new Date(d)) / 86400000);

  return (
    <div style={{
      background: 'white', borderRadius: '16px', border: '1px solid #f0eeff',
      marginBottom: '18px', overflow: 'hidden',
      fontFamily: "'Work Sans',sans-serif",
    }}>
      {/* Toggle header */}
      <button
        onClick={onToggle}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
          padding: '14px 18px', background: 'none', border: 'none', cursor: 'pointer',
          borderBottom: open ? '1px solid #f0eeff' : 'none',
          transition: 'background 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#faf9ff'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}
      >
        <div style={{
          width: '28px', height: '28px', borderRadius: '8px',
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <TrendingUp size={13} color="white" />
        </div>
        <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', flex: 1, textAlign: 'left' }}>
          Statistiques du projet
        </span>
        {overdueTasks.length > 0 && (
          <span style={{
            fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '100px',
            background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca',
            display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            <AlertTriangle size={9} /> {overdueTasks.length} en retard
          </span>
        )}
        <ChevronLeft size={15} color="#9ca3af" style={{ transform: open ? 'rotate(-90deg)' : 'rotate(90deg)', transition: 'transform 0.2s', flexShrink: 0 }} />
      </button>

      {open && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0' }}>

          {/* ── Activité semaine ── */}
          <div style={{ padding: '16px 18px', borderRight: '1px solid #f5f3ff' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BarChart2 size={13} color="#7c3aed" /> Activité (7 derniers jours)
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '64px' }}>
              {activityCounts.map((count, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{
                    width: '100%', borderRadius: '4px 4px 0 0',
                    background: count > 0 ? 'linear-gradient(to top,#7c3aed,#a78bfa)' : '#f3f4f6',
                    height: `${Math.max(4, (count / maxActivity) * 100)}%`,
                    transition: 'height 0.3s',
                    minHeight: '4px',
                  }} />
                  <span style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600 }}>
                    {dayLabels[days[i].getDay()]}
                  </span>
                </div>
              ))}
            </div>
            {doneTasks.length === 0 && (
              <p style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic', marginTop: '6px' }}>
                Aucune tâche terminée cette semaine.
              </p>
            )}
          </div>

          {/* ── Rapport membres ── */}
          {memberStats.length > 0 && (
            <div style={{ padding: '16px 18px', borderRight: '1px solid #f5f3ff' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Users size={13} color="#7c3aed" /> Rapport par membre
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {memberStats.map(m => (
                  <div key={m.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>{m.name?.split(' ')[0]}</span>
                      <span style={{ fontSize: '11px', color: '#9ca3af' }}>{m.done}/{m.total}</span>
                    </div>
                    <div style={{ display: 'flex', height: '6px', borderRadius: '100px', overflow: 'hidden', background: '#f3f4f6' }}>
                      {m.done > 0 && <div style={{ flex: m.done, background: '#10b981' }} />}
                      {m.inProgress > 0 && <div style={{ flex: m.inProgress, background: '#3b82f6' }} />}
                      {m.todo > 0 && <div style={{ flex: m.todo, background: '#e5e7eb' }} />}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                {[['#10b981','Terminées'],['#3b82f6','En cours'],['#e5e7eb','À faire']].map(([c,l]) => (
                  <span key={l} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#9ca3af', fontWeight: 600 }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: c }} /> {l}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ── Tâches en retard ── */}
          <div style={{ padding: '16px 18px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={13} color="#dc2626" /> Tâches en retard
            </div>
            {overdueTasks.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 12px', borderRadius: '10px', background: '#ecfdf5', border: '1px solid #bbf7d0' }}>
                <CheckCircle size={13} color="#10b981" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#059669' }}>Aucune tâche en retard !</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '130px', overflowY: 'auto' }}>
                {overdueTasks.map(t => (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '7px 10px', borderRadius: '9px',
                    background: '#fef2f2', border: '1px solid #fecaca',
                  }}>
                    <AlertTriangle size={11} color="#dc2626" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '12px', color: '#374151', fontWeight: 600, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.title}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#dc2626', flexShrink: 0 }}>
                      -{daysDiff(t.due_date)}j
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   CALENDAR VIEW
══════════════════════════════════════ */
function CalendarView({ tasks, onViewTask }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const year  = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  const monthName = currentMonth.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  // Build grid: first weekday of month (0=Mon, adapted)
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const startOffset = (firstDay + 6) % 7; // shift so Mon=0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // All cells
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const cells = Array.from({ length: totalCells }, (_, i) => {
    const dayNum = i - startOffset + 1;
    return dayNum >= 1 && dayNum <= daysInMonth ? dayNum : null;
  });

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

  const tasksForDay = (dayNum) => {
    const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(dayNum).padStart(2,'0')}`;
    return tasks.filter(t => t.due_date && t.due_date.slice(0,10) === ds);
  };

  const isOverdueDay = (dayNum) => {
    const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(dayNum).padStart(2,'0')}`;
    return tasks.some(t => t.due_date && t.due_date.slice(0,10) === ds && t.status !== 'done' && new Date(t.due_date) < new Date(todayStr + 'T23:59:59'));
  };

  const noDateTasks = tasks.filter(t => !t.due_date && t.status !== 'done');

  const WEEK_DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const PRIO_BG = { high: '#fef2f2', medium: '#fffbeb', low: '#f0f9ff' };
  const PRIO_COLOR = { high: '#dc2626', medium: '#d97706', low: '#6b7280' };

  return (
    <div style={{ fontFamily: "'Work Sans',sans-serif" }}>
      {/* Navigation */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px',
      }}>
        <button onClick={prevMonth} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '9px', padding: '7px 11px', cursor: 'pointer', color: '#6b7280', display: 'flex', alignItems: 'center' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.color = '#7c3aed'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#6b7280'; }}
        >
          <ChevronLeft size={15} />
        </button>
        <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', flex: 1, textAlign: 'center', textTransform: 'capitalize' }}>
          {monthName}
        </span>
        <button onClick={nextMonth} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '9px', padding: '7px 11px', cursor: 'pointer', color: '#6b7280', display: 'flex', alignItems: 'center' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.color = '#7c3aed'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#6b7280'; }}
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Grid */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #f0eeff', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #f0eeff' }}>
          {WEEK_DAYS.map(d => (
            <div key={d} style={{ padding: '10px 4px', textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#9ca3af' }}>
              {d}
            </div>
          ))}
        </div>

        {/* Cells */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {cells.map((dayNum, idx) => {
            const cellTasks = dayNum ? tasksForDay(dayNum) : [];
            const dayStr = dayNum ? `${year}-${String(month+1).padStart(2,'0')}-${String(dayNum).padStart(2,'0')}` : '';
            const isToday = dayStr === todayStr;
            const hasOverdue = dayNum ? isOverdueDay(dayNum) : false;

            return (
              <div key={idx} style={{
                minHeight: '80px', padding: '6px', borderRight: '1px solid #f9fafb',
                borderBottom: '1px solid #f9fafb',
                background: hasOverdue ? '#fff5f5' : dayNum ? 'white' : '#fafafa',
                transition: 'background 0.1s',
              }}>
                {dayNum && (
                  <>
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '6px', marginBottom: '4px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isToday ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'transparent',
                      fontSize: '11px', fontWeight: isToday ? 800 : 600,
                      color: isToday ? 'white' : '#374151',
                    }}>
                      {dayNum}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {cellTasks.slice(0, 3).map(t => (
                        <button
                          key={t.id}
                          onClick={() => onViewTask(t)}
                          title={t.title}
                          style={{
                            width: '100%', textAlign: 'left', border: 'none', cursor: 'pointer',
                            padding: '2px 5px', borderRadius: '4px', fontSize: '10px', fontWeight: 600,
                            background: PRIO_BG[t.priority] || '#f3f4f6',
                            color: PRIO_COLOR[t.priority] || '#6b7280',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            fontFamily: "'Work Sans',sans-serif",
                            transition: 'opacity 0.15s',
                          }}
                          onMouseEnter={e => e.currentTarget.style.opacity = '0.75'}
                          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                        >
                          {t.title}
                        </button>
                      ))}
                      {cellTasks.length > 3 && (
                        <span style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600, paddingLeft: '4px' }}>
                          +{cellTasks.length - 3} autres
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
        {[['#fef2f2','#dc2626','Haute priorité'],['#fffbeb','#d97706','Moyenne'],['#f0f9ff','#6b7280','Faible']].map(([bg,c,l]) => (
          <span key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: bg, border: `1px solid ${c}` }} /> {l}
          </span>
        ))}
      </div>

      {/* Sans date */}
      {noDateTasks.length > 0 && (
        <div style={{ marginTop: '16px', background: 'white', borderRadius: '14px', border: '1px solid #f0eeff', padding: '14px 18px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={13} color="#9ca3af" /> Sans date d'échéance ({noDateTasks.length})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {noDateTasks.map(t => (
              <button
                key={t.id}
                onClick={() => onViewTask(t)}
                style={{
                  padding: '4px 10px', borderRadius: '8px', border: '1px solid #e5e7eb',
                  background: '#f9fafb', fontSize: '12px', fontWeight: 600, color: '#374151',
                  cursor: 'pointer', fontFamily: "'Work Sans',sans-serif", transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.borderColor = '#7c3aed'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.borderColor = '#e5e7eb'; }}
              >
                {t.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   KANBAN FILTERS
══════════════════════════════════════ */
const PRIO_LABELS = { low: 'Faible', medium: 'Moyenne', high: 'Haute' };
const PRIO_COLORS = { low: '#6b7280', medium: '#d97706', high: '#dc2626' };

function KanbanFilters({ filterPriority, filterMember, onPriority, onMember, members, resultCount }) {
  const hasFilter = filterPriority || filterMember;
  const chipBase = {
    display: 'inline-flex', alignItems: 'center', gap: '5px',
    padding: '5px 11px', borderRadius: '100px', fontSize: '12px',
    fontWeight: 700, cursor: 'pointer', border: '1.5px solid transparent',
    transition: 'all 0.15s', fontFamily: "'Work Sans',sans-serif",
    whiteSpace: 'nowrap', background: 'none',
  };
  const chipActive   = { ...chipBase, background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: 'white', boxShadow: '0 3px 10px rgba(124,58,237,0.3)' };
  const chipInactive = { ...chipBase, background: 'white', color: '#6b7280', borderColor: '#e5e7eb' };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
      <span style={{ fontSize: '12px', fontWeight: 700, color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>Filtrer :</span>

      {/* Priority chips */}
      {['low', 'medium', 'high'].map(p => {
        const active = filterPriority === p;
        return (
          <button key={p} onClick={() => onPriority(active ? '' : p)} style={active ? chipActive : chipInactive}>
            <Flag size={10} color={active ? 'white' : PRIO_COLORS[p]} strokeWidth={2.5} />
            {PRIO_LABELS[p]}
          </button>
        );
      })}

      {/* Separator */}
      {members.length > 0 && (
        <div style={{ width: '1px', height: '20px', background: '#e5e7eb', margin: '0 2px' }} />
      )}

      {/* Member chips */}
      {members.map(m => {
        // Normalisation : comparaison stricte en Number
        const active = Number(filterMember) === m.id;
        return (
          <button key={m.id} onClick={() => onMember(active ? '' : m.id)} style={active ? chipActive : chipInactive}>
            <span style={{
              width: '16px', height: '16px', borderRadius: '5px', flexShrink: 0,
              background: active ? 'rgba(255,255,255,0.3)' : 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '8px', fontWeight: 800, color: 'white',
            }}>
              {(m.name || '?')[0].toUpperCase()}
            </span>
            {m.name?.split(' ')[0]}
          </button>
        );
      })}

      {/* Reset */}
      {hasFilter && (
        <>
          <button
            onClick={() => { onPriority(''); onMember(''); }}
            style={{ ...chipInactive, borderColor: '#fecaca', color: '#ef4444', background: '#fef2f2' }}
          >
            <X size={10} /> Réinitialiser
          </button>
          <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic', fontFamily: "'Work Sans',sans-serif" }}>
            {resultCount} tâche{resultCount > 1 ? 's' : ''}
          </span>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════ */
export default function ProjectDetail() {
  const { id }   = useParams();
  const { user } = useAuth();
  const [project, setProject]           = useState(null);
  const [tasks,   setTasks]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search,         setSearch]         = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterMember,   setFilterMember]   = useState('');
  const [showTaskModal,    setShowTaskModal]    = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [editingTask,  setEditingTask]   = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');
  const [selectedTask, setSelectedTask]  = useState(null);
  const [view,         setView]          = useState('kanban'); // 'kanban' | 'calendar'
  const [archiving,    setArchiving]     = useState(false);
  const [statsOpen,    setStatsOpen]     = useState(true);
  const [activeTask,   setActiveTask]    = useState(null);
  const [confirm,      setConfirm]       = useState(null); // { message, onConfirm, confirmLabel?, danger? }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${id}`).then(r => setProject(r.data)),
      api.get(`/projects/${id}/tasks`).then(r => setTasks(r.data)),
    ]).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const fetchProject = async () => {
    const res = await api.get(`/projects/${id}`);
    setProject(res.data);
  };

  const handleDeleteTask = (taskId) => {
    setConfirm({
      message: 'Supprimer cette tâche ? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        try {
          await api.delete(`/projects/${id}/tasks/${taskId}`);
          setTasks(prev => prev.filter(t => t.id !== taskId));
        } catch (err) { console.error(err); }
      },
    });
  };

  const handleMoveTask = async (task, newStatus) => {
    try {
      const res = await api.put(`/projects/${id}/tasks/${task.id}`, { status: newStatus });
      setTasks(prev => prev.map(t => t.id === task.id ? res.data : t));
    } catch (err) { console.error(err); }
  };

  const openEdit = (task) => { setEditingTask(task); setDefaultStatus('todo'); setShowTaskModal(true); };
  const openNew  = (status = 'todo') => { setEditingTask(null); setDefaultStatus(status); setShowTaskModal(true); };
  const isOwner  = project?.owner_id === user?.id;

  const archiveProject = () => {
    const isArchived = project.status === 'archived';
    const msg = isArchived
      ? 'Réactiver ce projet ? Les tâches redeviendront modifiables.'
      : 'Terminer ce projet ? Il passera en mode lecture seule.';
    setConfirm({
      message: msg,
      confirmLabel: isArchived ? 'Réactiver' : 'Terminer',
      danger: !isArchived,
      onConfirm: async () => {
        setConfirm(null);
        setArchiving(true);
        try {
          const res = await api.put(`/projects/${id}`, { status: isArchived ? 'active' : 'archived' });
          setProject(res.data);
        } catch (err) { console.error(err); }
        finally { setArchiving(false); }
      },
    });
  };

  const handleDragStart = ({ active }) => {
    const t = tasks.find(t => t.id === active.id);
    setActiveTask(t || null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveTask(null);
    if (!over || active.id === over.id) return;

    const activeId = active.id;
    const overId   = over.id;

    // Déterminer la colonne de la tâche active et de la cible
    const draggedTask = tasks.find(t => t.id === activeId);
    if (!draggedTask || draggedTask.status === 'done') return;

    const findColumnKey = (taskId) => {
      const t = tasks.find(t => t.id === taskId);
      return t?.status ?? null;
    };

    const activeCol = findColumnKey(activeId);
    const overCol   = findColumnKey(overId);
    if (!activeCol) return;

    let newTasks = [...tasks];

    if (activeCol === overCol) {
      // Réordonnancement intra-colonne
      const colTasks = newTasks.filter(t => t.status === activeCol);
      const oldIdx = colTasks.findIndex(t => t.id === activeId);
      const newIdx = colTasks.findIndex(t => t.id === overId);
      const reordered = arrayMove(colTasks, oldIdx, newIdx);
      newTasks = newTasks.filter(t => t.status !== activeCol);
      newTasks = [...newTasks, ...reordered];
    } else {
      // Déplacement cross-colonne (owner seulement, pas vers done si done est la source)
      if (!isOwner) return;
      newTasks = newTasks.map(t =>
        t.id === activeId ? { ...t, status: overCol } : t
      );
    }

    // Recalculer sort_order par colonne
    const withOrder = newTasks.map(t => {
      const colArr = newTasks.filter(tt => tt.status === t.status);
      return { ...t, sort_order: colArr.findIndex(tt => tt.id === t.id) };
    });

    setTasks(withOrder);

    // Persister
    try {
      await api.post(`/projects/${id}/tasks/reorder`, {
        tasks: withOrder.map(t => ({ id: t.id, status: t.status, sort_order: t.sort_order })),
      });
    } catch (err) { console.error(err); }
  };

  const filtered = tasks.filter(t => {
    if (!t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    if (filterMember) {
      const assigneeId = t.assignee?.id ?? t.assigned_to;
      // Normalisation : comparaison stricte en Number
      if (Number(assigneeId) !== Number(filterMember)) return false;
    }
    return true;
  });

  const totalDone = tasks.filter(t => t.status === 'done').length;
  const progress  = tasks.length > 0 ? Math.round((totalDone / tasks.length) * 100) : 0;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: '3px solid #ede9fe', borderTopColor: V.purple, animation: 'spin 0.75s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ textAlign: 'center', padding: '64px 24px', fontFamily: "'Work Sans',sans-serif" }}>
        <p style={{ color: '#9ca3af', marginBottom: '12px' }}>Projet introuvable.</p>
        <Link to="/projects" style={{ color: V.purple, fontWeight: 700, textDecoration: 'none' }}>
          ← Retour aux projets
        </Link>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Work Sans',sans-serif", maxWidth: '1200px' }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: '14px',
        marginBottom: '20px', flexWrap: 'wrap',
      }}>
        {/* Back */}
        <Link to="/projects" style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: '38px', height: '38px', borderRadius: '11px', flexShrink: 0,
          border: '1px solid #ede9fe', background: 'white',
          color: '#6b7280', textDecoration: 'none',
          transition: 'all 0.18s', marginTop: '4px',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.color = V.purple; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#6b7280'; }}
        >
          <ArrowLeft size={17} />
        </Link>

        {/* Title block */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.3px', margin: 0 }}>
              {project.name}
            </h1>
            <span style={{
              fontSize: '11px', fontWeight: 700,
              padding: '3px 10px', borderRadius: '100px',
              color: project.status === 'archived' ? '#9ca3af' : '#10b981',
              background: project.status === 'archived' ? '#f3f4f6' : '#ecfdf5',
            }}>
              {project.status === 'archived' ? 'Archivé' : 'Actif'}
            </span>
          </div>
          {project.description && (
            <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 6px', lineHeight: 1.5 }}>
              {project.description}
            </p>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Users size={12} /> {(project.members?.length || 0) + 1} membre{((project.members?.length || 0) + 1) > 1 ? 's' : ''}
            </span>
            <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500 }}>
              {tasks.length} tâche{tasks.length > 1 ? 's' : ''} · <span style={{ color: '#10b981', fontWeight: 700 }}>{progress}% terminé</span>
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0, flexWrap: 'wrap' }}>

          {/* Toggle Kanban / Calendrier */}
          <div style={{ display: 'flex', borderRadius: '10px', border: '1px solid #e5e7eb', overflow: 'hidden', background: '#f9fafb' }}>
            {[
              { key: 'kanban',    icon: BarChart2,  label: 'Kanban' },
              { key: 'calendar',  icon: Calendar,   label: 'Calendrier' },
            ].map(v => (
              <button key={v.key} onClick={() => setView(v.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '7px 13px', border: 'none', cursor: 'pointer',
                  fontSize: '12px', fontWeight: 700, fontFamily: "'Work Sans',sans-serif",
                  background: view === v.key ? `linear-gradient(135deg,${V.purple},${V.indigo})` : 'transparent',
                  color: view === v.key ? 'white' : '#6b7280',
                  transition: 'all 0.15s',
                }}
              >
                <v.icon size={13} /> {v.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowMembersModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '9px 15px', borderRadius: '11px',
              border: '1px solid #ede9fe', background: 'white',
              fontSize: '13px', fontWeight: 700, color: '#6b7280',
              cursor: 'pointer', transition: 'all 0.18s', fontFamily: "'Work Sans',sans-serif",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.borderColor = V.purple; e.currentTarget.style.color = V.purple; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#ede9fe'; e.currentTarget.style.color = '#6b7280'; }}
          >
            <Users size={14} /> Membres
          </button>

          {isOwner && project.status !== 'archived' && (
            <button
              onClick={openNew}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 18px', borderRadius: '11px', border: 'none',
                fontSize: '13px', fontWeight: 700, color: 'white',
                cursor: 'pointer', fontFamily: "'Work Sans',sans-serif",
                background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                boxShadow: '0 4px 14px rgba(124,58,237,0.3)', transition: 'all 0.18s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(124,58,237,0.45)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.3)'; }}
            >
              <Plus size={15} /> Nouvelle tâche
            </button>
          )}

          {isOwner && (
            <button
              onClick={archiveProject}
              disabled={archiving}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 15px', borderRadius: '11px',
                border: `1px solid ${project.status === 'archived' ? '#bbf7d0' : '#fecaca'}`,
                background: project.status === 'archived' ? '#ecfdf5' : '#fef2f2',
                fontSize: '13px', fontWeight: 700,
                color: project.status === 'archived' ? '#059669' : '#dc2626',
                cursor: archiving ? 'not-allowed' : 'pointer',
                transition: 'all 0.18s', fontFamily: "'Work Sans',sans-serif",
                opacity: archiving ? 0.6 : 1,
              }}
            >
              {project.status === 'archived'
                ? <><RotateCcw size={13} /> Réactiver</>
                : <><Archive size={13} /> Terminer</>
              }
            </button>
          )}
        </div>
      </div>

      {/* ── Bannière projet archivé ── */}
      {project.status === 'archived' && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '12px 18px', borderRadius: '13px', marginBottom: '18px',
          background: '#fffbeb', border: '1px solid #fde68a',
          fontFamily: "'Work Sans',sans-serif",
        }}>
          <Archive size={15} color="#d97706" style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: '13px', fontWeight: 600, color: '#92400e' }}>
            Ce projet est archivé — il est en lecture seule. Les tâches ne peuvent plus être créées ni modifiées.
          </span>
          {isOwner && (
            <button
              onClick={archiveProject}
              disabled={archiving}
              style={{
                padding: '5px 12px', borderRadius: '8px', border: '1px solid #fcd34d',
                background: 'white', fontSize: '12px', fontWeight: 700, color: '#d97706',
                cursor: archiving ? 'not-allowed' : 'pointer', flexShrink: 0,
                fontFamily: "'Work Sans',sans-serif", transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: '5px',
              }}
              onMouseEnter={e => { if (!archiving) { e.currentTarget.style.background = '#fffbeb'; } }}
              onMouseLeave={e => { e.currentTarget.style.background = 'white'; }}
            >
              <RotateCcw size={12} /> Réactiver
            </button>
          )}
        </div>
      )}

      {/* ── Progress bar ── */}
      {tasks.length > 0 && (
        <div style={{
          background: 'white', borderRadius: '14px', border: '1px solid #f0eeff',
          padding: '14px 18px', marginBottom: '18px',
          display: 'flex', alignItems: 'center', gap: '14px',
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', height: '7px', borderRadius: '100px', overflow: 'hidden', gap: '2px', marginBottom: '6px' }}>
              {tasks.filter(t => t.status === 'done').length > 0 && <div style={{ flex: tasks.filter(t => t.status === 'done').length, background: '#10b981', borderRadius: '100px' }} />}
              {tasks.filter(t => t.status === 'in_progress').length > 0 && <div style={{ flex: tasks.filter(t => t.status === 'in_progress').length, background: '#3b82f6', borderRadius: '100px' }} />}
              {tasks.filter(t => t.status === 'todo').length > 0 && <div style={{ flex: tasks.filter(t => t.status === 'todo').length, background: '#e5e7eb', borderRadius: '100px' }} />}
            </div>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              {[
                { label: 'Terminées', count: tasks.filter(t => t.status === 'done').length,        color: '#10b981' },
                { label: 'En cours',  count: tasks.filter(t => t.status === 'in_progress').length, color: '#3b82f6' },
                { label: 'À faire',   count: tasks.filter(t => t.status === 'todo').length,        color: '#9ca3af' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: s.color }} />
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af' }}>{s.label} ({s.count})</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ fontSize: '22px', fontWeight: 900, color: V.purple, letterSpacing: '-0.5px', flexShrink: 0 }}>
            {progress}%
          </div>
        </div>
      )}

      {/* ── Stats Panel ── */}
      {tasks.length > 0 && (
        <StatsPanel
          tasks={tasks}
          project={project}
          open={statsOpen}
          onToggle={() => setStatsOpen(o => !o)}
        />
      )}

      {/* ── Kanban ou Calendrier ── */}
      {view === 'kanban' ? (
        <>
          {/* Search + Filtres */}
          <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Rechercher une tâche..."
                style={{
                  width: '100%', padding: '11px 14px 11px 36px',
                  borderRadius: '12px', border: '1px solid #e5e7eb',
                  fontSize: '14px', fontWeight: 500, color: '#0f172a',
                  outline: 'none', fontFamily: "'Work Sans',sans-serif",
                  background: 'white', boxSizing: 'border-box',
                  transition: 'border-color 0.15s, box-shadow 0.15s',
                }}
                onFocus={e => { e.target.style.borderColor = V.purple; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
              />
            </div>
            <KanbanFilters
              filterPriority={filterPriority}
              filterMember={filterMember}
              onPriority={setFilterPriority}
              onMember={setFilterMember}
              members={[
                { id: project.owner?.id, name: project.owner?.name },
                ...(project.members || []).map(m => ({ id: m.id, name: m.name })),
              ].filter(Boolean)}
              resultCount={filtered.length}
            />
          </div>

          {/* Kanban board */}
          {filtered.length === 0 && (search || filterPriority || filterMember) ? (
            <div style={{
              textAlign: 'center', padding: '56px 24px',
              background: 'white', borderRadius: '18px', border: '1px solid #f0eeff',
              fontFamily: "'Work Sans',sans-serif",
            }}>
              <div style={{
                width: '52px', height: '52px', borderRadius: '15px', background: '#f5f3ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px',
              }}>
                <Search size={22} color="#c4b5fd" strokeWidth={2} />
              </div>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                Aucune tâche ne correspond à vos filtres
              </p>
              <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '16px' }}>
                Essayez d'élargir votre recherche ou de réinitialiser les filtres.
              </p>
              <button
                onClick={() => { setSearch(''); setFilterPriority(''); setFilterMember(''); }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '8px 16px', borderRadius: '10px', border: 'none',
                  background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                  color: 'white', fontSize: '13px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: "'Work Sans',sans-serif",
                  boxShadow: '0 3px 10px rgba(124,58,237,0.25)',
                }}
              >
                <X size={13} /> Réinitialiser les filtres
              </button>
            </div>
          ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
              {COLUMNS.map(col => (
                <KanbanColumn
                  key={col.key}
                  column={col}
                  tasks={filtered.filter(t => t.status === col.key)}
                  onDelete={handleDeleteTask}
                  onMove={handleMoveTask}
                  onEdit={openEdit}
                  onView={setSelectedTask}
                  onAddTask={openNew}
                  isOwner={isOwner}
                  currentUserId={user?.id}
                />
              ))}
            </div>
            <DragOverlay>
              {activeTask ? (
                <div style={{ opacity: 0.9, transform: 'rotate(2deg)', pointerEvents: 'none' }}>
                  <TaskCard
                    task={activeTask}
                    column={COLUMNS.find(c => c.key === activeTask.status) || COLUMNS[0]}
                    onDelete={() => {}}
                    onMove={() => {}}
                    onEdit={() => {}}
                    onView={() => {}}
                    isOwner={isOwner}
                    currentUserId={user?.id}
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
          )}
        </>
      ) : (
        <CalendarView tasks={filtered} onViewTask={setSelectedTask} />
      )}

      {/* ── Modals ── */}
      {showTaskModal && (
        <TaskModal
          projectId={id}
          project={project}
          editingTask={editingTask}
          defaultStatus={defaultStatus}
          onClose={() => { setShowTaskModal(false); setEditingTask(null); }}
          onSaved={(task, isEdit) => {
            setTasks(prev => isEdit ? prev.map(t => t.id === task.id ? task : t) : [...prev, task]);
            setShowTaskModal(false);
            setEditingTask(null);
          }}
        />
      )}

      {showMembersModal && (
        <MembersModal
          project={project}
          isOwner={isOwner}
          onClose={() => setShowMembersModal(false)}
          onUpdated={() => { setShowMembersModal(false); fetchProject(); }}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          projectId={id}
          project={project}
          isOwner={isOwner}
          currentUserId={user?.id}
          onClose={() => setSelectedTask(null)}
          onEdit={(task) => { openEdit(task); setSelectedTask(null); }}
        />
      )}

      {confirm && (
        <ConfirmModal
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger !== false}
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
