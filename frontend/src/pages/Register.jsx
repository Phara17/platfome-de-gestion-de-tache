import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Eye, EyeOff, ArrowRight, CheckSquare,
  UserPlus, ShieldCheck, Zap, Users
} from 'lucide-react';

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
function FloatingInput({ label, type, value, onChange, placeholder, children, error }) {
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
        color: error ? '#dc2626' : focused ? '#7c3aed' : '#9ca3af',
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
          background: error ? '#fef2f2' : focused ? '#faf5ff' : '#f9fafb',
          border: `1.5px solid ${error ? '#fecaca' : focused ? '#7c3aed' : '#e5e7eb'}`,
          borderRadius: '14px',
          color: '#0f172a', fontSize: '14px', fontWeight: 500,
          outline: 'none',
          transition: 'all 0.2s ease',
          boxShadow: error
            ? '0 0 0 4px rgba(239,68,68,0.06)'
            : focused
            ? '0 0 0 4px rgba(124,58,237,0.08)'
            : 'none',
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
      {error && (
        <p style={{
          fontSize: '12px', color: '#dc2626',
          marginTop: '6px', marginLeft: '4px',
          fontFamily: "'Work Sans',sans-serif", fontWeight: 500,
        }}>{error}</p>
      )}
    </div>
  );
}

/* ─── Bouton submit ─── */
function SubmitButton({ loading }) {
  const [hover, setHover] = useState(false);
  return (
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
        position: 'relative', overflow: 'hidden',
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
          Création du compte...
        </>
      ) : (
        <>
          Créer mon compte
          <ArrowRight size={17} style={{
            transition: 'transform 0.2s',
            transform: hover ? 'translateX(3px)' : 'translateX(0)',
          }} />
        </>
      )}
    </button>
  );
}

