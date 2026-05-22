import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { colors, radius, input } from '../utils/theme';

export default function Login() {
  const { login, employees } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const user = login(email);
    if (!user) { setError('Invalid email. Use one of the demo accounts below.'); return; }
    setError('');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(135deg, ${colors.navBg} 0%, #1e293b 100%)`,
      padding: '20px',
    }}>
      <div style={{
        background: colors.card, padding: '40px', borderRadius: radius.xl,
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)', width: '420px', maxWidth: '100%',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '56px', height: '56px', background: colors.primaryLight,
            borderRadius: radius.lg, display: 'flex', alignItems: 'center',
            justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.5rem',
          }}>📋</div>
          <h2 style={{ margin: '0 0 4px', color: colors.text, fontSize: '1.5rem' }}>Task Monitor</h2>
          <p style={{ margin: 0, color: colors.muted, fontSize: '0.9rem' }}>Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '0.9rem', color: colors.text }}>
              Email address
            </label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@company.com"
              style={input}
              autoFocus
              required
            />
          </div>
          {error && (
            <p style={{
              color: colors.danger, fontSize: '0.85rem', margin: '0 0 16px',
              padding: '10px', background: colors.dangerLight, borderRadius: radius.md,
            }}>
              {error}
            </p>
          )}
          <button type="submit" style={{
            width: '100%', padding: '12px', background: colors.primary, color: '#fff',
            border: 'none', borderRadius: radius.md, fontSize: '1rem', fontWeight: 600,
            cursor: 'pointer', transition: 'opacity 0.2s',
          }}
            onMouseOver={e => e.target.style.opacity = '0.9'}
            onMouseOut={e => e.target.style.opacity = '1'}
          >
            Sign In
          </button>
        </form>

        <div style={{
          marginTop: '28px', padding: '16px', background: colors.bg,
          borderRadius: radius.md, fontSize: '0.8rem',
        }}>
          <p style={{ margin: '0 0 10px', fontWeight: 600, color: colors.text }}>Demo Accounts</p>
          {employees.map(e => (
            <div key={e.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '6px 0', borderBottom: '1px solid ' + colors.border,
              fontSize: '0.85rem',
            }}>
              <span style={{ color: colors.text }}>{e.name}</span>
              <span style={{
                padding: '2px 8px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 600,
                background: e.role === 'admin' ? colors.primaryLight : colors.infoLight,
                color: e.role === 'admin' ? colors.primary : colors.info,
              }}>
                {e.role}
              </span>
              <code style={{
                background: colors.card, padding: '2px 8px', borderRadius: radius.sm,
                color: colors.muted, fontSize: '0.8rem',
              }}>
                {e.email}
              </code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
