import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from '../lib/axios';
import { CheckSquare, ArrowRight, Eye, EyeOff, KeyRound, CheckCircle } from 'lucide-react';

/* ─── Logo ─── */
function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ position: 'relative', width: '38px', height: '38px' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          borderRadius: '11px', transform: 'rotate(6deg)', opacity: 0.65,
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          borderRadius: '11px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <CheckSquare size={19} color="white" strokeWidth={2.5} />
        </div>
      </div>
      <span style={{
        fontFamily: "'Work Sans',sans-serif",
        fontWeight: 800, fontSize: '21px', letterSpacing: '-0.3px',
        color: '#0f172a',
      }}>
        Task<span style={{ color: '#7c3aed' }}>Flow</span>
      </span>
    </div>
  );
}

/* ─── Champ flottant ─── */
function FloatingInput({ label, type, value, onChange, placeholder, children }) {
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.length > 0;

  return (
    <div style={{ position: 'relative' }}>
      <label style={{
        position: 'absolute', left: '16px', zIndex: 2,
        pointerEvents: 'none',
        top: lifted ? '8px' : '50%',
        transform: lifted ? 'none' : 'translateY(-50%)',
        fontSize: lifted ? '11px' : '14px',
        fontWeight: 600,
        color: focused ? '#7c3aed' : '#9ca3af',
        transition: 'all 0.2s ease',
        fontFamily: "'Work Sans',sans-serif",
      }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={focused ? placeholder : ''}
        style={{
          width: '100%',
          paddingTop: '22px', paddingBottom: '10px',
          paddingLeft: '16px',
          paddingRight: children ? '48px' : '16px',
          background: focused ? '#faf5ff' : '#f9fafb',
          border: `1.5px solid ${focused ? '#7c3aed' : '#e5e7eb'}`,
          borderRadius: '14px',
          color: '#0f172a', fontSize: '14px', fontWeight: 500,
          outline: 'none',
          transition: 'all 0.2s ease',
          boxShadow: focused ? '0 0 0 4px rgba(124,58,237,0.08)' : 'none',
          fontFamily: "'Work Sans',sans-serif",
        }}
      />
      {children && (
        <div style={{
          position: 'absolute', right: '14px',
          top: '50%', transform: 'translateY(-50%)',
          paddingTop: '8px',
        }}>
          {children}
        </div>
      )}
    </div>
  );
}

/* ── Indicateur de force du mot de passe ── */
function PasswordStrength({ password }) {
  if (!password) return null;

  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const labels = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'];

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{
            flex: 1, height: '4px', borderRadius: '2px',
            background: i <= score ? colors[score] : '#e5e7eb',
            transition: 'background 0.3s',
          }} />
        ))}
      </div>
      <span style={{
        fontSize: '11px', fontWeight: 600,
        color: colors[score] || '#9ca3af',
        fontFamily: "'Work Sans',sans-serif",
      }}>
        {labels[score]}
      </span>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE RÉINITIALISATION MOT DE PASSE
