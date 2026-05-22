const employees = [
  { id: 1, name: 'Alice Johnson', email: 'alice@company.com', role: 'employee', isClockedIn: false },
  { id: 2, name: 'Bob Smith', email: 'bob@company.com', role: 'employee', isClockedIn: false },
  { id: 3, name: 'Charlie Brown', email: 'charlie@company.com', role: 'employee', isClockedIn: false },
  { id: 4, name: 'Admin User', email: 'admin@company.com', role: 'admin', isClockedIn: false },
];

const tasks = [
  {
    id: 1, title: 'Q1 Financial Report',
    description: 'Prepare and review Q1 financial statements',
    assignedTo: 1, deadline: '2026-05-20T18:00:00',
    status: 'process', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-10T09:00:00', updatedAt: '2026-05-12T14:30:00',
    sequenceOrder: 2,
  },
  {
    id: 2, title: 'Client Onboarding Flow',
    description: 'Complete the client onboarding automation',
    assignedTo: 2, deadline: '2026-05-22T17:00:00',
    status: 'pending', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-11T10:00:00', updatedAt: '2026-05-11T10:00:00',
    sequenceOrder: 2,
  },
  {
    id: 3, title: 'Database Migration',
    description: 'Migrate legacy data to new SQL server',
    assignedTo: 3, deadline: '2026-05-25T23:59:00',
    status: 'pending', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-12T08:00:00', updatedAt: '2026-05-12T08:00:00',
    sequenceOrder: 4,
  },
  {
    id: 4, title: 'Update Security Policies',
    description: 'Review and update company security policies',
    assignedTo: 1, deadline: '2026-05-18T17:00:00',
    status: 'complete', approvedBy: 4, rejectionNote: null,
    createdAt: '2026-05-08T09:00:00', updatedAt: '2026-05-15T16:00:00',
    sequenceOrder: 1,
  },
  {
    id: 5, title: 'Customer Survey Analysis',
    description: 'Analyze Q1 customer satisfaction survey results and prepare summary',
    assignedTo: 1, deadline: '2026-05-28T17:00:00',
    status: 'pending', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-13T09:00:00', updatedAt: '2026-05-13T09:00:00',
    sequenceOrder: 3,
  },
  {
    id: 6, title: 'API Documentation Update',
    description: 'Update all internal API documentation for the new release',
    assignedTo: 2, deadline: '2026-05-30T17:00:00',
    status: 'pending', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-14T10:00:00', updatedAt: '2026-05-14T10:00:00',
    sequenceOrder: 3,
  },
  {
    id: 7, title: 'Server Patch Deployment',
    description: 'Apply latest security patches to all production servers',
    assignedTo: 3, deadline: '2026-05-19T23:59:00',
    status: 'pending', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-15T08:00:00', updatedAt: '2026-05-15T08:00:00',
    sequenceOrder: 1,
  },
  {
    id: 8, title: 'Performance Benchmarking',
    description: 'Run and document performance benchmarks for the new deployment',
    assignedTo: 3, deadline: '2026-05-22T17:00:00',
    status: 'pending', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-16T09:00:00', updatedAt: '2026-05-16T09:00:00',
    sequenceOrder: 2,
  },
  {
    id: 9, title: 'Log Analysis Dashboard',
    description: 'Build a dashboard for real-time log analysis',
    assignedTo: 3, deadline: '2026-06-01T17:00:00',
    status: 'pending', approvedBy: null, rejectionNote: null,
    createdAt: '2026-05-17T10:00:00', updatedAt: '2026-05-17T10:00:00',
    sequenceOrder: 3,
  },
  {
    id: 10, title: 'Employee Handbook Revision',
    description: 'Review and update the employee handbook for 2026',
    assignedTo: 2, deadline: '2026-05-18T17:00:00',
    status: 'complete', approvedBy: 4, rejectionNote: null,
    createdAt: '2026-05-05T09:00:00', updatedAt: '2026-05-14T16:00:00',
    sequenceOrder: 1,
  },
];

const timeRecords = [];

export { employees, tasks, timeRecords };
