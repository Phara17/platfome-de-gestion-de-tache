import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import {
  FolderOpen, CheckCircle, Clock, AlertCircle, Plus,
  ArrowRight, TrendingUp, Users, Zap, ChevronRight,
  Calendar, BarChart3, Flag, AlertTriangle, X,
} from 'lucide-react';

/* ── palette ── */
const V = { purple: '#7c3aed', indigo: '#4f46e5', purpleLight: '#f5f3ff' };

/* ══════════════════════════════════════════════
   STAT CARD
══════════════════════════════════════════════ */
function StatCard({ title, value, icon: Icon, gradient, bg, iconColor }) {
  return (
    <div style={{
      background: 'white', borderRadius: '18px', padding: '22px 24px',
      border: '1px solid #f0f0f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      display: 'flex', flexDirection: 'column', gap: '14px',
      position: 'relative', overflow: 'hidden',
      fontFamily: "'Work Sans',sans-serif",
      transition: 'box-shadow 0.2s ease, transform 0.2s ease',
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.09)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{
        position: 'absolute', top: '-24px', right: '-24px',
        width: '90px', height: '90px', borderRadius: '50%',
        background: bg, opacity: 0.18,
      }} />
      <div style={{
        width: '44px', height: '44px', borderRadius: '13px',
        background: gradient,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 6px 16px ${iconColor}35`,
      }}>
        <Icon size={20} color="white" strokeWidth={2.2} />
      </div>
      <div>
        <div style={{ fontSize: '32px', fontWeight: 900, color: '#0f172a', letterSpacing: '-1px', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '13px', color: '#9ca3af', fontWeight: 600, marginTop: '4px' }}>{title}</div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PROGRESS BAR
══════════════════════════════════════════════ */
function ProgressBar({ todo, inProgress, done }) {
  const total = todo + inProgress + done;
  if (total === 0) return null;
  const pct = (n) => Math.round((n / total) * 100);
  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', height: '8px', borderRadius: '100px', overflow: 'hidden', gap: '2px' }}>
        {done > 0 && <div style={{ flex: done, background: '#10b981' }} />}
        {inProgress > 0 && <div style={{ flex: inProgress, background: '#3b82f6' }} />}
        {todo > 0 && <div style={{ flex: todo, background: '#e5e7eb' }} />}
      </div>
      <div style={{ display: 'flex', gap: '16px', marginTop: '8px', flexWrap: 'wrap' }}>
        {[
          { label: 'Terminées', pct: pct(done), color: '#10b981' },
          { label: 'En cours', pct: pct(inProgress), color: '#3b82f6' },
          { label: 'À faire', pct: pct(todo), color: '#9ca3af' },
        ].map(s => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: s.color }} />
            <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600, fontFamily: "'Work Sans',sans-serif" }}>
              {s.label} · {s.pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   DASHBOARD
══════════════════════════════════════════════ */
export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ projects: 0, tasks: { todo: 0, in_progress: 0, done: 0 } });
  const [recentProjects, setRecentProjects] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [allMyTasks, setAllMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [overdueDismissed, setOverdueDismissed] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const projectsRes = await api.get('/projects');
        const projects = projectsRes.data;
        setRecentProjects(projects.slice(0, 4));

        const taskPromises = projects.map(p =>
          api.get(`/projects/${p.id}/tasks`).then(r => r.data.map(t => ({ ...t, project_id: p.id, project_name: p.name })))
        );
        const taskResults = await Promise.allSettled(taskPromises);

        let allTasks = [];
        taskResults.forEach(r => {
          if (r.status === 'fulfilled') allTasks = [...allTasks, ...r.value];
        });

        // eslint-disable-next-line eqeqeq
        const myOwnTasks = allTasks.filter(t => t.assigned_to == user?.id || t.assignee?.id == user?.id);
        setAllMyTasks(myOwnTasks);
        setMyTasks(myOwnTasks.slice(0, 6));

        setStats({
          projects: projects.length,
          tasks: {
            todo:        myOwnTasks.filter(t => t.status === 'todo').length,
            in_progress: myOwnTasks.filter(t => t.status === 'in_progress').length,
            done:        myOwnTasks.filter(t => t.status === 'done').length,
          },
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const totalTasks = stats.tasks.todo + stats.tasks.in_progress + stats.tasks.done;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  const now = new Date();
  const overdueTasks = allMyTasks.filter(t =>
    t.due_date && t.status !== 'done' && new Date(t.due_date) < now
  );
  const upcomingDeadlines = allMyTasks
    .filter(t => t.due_date && t.status !== 'done' && new Date(t.due_date) >= now)
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 5);

  const daysUntil = (d) => Math.floor((new Date(d) - now) / 86400000);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%',
          border: `3px solid #ede9fe`, borderTopColor: V.purple,
          animation: 'spin 0.75s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Work Sans',sans-serif", maxWidth: '1200px' }}>

      {/* ── En-tête ── */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '16px', marginBottom: '28px',
      }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '4px' }}>
            {greeting}, {user?.name?.split(' ')[0]}
          </h1>
          <p style={{ fontSize: '14px', color: '#9ca3af', fontWeight: 500 }}>
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Link to="/" style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '10px 18px', borderRadius: '12px', fontSize: '14px', fontWeight: 700,
            color: V.purple, textDecoration: 'none',
            background: V.purpleLight,
            border: `1.5px solid rgba(124,58,237,0.18)`,
            transition: 'all 0.2s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.background = '#ede9fe'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = V.purpleLight; }}
          >
            <TrendingUp size={15} />
            Accueil
          </Link>
          <Link to="/projects" style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '10px 18px', borderRadius: '12px', fontSize: '14px', fontWeight: 700,
            color: 'white', textDecoration: 'none',
            background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
            boxShadow: '0 4px 14px rgba(124,58,237,0.3)',
            transition: 'all 0.2s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(124,58,237,0.45)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(124,58,237,0.3)'; }}
          >
            <Plus size={16} />
            Nouveau projet
          </Link>
        </div>
      </div>

      {/* ── Bandeau retards ── */}
      {!overdueDismissed && overdueTasks.length > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '12px 18px', borderRadius: '13px', marginBottom: '20px',
          background: '#fef2f2', border: '1px solid #fecaca',
          fontFamily: "'Work Sans',sans-serif",
        }}>
          <AlertTriangle size={15} color="#dc2626" style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: '13px', fontWeight: 600, color: '#dc2626' }}>
            {overdueTasks.length} tâche{overdueTasks.length > 1 ? 's' : ''} en retard — pensez à les traiter rapidement.
          </span>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <Link
              to={overdueTasks[0]?.project_id ? `/projects/${overdueTasks[0].project_id}` : '/projects'}
              style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626', textDecoration: 'none', padding: '4px 10px', borderRadius: '7px', background: '#fecaca', transition: 'opacity 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.75'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Voir
            </Link>
            <button onClick={() => setOverdueDismissed(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#f87171', display: 'flex', alignItems: 'center', borderRadius: '6px' }}
              onMouseEnter={e => e.currentTarget.style.background = '#fecaca'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── Stat cards ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
        gap: '16px', marginBottom: '24px',
      }}>
        <StatCard title="Mes projets" value={stats.projects} icon={FolderOpen}
          gradient={`linear-gradient(135deg,${V.purple},${V.indigo})`} bg={V.purple} iconColor={V.purple} />
        <StatCard title="Mes tâches à faire" value={stats.tasks.todo} icon={Clock}
          gradient="linear-gradient(135deg,#6b7280,#4b5563)" bg="#6b7280" iconColor="#6b7280" />
        <StatCard title="Mes tâches en cours" value={stats.tasks.in_progress} icon={Zap}
          gradient="linear-gradient(135deg,#3b82f6,#2563eb)" bg="#3b82f6" iconColor="#3b82f6" />
        <StatCard title="Mes tâches terminées" value={stats.tasks.done} icon={CheckCircle}
          gradient="linear-gradient(135deg,#10b981,#059669)" bg="#10b981" iconColor="#10b981" />
        <StatCard title="En retard" value={overdueTasks.length} icon={AlertTriangle}
          gradient="linear-gradient(135deg,#ef4444,#dc2626)" bg="#ef4444" iconColor="#ef4444" />
      </div>

      {/* ── Progression globale ── */}
      {totalTasks > 0 && (
        <div style={{
          background: 'white', borderRadius: '18px', border: '1px solid #f0f0f0',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)', padding: '20px 24px', marginBottom: '24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '34px', height: '34px', borderRadius: '10px',
                background: `linear-gradient(135deg,${V.purple},${V.indigo})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <BarChart3 size={17} color="white" strokeWidth={2.2} />
              </div>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>Mes tâches assignées</div>
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>{totalTasks} tâche{totalTasks > 1 ? 's' : ''} assignée{totalTasks > 1 ? 's' : ''}</div>
              </div>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 900, color: V.purple, letterSpacing: '-0.5px' }}>
              {Math.round((stats.tasks.done / totalTasks) * 100)}%
            </div>
          </div>
          <ProgressBar todo={stats.tasks.todo} inProgress={stats.tasks.in_progress} done={stats.tasks.done} />
        </div>
      )}

      {/* ── Grille principale ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '20px',
      }}>

        {/* Projets récents */}
        <SectionCard
          icon={FolderOpen} iconBg="#f5f3ff" iconColor={V.purple}
          title="Projets récents"
          action={<Link to="/projects" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600, color: V.purple, textDecoration: 'none' }}>Voir tout <ChevronRight size={14} /></Link>}
        >
          {recentProjects.length === 0
            ? <EmptyState icon={FolderOpen} text="Aucun projet pour l'instant" action={{ to: '/projects', label: 'Créer un projet' }} />
            : recentProjects.map((p, i) => <ProjectRow key={p.id} project={p} index={i} />)
          }
        </SectionCard>

        {/* Mes tâches */}
        <SectionCard
          icon={Users} iconBg="#f0f9ff" iconColor="#0ea5e9"
          title="Mes tâches assignées"
          action={myTasks.length > 0 && (
            <span style={{ fontSize: '11px', fontWeight: 700, color: V.purple, background: '#f5f3ff', padding: '3px 9px', borderRadius: '100px' }}>
              {myTasks.length} assignée{myTasks.length > 1 ? 's' : ''}
            </span>
          )}
        >
          {myTasks.length === 0
            ? <EmptyState icon={CheckCircle} text="Aucune tâche assignée" />
            : myTasks.map(t => <TaskRow key={t.id} task={t} />)
          }
        </SectionCard>

        {/* Prochains deadlines */}
        <SectionCard
          icon={Calendar} iconBg="#fff7ed" iconColor="#f97316"
          title="Prochains deadlines"
          action={upcomingDeadlines.length > 0 && (
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#f97316', background: '#fff7ed', padding: '3px 9px', borderRadius: '100px' }}>
              {upcomingDeadlines.length}
            </span>
          )}
        >
          {upcomingDeadlines.length === 0 ? (
            <EmptyState icon={Calendar} text="Aucun deadline à venir" />
          ) : (
            upcomingDeadlines.map(t => {
              const days = daysUntil(t.due_date);
              const isUrgent = days <= 2;
              return (
                <Link key={t.id} to={t.project_id ? `/projects/${t.project_id}` : '#'} style={{ display: 'block', textDecoration: 'none' }}>
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 10px', borderRadius: '12px', marginBottom: '2px', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: isUrgent ? '#fef3c7' : '#f0f9ff', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Calendar size={13} color={isUrgent ? '#d97706' : '#0ea5e9'} strokeWidth={2.2} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: "'Work Sans',sans-serif" }}>
                        {t.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>
                        {t.project_name}
                      </div>
                    </div>
                    <span style={{
                      fontSize: '10px', fontWeight: 700, flexShrink: 0, padding: '3px 8px', borderRadius: '100px',
                      color: isUrgent ? '#d97706' : '#0ea5e9',
                      background: isUrgent ? '#fef3c7' : '#f0f9ff',
                      fontFamily: "'Work Sans',sans-serif",
                    }}>
                      {days === 0 ? "Auj." : `J-${days}`}
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </SectionCard>

        {/* Actions rapides */}
        <div style={{
          background: `linear-gradient(135deg,${V.purple} 0%,${V.indigo} 100%)`,
          borderRadius: '18px', padding: '24px',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '160px', height: '160px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
          <div style={{ position: 'absolute', bottom: '-30px', left: '-30px', width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Zap size={20} color="white" strokeWidth={2.2} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'white', marginBottom: '6px', letterSpacing: '-0.3px' }}>Actions rapides</h3>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginBottom: '20px', lineHeight: 1.5 }}>
              Accédez rapidement aux fonctionnalités clés.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { to: '/projects', label: 'Créer un projet', icon: FolderOpen },
                { to: '/projects', label: 'Voir mes projets', icon: BarChart3 },
                { to: '/notifications', label: 'Mes notifications', icon: AlertCircle },
                { to: '/profile', label: 'Mon profil', icon: Users },
              ].map(a => (
                <Link key={a.label} to={a.to} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 14px', borderRadius: '11px',
                  background: 'rgba(255,255,255,0.12)',
                  textDecoration: 'none', color: 'white',
                  fontSize: '13px', fontWeight: 600,
                  border: '1px solid rgba(255,255,255,0.15)',
                  transition: 'background 0.2s ease',
                  fontFamily: "'Work Sans',sans-serif",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.22)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                >
                  <a.icon size={15} color="rgba(255,255,255,0.8)" />
                  {a.label}
                  <ArrowRight size={13} style={{ marginLeft: 'auto', opacity: 0.6 }} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ── Section wrapper ── */
function SectionCard({ icon: Icon, iconBg, iconColor, title, action, children }) {
  return (
    <div style={{
      background: 'white', borderRadius: '18px', border: '1px solid #f0f0f0',
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)', overflow: 'hidden',
    }}>
      <div style={{
        padding: '18px 20px 14px', borderBottom: '1px solid #f9fafb',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={17} color={iconColor} strokeWidth={2.2} />
          </div>
          <span style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', fontFamily: "'Work Sans',sans-serif" }}>{title}</span>
        </div>
        {action}
      </div>
      <div style={{ padding: '10px 12px' }}>{children}</div>
    </div>
  );
}

/* ── Ligne projet ── */
const PROJ_COLORS = [
  { dot: '#7c3aed', bg: '#f5f3ff' },
  { dot: '#0ea5e9', bg: '#f0f9ff' },
  { dot: '#10b981', bg: '#ecfdf5' },
  { dot: '#f59e0b', bg: '#fffbeb' },
];

function ProjectRow({ project, index }) {
  const c = PROJ_COLORS[index % PROJ_COLORS.length];
  const isMember = project.user_role !== 'admin';
  return (
    <Link to={`/projects/${project.id}`} style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '9px 10px', borderRadius: '12px',
      textDecoration: 'none', marginBottom: '2px',
      transition: 'background 0.15s ease',
    }}
      onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: c.bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <FolderOpen size={16} color={c.dot} strokeWidth={2.2} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: "'Work Sans',sans-serif" }}>{project.name}</div>
        <div style={{ fontSize: '11px', color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>{project.members_count ?? project.members?.length ?? 0} membre(s)</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {isMember && (
          <span style={{ fontSize: '10px', fontWeight: 700, color: '#0ea5e9', background: '#f0f9ff', padding: '3px 8px', borderRadius: '100px', fontFamily: "'Work Sans',sans-serif" }}>
            Membre
          </span>
        )}
        <span style={{ fontSize: '10px', fontWeight: 700, color: project.status === 'archived' ? '#9ca3af' : c.dot, background: project.status === 'archived' ? '#f3f4f6' : c.bg, padding: '3px 8px', borderRadius: '100px', fontFamily: "'Work Sans',sans-serif" }}>
          {project.status === 'archived' ? 'Archivé' : 'Actif'}
        </span>
        <ChevronRight size={13} color="#d1d5db" />
      </div>
    </Link>
  );
}

/* ── Ligne tâche ── */
const STATUS_CFG = {
  todo:        { label: 'À faire',  color: '#6b7280', bg: '#f9fafb', icon: Clock },
  in_progress: { label: 'En cours', color: '#2563eb', bg: '#eff6ff', icon: AlertCircle },
  done:        { label: 'Terminée', color: '#10b981', bg: '#ecfdf5', icon: CheckCircle },
};

function TaskRow({ task }) {
  const cfg = STATUS_CFG[task.status] ?? STATUS_CFG.todo;
  const Icon = cfg.icon;
  const overdue = task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date();

  const inner = (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: '10px',
      padding: '9px 10px', borderRadius: '12px', marginBottom: '2px',
      transition: 'background 0.15s ease',
      textDecoration: 'none',
    }}
      onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: cfg.bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px' }}>
        <Icon size={13} color={cfg.color} strokeWidth={2.2} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: task.status === 'done' ? '#9ca3af' : '#0f172a', textDecoration: task.status === 'done' ? 'line-through' : 'none', fontFamily: "'Work Sans',sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{task.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px', flexWrap: 'wrap' }}>
          {task.project_name && (
            <span style={{ fontSize: '10px', fontWeight: 600, color: '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>
              {task.project_name}
            </span>
          )}
          {task.due_date && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', fontWeight: 600, color: overdue ? '#ef4444' : '#9ca3af', fontFamily: "'Work Sans',sans-serif" }}>
              <Calendar size={10} />
              {overdue ? 'Retard · ' : ''}{new Date(task.due_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </span>
          )}
        </div>
      </div>
      <span style={{ fontSize: '10px', fontWeight: 700, flexShrink: 0, color: cfg.color, background: cfg.bg, padding: '3px 8px', borderRadius: '100px', fontFamily: "'Work Sans',sans-serif" }}>{cfg.label}</span>
    </div>
  );

  if (task.project_id) {
    return (
      <Link to={`/projects/${task.project_id}`} style={{ display: 'block', textDecoration: 'none' }}>
        {inner}
      </Link>
    );
  }
  return inner;
}

/* ── État vide ── */
function EmptyState({ icon: Icon, text, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '28px 16px', fontFamily: "'Work Sans',sans-serif" }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#f5f3ff', margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={20} color="#c4b5fd" strokeWidth={2} />
      </div>
      <p style={{ fontSize: '13px', color: '#9ca3af', fontWeight: 600, marginBottom: action ? '10px' : 0 }}>{text}</p>
      {action && (
        <Link to={action.to} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '13px', fontWeight: 700, color: '#7c3aed', textDecoration: 'none' }}>
          <Plus size={13} /> {action.label}
        </Link>
      )}
    </div>
  );
}
