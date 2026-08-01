import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { User, KeyRound, Award, Code, Star, CheckCircle, Plus, Mail, ChevronRight } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ActivityHeatmap from '../components/profile/ActivityHeatmap';

const ProfilePage = () => {
  const { user, refreshProfile } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Profile Edit
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Security Edit (Password & Email)
  const [email, setEmail] = useState('');
  const [expandedRow, setExpandedRow] = useState(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingSecurity, setUpdatingSecurity] = useState(false);

  const fetchProfileStats = async () => {
    try {
      const data = await refreshProfile();
      if (data) {
        setStats(data.stats);
        setName(data.user.name);
        setEmail(data.user.email);
        setAvatar(data.user.avatar || '');
      }
    } catch {
      toast.error('Failed to load user profile statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileStats();
  }, []);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const toastId = toast.loading('Uploading avatar...');
    try {
      await api.post('/auth/avatar', formData);
      await fetchProfileStats();
      toast.success('Avatar updated successfully', { id: toastId });
    } catch (err) {
      toast.error('Failed to upload avatar', { id: toastId });
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name cannot be empty');

    setUpdatingProfile(true);
    try {
      await api.put('/auth/profile', { name, avatar });
      await fetchProfileStats();
      toast.success('Profile updated successfully');
      setExpandedRow(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleUpdateSecurity = async (e) => {
    e.preventDefault();
    if (expandedRow === 'password' && newPassword && !currentPassword) {
      return toast.error('Current password is required to change your password');
    }
    if (newPassword && newPassword.length < 6) return toast.error('New password must be at least 6 characters');

    setUpdatingSecurity(true);
    try {
      await api.put('/auth/change-password', { 
        current_password: currentPassword, 
        new_password: newPassword,
        email: email
      });
      setCurrentPassword('');
      setNewPassword('');
      await fetchProfileStats();
      toast.success('Account security settings updated successfully');
      setExpandedRow(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdatingSecurity(false);
    }
  };

  if (loading) return <LoadingSpinner text="Retrieving profile details..." />;

  return (
    <div className="page-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Activity Heatmap */}
      {stats && (
        <ActivityHeatmap 
          activityMap={stats.activity_map} 
          activeDays={stats.active_days} 
          maxStreak={stats.max_streak} 
          pastYearSubmissions={stats.past_year_submissions} 
        />
      )}

      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Stats and metadata Summary */}
        <div className="card card-p flex flex-col gap-6" style={{ gridColumn: 'span 1' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10 }}>
          <div style={{ position: 'relative', width: 72, height: 72 }}>
            <div style={{
              width: '100%', height: '100%', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-purple))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900,
              overflow: 'hidden'
            }}>
              {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                  user?.name?.charAt(0).toUpperCase()
              )}
            </div>
            <label style={{
              position: 'absolute', bottom: -4, right: -4,
              width: 24, height: 24, borderRadius: '50%',
              background: 'var(--accent-indigo)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', border: '2px solid var(--bg-card)'
            }} title="Upload new photo">
              <Plus size={14} strokeWidth={3} />
              <input type="file" style={{ display: 'none' }} accept="image/*" onChange={handleAvatarUpload} />
            </label>
          </div>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>{user?.name}</h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{user?.email}</p>
          </div>
        </div>

        <div className="divider" style={{ margin: 0 }} />

        <div className="flex-col gap-4">
          <div className="flex items-center gap-3">
            <Code size={16} style={{ color: 'var(--accent-indigo-light)' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>TOTAL REVIEWS</div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{stats?.total_reviews || 0}</div>
            </div>
          </div>

          <div className="flex items-center gap-3" style={{ marginTop: 12 }}>
            <Award size={16} style={{ color: 'var(--accent-cyan)' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>AVERAGE SCORE</div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{stats?.avg_score || 0}/100</div>
            </div>
          </div>

          <div className="flex items-center gap-3" style={{ marginTop: 12 }}>
            <Star size={16} style={{ color: 'var(--accent-purple)' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>FAVORITES BOOKMARKED</div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{stats?.favorites || 0}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Forms profile editing - Redesigned as List */}
      <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        <div>
          <h3 style={{ fontSize: 18, marginBottom: 4 }}>General Settings</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>Manage your account details and security settings.</p>
          
          <div className="settings-list">
            
            {/* NAME ROW */}
            <div className="settings-row" onClick={() => setExpandedRow(expandedRow === 'name' ? null : 'name')}>
              <div className="settings-row-icon"><User size={18} /></div>
              <div className="settings-row-content">
                <span className="settings-row-label">Full Name</span>
                <span className="settings-row-value">{user?.name}</span>
              </div>
              <div className="settings-row-arrow"><ChevronRight size={18} /></div>
            </div>
            {expandedRow === 'name' && (
              <div className="settings-expanded-content">
                <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Update Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <button type="submit" className="btn btn-primary" disabled={updatingProfile}>
                      {updatingProfile ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setExpandedRow(null)} className="btn btn-secondary" style={{ background: 'transparent', border: '1px solid var(--border-color)' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* EMAIL ROW */}
            <div className="settings-row" onClick={() => setExpandedRow(expandedRow === 'email' ? null : 'email')}>
              <div className="settings-row-icon"><Mail size={18} /></div>
              <div className="settings-row-content">
                <span className="settings-row-label">Email Address</span>
                <span className="settings-row-value">{user?.email}</span>
              </div>
              <div className="settings-row-arrow"><ChevronRight size={18} /></div>
            </div>
            {expandedRow === 'email' && (
              <div className="settings-expanded-content">
                <form onSubmit={handleUpdateSecurity} className="flex flex-col gap-4">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Update Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <button type="submit" className="btn btn-primary" disabled={updatingSecurity}>
                      {updatingSecurity ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setExpandedRow(null)} className="btn btn-secondary" style={{ background: 'transparent', border: '1px solid var(--border-color)' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* PASSWORD ROW */}
            <div className="settings-row" onClick={() => setExpandedRow(expandedRow === 'password' ? null : 'password')}>
              <div className="settings-row-icon"><KeyRound size={18} /></div>
              <div className="settings-row-content">
                <span className="settings-row-label">Password</span>
                <span className="settings-row-value">********</span>
              </div>
              <div className="settings-row-arrow"><ChevronRight size={18} /></div>
            </div>
            {expandedRow === 'password' && (
              <div className="settings-expanded-content">
                <form onSubmit={handleUpdateSecurity} className="flex flex-col gap-4">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <button type="submit" className="btn btn-primary" disabled={updatingSecurity}>
                      {updatingSecurity ? 'Saving...' : 'Save Password'}
                    </button>
                    <button type="button" onClick={() => { setExpandedRow(null); setCurrentPassword(''); setNewPassword(''); }} className="btn btn-secondary" style={{ background: 'transparent', border: '1px solid var(--border-color)' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default ProfilePage;
