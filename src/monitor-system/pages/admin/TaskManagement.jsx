import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime, isOverdue } from '../../utils/dateUtils';
import { colors, section, card as cardStyle, btn, input, th, td } from '../../utils/theme';

export default function TaskManagement() {
  const { tasks, employees, addTask, updateTask, approveTask, rejectTask, currentUser } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '', deadline: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.assignedTo || !form.deadline) { alert('Please fill all fields'); return; }
    addTask({ title: form.title, description: form.description, assignedTo: Number(form.assignedTo), deadline: new Date(form.deadline).toISOString(), status: 'pending' });
    setForm({ title: '', description: '', assignedTo: '', deadline: '' });
    setShowForm(false);
  };

  const handleReject = () => {
    if (!rejectModal || !rejectReason.trim()) { alert('Please provide feedback'); return; }
    rejectTask(rejectModal, currentUser.id, rejectReason.trim());
    setRejectModal(null);
    setRejectReason('');
  };

  const empMap = Object.fromEntries(employees.map(e => [e.id, e.name]));

  return (
    <div style={section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: colors.text, fontSize: '1.3rem' }}>Task Management</h2>
        <button onClick={() => setShowForm(!showForm)} style={showForm ? btn.danger : btn.primary}>
          {showForm ? 'Cancel' : '+ New Task'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ ...cardStyle, marginBottom: '20px', background: colors.bg }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: 600, fontSize: '0.85rem' }}>Title</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={input} placeholder="Task title" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: 600, fontSize: '0.85rem' }}>Assign To</label>
              <select value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })} style={input}>
                <option value="">-- Select --</option>
                {employees.filter(e => e.role === 'employee').map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: 600, fontSize: '0.85rem' }}>Deadline</label>
              <input type="datetime-local" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} style={input} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: 600, fontSize: '0.85rem' }}>Description</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={input} placeholder="Optional description" />
            </div>
          </div>
          <button type="submit" style={{ ...btn.success, marginTop: '16px' }}>Create Task</button>
        </form>
      )}

      <div style={{ overflowX: 'auto', ...cardStyle, padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: colors.bg }}>
              <th style={th}>Task</th>
              <th style={th}>Assigned To</th>
              <th style={th}>Deadline</th>
              <th style={th}>Status</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => {
              const overdue = t.status !== 'complete' && t.status !== 'pending_approval' && isOverdue(t.deadline);
              return (
                <tr key={t.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                  <td style={td}>
                    <strong style={{ fontSize: '0.9rem' }}>{t.title}</strong>
                    {t.description && <p style={{ margin: '2px 0 0', color: colors.muted, fontSize: '0.8rem' }}>{t.description}</p>}
                    {t.rejectionNote && <p style={{ margin: '2px 0 0', color: colors.danger, fontSize: '0.8rem' }}>Feedback: {t.rejectionNote}</p>}
                  </td>
                  <td style={td}>{empMap[t.assignedTo] || 'Unknown'}</td>
                  <td style={{ ...td, color: overdue ? colors.danger : 'inherit' }}>{formatDateTime(t.deadline)}</td>
                  <td style={td}><StatusBadge status={t.status} /></td>
                  <td style={td}>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {t.status === 'pending' && (
                        <button onClick={() => updateTask(t.id, { status: 'process' })} style={btn.small(colors.primary)}>Start</button>
                      )}
                      {t.status === 'process' && (
                        <button onClick={() => updateTask(t.id, { status: 'pending' })} style={btn.small(colors.warning)}>Reset</button>
                      )}
                      {t.status === 'pending_approval' && (
                        <>
                          <button onClick={() => approveTask(t.id, currentUser.id)} style={btn.small(colors.success)}>Approve</button>
                          <button onClick={() => setRejectModal(t.id)} style={btn.small(colors.danger)}>Reject</button>
                        </>
                      )}
                      {t.status !== 'complete' && t.status !== 'pending_approval' && (
                        <button onClick={() => updateTask(t.id, { status: 'pending' })} style={btn.small(colors.warning)}>Reset</button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {rejectModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: colors.card, borderRadius: '12px', padding: '24px',
            width: '400px', maxWidth: '90%',
          }}>
            <h3 style={{ margin: '0 0 12px', color: colors.text }}>Reject with Feedback</h3>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="What needs to be improved..."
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
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
