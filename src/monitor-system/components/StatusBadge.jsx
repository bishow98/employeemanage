import { colors } from '../utils/theme';

const map = {
  pending: { bg: colors.warningLight, color: colors.warning, label: 'Pending' },
  process: { bg: colors.infoLight, color: colors.info, label: 'In Progress' },
  pending_approval: { bg: '#fef3c7', color: '#b45309', label: 'Awaiting Approval' },
  complete: { bg: colors.successLight, color: colors.success, label: 'Completed' },
};

export default function StatusBadge({ status }) {
  const s = map[status] || { bg: '#f1f5f9', color: colors.muted, label: status };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '4px 12px', borderRadius: '20px',
      fontSize: '0.78rem', fontWeight: 600,
      background: s.bg, color: s.color,
    }}>
      <span style={{
        width: '8px', height: '8px', borderRadius: '50%',
        background: s.color, display: 'inline-block',
      }} />
      {s.label}
    </span>
  );
}
