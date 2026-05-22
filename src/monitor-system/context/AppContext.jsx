import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { employees as initialEmployees, tasks as initialTasks, timeRecords as initialTimeRecords } from '../data/mockData';
import { calcDuration } from '../utils/duration';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [tasks, setTasks] = useState(initialTasks);
  const [timeRecords, setTimeRecords] = useState(initialTimeRecords);
  const [currentUser, setCurrentUser] = useState(null);
  const [approvalRequests, setApprovalRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const login = useCallback((email) => {
    const user = employees.find(e => e.email === email);
    if (user) setCurrentUser(user);
    return user;
  }, [employees]);

  const logout = useCallback(() => setCurrentUser(null), []);

  const addNotification = useCallback((notif) => {
    const n = { id: Date.now(), read: false, createdAt: new Date().toISOString(), ...notif };
    setNotifications(prev => [n, ...prev]);
    return n;
  }, []);

  const markNotifRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const addTask = useCallback((task) => {
    setTasks(prev => [...prev, {
      ...task, id: Date.now(), createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(), approvedBy: null, rejectionNote: null,
      sequenceOrder: prev.filter(t => t.assignedTo === task.assignedTo).length + 1,
    }]);
  }, []);

  const updateTask = useCallback((taskId, updates) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t));
  }, []);

  const getCurrentTaskForEmployee = useCallback((employeeId) => {
    const empTasks = tasks
      .filter(t => t.assignedTo === employeeId)
      .sort((a, b) => (a.sequenceOrder || 99) - (b.sequenceOrder || 99));
    const completedIds = empTasks.filter(t => t.status === 'complete').map(t => t.id);
    return empTasks.find(t => !completedIds.includes(t.id));
  }, [tasks]);

  const submitForApproval = useCallback((taskId, message) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    updateTask(taskId, { status: 'pending_approval', rejectionNote: null });
    const req = { id: Date.now(), taskId, employeeId: task.assignedTo, message: message || 'Task ready for review', submittedAt: new Date().toISOString() };
    setApprovalRequests(prev => [...prev, req]);
    const emp = employees.find(e => e.id === task.assignedTo);
    addNotification({
      type: 'approval_request',
      title: 'Approval Requested',
      message: `${emp?.name || 'An employee'} submitted "${task.title}" for approval.`,
      taskId, forRole: 'admin',
    });
    return req;
  }, [tasks, employees, updateTask, addNotification]);

  const approveTask = useCallback((taskId, adminId) => {
    updateTask(taskId, { status: 'complete', approvedBy: adminId });
    setApprovalRequests(prev => prev.filter(r => r.taskId !== taskId));
    const task = tasks.find(t => t.id === taskId);
    const admin = employees.find(e => e.id === adminId);
    const nextTask = tasks
      .filter(t => t.assignedTo === task?.assignedTo && t.status === 'pending')
      .sort((a, b) => (a.sequenceOrder || 99) - (b.sequenceOrder || 99))[0];
    addNotification({
      type: 'approved',
      title: 'Task Approved',
      message: `Your task "${task?.title}" has been approved.${nextTask ? ` "${nextTask.title}" is now available.` : ''}`,
      taskId, forRole: 'employee', targetEmployeeId: task?.assignedTo,
    });
  }, [tasks, employees, updateTask, addNotification]);

  const rejectTask = useCallback((taskId, adminId, reason) => {
    updateTask(taskId, { status: 'process', approvedBy: null, rejectionNote: reason });
    setApprovalRequests(prev => prev.filter(r => r.taskId !== taskId));
    const task = tasks.find(t => t.id === taskId);
    const admin = employees.find(e => e.id === adminId);
    addNotification({
      type: 'rejected', title: 'Task Needs Rework',
      message: `Your task "${task?.title}" was returned by ${admin?.name || 'Admin'}: ${reason}`,
      taskId, forRole: 'employee', targetEmployeeId: task?.assignedTo,
    });
  }, [tasks, employees, updateTask, addNotification]);

  const clockIn = useCallback((employeeId, taskId) => {
    const now = new Date().toISOString();
    const record = { id: Date.now(), employeeId, taskId, clockIn: now, clockOut: null, date: now.split('T')[0] };
    setTimeRecords(prev => [...prev, record]);
    setEmployees(prev => prev.map(e => e.id === employeeId ? { ...e, isClockedIn: true } : e));
    return record;
  }, []);

  const clockOut = useCallback((employeeId) => {
    const now = new Date().toISOString();
    setTimeRecords(prev => prev.map(r => r.employeeId === employeeId && !r.clockOut ? { ...r, clockOut: now } : r));
    setEmployees(prev => prev.map(e => e.id === employeeId ? { ...e, isClockedIn: false } : e));
  }, []);

  const getEmployeeTasks = useCallback((employeeId) => {
    return tasks.filter(t => t.assignedTo === employeeId).sort((a, b) => (a.sequenceOrder || 99) - (b.sequenceOrder || 99));
  }, [tasks]);

  const getEmployeeRecords = useCallback((employeeId) => {
    return timeRecords.filter(r => r.employeeId === employeeId).map(r => {
      const emp = employees.find(e => e.id === r.employeeId);
      const task = tasks.find(t => t.id === r.taskId);
      return { ...r, employeeName: emp?.name || 'Unknown', email: emp?.email || '', taskTitle: task?.title || 'Unknown', taskStatus: task?.status || '', deadline: task?.deadline || '', approvedBy: task?.approvedBy ? 'Approved' : 'Pending' };
    });
  }, [timeRecords, employees, tasks]);

  const getAllRecords = useCallback(() => {
    return timeRecords.map(r => {
      const emp = employees.find(e => e.id === r.employeeId);
      const task = tasks.find(t => t.id === r.taskId);
      return { ...r, employeeName: emp?.name || 'Unknown', email: emp?.email || '', taskTitle: task?.title || 'Unknown', taskStatus: task?.status || '', deadline: task?.deadline || '', approvedBy: task?.approvedBy ? 'Approved' : 'Pending' };
    });
  }, [timeRecords, employees, tasks]);

  const isEmployeeClockedIn = useCallback((employeeId) => {
    return timeRecords.some(r => r.employeeId === employeeId && !r.clockOut);
  }, [timeRecords]);

  const getPendingApprovals = useCallback(() => {
    return approvalRequests.map(req => {
      const task = tasks.find(t => t.id === req.taskId);
      const emp = employees.find(e => e.id === req.employeeId);
      return { ...req, task, employee: emp };
    });
  }, [approvalRequests, tasks, employees]);

  const getUserNotifs = useCallback((userId, role) => {
    return notifications.filter(n =>
      (n.forRole === role && (!n.targetEmployeeId || n.targetEmployeeId === userId))
    );
  }, [notifications]);

  const employeeStats = useMemo(() => {
    const empList = employees.filter(e => e.role === 'employee');
    return empList.map(emp => {
      const empTasks = tasks.filter(t => t.assignedTo === emp.id);
      const empRecords = timeRecords.filter(r => r.employeeId === emp.id);
      const totalMinutes = empRecords.reduce((sum, r) => sum + (calcDuration(r.clockIn, r.clockOut)?.totalMinutes || 0), 0);
      const completedTasks = empTasks.filter(t => t.status === 'complete').length;
      const pendingTasks = empTasks.filter(t => t.status === 'pending').length;
      const inProgress = empTasks.filter(t => t.status === 'process').length;
      const awaitingApproval = empTasks.filter(t => t.status === 'pending_approval').length;
      return {
        id: emp.id, name: emp.name, email: emp.email,
        totalTasks: empTasks.length, completedTasks, pendingTasks, inProgress, awaitingApproval,
        totalMinutes, records: empRecords.length,
        activeSession: empRecords.some(r => !r.clockOut),
      };
    });
  }, [employees, tasks, timeRecords]);

  return (
    <AppContext.Provider value={{
      employees, tasks, timeRecords, currentUser, login, logout,
      addTask, updateTask, clockIn, clockOut, approveTask, rejectTask,
      submitForApproval, getEmployeeTasks, getEmployeeRecords,
      getAllRecords, isEmployeeClockedIn, approvalRequests,
      getPendingApprovals, notifications, getUserNotifs,
      addNotification, markNotifRead, getCurrentTaskForEmployee,
      employeeStats, setEmployees, setTimeRecords,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
