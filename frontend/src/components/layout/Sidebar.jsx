import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Code2, History, Star, User,
  ShieldCheck, LogOut, ChevronLeft, ChevronRight,
  Sparkles, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/review', icon: Code2, label: 'New Review' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/favorites', icon: Star, label: 'Favorites' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Collapse toggle */}
      <button
        className="collapse-btn"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Logo */}
      <div className="sidebar-header">
        <div className="sidebar-logo-icon">
          <Sparkles size={18} color="#fff" />
        </div>
        <span className="sidebar-logo-text gradient-text">CodeReview AI</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main</div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            title={collapsed ? label : ''}
          >
            <Icon size={18} className="nav-icon" />
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="nav-section-label" style={{ marginTop: 8 }}>Admin</div>
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              title={collapsed ? 'Admin Panel' : ''}
            >
              <ShieldCheck size={18} className="nav-icon" />
              <span className="nav-label">Admin Panel</span>
            </NavLink>
          </>
        )}

        <div className="nav-section-label" style={{ marginTop: 8 }}>Quick</div>
        <NavLink
          to="/review"
          className="nav-item"
          title={collapsed ? 'New Review' : ''}
          style={{ background: 'rgba(99,102,241,0.08)', borderRadius: 8 }}
        >
          <Zap size={18} className="nav-icon" style={{ color: '#6366f1' }} />
          <span className="nav-label" style={{ color: '#818cf8', fontWeight: 700 }}>
            Analyze Code
          </span>
        </NavLink>
      </nav>

      {/* User Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={() => navigate('/profile')} title={collapsed ? user?.name : ''}>
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name truncate">{user?.name}</div>
            <div className="sidebar-user-role">{user?.role === 'ROLE_ADMIN' ? '⚡ Admin' : 'Developer'}</div>
          </div>
        </div>
        <button
          className="nav-item btn-ghost w-full"
          onClick={handleLogout}
          title={collapsed ? 'Logout' : ''}
          style={{ marginTop: 4, color: 'var(--danger)', borderRadius: 8 }}
        >
          <LogOut size={16} className="nav-icon" />
          <span className="nav-label">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
