import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StatsCard from '../components/ui/StatsCard';
import ReviewCard from '../components/ui/ReviewCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import {
  Code, Star, AlertTriangle, Shield, CheckCircle,
  TrendingUp, Award, AwardIcon, Sparkles
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/reviews/dashboard');
      setData(res.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleFavoriteToggle = async (id, isFavorite) => {
    try {
      await api.post(`/reviews/${id}/favorite`);
      fetchDashboardData();
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } catch {
      toast.error('Could not update favorite status');
    }
  };

  if (loading) return <LoadingSpinner fullScreen text="Powering up dashboard..." />;

  const stats = data?.stats || {};
  const recent = data?.recent_reviews || [];
  const chartData = data?.monthly_stats || [];
  const scoreDist = data?.score_distribution || {};

  return (
    <div className="page-container animate-fade-in stagger">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
        <div>
          <h1>Welcome Back!</h1>
          <p>Here's a breakdown of your recent code reviews and quality trends.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/review')}>
          <Sparkles size={16} /> Analyze New Code
        </button>
      </div>

      {/* Stats row */}
      <div className="grid-4 mb-6">
        <StatsCard icon={Code} label="Total Reviews" value={stats.total_reviews || 0} color="indigo" />
        <StatsCard icon={Award} label="Average Score" value={stats.avg_score || 0} color="cyan" suffix="/100" />
        <StatsCard icon={AwardIcon} label="Best Score" value={stats.best_score || 0} color="emerald" suffix="/100" />
        <StatsCard icon={Star} label="Favorites" value={data?.favorites_count || 0} color="purple" />
      </div>

      <div className="grid-3 mb-6">
        {/* Quality Trend Chart */}
        <div className="card card-p" style={{ gridColumn: 'span 2' }}>
          <h3 className="mb-4 flex items-center gap-2">
            <TrendingUp size={16} style={{ color: 'var(--accent-cyan)' }} />
            Code Score Trend
          </h3>
          <div style={{ width: '100%', height: 220 }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-indigo)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--accent-indigo)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#0d0f24', border: '1px solid var(--border-glass)', borderRadius: 8, color: '#fff' }} />
                  <Area type="monotone" dataKey="avg_score" stroke="var(--accent-indigo)" fillOpacity={1} fill="url(#scoreGlow)" strokeWidth={2} name="Score" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex-center w-full h-full text-muted text-sm">Submit reviews to build quality trends.</div>
            )}
          </div>
        </div>

        {/* Score distribution breakdown */}
        <div className="card card-p flex flex-col">
          <h3 className="mb-4">Review Ratings</h3>
          <div className="flex-col gap-3 flex-1" style={{ justifyContent: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span className="flex items-center gap-2"><CheckCircle size={14} className="sev-low" /> Excellent (90-100)</span>
              <span className="font-bold">{scoreDist.excellent || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span className="flex items-center gap-2"><CheckCircle size={14} className="text-accent" /> Good (75-89)</span>
              <span className="font-bold">{scoreDist.good || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span className="flex items-center gap-2"><AlertTriangle size={14} className="sev-medium" /> Average (60-74)</span>
              <span className="font-bold">{scoreDist.average || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span className="flex items-center gap-2"><Shield size={14} className="sev-high" /> Poor & Critical (&lt;60)</span>
              <span className="font-bold">{(scoreDist.poor || 0) + (scoreDist.critical || 0)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reviews section */}
      <div>
        <h3 className="mb-4">Recently Reviewed Files</h3>
        {recent.length > 0 ? (
          <div className="grid-3">
            {recent.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))}
          </div>
        ) : (
          <div className="card card-p text-center text-muted" style={{ padding: 40 }}>
            No recent reviews. Try uploading or pasting code now.
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
