import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../lib/axios';
import { CheckSquare, ArrowRight, Mail, CheckCircle } from 'lucide-react';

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
function FloatingInput({ label, type = 'text', value, onChange, placeholder }) {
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
          paddingLeft: '16px', paddingRight: '16px',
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
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE MOT DE PASSE OUBLIÉ
══════════════════════════════════════════════ */
export default function ForgotPassword() {
  const [email, setEmail] = useState('');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axios.post('/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      const msg = err.response?.data?.message
        || err.response?.data?.errors?.email?.[0]
        || 'Une erreur est survenue. Veuillez réessayer.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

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
      {/* Fond dégradé subtil */}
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
                Email envoyé !
              </h1>
              <p style={{
                fontSize: '14px', color: '#6b7280',
                lineHeight: 1.6, marginBottom: '28px',
              }}>
                Si un compte existe pour <strong style={{ color: '#0f172a' }}>{email}</strong>,
                vous recevrez un lien de réinitialisation dans quelques instants.
                Pensez à vérifier vos spams.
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
                Retour à la connexion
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
                <Mail size={24} color="#7c3aed" strokeWidth={2} />
              </div>

              <h1 style={{
                fontSize: '26px', fontWeight: 900,
                color: '#0f172a', letterSpacing: '-0.5px',
                marginBottom: '8px',
              }}>
                Mot de passe oublié ?
              </h1>
              <p style={{
                fontSize: '14px', color: '#6b7280',
                lineHeight: 1.6, marginBottom: '28px',
              }}>
                Entrez votre adresse email et nous vous enverrons
                un lien pour réinitialiser votre mot de passe.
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
                <div style={{ marginBottom: '20px' }}>
                  <FloatingInput
                    label="Adresse email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  onMouseEnter={() => setHover(true)}
                  onMouseLeave={() => setHover(false)}
                  style={{
                    width: '100%', padding: '14px 20px',
                    borderRadius: '14px', border: 'none',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontFamily: "'Work Sans',sans-serif",
                    fontWeight: 700, fontSize: '15px',
                    color: 'white',
                    background: loading
                      ? 'rgba(124,58,237,0.5)'
                      : 'linear-gradient(135deg,#7c3aed 0%,#4f46e5 100%)',
                    boxShadow: loading ? 'none' : hover
                      ? '0 12px 32px rgba(124,58,237,0.55)'
                      : '0 6px 20px rgba(124,58,237,0.35)',
                    transform: !loading && hover ? 'translateY(-2px)' : 'translateY(0)',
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
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      Envoyer le lien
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