/* ─── Avantage card (panneau gauche) ─── */
function BenefitItem({ icon: Icon, color, bg, title, desc }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: '14px',
      padding: '16px 18px',
      background: 'rgba(255,255,255,0.55)',
      borderRadius: '16px',
      border: '1px solid rgba(124,58,237,0.1)',
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{
        width: '40px', height: '40px', borderRadius: '12px',
        background: bg, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={19} color={color} strokeWidth={2} />
      </div>
      <div>
        <div style={{
          fontSize: '14px', fontWeight: 700, color: '#0f172a',
          fontFamily: "'Work Sans',sans-serif", marginBottom: '2px',
        }}>{title}</div>
        <div style={{
          fontSize: '13px', color: '#6b7280',
          fontFamily: "'Work Sans',sans-serif", lineHeight: 1.5,
        }}>{desc}</div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE REGISTER
══════════════════════════════════════════════ */
export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '',
    password: '', password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.password_confirmation);
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setErrors({ general: err.response?.data?.message || 'Une erreur est survenue.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const fadeIn = (delay = 0) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? 'translateY(0)' : 'translateY(24px)',
    transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`,
  });

  return (
    <div style={{
      minHeight: '100vh',
      background: '#ffffff',
      display: 'flex',
      fontFamily: "'Work Sans',sans-serif",
    }}>

      {/* ══ PANNEAU GAUCHE — Décoratif ══ */}
      <div
        className="hidden lg:flex"
        style={{
          width: '48%',
          position: 'relative',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px',
          overflow: 'hidden',
          background: 'linear-gradient(145deg, #f5f3ff 0%, #ede9fe 40%, #e0e7ff 100%)',
        }}
      >
        {/* Cercles décoratifs */}
        <div style={{
          position: 'absolute', top: '-80px', right: '-80px',
          width: '320px', height: '320px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', left: '-60px',
          width: '280px', height: '280px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(79,70,229,0.12) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', top: '40%', left: '20%',
          width: '180px', height: '180px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(167,139,250,0.1) 0%, transparent 70%)',
        }} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 5, ...fadeIn(0) }}>
          <Logo />
        </div>

        {/* Contenu central */}
        <div style={{ position: 'relative', zIndex: 5 }}>
          <div style={fadeIn(0.18)}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(124,58,237,0.1)',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: '100px', padding: '6px 14px',
              fontSize: '12px', fontWeight: 700,
              color: '#7c3aed', marginBottom: '20px',
              letterSpacing: '0.5px', textTransform: 'uppercase',
            }}>
              <UserPlus size={13} color="#7c3aed" strokeWidth={2.5} />
              Inscription gratuite
            </div>

            <h2 style={{
              fontSize: '36px', fontWeight: 900,
              color: '#0f172a', letterSpacing: '-0.8px',
              lineHeight: 1.2, marginBottom: '16px',
            }}>
              Rejoignez des milliers
              <br />
              <span style={{
                backgroundImage: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                d'équipes actives.
              </span>
            </h2>

            <p style={{
              fontSize: '16px', color: '#6b7280',
              lineHeight: 1.7, marginBottom: '32px',
            }}>
              Créez votre compte en quelques secondes et commencez
              à organiser vos projets dès maintenant.
            </p>
          </div>

          {/* Bénéfices */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', ...fadeIn(0.32) }}>
            <BenefitItem
              icon={UserPlus} color="#7c3aed" bg="#f5f3ff"
              title="Compte gratuit"
              desc="Aucune carte bancaire requise, inscription en 30 secondes"
            />
            <BenefitItem
              icon={Users} color="#0ea5e9" bg="#f0f9ff"
              title="Collaboration immédiate"
              desc="Invitez votre équipe dès la création du compte"
            />
            <BenefitItem
              icon={ShieldCheck} color="#10b981" bg="#ecfdf5"
              title="Sécurité garantie"
              desc="Données protégées, mots de passe chiffrés"
            />
          </div>
        </div>

        {/* Stats en bas */}
        <div style={{ position: 'relative', zIndex: 5, ...fadeIn(0.45) }}>
          <div style={{
            display: 'flex', gap: '0',
            background: 'rgba(255,255,255,0.6)',
            borderRadius: '16px', padding: '4px',
            border: '1px solid rgba(124,58,237,0.12)',
            backdropFilter: 'blur(8px)',
          }}>
            {[
              { v: '2k+', l: 'Utilisateurs' },
              { v: '98%', l: 'Satisfaction' },
              { v: '15k+', l: 'Tâches' },
            ].map((s, i) => (
              <div key={s.l} style={{
                flex: 1, textAlign: 'center',
                padding: '14px 8px',
                borderRight: i < 2 ? '1px solid rgba(124,58,237,0.1)' : 'none',
              }}>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#7c3aed' }}>{s.v}</div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ PANNEAU DROIT — Formulaire ══ */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        background: 'white',
        position: 'relative',
      }}>
        {/* Ligne de séparation verticale */}
        <div
          className="hidden lg:block"
          style={{
            position: 'absolute', left: 0, top: '10%', bottom: '10%',
            width: '1px',
            background: 'linear-gradient(180deg, transparent, #e5e7eb 20%, #e5e7eb 80%, transparent)',
          }}
        />

        {/* Logo mobile */}
        <div className="lg:hidden" style={{ marginBottom: '32px', ...fadeIn(0) }}>
          <Logo />
        </div>

        <div style={{
          width: '100%', maxWidth: '400px',
          ...fadeIn(0.1),
        }}>

          {/* En-tête */}
          <div style={{ marginBottom: '28px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: '48px', height: '48px', borderRadius: '14px',
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              marginBottom: '16px',
              boxShadow: '0 6px 16px rgba(124,58,237,0.3)',
            }}>
              <UserPlus size={22} color="white" strokeWidth={2.5} />
            </div>
            <h1 style={{
              fontSize: '28px', fontWeight: 900,
              color: '#0f172a', letterSpacing: '-0.5px',
              marginBottom: '8px',
            }}>
              Creer un compte
            </h1>
            <p style={{ fontSize: '15px', color: '#6b7280', lineHeight: 1.5 }}>
              Commencez gratuitement, sans carte bancaire
            </p>
          </div>

          {/* Erreur générale */}
          {errors.general && (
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
              {errors.general}
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

              {/* Nom */}
              <FloatingInput
                label="Nom complet"
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Jean Dupont"
                error={errors.name?.[0]}
              />

              {/* Email */}
              <FloatingInput
                label="Adresse email"
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="vous@exemple.com"
                error={errors.email?.[0]}
              />

              {/* Mot de passe */}
              <FloatingInput
                label="Mot de passe"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 8 caractères"
                error={errors.password?.[0]}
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

              {/* Confirmer */}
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

              {/* Indicateur force mot de passe */}
              {form.password.length > 0 && (
                <PasswordStrength password={form.password} />
              )}

              {/* Bouton submit */}
              <div style={{ marginTop: '4px' }}>
                <SubmitButton loading={loading} />
              </div>
            </div>
          </form>

          {/* Divider */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            margin: '20px 0',
          }}>
            <span style={{ flex: 1, height: '1px', background: '#f3f4f6' }} />
            <span style={{ fontSize: '13px', color: '#d1d5db', fontWeight: 500 }}>ou</span>
            <span style={{ flex: 1, height: '1px', background: '#f3f4f6' }} />
          </div>

          {/* Lien connexion */}
          <div style={{
            background: '#fafafa',
            border: '1px solid #f3f4f6',
            borderRadius: '14px',
            padding: '16px 20px',
            textAlign: 'center',
          }}>
            <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
              Deja un compte ?{' '}
              <Link
                to="/login"
                style={{
                  color: '#7c3aed', fontWeight: 700,
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.target.style.color = '#5b21b6'}
                onMouseLeave={e => e.target.style.color = '#7c3aed'}
              >
                Se connecter →
              </Link>
            </p>
          </div>

          {/* Retour accueil */}
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <Link
              to="/"
              style={{
                fontSize: '13px', color: '#9ca3af',
                textDecoration: 'none', fontWeight: 500,
                transition: 'color 0.2s',
                display: 'inline-flex', alignItems: 'center', gap: '4px',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#7c3aed'}
              onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}
            >
              ← Retour a l'accueil
            </Link>
          </div>
        </div>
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

/* ─── Indicateur force du mot de passe ─── */
function PasswordStrength({ password }) {
  const checks = [
    { label: '8 caractères min.', ok: password.length >= 8 },
    { label: 'Majuscule', ok: /[A-Z]/.test(password) },
    { label: 'Chiffre', ok: /[0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['#ef4444', '#f59e0b', '#10b981'];
  const labels = ['Faible', 'Moyen', 'Fort'];

  return (
    <div style={{ paddingLeft: '4px' }}>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            flex: 1, height: '4px', borderRadius: '100px',
            background: i < score ? colors[score - 1] : '#e5e7eb',
            transition: 'background 0.3s ease',
          }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          {checks.map(c => (
            <span key={c.label} style={{
              fontSize: '11px', fontWeight: 600,
              color: c.ok ? '#10b981' : '#9ca3af',
              display: 'flex', alignItems: 'center', gap: '3px',
              transition: 'color 0.2s',
              fontFamily: "'Work Sans',sans-serif",
            }}>
              <span style={{
                width: '5px', height: '5px', borderRadius: '50%',
                background: c.ok ? '#10b981' : '#d1d5db',
                transition: 'background 0.2s',
              }} />
              {c.label}
            </span>
          ))}
        </div>
        {score > 0 && (
          <span style={{
            fontSize: '11px', fontWeight: 700,
            color: colors[score - 1],
            fontFamily: "'Work Sans',sans-serif",
          }}>
            {labels[score - 1]}
          </span>
        )}
      </div>
    </div>
  );
}
