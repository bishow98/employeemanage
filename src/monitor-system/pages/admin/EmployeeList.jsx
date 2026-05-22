import { useApp } from '../../context/AppContext';
import ClockInOut from '../../components/ClockInOut';
import { formatDateTime } from '../../utils/dateUtils';
import { formatDuration, totalDuration } from '../../utils/duration';
import { colors, section, card as cardStyle, btn, th, td } from '../../utils/theme';

export default function EmployeeList() {
  const { employees, tasks, timeRecords, approveTask, currentUser } = useApp();
  const empList = employees.filter(e => e.role === 'employee');

  return (
    <div style={section}>
      <h2 style={{ margin: '0 0 20px', color: colors.text, fontSize: '1.3rem' }}>Employee Monitor</h2>
      {empList.map(emp => {
        const empTasks = tasks.filter(t => t.assignedTo === emp.id).sort((a, b) => (a.sequenceOrder || 99) - (b.sequenceOrder || 99));
        const empRecords = timeRecords.filter(r => r.employeeId === emp.id);
        const activeRecord = empRecords.find(r => !r.clockOut);
        const pendingApprovalTasks = empTasks.filter(t => t.status === 'pending_approval');
        const completedTasks = empTasks.filter(t => t.status === 'complete').length;
        const totalTime = totalDuration(empRecords);
        const currentSeqTask = empTasks.find(t => t.status !== 'complete');

        const overdueTasks = empTasks.filter(t => {
          if (t.status === 'complete' || t.status === 'pending_approval') return false;
          return new Date(t.deadline) < new Date();
        }).length;

        return (
          <div key={emp.id} style={{ ...cardStyle, marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  background: activeRecord ? colors.successLight : colors.bg,
                  color: activeRecord ? colors.success : colors.muted,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '1rem',
                }}>
                  {emp.name.charAt(0)}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: colors.text }}>{emp.name}</h3>
                  <span style={{ color: colors.muted, fontSize: '0.8rem' }}>{emp.email}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{
                  padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 600,
                  background: colors.successLight, color: colors.success,
                }}>
                  {completedTasks}/{empTasks.length} tasks
                </span>
                <span style={{
                  padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 600,
                  background: activeRecord ? colors.successLight : colors.dangerLight,
                  color: activeRecord ? colors.success : colors.danger,
                }}>
                  {activeRecord ? '● Clocked In' : '○ Offline'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', fontSize: '0.8rem' }}>
              <div style={{ padding: '8px 12px', background: colors.bg, borderRadius: '6px', flex: 1 }}>
                <span style={{ color: colors.muted }}>Total Time Logged</span>
                <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{totalTime}</p>
              </div>
              <div style={{ padding: '8px 12px', background: colors.bg, borderRadius: '6px', flex: 1 }}>
                <span style={{ color: colors.muted }}>Sessions</span>
                <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{empRecords.length}</p>
              </div>
              <div style={{ padding: '8px 12px', background: overdueTasks > 0 ? colors.dangerLight : colors.bg, borderRadius: '6px', flex: 1 }}>
                <span style={{ color: overdueTasks > 0 ? colors.danger : colors.muted }}>Overdue</span>
                <p style={{ margin: '2px 0 0', fontWeight: 600, color: overdueTasks > 0 ? colors.danger : 'inherit' }}>{overdueTasks}</p>
              </div>
              <div style={{ padding: '8px 12px', background: colors.bg, borderRadius: '6px', flex: 1 }}>
                <span style={{ color: colors.muted }}>Current Step</span>
                <p style={{ margin: '2px 0 0', fontWeight: 600 }}>{currentSeqTask ? `#${currentSeqTask.sequenceOrder}` : 'Done'}</p>
              </div>
            </div>

            <ClockInOut employeeId={emp.id} employeeName={emp.name} />

            {pendingApprovalTasks.length > 0 && (
              <div style={{ marginTop: '12px', marginBottom: '12px' }}>
                <p style={{ fontWeight: 600, fontSize: '0.85rem', color: colors.warning, margin: '0 0 8px' }}>
                  Needs Approval
                </p>
                {pendingApprovalTasks.map(t => (
                  <div key={t.id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '8px 12px', background: colors.warningLight, borderRadius: '8px',
                    marginBottom: '6px',
                  }}>
                    <div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{t.title}</span>
                      <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: colors.muted }}>
                        Step #{t.sequenceOrder}
                      </span>
                    </div>
                    <button onClick={() => approveTask(t.id, currentUser.id)} style={btn.small(colors.success)}>
                      Approve
                    </button>
                  </div>
                ))}
              </div>
            )}

            <details style={{ marginTop: '12px' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600, color: colors.primary, fontSize: '0.85rem', padding: '4px 0' }}>
                Task Sequence ({empTasks.length})
              </summary>
              <div style={{ marginTop: '8px' }}>
                {empTasks.map(t => {
                  const isCurrent = t.id === currentSeqTask?.id;
                  return (
                    <div key={t.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '8px 12px', border: `1px solid ${isCurrent ? colors.primary : colors.border}`,
                      borderRadius: '6px', marginBottom: '6px',
                      background: isCurrent ? colors.primaryLight : 'transparent',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          width: '22px', height: '22px', borderRadius: '50%',
                          background: t.status === 'complete' ? colors.successLight : isCurrent ? colors.primaryLight : colors.bg,
                          color: t.status === 'complete' ? colors.success : isCurrent ? colors.primary : colors.muted,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.65rem', fontWeight: 700,
                        }}>
                          {t.status === 'complete' ? '✓' : t.sequenceOrder}
                        </span>
                        <div>
                          <strong style={{ fontSize: '0.85rem' }}>{t.title}</strong>
                          <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: colors.muted }}>
                            {t.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>

            {empRecords.length > 0 && (
              <details style={{ marginTop: '8px' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600, color: colors.success, fontSize: '0.85rem', padding: '4px 0' }}>
                  Time Records ({empRecords.length}) · {totalTime}
                </summary>
                <div style={{ marginTop: '8px', overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ background: colors.bg }}>
                        <th style={th}>Date</th>
                        <th style={th}>Task</th>
                        <th style={th}>Clock In</th>
                        <th style={th}>Clock Out</th>
                        <th style={th}>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empRecords.map(r => {
                        const task = tasks.find(t => t.id === r.taskId);
                        return (
                          <tr key={r.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                            <td style={td}>{r.date}</td>
                            <td style={td}><span style={{ fontSize: '0.75rem' }}>{task?.title || 'Unknown'}</span></td>
                            <td style={td}>{formatDateTime(r.clockIn)}</td>
                            <td style={td}>{r.clockOut ? formatDateTime(r.clockOut) : 'In Progress'}</td>
                            <td style={{ ...td, fontWeight: 600 }}>{formatDuration(r.clockIn, r.clockOut)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </div>
        );
      })}
    </div>
  );
}
