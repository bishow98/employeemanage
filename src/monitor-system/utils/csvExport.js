import { formatDuration as fd, calcDuration } from './duration';

export function exportToCSV(records, filename = 'time-records.csv') {
  if (!records || records.length === 0) {
    alert('No records to export');
    return;
  }

  const headers = [
    'Employee ID', 'Employee Name', 'Email',
    'Task ID', 'Task Title', 'Task Status',
    'Date', 'Clock In', 'Clock Out',
    'Duration (minutes)', 'Duration (formatted)',
    'Deadline', 'Approved By',
  ];

  const rows = records.map(r => {
    const d = calcDuration(r.clockIn, r.clockOut);
    return [
      r.employeeId, r.employeeName, r.email,
      r.taskId, r.taskTitle, r.taskStatus,
      r.date,
      r.clockIn ? new Date(r.clockIn).toLocaleString() : 'N/A',
      r.clockOut ? new Date(r.clockOut).toLocaleString() : 'Not Clocked Out',
      d ? d.totalMinutes : '',
      fd(r.clockIn, r.clockOut),
      r.deadline ? new Date(r.deadline).toLocaleString() : 'N/A',
      r.approvedBy || 'Pending',
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
