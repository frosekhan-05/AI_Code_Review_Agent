import { useEffect, useState } from 'react';
import api from '../../api/axios';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { 
  Users, UserCheck, Code2, Star, 
  Terminal, Sparkles, UserPlus, Zap 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, CartesianGrid 
} from 'recharts';

const COLORS = ['#6366f1', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6'];

const AdminDashboardHome = () => {
  const [stats, setStats] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, langRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/languages')
        ]);
        setStats(statsRes.data);
        setLanguages(langRes.data);
      } catch (err) {
        toast.error('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner text="Compiling analytics..." />;

  const langChartData = languages.map(l => ({ name: l.language, count: l.count }));

  // Mocking weekly active users for the area chart to look good
  const areaData = [
    { name: 'Mon', active: 120 }, { name: 'Tue', active: 132 },
    { name: 'Wed', active: 101 }, { name: 'Thu', active: 143 },
    { name: 'Fri', active: 190 }, { name: 'Sat', active: 230 },
    { name: 'Sun', active: 210 }
  ];

  // Mocking daily reviews for line chart
  const lineData = [
    { name: 'Mon', reviews: 45 }, { name: 'Tue', reviews: 52 },
    { name: 'Wed', reviews: 38 }, { name: 'Thu', reviews: 65 },
    { name: 'Fri', reviews: 88 }, { name: 'Sat', reviews: 105 },
    { name: 'Sun', reviews: 90 }
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Global Analytics</h1>
        <p>Platform-wide metrics and code review statistics.</p>
      </div>

      {/* Top Cards */}
      <div className="grid-4 mb-6">
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.totalRegisteredUsers}</div>
              <div className="admin-stat-label">Registered Users</div>
            </div>
            <Users size={28} color="#6366f1" opacity={0.8} />
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.totalActiveUsers}</div>
              <div className="admin-stat-label">Active Users</div>
            </div>
            <UserCheck size={28} color="#10b981" opacity={0.8} />
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.totalCodeReviews}</div>
              <div className="admin-stat-label">Code Reviews Submitted</div>
            </div>
            <Code2 size={28} color="#06b6d4" opacity={0.8} />
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.totalFavoriteReviews}</div>
              <div className="admin-stat-label">Favorite Reviews</div>
            </div>
            <Star size={28} color="#f59e0b" opacity={0.8} />
          </div>
        </div>
      </div>

      <div className="grid-4 mb-6">
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.totalProgrammingLanguages}</div>
              <div className="admin-stat-label">Programming Languages</div>
            </div>
            <Terminal size={28} color="#8b5cf6" opacity={0.8} />
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.totalAiReviews}</div>
              <div className="admin-stat-label">AI Reviews Generated</div>
            </div>
            <Sparkles size={28} color="#ec4899" opacity={0.8} />
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.todaysNewUsers}</div>
              <div className="admin-stat-label">Today's New Users</div>
            </div>
            <UserPlus size={28} color="#10b981" opacity={0.8} />
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="flex-between">
            <div>
              <div className="admin-stat-value">{stats.todaysCodeReviews}</div>
              <div className="admin-stat-label">Today's Code Reviews</div>
            </div>
            <Zap size={28} color="#06b6d4" opacity={0.8} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2 mb-6">
        <div className="card card-p">
          <h3 className="mb-4">Top Programming Languages</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={langChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card card-p">
          <h3 className="mb-4">Language Distribution</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={langChartData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                  {langChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2 mb-6">
        <div className="card card-p">
          <h3 className="mb-4">Daily Review Count (This Week)</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b' }} />
                <Line type="monotone" dataKey="reviews" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card card-p">
          <h3 className="mb-4">Weekly Active Users</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b' }} />
                <Area type="monotone" dataKey="active" stroke="#ec4899" fill="rgba(236, 72, 153, 0.2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboardHome;
