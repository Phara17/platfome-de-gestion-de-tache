import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import {
  User, Save, Lock, CheckCircle, AlertCircle,
  Mail, FileText, Eye, EyeOff, ShieldCheck,
} from 'lucide-react';

const V = { purple: '#7c3aed', indigo: '#4f46e5' };

/* ─────────────────────────────────────────
   INPUT + LABEL
───────────────────────────────────────── */
function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '6px' }}>
        <label style={{ fontSize: '13px', fontWeight: 700, color: '#374151' }}>{label}</label>
        {hint && <span style={{ fontSize: '11px', fontWeight: 500, color: '#9ca3af' }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────
   TEXT INPUT
───────────────────────────────────────── */
function TextInput({ icon: Icon, type = 'text', value, onChange, placeholder, disabled }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '10px 14px', borderRadius: '12px',
      border: `1px solid ${focused ? V.purple : '#e5e7eb'}`,
      boxShadow: focused ? `0 0 0 3px rgba(124,58,237,0.1)` : 'none',
      background: disabled ? '#f9fafb' : 'white',
      transition: 'all 0.15s',
    }}>
      {Icon && <Icon size={15} color={focused ? V.purple : '#9ca3af'} strokeWidth={2} style={{ flexShrink: 0 }} />}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          flex: 1, border: 'none', outline: 'none',
          fontSize: '14px', fontWeight: 500, color: disabled ? '#9ca3af' : '#0f172a',
          background: 'transparent', fontFamily: "'Work Sans',sans-serif",
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────
   PASSWORD INPUT (with show/hide toggle)
───────────────────────────────────────── */
function PasswordInput({ value, onChange, placeholder }) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '10px 14px', borderRadius: '12px',
      border: `1px solid ${focused ? V.purple : '#e5e7eb'}`,
      boxShadow: focused ? `0 0 0 3px rgba(124,58,237,0.1)` : 'none',
      background: 'white', transition: 'all 0.15s',
    }}>
      <Lock size={15} color={focused ? V.purple : '#9ca3af'} strokeWidth={2} style={{ flexShrink: 0 }} />
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          flex: 1, border: 'none', outline: 'none',
          fontSize: '14px', fontWeight: 500, color: '#0f172a',
          background: 'transparent', fontFamily: "'Work Sans',sans-serif",
        }}
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#9ca3af', flexShrink: 0 }}
      >
        {visible ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────
   ALERT
───────────────────────────────────────── */
function Alert({ type, message }) {
  const isSuccess = type === 'success';
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: '10px',
      padding: '12px 14px', borderRadius: '12px', marginBottom: '20px',
      background: isSuccess ? '#ecfdf5' : '#fef2f2',
      border: `1px solid ${isSuccess ? '#bbf7d0' : '#fecaca'}`,
    }}>
      {isSuccess
        ? <CheckCircle size={16} color="#10b981" strokeWidth={2} style={{ flexShrink: 0, marginTop: '1px' }} />
        : <AlertCircle size={16} color="#ef4444" strokeWidth={2} style={{ flexShrink: 0, marginTop: '1px' }} />
      }
      <span style={{ fontSize: '13px', fontWeight: 600, color: isSuccess ? '#059669' : '#dc2626' }}>
        {message}
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────
   SECTION CARD
