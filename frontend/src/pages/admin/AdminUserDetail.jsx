import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { 
  ArrowLeft, Mail, Calendar, Activity, 
  Code2, Star, Shield, Trash2, Key, Power
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const AdminUserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [id]);

  const fetchUser = async () => {
    try {
      const res = await api.get(`/admin/users/${id}`);
      setUser(res.data);
    } catch (err) {
      toast.error('Failed to load user details');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async () => {
    if (!window.confirm(`Are you sure you want to ${user.active ? 'deactivate' : 'activate'} this user?`)) return;
    setSubmitting(true);
    try {
      await api.put(`/admin/users/${id}/status`, { active: !user.active });
      toast.success(`User ${user.active ? 'deactivated' : 'activated'} successfully`);
      fetchUser();
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleRole = async () => {
    const newRole = user.role === 'ROLE_ADMIN' ? 'ROLE_USER' : 'ROLE_ADMIN';
    if (!window.confirm(`Change role to ${newRole === 'ROLE_ADMIN' ? 'Admin' : 'Consumer'}?`)) return;
    setSubmitting(true);
    try {
      await api.put(`/admin/users/${id}/role`, { role: newRole });
      toast.success('Role updated successfully');
      fetchUser();
    } catch (err) {
      toast.error('Failed to update role');
    } finally {
      setSubmitting(false);
    }
  };

  const resetPassword = async () => {
    if (!window.confirm('Send a temporary password to this user?')) return;
    setSubmitting(true);
    try {
      await api.post(`/admin/users/${id}/reset-password`);
      toast.success('Temporary password sent successfully');
    } catch (err) {
      toast.error('Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteUser = async () => {
    if (!window.confirm('WARNING: This will permanently delete the user and all their data. Proceed?')) return;
    setSubmitting(true);
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted successfully');
      navigate('/admin/users');
    } catch (err) {
      toast.error('Failed to delete user');
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner fullScreen />;

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <button className="btn btn-ghost" onClick={() => navigate('/admin/users')}>
          <ArrowLeft size={16} /> Back to Users
        </button>
      </div>

      <div className="grid-3 mb-6">
        {/* Profile Info */}
        <div className="card card-p col-span-2">
          <div className="flex items-start gap-6">
            <div className="sidebar-avatar" style={{ width: 80, height: 80, fontSize: 32 }}>
              {user.name.substring(0, 2).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex-between mb-2">
                <h1 className="text-2xl font-bold">{user.name}</h1>
                <span className={`badge ${user.active ? 'badge-success' : 'badge-danger'}`}>
                  {user.active ? 'Active' : 'Deactivated'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted mb-4">
                <Mail size={16} /> {user.email}
              </div>
              
              <div className="grid-2 mt-6">
                <div className="metric-row">
                  <div className="metric-label-row">
                    <span className="metric-name flex items-center gap-1"><Shield size={14}/> Role</span>
                    <span className="metric-value">{user.role === 'ROLE_ADMIN' ? 'Administrator' : 'Consumer'}</span>
                  </div>
                </div>
                <div className="metric-row">
                  <div className="metric-label-row">
                    <span className="metric-name flex items-center gap-1"><Calendar size={14}/> Joined</span>
                    <span className="metric-value">{new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="metric-row mt-4">
                  <div className="metric-label-row">
                    <span className="metric-name flex items-center gap-1"><Activity size={14}/> Last Login</span>
                    <span className="metric-value">{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="card card-p">
          <h3 className="mb-4">Admin Actions</h3>
          <div className="flex-col gap-3">
            <button 
              className="btn btn-secondary btn-full justify-start" 
              onClick={toggleStatus}
              disabled={submitting}
            >
              <Power size={16} className={user.active ? "text-danger" : "text-success"} />
              {user.active ? 'Deactivate Account' : 'Activate Account'}
            </button>
            <button 
              className="btn btn-secondary btn-full justify-start"
              onClick={toggleRole}
              disabled={submitting}
            >
              <Shield size={16} className="text-accent" />
              {user.role === 'ROLE_ADMIN' ? 'Demote to Consumer' : 'Promote to Admin'}
            </button>
            <button 
              className="btn btn-secondary btn-full justify-start"
              onClick={resetPassword}
              disabled={submitting}
            >
              <Key size={16} className="text-warning" />
              Reset Password
            </button>
            <div className="divider" style={{ margin: '8px 0' }}></div>
            <button 
              className="btn btn-danger btn-full justify-start"
              onClick={deleteUser}
              disabled={submitting}
            >
              <Trash2 size={16} />
              Delete User
            </button>
          </div>
        </div>
      </div>

      {/* Stats overview */}
      <h3 className="mb-4 text-lg font-bold">Activity Metrics</h3>
      <div className="grid-4 mb-6">
        <div className="admin-stat-card">
          <div className="admin-stat-value">{user.totalReviews}</div>
          <div className="admin-stat-label flex items-center gap-2"><Code2 size={14}/> Total Reviews</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{user.favoriteReviews}</div>
          <div className="admin-stat-label flex items-center gap-2"><Star size={14}/> Favorite Reviews</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{user.averageScore}/100</div>
          <div className="admin-stat-label flex items-center gap-2"><Activity size={14}/> Average Score</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value" style={{textTransform: 'capitalize'}}>{user.mostUsedLanguage}</div>
          <div className="admin-stat-label flex items-center gap-2"><Code2 size={14}/> Top Language</div>
        </div>
      </div>

    </div>
  );
};

export default AdminUserDetail;
