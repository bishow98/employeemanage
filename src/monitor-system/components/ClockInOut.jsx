import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils/dateUtils';
import { formatDuration } from '../utils/duration';
import { colors, card as cardStyle, btn, input } from '../utils/theme';

export default function ClockInOut({ employeeId, employeeName, compact }) {
  const { clockIn, clockOut, isEmployeeClockedIn, timeRecords, tasks, getCurrentTaskForEmployee } = useApp();
  const clockedIn = isEmployeeClockedIn(employeeId);
  const activeRecord = timeRecords.find(r => r.employeeId === employeeId && !r.clockOut);
  const activeTask = activeRecord ? tasks.find(t => t.id === activeRecord.taskId) : null;
  const currentTask = getCurrentTaskForEmployee(employeeId);
  const todayRecords = timeRecords.filter(r => r.employeeId === employeeId && r.date === new Date().toISOString().split('T')[0]);
  const todayTotal = todayRecords.reduce((sum, r) => sum + (r.clockOut ? (new Date(r.clockOut) - new Date(r.clockIn)) : (Date.now() - new Date(r.clockIn).getTime())), 0);

  if (employeeId === undefined) return null;

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600,
          background: clockedIn ? colors.successLight : colors.dangerLight,
          color: clockedIn ? colors.success : colors.danger,
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
          {clockedIn ? `Clocked in${activeTask ? ` on "${activeTask.title}"` : ''}` : 'Offline'}
        </span>
        {clockedIn ? (
          <button onClick={() => clockOut(employeeId)} style={btn.small(colors.danger)}>Clock Out</button>
        ) : currentTask ? (
          <button onClick={() => clockIn(employeeId, currentTask.id)} style={btn.small(colors.primary)}>
            Clock In ({currentTask.title.slice(0, 20)}...)
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div style={{ ...cardStyle, background: colors.bg, marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <span style={{ fontSize: '1.2rem' }}>⏱</span>
        <h3 style={{ margin: 0, fontSize: '1rem', color: colors.text }}>Time Clock</h3>
        <span style={{
          marginLeft: 'auto', padding: '2px 10px', borderRadius: '12px',
          fontSize: '0.75rem', fontWeight: 600,
          background: clockedIn ? colors.successLight : colors.dangerLight,
          color: clockedIn ? colors.success : colors.danger,
        }}>
          {clockedIn ? '● Active Session' : '○ Not Clocked In'}
        </span>
      </div>

      <p style={{ margin: '0 0 12px', color: colors.muted, fontSize: '0.85rem' }}>
        Employee: <strong style={{ color: colors.text }}>{employeeName}</strong>
      </p>

      {todayRecords.length > 0 && (
        <div style={{ display: 'flex', gap: '20px', marginBottom: '12px', fontSize: '0.8rem', color: colors.muted }}>
          <span>Today: <strong style={{ color: colors.text }}>{Math.floor(todayTotal / 3600000)}h {Math.floor((todayTotal % 3600000) / 60000)}m</strong></span>
          <span>Sessions: <strong style={{ color: colors.text }}>{todayRecords.length}</strong></span>
        </div>
      )}

      {clockedIn && activeRecord ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: colors.success, fontWeight: 600, fontSize: '0.85rem' }}>
              Clocked in at {formatDateTime(activeRecord.clockIn)}
            </div>
            {activeTask && (
              <div style={{ color: colors.muted, fontSize: '0.8rem', marginTop: '2px' }}>
                Task: <strong>{activeTask.title}</strong>
                <span style={{ marginLeft: '8px' }}>
                  Duration: <strong>{formatDuration(activeRecord.clockIn, new Date().toISOString())}</strong>
                </span>
              </div>
            )}
          </div>
          <button onClick={() => clockOut(employeeId)} style={btn.danger}>
            Clock Out
          </button>
        </div>
      ) : (
        <div>
          <p style={{ margin: '0 0 8px', fontSize: '0.85rem', color: colors.muted }}>
            {currentTask
              ? `Current task ready: "${currentTask.title}"`
              : 'All tasks completed for this employee.'}
          </p>
          {currentTask && (
            <button onClick={() => clockIn(employeeId, currentTask.id)} style={btn.primary}>
              Clock In & Start "{currentTask.title}"
            </button>
          )}
        </div>
      )}
    </div>
  );
}