───────────────────────────────────────── */
function SectionCard({ icon: Icon, iconBg, iconColor, title, subtitle, children }) {
  return (
    <div style={{
      background: 'white', borderRadius: '18px',
      border: '1px solid #f0eeff',
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      overflow: 'hidden', marginBottom: '20px',
      fontFamily: "'Work Sans',sans-serif",
    }}>
      {/* Card header */}
      <div style={{
        padding: '20px 24px 16px',
        borderBottom: '1px solid #f5f3ff',
        background: 'linear-gradient(135deg,#faf9ff,#f5f3ff)',
        display: 'flex', alignItems: 'center', gap: '12px',
      }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0,
          background: iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={18} color={iconColor} strokeWidth={2.2} />
        </div>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>{title}</div>
          {subtitle && <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '1px' }}>{subtitle}</div>}
        </div>
      </div>
      <div style={{ padding: '24px' }}>{children}</div>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────── */
export default function Profile() {
  const { user, updateUser } = useAuth();

  /* initiales */
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  /* ── profil form ── */
  const [form, setForm]              = useState({ name: user?.name || '', email: user?.email || '', bio: user?.bio || '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg]  = useState(null); // { type:'success'|'error', text }

  /* ── password form ── */
  const [passwords, setPasswords]    = useState({ current_password: '', password: '', password_confirmation: '' });
  const [pwdLoading, setPwdLoading]  = useState(false);
  const [pwdMsg, setPwdMsg]          = useState(null);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg(null);
    try {
      const res = await api.put('/user/profile', form);
      updateUser(res.data);
      setProfileMsg({ type: 'success', text: 'Profil mis à jour avec succès.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Erreur lors de la mise à jour.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.password !== passwords.password_confirmation) {
      setPwdMsg({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }
    setPwdLoading(true);
    setPwdMsg(null);
    try {
      await api.put('/user/password', passwords);
      setPwdMsg({ type: 'success', text: 'Mot de passe mis à jour avec succès.' });
      setPasswords({ current_password: '', password: '', password_confirmation: '' });
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.response?.data?.message || 'Erreur lors de la mise à jour.' });
    } finally {
      setPwdLoading(false);
    }
  };

  const btnBase = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '11px 24px', borderRadius: '12px', border: 'none',
    fontSize: '14px', fontWeight: 700, cursor: 'pointer',
    transition: 'all 0.18s ease', fontFamily: "'Work Sans',sans-serif",
  };

  return (
    <div style={{ fontFamily: "'Work Sans',sans-serif", maxWidth: '680px' }}>

      {/* ── Page header ── */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '4px' }}>
          Mon profil
        </h1>
        <p style={{ fontSize: '14px', color: '#9ca3af', fontWeight: 500 }}>
          Gérez vos informations personnelles et votre sécurité
        </p>
      </div>

      {/* ── Avatar card ── */}
      <div style={{
        background: `linear-gradient(135deg,${V.purple} 0%,${V.indigo} 100%)`,
        borderRadius: '18px', padding: '28px 24px',
        display: 'flex', alignItems: 'center', gap: '20px',
        marginBottom: '20px', position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', bottom: '-20px', left: '40%', width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

        {/* Avatar */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div style={{
            width: '68px', height: '68px', borderRadius: '20px',
            background: 'rgba(255,255,255,0.2)',
            border: '2px solid rgba(255,255,255,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '24px', fontWeight: 900, color: 'white',
            letterSpacing: '-0.5px',
          }}>
            {initials}
          </div>
          {/* Online dot */}
          <div style={{
            position: 'absolute', bottom: '3px', right: '3px',
            width: '13px', height: '13px', borderRadius: '50%',
            background: '#4ade80', border: '2px solid white',
          }} />
        </div>

        {/* Info */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '20px', fontWeight: 900, color: 'white', letterSpacing: '-0.3px', marginBottom: '3px' }}>
            {user?.name}
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', fontWeight: 500, marginBottom: '10px' }}>
            {user?.email}
          </div>
          {user?.bio && (
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)', fontStyle: 'italic' }}>
              "{user.bio}"
            </div>
          )}
        </div>
      </div>

      {/* ── Informations personnelles ── */}
      <SectionCard
        icon={User}
        iconBg={`linear-gradient(135deg,${V.purple},${V.indigo})`}
        iconColor="white"
        title="Informations personnelles"
        subtitle="Nom, email et courte biographie"
      >
        {profileMsg && <Alert type={profileMsg.type} message={profileMsg.text} />}

        <form onSubmit={handleProfileSubmit}>
          <Field label="Nom complet">
            <TextInput
              icon={User}
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Jean Dupont"
            />
          </Field>

          <Field label="Adresse email">
            <TextInput
              icon={Mail}
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="jean@exemple.com"
            />
          </Field>

          <Field label="Bio" hint="Max 500 caractères">
            <div style={{ position: 'relative' }}>
              <textarea
                value={form.bio}
                onChange={e => setForm({ ...form, bio: e.target.value })}
                rows={3}
                maxLength={500}
                placeholder="Quelques mots sur vous..."
                onFocus={e => {
                  e.target.parentElement.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.1)`;
                  e.target.parentElement.style.borderColor = V.purple;
                }}
                onBlur={e => {
                  e.target.parentElement.style.boxShadow = 'none';
                  e.target.parentElement.style.borderColor = '#e5e7eb';
                }}
                style={{
                  width: '100%', padding: '10px 14px',
                  borderRadius: '12px', border: '1px solid #e5e7eb',
                  fontSize: '14px', fontWeight: 500, color: '#0f172a',
                  fontFamily: "'Work Sans',sans-serif",
                  outline: 'none', resize: 'none',
                  boxSizing: 'border-box', transition: 'all 0.15s',
                }}
              />
              <span style={{
                position: 'absolute', bottom: '8px', right: '12px',
                fontSize: '11px', color: '#d1d5db',
              }}>
                {form.bio.length}/500
              </span>
            </div>
          </Field>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
            <button
              type="submit"
              disabled={profileLoading}
              style={{
                ...btnBase,
                color: 'white',
                background: profileLoading ? '#c4b5fd' : `linear-gradient(135deg,${V.purple},${V.indigo})`,
                boxShadow: profileLoading ? 'none' : '0 4px 14px rgba(124,58,237,0.3)',
                cursor: profileLoading ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={e => { if (!profileLoading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(124,58,237,0.45)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = profileLoading ? 'none' : '0 4px 14px rgba(124,58,237,0.3)'; }}
            >
              {profileLoading ? (
                <><div style={{ width: '15px', height: '15px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', animation: 'spin 0.7s linear infinite' }} /> Sauvegarde...</>
              ) : (
                <><Save size={15} /> Sauvegarder</>
              )}
            </button>
          </div>
        </form>
      </SectionCard>

      {/* ── Sécurité ── */}
      <SectionCard
        icon={ShieldCheck}
        iconBg="linear-gradient(135deg,#374151,#1f2937)"
        iconColor="white"
        title="Sécurité"
        subtitle="Changez votre mot de passe"
      >
        {pwdMsg && <Alert type={pwdMsg.type} message={pwdMsg.text} />}

        <form onSubmit={handlePasswordSubmit}>
          <Field label="Mot de passe actuel">
            <PasswordInput
              value={passwords.current_password}
              onChange={e => setPasswords({ ...passwords, current_password: e.target.value })}
              placeholder="Votre mot de passe actuel"
            />
          </Field>

          <Field label="Nouveau mot de passe" hint="Min. 8 caractères">
            <PasswordInput
              value={passwords.password}
              onChange={e => setPasswords({ ...passwords, password: e.target.value })}
              placeholder="Nouveau mot de passe"
            />
          </Field>

          <Field label="Confirmer le mot de passe">
            <PasswordInput
              value={passwords.password_confirmation}
              onChange={e => setPasswords({ ...passwords, password_confirmation: e.target.value })}
              placeholder="Confirmez le mot de passe"
            />
          </Field>

          {/* Password strength hint */}
          {passwords.password.length > 0 && (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                {[1, 2, 3, 4].map(i => {
                  const strength = Math.min(4, Math.floor(passwords.password.length / 3));
                  const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];
                  return (
                    <div key={i} style={{
                      flex: 1, height: '4px', borderRadius: '100px',
                      background: i <= strength ? colors[strength - 1] : '#e5e7eb',
                      transition: 'background 0.3s',
                    }} />
                  );
                })}
              </div>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af' }}>
                {passwords.password.length < 3 ? 'Très faible' :
                 passwords.password.length < 6 ? 'Faible' :
                 passwords.password.length < 9 ? 'Moyen' : 'Fort'}
              </span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={pwdLoading}
              style={{
                ...btnBase,
                color: 'white',
                background: pwdLoading ? '#9ca3af' : 'linear-gradient(135deg,#374151,#1f2937)',
                boxShadow: pwdLoading ? 'none' : '0 4px 14px rgba(0,0,0,0.2)',
                cursor: pwdLoading ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={e => { if (!pwdLoading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = pwdLoading ? 'none' : '0 4px 14px rgba(0,0,0,0.2)'; }}
            >
              {pwdLoading ? (
                <><div style={{ width: '15px', height: '15px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', animation: 'spin 0.7s linear infinite' }} /> Mise à jour...</>
              ) : (
                <><Lock size={15} /> Changer le mot de passe</>
              )}
            </button>
          </div>
        </form>
      </SectionCard>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
