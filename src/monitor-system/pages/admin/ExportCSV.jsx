import { useApp } from '../../context/AppContext';
import { exportToCSV } from '../../utils/csvExport';
import { formatDateTime } from '../../utils/dateUtils';
import { formatDuration, totalDuration } from '../../utils/duration';
import { colors, section, card as cardStyle, btn, th, td } from '../../utils/theme';

export default function ExportCSV() {
  const { getAllRecords } = useApp();
  const records = getAllRecords();
  const totalTime = totalDuration(records);

  return (
    <div style={section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: 0, color: colors.text, fontSize: '1.3rem' }}>Export Time Records</h2>
          <p style={{ margin: '2px 0 0', color: colors.muted, fontSize: '0.85rem' }}>
            {records.length} records · {totalTime} total logged time
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <button
          onClick={() => exportToCSV(records)}
          style={{ ...btn.success, padding: '12px 28px', fontSize: '0.95rem' }}
          disabled={records.length === 0}
        >
          Export All to CSV
        </button>
        <button
          onClick={() => {
            const completed = records.filter(r => r.clockOut);
            exportToCSV(completed, 'completed-time-records.csv');
          }}
          style={{ ...btn.primary, padding: '12px 28px', fontSize: '0.95rem' }}
          disabled={records.length === 0}
        >
          Export Completed Only
        </button>
      </div>

      <div style={{ overflowX: 'auto', ...cardStyle, padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
          <thead>
            <tr style={{ background: colors.navBg, color: '#fff' }}>
              <th style={th}>Employee</th>
              <th style={th}>Email</th>
              <th style={th}>Task</th>
              <th style={th}>Status</th>
              <th style={th}>Date</th>
              <th style={th}>Clock In</th>
              <th style={th}>Clock Out</th>
              <th style={th}>Duration</th>
              <th style={th}>Deadline</th>
              <th style={th}>Approval</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: colors.muted }}>
                  No time records yet. Employees need to clock in first.
                </td>
              </tr>
            ) : (
              records.map(r => (
                <tr key={r.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                  <td style={td}>{r.employeeName}</td>
                  <td style={td}>{r.email}</td>
                  <td style={td}>{r.taskTitle}</td>
                  <td style={td}>{r.taskStatus}</td>
                  <td style={td}>{r.date}</td>
                  <td style={td}>{formatDateTime(r.clockIn)}</td>
                  <td style={td}>{r.clockOut ? formatDateTime(r.clockOut) : 'In Progress'}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{formatDuration(r.clockIn, r.clockOut)}</td>
                  <td style={td}>{formatDateTime(r.deadline)}</td>
                  <td style={td}>{r.approvedBy}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
