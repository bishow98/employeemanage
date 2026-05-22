import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import TaskCard from '../../components/TaskCard';
import { colors, section, card as cardStyle, btn, input } from '../../utils/theme';

export default function MyTasks() {
  const { currentUser, tasks, updateTask, submitForApproval, employees, isEmployeeClockedIn, timeRecords, getCurrentTaskForEmployee } = useApp();
  const myTasks = tasks.filter(t => t.assignedTo === currentUser?.id).sort((a, b) => (a.sequenceOrder || 99) - (b.sequenceOrder || 99));
  const empMap = Object.fromEntries(employees.map(e => [e.id, e.name]));
  const clockedIn = isEmployeeClockedIn(currentUser?.id);
  const activeRecord = timeRecords.find(r => r.employeeId === currentUser?.id && !r.clockOut);
  const currentTask = getCurrentTaskForEmployee(currentUser?.id);
  const [submitModal, setSubmitModal] = useState(null);
  const [approvalMsg, setApprovalMsg] = useState('');

  const handleSubmitApproval = () => {
    if (!submitModal) return;
    submitForApproval(submitModal, approvalMsg || 'Task is complete and ready for review.');
    setSubmitModal(null);
    setApprovalMsg('');
  };

  return (
    <div style={section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: '0', color: colors.text, fontSize: '1.3rem' }}>My Tasks</h2>
          <p style={{ margin: '2px 0 0', color: colors.muted, fontSize: '0.85rem' }}>
            {myTasks.length} task{myTasks.length !== 1 ? 's' : ''} · Sequential mode: complete each task to unlock the next
          </p>
        </div>
        {currentTask && (
          <div style={{
            padding: '6px 14px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600,
            background: currentTask.status === 'complete' ? colors.successLight : currentTask.status === 'process' ? colors.infoLight : colors.warningLight,
            color: currentTask.status === 'complete' ? colors.success : currentTask.status === 'process' ? colors.info : colors.warning,
          }}>
            {currentTask.status === 'complete' ? 'All done!' : `Active: Task ${currentTask.sequenceOrder}`}
          </div>
        )}
      </div>

      {!clockedIn && (
        <div style={{
          background: colors.warningLight, color: colors.warning,
          padding: '12px 16px', borderRadius: '8px', marginBottom: '16px',
          border: `1px solid ${colors.warning}`, fontSize: '0.85rem',
        }}>
          Clock in to the current task to start working on it.
        </div>
      )}

      {currentTask && (
        <div style={{
          ...cardStyle, marginBottom: '20px',
          background: `linear-gradient(135deg, ${colors.primaryLight}, #eef2ff)`,
          border: `2px solid ${colors.primary}`,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
            <div>
              <span style={{
                fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '1px', color: colors.primary,
              }}>
                Current Task · Step {currentTask.sequenceOrder} of {myTasks.length}
              </span>
              <h3 style={{ margin: '4px 0', color: colors.text, fontSize: '1.05rem' }}>{currentTask.title}</h3>
              <p style={{ margin: 0, color: colors.muted, fontSize: '0.85rem' }}>{currentTask.description}</p>
            </div>
          </div>

          {clockedIn && activeRecord && activeRecord.taskId === currentTask.id && (
            <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
              {currentTask.status === 'pending' && (
                <button onClick={() => updateTask(currentTask.id, { status: 'process' })}
                  style={btn.small(colors.primary)}>Start Working</button>
              )}
              {currentTask.status === 'process' && (
                <button onClick={() => setSubmitModal(currentTask.id)}
                  style={btn.small(colors.success)}>Mark Complete & Send for Approval</button>
              )}
              {currentTask.status === 'pending_approval' && (
                <span style={{ fontSize: '0.85rem', color: colors.warning, fontWeight: 500 }}>
                  Submitted for admin review
                </span>
              )}
            </div>
          )}

          {currentTask.status === 'pending_approval' && (
            <div style={{
              marginTop: '8px', padding: '8px 12px', background: colors.warningLight,
              borderRadius: '6px', fontSize: '0.8rem', color: colors.warning,
            }}>
              This task is pending admin approval. You will be notified when it's approved or needs rework.
            </div>
          )}
        </div>
      )}

      {currentTask && currentTask.status !== 'pending_approval' && (
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ margin: '0 0 8px', color: colors.text, fontSize: '0.9rem' }}>Task Sequence</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
            {myTasks.map((t, i) => {
              const isComplete = t.status === 'complete';
              const isCurrent = t.id === currentTask.id;
              return (
                <div key={t.id} style={{
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isComplete ? colors.successLight : isCurrent ? colors.primaryLight : colors.bg,
                    color: isComplete ? colors.success : isCurrent ? colors.primary : colors.muted,
                    fontWeight: 700, fontSize: '0.8rem',
                    border: `2px solid ${isComplete ? colors.success : isCurrent ? colors.primary : colors.border}`,
                  }}>
                    {isComplete ? '✓' : t.sequenceOrder}
                  </div>
                  <div style={{ fontSize: '0.7rem', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: isCurrent ? colors.text : colors.muted }}>
                    {t.title}
                  </div>
                  {i < myTasks.length - 1 && (
                    <div style={{
                      width: '16px', height: '2px',
                      background: isComplete ? colors.success : colors.border,
                    }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!currentTask && myTasks.length > 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', padding: '40px', marginBottom: '16px' }}>
          <p style={{ fontSize: '2.5rem', margin: '0 0 8px' }}>🎉</p>
          <p style={{ color: colors.success, fontWeight: 600, fontSize: '1.1rem', margin: '0 0 4px' }}>
            All tasks completed!
          </p>
          <p style={{ color: colors.muted, fontSize: '0.85rem', margin: 0 }}>
            {myTasks.length} task{myTasks.length !== 1 ? 's' : ''} finished. Great work!
          </p>
        </div>
      )}

      {myTasks.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '2rem', margin: '0 0 8px' }}>📋</p>
          <p style={{ color: colors.muted, margin: 0 }}>No tasks assigned yet.</p>
        </div>
      )}

      {submitModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: colors.card, borderRadius: '12px', padding: '24px',
            width: '400px', maxWidth: '90%',
          }}>
            <h3 style={{ margin: '0 0 8px', color: colors.text }}>Submit for Approval</h3>
            <p style={{ color: colors.muted, fontSize: '0.85rem', margin: '0 0 16px' }}>
              Add a note for the admin reviewing your work.
            </p>
            <textarea
              value={approvalMsg}
              onChange={e => setApprovalMsg(e.target.value)}
              placeholder="Brief summary of what was completed..."
              rows={3}
              style={{ ...input, resize: 'vertical', fontFamily: 'inherit' }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'flex-end' }}>
              <button onClick={() => { setSubmitModal(null); setApprovalMsg(''); }}
                style={{ ...btn.ghost, border: `1px solid ${colors.border}` }}>
                Cancel
              </button>
              <button onClick={handleSubmitApproval} style={btn.success}>
                Submit for Approval
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
