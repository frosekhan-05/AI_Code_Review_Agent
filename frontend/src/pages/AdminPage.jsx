import { useEffect, useState } from 'react';
import api from '../api/axios';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import StatsCard from '../components/ui/StatsCard';
import { Users, Code, Award, Star, Trash2, UserCheck, UserX, Shield, ShieldOff } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const [uRes, aRes] = await Promise.all([
        api.get('/admin/users?size=100'),
        api.get('/admin/stats')
      ]);
      setUsers(uRes.data.content || uRes.data.users || []);
      setAnalytics(aRes.data || null);
    } catch {
      toast.error('Failed to retrieve administration dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user? All their reviews will be removed.')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted successfully');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete user');
    }
  };

  const handleToggleRole = async (id, currentRole) => {
    const newRole = currentRole === 'ROLE_ADMIN' ? 'ROLE_USER' : 'ROLE_ADMIN';
    if (!window.confirm(`Are you sure you want to make this user an ${newRole === 'ROLE_ADMIN' ? 'Admin' : 'Consumer'}?`)) return;
    try {
      await api.put(`/admin/users/${id}/role`, { role: newRole });
      toast.success('User role updated');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update role');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await api.put(`/admin/users/${id}/status`, { active: !currentStatus });
      toast.success('User status updated');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  if (loading) return <LoadingSpinner text="Analyzing global metrics..." />;

  const totals = analytics?.totals || {};
  const languages = analytics?.language_stats || [];

  return (
    <div className="page-container animate-fade-in">
      {/* Metrics Row */}
      <div className="grid-3 mb-6">
        <StatsCard icon={Users} label="Total Users" value={totals.total_users || 0} color="indigo" />
        <StatsCard icon={Shield} label="Total Admins" value={totals.total_admins || 0} color="purple" />
        <StatsCard icon={UserCheck} label="Total Consumers" value={totals.total_consumers || 0} color="emerald" />
      </div>

      <div className="mb-6">
        
        {/* Users list table */}
        <div className="card card-p">
          <h3 className="mb-4">System User Base</h3>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{u.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'ROLE_ADMIN' ? 'badge-danger' : 'badge-indigo'}`}>
                        {u.role === 'ROLE_ADMIN' ? 'Admin' : 'Consumer'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.active ? 'badge-success' : 'badge-danger'}`}>
                        {u.active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => handleToggleRole(u.id, u.role)}
                        title={u.role === 'ROLE_ADMIN' ? 'Demote to Consumer' : 'Promote to Admin'}
                        style={{ color: 'var(--accent-purple)' }}
                      >
                        {u.role === 'ROLE_ADMIN' ? <ShieldOff size={14} /> : <Shield size={14} />}
                      </button>
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => handleToggleStatus(u.id, u.active)}
                        title={u.active ? 'Deactivate User' : 'Activate User'}
                        style={{ color: u.active ? 'var(--danger)' : 'var(--success)' }}
                      >
                        {u.active ? <UserX size={14} /> : <UserCheck size={14} />}
                      </button>
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => handleDeleteUser(u.id)}
                        title="Delete User"
                        style={{ color: 'var(--danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        </div>


      </div>
    </div>
  );
};

export default AdminPage;
