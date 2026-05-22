import StatusBadge from './StatusBadge';
import { formatDateTime, isOverdue } from '../utils/dateUtils';
import { colors, card as cardStyle } from '../utils/theme';

export default function TaskCard({ task, employeeName, actions, sequenceLabel }) {
  const overdue = task.status !== 'complete' && task.status !== 'pending_approval' && isOverdue(task.deadline);

  const borderColor = overdue
    ? colors.danger
    : task.status === 'complete' ? colors.success
    : task.status === 'pending_approval' ? colors.warning
    : task.status === 'process' ? colors.primary
    : colors.border;

  return (
    <div style={{
      ...cardStyle, borderLeft: `4px solid ${borderColor}`, marginBottom: '12px',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {sequenceLabel && (
            <span style={{
              width: '24px', height: '24px', borderRadius: '50%',
              background: colors.primaryLight, color: colors.primary,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.7rem', fontWeight: 700, flexShrink: 0,
            }}>
              {sequenceLabel}
            </span>
          )}
          <div>
            <h4 style={{ margin: 0, fontSize: '0.95rem', color: colors.text }}>{task.title}</h4>
            {task.description && (
              <p style={{ margin: '2px 0 0', color: colors.muted, fontSize: '0.8rem' }}>{task.description}</p>
            )}
          </div>
        </div>
        <StatusBadge status={task.status} />
      </div>
      <div style={{ display: 'flex', gap: '16px', fontSize: '0.78rem', color: colors.muted, marginTop: '4px', flexWrap: 'wrap' }}>
        {employeeName && <span>Assigned to <strong style={{ color: colors.text }}>{employeeName}</strong></span>}
        <span>Deadline <strong style={{ color: overdue ? colors.danger : colors.text }}>{formatDateTime(task.deadline)}</strong></span>
        {task.rejectionNote && (
          <span style={{ color: colors.danger }}>Feedback: {task.rejectionNote}</span>
        )}
      </div>
      {actions && <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}
