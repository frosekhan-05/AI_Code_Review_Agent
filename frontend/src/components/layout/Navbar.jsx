import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Search, Bell, Plus, Moon } from 'lucide-react';
import { useState } from 'react';

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your code reviews' },
  '/review': { title: 'New Code Review', subtitle: 'Submit code for AI analysis' },
  '/history': { title: 'Review History', subtitle: 'All your past code reviews' },
  '/favorites': { title: 'Favorites', subtitle: 'Your bookmarked reviews' },
  '/profile': { title: 'Profile', subtitle: 'Manage your account' },
  '/admin': { title: 'Admin Panel', subtitle: 'Manage users and analytics' },
};

const Navbar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');

  const pageInfo = pageTitles[location.pathname] || { title: 'Code Review AI', subtitle: '' };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/history?keyword=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  return (
    <header className="topbar">
      <div style={{ flex: 1 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{pageInfo.title}</h2>
        {pageInfo.subtitle && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{pageInfo.subtitle}</p>
        )}
      </div>

      <form onSubmit={handleSearch} className="topbar-search">
        <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search reviews..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </form>

      <div className="topbar-actions">
        <button
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/review')}
          style={{ marginLeft: 8 }}
        >
          <Plus size={14} />
          New Review
        </button>
        <button className="topbar-btn" title="Notifications">
          <Bell size={16} />
        </button>
        <div
          style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, cursor: 'pointer'
          }}
          onClick={() => navigate('/profile')}
          title={user?.name}
        >
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
