import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { colors, section, card as cardStyle, btn, input } from '../../utils/theme';

export default function Approvals() {
  const { getPendingApprovals, approveTask, rejectTask, currentUser } = useApp();
  const pending = getPendingApprovals();
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const handleApprove = (taskId) => {
    approveTask(taskId, currentUser.id);
  };

  const handleReject = () => {
    if (!rejectModal || !rejectReason.trim()) { alert('Please provide feedback'); return; }
    rejectTask(rejectModal, currentUser.id, rejectReason.trim());
    setRejectModal(null);
    setRejectReason('');
  };

  return (
    <div style={section}>
      <h2 style={{ margin: '0 0 20px', color: colors.text, fontSize: '1.3rem' }}>
        Approvals
        {pending.length > 0 && (
          <span style={{
            marginLeft: '12px', fontSize: '0.8rem', fontWeight: 600,
            background: colors.warningLight, color: colors.warning,
            padding: '2px 10px', borderRadius: '12px',
          }}>
            {pending.length} pending
          </span>
        )}
      </h2>

      {pending.length === 0 ? (
        <div style={{ ...cardStyle, textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '2rem', margin: '0 0 8px' }}>✅</p>
          <p style={{ color: colors.muted, margin: 0 }}>No pending approvals. All tasks are up to date.</p>
        </div>
      ) : (
        pending.map(apr => (
          <div key={apr.id} style={{
            ...cardStyle, marginBottom: '16px',
            borderLeft: `4px solid ${colors.warning}`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', color: colors.text }}>{apr.task?.title}</h3>
                <p style={{ margin: '4px 0 0', color: colors.muted, fontSize: '0.85rem' }}>
                  Submitted by <strong>{apr.employee?.name}</strong>
                </p>
              </div>
            </div>

            <div style={{
              background: colors.bg, padding: '12px', borderRadius: '8px',
              marginBottom: '12px', fontSize: '0.85rem',
            }}>
              <strong style={{ color: colors.text }}>Employee Note:</strong>
              <p style={{ margin: '4px 0 0', color: colors.muted }}>{apr.message}</p>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => handleApprove(apr.taskId)} style={btn.success}>
                Approve
              </button>
              <button onClick={() => setRejectModal(apr.taskId)} style={btn.danger}>
                Reject with Feedback
              </button>
            </div>
          </div>
        ))
      )}

      {rejectModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: colors.card, borderRadius: '12px', padding: '24px',
            width: '400px', maxWidth: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <h3 style={{ margin: '0 0 12px', color: colors.text }}>Reject with Feedback</h3>
            <p style={{ color: colors.muted, fontSize: '0.85rem', margin: '0 0 16px' }}>
              Provide feedback on what needs to be improved so the employee can rework the task.
            </p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="What needs to be changed or improved..."
              rows={4}
              style={{ ...input, resize: 'vertical', fontFamily: 'inherit' }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'flex-end' }}>
              <button onClick={() => { setRejectModal(null); setRejectReason(''); }}
                style={{ ...btn.ghost, border: `1px solid ${colors.border}` }}>
                Cancel
              </button>
              <button onClick={handleReject} style={btn.danger}>
                Submit Feedback & Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
