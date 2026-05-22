import { useApp } from '../../context/AppContext';
import ClockInOut from '../../components/ClockInOut';
import { isOverdue, formatDateTime } from '../../utils/dateUtils';
import { totalDuration, avgDuration, formatDuration, calcDuration } from '../../utils/duration';
import { colors, section, card as cardStyle } from '../../utils/theme';

function ProgressBar({ value, max, color, height = 8, label }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
          <span style={{ color: colors.muted }}>{label}</span>
          <span style={{ fontWeight: 600 }}>{Math.round(pct)}%</span>
        </div>
      )}
      <div style={{ background: colors.bg, borderRadius: '4px', height, overflow: 'hidden', width: '100%' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '4px', transition: 'width 0.4s' }} />
      </div>
    </div>
  );
}

const gradientCards = [
  { label: 'Total Tasks', icon: '📋', color: colors.primary },
  { label: 'Completed', icon: '✅', color: colors.success },
  { label: 'In Progress', icon: '🔄', color: colors.info },
  { label: 'Awaiting Approval', icon: '⏳', color: colors.warning },
  { label: 'Overdue', icon: '🔴', color: colors.danger },
];

export default function EmployeeDashboard() {
  const { currentUser, tasks, timeRecords, notifications, markNotifRead, getCurrentTaskForEmployee } = useApp();
  const myTasks = tasks.filter(t => t.assignedTo === currentUser?.id);
  const myRecords = timeRecords.filter(r => r.employeeId === currentUser?.id);
  const total = myTasks.length;
  const completed = myTasks.filter(t => t.status === 'complete').length;
  const inProgress = myTasks.filter(t => t.status === 'process').length;
  const awaiting = myTasks.filter(t => t.status === 'pending_approval').length;
  const overdue = myTasks.filter(t => t.status !== 'complete' && t.status !== 'pending_approval' && isOverdue(t.deadline)).length;
  const myNotifs = notifications.filter(n => n.forRole === 'employee' && n.targetEmployeeId === currentUser?.id);
  const currentTask = getCurrentTaskForEmployee(currentUser?.id);
  const weekRecords = myRecords.filter(r => {
    const d = new Date(r.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    return d >= weekAgo;
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecords = myRecords.filter(r => r.date === todayStr);

  return (
    <div style={section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: 0, color: colors.text, fontSize: '1.3rem' }}>
            Welcome, {currentUser?.name}
          </h2>
          <p style={{ margin: '2px 0 0', color: colors.muted, fontSize: '0.85rem' }}>
            {currentUser?.email} · {total} tasks assigned
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.8rem', color: colors.muted }}>Week Total</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: colors.text }}>{totalDuration(weekRecords)}</div>
        </div>
      </div>

      <ClockInOut employeeId={currentUser?.id} employeeName={currentUser?.name} />

      {currentTask && currentTask.status !== 'complete' && currentTask.status !== 'pending_approval' && (
        <div style={{ ...cardStyle, marginBottom: '16px', background: colors.primaryLight, border: `1px solid ${colors.primary}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: colors.primary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Current Task
              </span>
              <h3 style={{ margin: '4px 0', color: colors.text }}>{currentTask.title}</h3>
              <span style={{ fontSize: '0.8rem', color: colors.muted }}>Deadline: {formatDateTime(currentTask.deadline)}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                padding: '4px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
                background: currentTask.status === 'process' ? colors.infoLight : colors.warningLight,
                color: currentTask.status === 'process' ? colors.info : colors.warning,
              }}>
                {currentTask.status === 'process' ? 'In Progress' : 'Not Started'}
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Total Tasks', value: total, icon: '📋', color: colors.primary },
          { label: 'Completed', value: completed, icon: '✅', color: colors.success },
          { label: 'In Progress', value: inProgress, icon: '🔄', color: colors.info },
          { label: 'Awaiting Approval', value: awaiting, icon: '⏳', color: colors.warning },
          { label: 'Overdue', value: overdue, icon: '🔴', color: colors.danger },
        ].map(s => (
          <div key={s.label} style={{
            ...cardStyle, padding: '14px', borderLeft: `4px solid ${s.color}`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.3rem' }}>{s.icon}</span>
              <span style={{ fontSize: '1.3rem', fontWeight: 700, color: s.color }}>{s.value}</span>
            </div>
            <p style={{ margin: '4px 0 0', color: colors.muted, fontSize: '0.75rem' }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', color: colors.text, fontSize: '1rem' }}>Progress</h3>
          <div style={{ marginBottom: '16px' }}>
            <ProgressBar value={completed} max={total} color={colors.success} label="Task Completion" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
            <div style={{ padding: '8px', background: colors.bg, borderRadius: '6px' }}>
              <span style={{ color: colors.muted }}>Today sessions</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{todayRecords.length}</p>
            </div>
            <div style={{ padding: '8px', background: colors.bg, borderRadius: '6px' }}>
              <span style={{ color: colors.muted }}>Today time</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{totalDuration(todayRecords)}</p>
            </div>
            <div style={{ padding: '8px', background: colors.bg, borderRadius: '6px' }}>
              <span style={{ color: colors.muted }}>This week</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{totalDuration(weekRecords)}</p>
            </div>
            <div style={{ padding: '8px', background: colors.bg, borderRadius: '6px' }}>
              <span style={{ color: colors.muted }}>Avg / session</span>
              <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{avgDuration(myRecords)}</p>
            </div>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', color: colors.text, fontSize: '1rem' }}>Time Breakdown</h3>
          {myRecords.length === 0 ? (
            <p style={{ color: colors.muted, fontSize: '0.85rem', margin: 0 }}>No time records yet.</p>
          ) : (
            myRecords.slice(-5).reverse().map(r => {
              const task = tasks.find(t => t.id === r.taskId);
              return (
                <div key={r.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '6px 0', borderBottom: `1px solid ${colors.border}`,
                  fontSize: '0.8rem',
                }}>
                  <div style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <span style={{ color: colors.muted }}>{r.date}</span>
                    <span style={{ marginLeft: '8px', color: colors.text }}>{task?.title || 'Unknown'}</span>
                  </div>
                  <span style={{ fontWeight: 600, marginLeft: '8px', whiteSpace: 'nowrap' }}>
                    {formatDuration(r.clockIn, r.clockOut)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {myNotifs.length > 0 && (
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 12px', color: colors.text, fontSize: '1rem' }}>Notifications</h3>
          {myNotifs.map(n => (
            <div key={n.id} onClick={() => markNotifRead(n.id)}
              style={{
                padding: '10px 0', borderBottom: `1px solid ${colors.border}`,
                cursor: 'pointer', opacity: n.read ? 0.5 : 1,
              }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '1.1rem' }}>{n.type === 'approved' ? '✅' : '🔄'}</span>
                <div>
                  <strong style={{ fontSize: '0.85rem' }}>{n.title}</strong>
                  <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: colors.muted }}>{n.message}</p>
                  <span style={{ fontSize: '0.7rem', color: colors.muted }}>{formatDateTime(n.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
