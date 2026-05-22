import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Navbar from './components/Navbar';
import AdminDashboard from './pages/admin/Dashboard';
import AdminTaskManagement from './pages/admin/TaskManagement';
import AdminEmployeeList from './pages/admin/EmployeeList';
import AdminApprovals from './pages/admin/Approvals';
import AdminExportCSV from './pages/admin/ExportCSV';
import EmployeeDashboard from './pages/employee/Dashboard';
import EmployeeMyTasks from './pages/employee/MyTasks';

function Main() {
  const { currentUser, logout } = useApp();
  const [page, setPage] = useState('admin-dashboard');

  if (!currentUser) return <Login />;

  const isAdmin = currentUser.role === 'admin';

  const handleLogout = () => { logout(); setPage('admin-dashboard'); };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar onNavigate={setPage} currentPage={page} onLogout={handleLogout} />

      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {isAdmin ? (
          <>
            {page === 'admin-dashboard' && <AdminDashboard />}
            {page === 'admin-tasks' && <AdminTaskManagement />}
            {page === 'admin-employees' && <AdminEmployeeList />}
            {page === 'admin-approvals' && <AdminApprovals />}
            {page === 'admin-export' && <AdminExportCSV />}
          </>
        ) : (
          <>
            {page === 'employee-dashboard' && <EmployeeDashboard />}
            {page === 'employee-tasks' && <EmployeeMyTasks />}
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
}
