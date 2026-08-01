import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, Trophy, Code2, 
  History, Settings, LogOut, ChevronLeft, ChevronRight,
  ShieldAlert, Activity, FileText
} from 'lucide-react';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { to: '/admin/languages', icon: Code2, label: 'Languages' },
  { to: '/admin/reviews', icon: History, label: 'Review History' },
  { to: '/admin/analytics', icon: Activity, label: 'Analytics' },
  { to: '/admin/logs', icon: FileText, label: 'System Logs' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

const AdminSidebar = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'A';

  return (
    <aside className={`sidebar admin-sidebar${collapsed ? ' collapsed' : ''}`} style={{ background: '#0f172a', borderRight: '1px solid #1e293b' }}>
      <button
        className="collapse-btn"
        onClick={() => setCollapsed(!collapsed)}
        style={{ background: '#1e293b', border: '1px solid #334155', color: '#94a3b8' }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      <div className="sidebar-header" style={{ borderBottom: '1px solid #1e293b' }}>
        <div className="sidebar-logo-icon" style={{ background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)' }}>
          <ShieldAlert size={18} color="#fff" />
        </div>
        <span className="sidebar-logo-text" style={{ color: '#f8fafc', fontWeight: 700, letterSpacing: '-0.5px' }}>Admin Portal</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label" style={{ color: '#64748b' }}>Administration</div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item admin-nav-item${isActive ? ' active' : ''}`}
            title={collapsed ? label : ''}
          >
            <Icon size={18} className="nav-icon" />
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}

        <div className="nav-section-label" style={{ marginTop: 8, color: '#64748b' }}>Switch</div>
        <NavLink
          to="/dashboard"
          className="nav-item admin-nav-item"
          title={collapsed ? 'Consumer App' : ''}
          style={{ color: '#94a3b8' }}
        >
          <ChevronLeft size={18} className="nav-icon" />
          <span className="nav-label">Back to App</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer" style={{ borderTop: '1px solid #1e293b' }}>
        <div className="sidebar-user" onClick={() => navigate('/profile')}>
          <div className="sidebar-avatar" style={{ background: '#334155', color: '#f8fafc' }}>{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name truncate" style={{ color: '#f8fafc' }}>{user?.name}</div>
            <div className="sidebar-user-role" style={{ color: '#ec4899' }}>Super Admin</div>
          </div>
        </div>
        <button
          className="nav-item admin-nav-item w-full"
          onClick={handleLogout}
          title={collapsed ? 'Logout' : ''}
          style={{ marginTop: 4, color: '#ef4444' }}
        >
          <LogOut size={16} className="nav-icon" />
          <span className="nav-label">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
