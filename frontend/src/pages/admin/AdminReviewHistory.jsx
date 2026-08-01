import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { History, Search, FileCode2 } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const AdminReviewHistory = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/reviews?page=${page}&size=20`);
      setReviews(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page]);

  return (
    <div className="animate-fade-in">
      <div className="page-header flex-between">
        <div>
          <h1>Global Review History</h1>
          <p>Audit log of all code reviews generated on the platform.</p>
        </div>
      </div>

      <div className="card card-p mb-6">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User ID</th>
                  <th>Language</th>
                  <th>Score</th>
                  <th>Created At</th>
                  <th>Lines Analyzed</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map(r => (
                  <tr key={r.id}>
                    <td className="font-mono text-xs text-muted">#{r.id}</td>
                    <td>
                      <button 
                        className="btn btn-ghost btn-sm"
                        onClick={() => navigate(`/admin/users/${r.userId}`)}
                      >
                        User {r.userId}
                      </button>
                    </td>
                    <td>
                      <span className="badge badge-indigo" style={{textTransform: 'capitalize'}}>
                        {r.language}
                      </span>
                    </td>
                    <td>
                      <div className={`font-bold ${
                        r.score >= 80 ? 'text-success' : 
                        r.score >= 50 ? 'text-warning' : 'text-danger'
                      }`}>
                        {r.score}/100
                      </div>
                    </td>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
                    <td>
                      <div className="flex items-center gap-1 text-muted">
                        <FileCode2 size={14}/>
                        {r.codeContent ? r.codeContent.split('\n').length : 0} lines
                      </div>
                    </td>
                  </tr>
                ))}
                {reviews.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-muted">No reviews found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2 mt-4">
            <button 
              className="btn btn-secondary btn-sm"
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>
            <span className="text-sm text-muted">Page {page + 1} of {totalPages}</span>
            <button 
              className="btn btn-secondary btn-sm"
              disabled={page === totalPages - 1}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviewHistory;
