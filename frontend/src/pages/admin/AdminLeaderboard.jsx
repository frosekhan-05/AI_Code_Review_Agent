import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Trophy, Code2, Award, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const AdminLeaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/admin/leaderboard');
        setLeaders(res.data);
      } catch (err) {
        toast.error('Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Platform Leaderboard</h1>
        <p>Top contributors based on code review submissions.</p>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card card-p mb-6">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>User</th>
                  <th>Total Reviews</th>
                  <th>Average Score</th>
                  <th>Best Score</th>
                  <th>Languages Used</th>
                </tr>
              </thead>
              <tbody>
                {leaders.map((leader, index) => (
                  <tr key={leader.id}>
                    <td>
                      <div className="flex items-center gap-2 font-bold">
                        {index === 0 && <Trophy size={18} color="#f59e0b" />}
                        {index === 1 && <Trophy size={18} color="#94a3b8" />}
                        {index === 2 && <Trophy size={18} color="#b45309" />}
                        {index > 2 && <span className="text-muted w-[18px] text-center">{leader.rank}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="sidebar-avatar" style={{ width: 32, height: 32, fontSize: 12 }}>
                          {leader.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="font-semibold text-primary">{leader.name}</div>
                      </div>
                    </td>
                    <td className="font-bold text-accent">{leader.totalReviews}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Award size={14} className="text-muted"/> {leader.averageScore}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-warning"/> {leader.bestScore}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Code2 size={14} className="text-muted"/> {leader.languagesUsed}
                      </div>
                    </td>
                  </tr>
                ))}
                {leaders.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-muted">No data available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeaderboard;
