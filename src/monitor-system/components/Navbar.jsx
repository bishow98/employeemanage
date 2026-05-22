import { useApp } from '../context/AppContext';
import { colors, radius } from '../utils/theme';

const linkBase = {
  color: '#94a3b8', textDecoration: 'none', padding: '8px 16px',
  borderRadius: radius.md, cursor: 'pointer', fontSize: '0.875rem',
  fontWeight: 500, transition: 'all 0.2s',
};

export default function Navbar({ onNavigate, currentPage, onLogout }) {
  const { currentUser, getPendingApprovals, getUserNotifs } = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const pending = isAdmin ? getPendingApprovals().length : 0;
  const unreadNotifs = isAdmin
    ? getUserNotifs(currentUser.id, 'admin').filter(n => !n.read).length
    : getUserNotifs(currentUser.id, 'employee').filter(n => !n.read).length;

  const links = isAdmin ? [
    { key: 'admin-dashboard', label: 'Dashboard' },
    { key: 'admin-tasks', label: 'Tasks' },
    { key: 'admin-employees', label: 'Employees' },
    { key: 'admin-approvals', label: `Approvals${pending > 0 ? ` (${pending})` : ''}` },
    { key: 'admin-export', label: 'Export CSV' },
  ] : [
    { key: 'employee-dashboard', label: 'Dashboard' },
    { key: 'employee-tasks', label: 'My Tasks' },
  ];

  return (
    <nav style={{
      background: colors.navBg, padding: '0 24px', display: 'flex',
      justifyContent: 'space-between', alignItems: 'center', height: '60px',
      borderBottom: `1px solid rgba(255,255,255,0.06)`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>📋</span>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>Task Monitor</span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          {links.map(l => {
            const active = currentPage === l.key;
            return (
              <span
                key={l.key}
                onClick={() => onNavigate(l.key)}
                style={{
                  ...linkBase,
                  background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: active ? '#fff' : '#94a3b8',
                }}
              >
                {l.label}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {unreadNotifs > 0 && (
          <span style={{
            background: colors.danger, color: '#fff', fontSize: '0.7rem',
            fontWeight: 700, padding: '2px 8px', borderRadius: '10px',
          }}>
            {unreadNotifs} new
          </span>
        )}
        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          {currentUser?.name}
          <span style={{ color: isAdmin ? colors.warning : colors.info, marginLeft: '6px', fontSize: '0.75rem', fontWeight: 600 }}>
            ({currentUser?.role})
          </span>
        </span>
        <button onClick={onLogout} style={{
          padding: '6px 16px', background: 'transparent', border: '1px solid #334155',
          color: '#94a3b8', borderRadius: radius.md, cursor: 'pointer', fontSize: '0.8rem',
          transition: 'all 0.2s',
        }}
          onMouseOver={e => { e.target.style.background = 'rgba(255,255,255,0.05)'; e.target.style.color = '#fff'; }}
          onMouseOut={e => { e.target.style.background = 'transparent'; e.target.style.color = '#94a3b8'; }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
