import { useApp } from '../../context/AppContext';
import { isOverdue } from '../../utils/dateUtils';
import { totalDuration, avgDuration } from '../../utils/duration';
import { colors, section, card as cardStyle } from '../../utils/theme';

function ProgressBar({ value, max, color, height = 8 }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div style={{ background: colors.bg, borderRadius: '4px', height, overflow: 'hidden', width: '100%' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '4px', transition: 'width 0.4s' }} />
    </div>
  );
}

function CircularStat({ value, label, color, size = 80, stroke = 6, max = 100 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.bg} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s' }} />
      </svg>
      <div style={{ marginTop: '-64px', paddingTop: '28px', fontSize: '1.2rem', fontWeight: 700, color }}>
        {value}{max > 1 ? `/${max}` : ''}
      </div>
      <div style={{ fontSize: '0.7rem', color: colors.muted, marginTop: '4px' }}>{label}</div>
    </div>
  );
}

const gradientCards = [
  { label: 'Total Tasks', icon: '📋', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
  { label: 'Completed', icon: '✅', gradient: 'linear-gradient(135deg, #10b981, #059669)' },
  { label: 'In Progress', icon: '🔄', gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)' },
  { label: 'Awaiting Approval', icon: '⏳', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
  { label: 'Overdue', icon: '🔴', gradient: 'linear-gradient(135deg, #ef4444, #dc2626)' },
  { label: 'Clocked In Now', icon: '🟢', gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)' },
];

export default function AdminDashboard() {
  const { employees, tasks, timeRecords, getPendingApprovals, notifications, markNotifRead, employeeStats, currentUser } = useApp();
  const totalEmployees = employees.filter(e => e.role === 'employee').length;
  const totalTasks = tasks.length;
  const completed = tasks.filter(t => t.status === 'complete').length;
  const inProgress = tasks.filter(t => t.status === 'process').length;
  const awaitingApproval = tasks.filter(t => t.status === 'pending_approval').length;
  const overdue = tasks.filter(t => t.status !== 'complete' && t.status !== 'pending_approval' && isOverdue(t.deadline)).length;
  const activeClocks = timeRecords.filter(r => !r.clockOut).length;
  const pendingApprovals = getPendingApprovals();
  const adminNotifs = notifications.filter(n => n.forRole === 'admin').slice(0, 5);

  const totalTimeAll = timeRecords.reduce((sum, r) => sum + (r.clockOut ? (new Date(r.clockOut) - new Date(r.clockIn)) : 0), 0);
  const totalHoursAll = Math.floor(totalTimeAll / 3600000);
  const totalMinAll = Math.floor((totalTimeAll % 3600000) / 60000);

  const stats = [
    { label: 'Total Tasks', value: totalTasks, color: colors.primary },
    { label: 'Completed', value: completed, color: colors.success },
    { label: 'In Progress', value: inProgress, color: colors.info },
    { label: 'Awaiting Approval', value: awaitingApproval, color: colors.warning },
    { label: 'Overdue', value: overdue, color: colors.danger },
    { label: 'Clocked In', value: activeClocks, color: colors.secondary },
  ];

  return (
    <div style={section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: 0, color: colors.text, fontSize: '1.3rem' }}>Admin Dashboard</h2>
          <p style={{ margin: '2px 0 0', color: colors.muted, fontSize: '0.85rem' }}>
            {totalEmployees} employees · {totalTasks} total tasks · {totalHoursAll}h {totalMinAll}m logged
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {pendingApprovals.length > 0 && (
            <span style={{
              padding: '6px 14px', background: colors.warningLight, color: colors.warning,
              borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600,
            }}>
              {pendingApprovals.length} pending approval{pendingApprovals.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        {stats.map((s, i) => (
          <div key={s.label} style={{
            ...cardStyle, padding: '18px', border: 'none',
            background: gradientCards[i].gradient, color: '#fff',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <span style={{ fontSize: '1.5rem' }}>{gradientCards[i].icon}</span>
            </div>
            <p style={{ margin: '8px 0 0', fontSize: '1.6rem', fontWeight: 700 }}>{s.value}</p>
            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', opacity: 0.85 }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', color: colors.text, fontSize: '1rem' }}>Completion Overview</h3>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
              <span style={{ color: colors.muted }}>Overall Progress</span>
              <span style={{ fontWeight: 600 }}>{totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0}%</span>
            </div>
            <ProgressBar value={completed} max={totalTasks} color={colors.success} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
            <div style={{ padding: '8px', background: colors.bg, borderRadius: '6px' }}>
              <span style={{ color: colors.muted }}>In Progress</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{inProgress}</p>
            </div>
            <div style={{ padding: '8px', background: colors.bg, borderRadius: '6px' }}>
              <span style={{ color: colors.muted }}>Awaiting Approval</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{awaitingApproval}</p>
            </div>
            <div style={{ padding: '8px', background: colors.bg, borderRadius: '6px' }}>
              <span style={{ color: colors.muted }}>Pending</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{tasks.filter(t => t.status === 'pending').length}</p>
            </div>
            <div style={{ padding: '8px', background: colors.dangerLight, borderRadius: '6px' }}>
              <span style={{ color: colors.danger }}>Overdue</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600, color: colors.danger }}>{overdue}</p>
            </div>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', color: colors.text, fontSize: '1rem' }}>Employee Performance</h3>
          <div style={{ overflow: 'auto', maxHeight: '200px' }}>
            {employeeStats.map(es => {
              const pct = es.totalTasks > 0 ? Math.round((es.completedTasks / es.totalTasks) * 100) : 0;
              return (
                <div key={es.id} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                    <strong style={{ color: colors.text }}>{es.name}</strong>
                    <span style={{ color: colors.muted }}>{es.completedTasks}/{es.totalTasks} tasks · {Math.floor(es.totalMinutes / 60)}h {es.totalMinutes % 60}m</span>
                  </div>
                  <ProgressBar value={es.completedTasks} max={es.totalTasks} color={
                    pct >= 75 ? colors.success : pct >= 40 ? colors.warning : colors.danger
                  } height={6} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {pendingApprovals.length > 0 && (
          <div style={{ ...cardStyle, borderLeft: `4px solid ${colors.warning}` }}>
            <h3 style={{ margin: '0 0 12px', color: colors.text, fontSize: '1rem' }}>
              Pending Approvals
            </h3>
            {pendingApprovals.map(apr => (
              <div key={apr.id} style={{
                padding: '10px 0', borderBottom: `1px solid ${colors.border}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: '0.85rem' }}>{apr.task?.title}</strong>
                  <span style={{ fontSize: '0.75rem', color: colors.muted }}>{apr.employee?.name}</span>
                </div>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: colors.muted }}>{apr.message}</p>
              </div>
            ))}
          </div>
        )}

        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', color: colors.text, fontSize: '1rem' }}>Recent Activity</h3>
          {adminNotifs.length === 0 ? (
            <p style={{ color: colors.muted, fontSize: '0.85rem', margin: 0 }}>No recent activity.</p>
          ) : (
            adminNotifs.map(n => (
              <div key={n.id} onClick={() => markNotifRead(n.id)}
                style={{ padding: '8px 0', borderBottom: `1px solid ${colors.border}`, cursor: 'pointer', opacity: n.read ? 0.5 : 1 }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span>{n.type === 'approval_request' ? '📩' : n.type === 'approved' ? '✅' : '🔄'}</span>
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: '0.8rem' }}>{n.title}</strong>
                    <p style={{ margin: '0', fontSize: '0.75rem', color: colors.muted }}>{n.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