══════════════════════════════════════════════ */
export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';
  const emailParam = searchParams.get('email') || '';

  const [form, setForm] = useState({
    email: emailParam,
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const fadeIn = (delay = 0) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? 'translateY(0)' : 'translateY(24px)',
    transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`,
  });

  const passwordMismatch = form.password_confirmation.length > 0
    && form.password !== form.password_confirmation;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Lien de réinitialisation invalide ou expiré.');
      return;
    }
    if (form.password !== form.password_confirmation) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (form.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/auth/reset-password', {
        token,
        email: form.email,
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.message
        || data?.errors?.email?.[0]
        || data?.errors?.password?.[0]
        || data?.errors?.token?.[0]
        || 'Une erreur est survenue. Le lien est peut-être expiré.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  /* ── Lien invalide (pas de token dans l'URL) ── */
  if (!token) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(145deg, #f5f3ff 0%, #faf5ff 40%, #ede9fe 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '32px 24px', fontFamily: "'Work Sans',sans-serif",
      }}>
        <div style={{
          background: 'white', borderRadius: '24px', padding: '40px',
          maxWidth: '400px', width: '100%', textAlign: 'center',
          boxShadow: '0 8px 40px rgba(124,58,237,0.1)',
          border: '1px solid rgba(124,58,237,0.08)',
        }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', fontSize: '26px',
          }}>⚠️</div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '10px' }}>
            Lien invalide
          </h1>
          <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: 1.6, marginBottom: '24px' }}>
            Ce lien de réinitialisation est invalide ou a expiré.
            Veuillez faire une nouvelle demande.
          </p>
          <Link to="/forgot-password" style={{
            display: 'block', padding: '13px 20px', borderRadius: '14px',
            background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
            color: 'white', fontWeight: 700, fontSize: '14px',
            textDecoration: 'none', fontFamily: "'Work Sans',sans-serif",
          }}>
            Nouvelle demande
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 24px',
      fontFamily: "'Work Sans',sans-serif",
    }}>
      {/* Fond dégradé */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        background: 'linear-gradient(145deg, #f5f3ff 0%, #faf5ff 40%, #ede9fe 100%)',
        opacity: 0.4,
      }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '440px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px', ...fadeIn(0) }}>
          <div style={{ display: 'inline-flex' }}>
            <Logo />
          </div>
        </div>

        {/* Carte */}
        <div style={{
          background: 'white',
          borderRadius: '24px',
          padding: '40px',
          boxShadow: '0 8px 40px rgba(124,58,237,0.1), 0 2px 8px rgba(0,0,0,0.04)',
          border: '1px solid rgba(124,58,237,0.08)',
          ...fadeIn(0.1),
        }}>

          {success ? (
            /* ── Écran succès ── */
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: 'linear-gradient(135deg,#d1fae5,#a7f3d0)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
              }}>
                <CheckCircle size={30} color="#059669" strokeWidth={2} />
              </div>
              <h1 style={{
                fontSize: '22px', fontWeight: 900,
                color: '#0f172a', letterSpacing: '-0.4px',
                marginBottom: '10px',
              }}>
                Mot de passe mis à jour !
              </h1>
              <p style={{
                fontSize: '14px', color: '#6b7280',
                lineHeight: 1.6, marginBottom: '8px',
              }}>
                Votre mot de passe a été réinitialisé avec succès.
              </p>
              <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '28px' }}>
                Redirection vers la connexion dans quelques secondes...
              </p>
              <Link
                to="/login"
                style={{
                  display: 'block', width: '100%', padding: '14px 20px',
                  borderRadius: '14px', border: 'none',
                  background: 'linear-gradient(135deg,#7c3aed 0%,#4f46e5 100%)',
                  color: 'white', fontWeight: 700, fontSize: '15px',
                  textDecoration: 'none', textAlign: 'center',
                  fontFamily: "'Work Sans',sans-serif",
                  boxShadow: '0 6px 20px rgba(124,58,237,0.35)',
                }}
              >
                Se connecter maintenant
              </Link>
            </div>
          ) : (
            /* ── Formulaire ── */
            <>
              {/* Icône */}
              <div style={{
                width: '56px', height: '56px', borderRadius: '16px',
                background: 'linear-gradient(135deg,#f5f3ff,#ede9fe)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '20px',
                border: '1px solid rgba(124,58,237,0.15)',
              }}>
                <KeyRound size={24} color="#7c3aed" strokeWidth={2} />
              </div>

              <h1 style={{
                fontSize: '26px', fontWeight: 900,
                color: '#0f172a', letterSpacing: '-0.5px',
                marginBottom: '8px',
              }}>
                Nouveau mot de passe
              </h1>
              <p style={{
                fontSize: '14px', color: '#6b7280',
                lineHeight: 1.6, marginBottom: '28px',
              }}>
                Choisissez un mot de passe sécurisé d'au moins 8 caractères.
              </p>

              {/* Erreur */}
              {error && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '13px 16px',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '13px',
                  marginBottom: '20px',
                  color: '#dc2626', fontSize: '14px',
                  animation: 'shake 0.45s ease-in-out',
                }}>
                  <span style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: '#ef4444', flexShrink: 0,
                  }} />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Email (pré-rempli, readonly si fourni par URL) */}
                <div style={{ marginBottom: '14px' }}>
                  <FloatingInput
                    label="Adresse email"
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="vous@exemple.com"
                  />
                </div>

                {/* Nouveau mot de passe */}
                <div style={{ marginBottom: '14px' }}>
                  <FloatingInput
                    label="Nouveau mot de passe"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 8 caractères"
                  >
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        background: 'none', border: 'none',
                        cursor: 'pointer', color: '#9ca3af',
                        display: 'flex', padding: 0,
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = '#7c3aed'}
                      onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </FloatingInput>
                  <PasswordStrength password={form.password} />
                </div>

                {/* Confirmation */}
                <div style={{ marginBottom: '24px' }}>
                  <FloatingInput
                    label="Confirmer le mot de passe"
                    type={showConfirm ? 'text' : 'password'}
                    value={form.password_confirmation}
                    onChange={e => setForm({ ...form, password_confirmation: e.target.value })}
                    placeholder="Répétez le mot de passe"
                  >
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      style={{
                        background: 'none', border: 'none',
                        cursor: 'pointer', color: '#9ca3af',
                        display: 'flex', padding: 0,
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = '#7c3aed'}
                      onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </FloatingInput>
                  {passwordMismatch && (
                    <p style={{
                      marginTop: '6px', fontSize: '12px',
                      color: '#ef4444', fontWeight: 500,
                      fontFamily: "'Work Sans',sans-serif",
                    }}>
                      Les mots de passe ne correspondent pas
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || passwordMismatch}
                  onMouseEnter={() => setHover(true)}
                  onMouseLeave={() => setHover(false)}
                  style={{
                    width: '100%', padding: '14px 20px',
                    borderRadius: '14px', border: 'none',
                    cursor: (loading || passwordMismatch) ? 'not-allowed' : 'pointer',
                    fontFamily: "'Work Sans',sans-serif",
                    fontWeight: 700, fontSize: '15px',
                    color: 'white',
                    background: (loading || passwordMismatch)
                      ? 'rgba(124,58,237,0.5)'
                      : 'linear-gradient(135deg,#7c3aed 0%,#4f46e5 100%)',
                    boxShadow: (loading || passwordMismatch) ? 'none' : hover
                      ? '0 12px 32px rgba(124,58,237,0.55)'
                      : '0 6px 20px rgba(124,58,237,0.35)',
                    transform: !(loading || passwordMismatch) && hover ? 'translateY(-2px)' : 'translateY(0)',
                    transition: 'all 0.25s ease',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  }}
                >
                  {loading ? (
                    <>
                      <span style={{
                        width: '16px', height: '16px', borderRadius: '50%',
                        border: '2.5px solid rgba(255,255,255,0.3)',
                        borderTopColor: 'white',
                        animation: 'spin 0.75s linear infinite',
                        display: 'inline-block', flexShrink: 0,
                      }} />
                      Mise à jour...
                    </>
                  ) : (
                    <>
                      Réinitialiser le mot de passe
                      <ArrowRight size={17} style={{
                        transition: 'transform 0.2s',
                        transform: hover ? 'translateX(3px)' : 'translateX(0)',
                      }} />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>

        {/* Retour connexion */}
        {!success && (
          <div style={{ textAlign: 'center', marginTop: '20px', ...fadeIn(0.2) }}>
            <Link
              to="/login"
              style={{
                fontSize: '13px', color: '#9ca3af',
                textDecoration: 'none', fontWeight: 500,
                transition: 'color 0.2s',
                display: 'inline-flex', alignItems: 'center', gap: '4px',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#7c3aed'}
              onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}
            >
              ← Retour à la connexion
            </Link>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%  { transform: translateX(-6px); }
          40%  { transform: translateX(6px); }
          60%  { transform: translateX(-4px); }
          80%  { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
