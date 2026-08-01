import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ReviewReport from '../components/review/ReviewReport';
import CodeEditor from '../components/review/CodeEditor';
import DownloadReport from '../components/review/DownloadReport';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { ArrowLeft, Star, Trash2, Calendar, FileCode2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../components/utils/dateUtils';

const ReviewDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewCode, setViewCode] = useState(false);

  const fetchReview = async () => {
    try {
      const res = await api.get(`/reviews/${id}`);
      setReview(res.data.review);
    } catch {
      toast.error('Failed to load review details');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReview();
  }, [id]);

  const handleFavoriteToggle = async () => {
    if (!review) return;
    try {
      const res = await api.post(`/reviews/${review.id}/favorite`);
      setReview({ ...review, is_favorite: res.data.is_favorite });
      toast.success(res.data.is_favorite ? 'Added to favorites' : 'Removed from favorites');
    } catch {
      toast.error('Could not update favorite status');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this code review?')) return;
    try {
      await api.delete(`/reviews/${review.id}`);
      toast.success('Review deleted successfully');
      navigate('/history');
    } catch {
      toast.error('Could not delete review');
    }
  };

  if (loading) return <LoadingSpinner fullScreen text="Review report incoming..." />;
  if (!review) return null;

  return (
    <div className="page-container animate-fade-in">
      <div className="flex-between mb-4 flex-wrap gap-4">
        {/* Back and Meta info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button className="btn btn-secondary btn-icon" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{review.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1"><FileCode2 size={12} /> {review.language}</span>
              <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(review.created_at)}</span>
            </div>
          </div>
        </div>

        {/* Action triggers */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className={`btn btn-secondary btn-icon${review.is_favorite ? ' text-warning' : ''}`} onClick={handleFavoriteToggle}>
            <Star size={16} fill={review.is_favorite ? 'currentColor' : 'none'} />
          </button>
          <button className="btn btn-secondary btn-icon" onClick={handleDelete} style={{ color: 'var(--danger)' }}>
            <Trash2 size={16} />
          </button>
          <DownloadReport review={review} />
        </div>
      </div>

      {review.description && (
        <div className="card card-p-sm mb-4" style={{ background: 'rgba(255,255,255,0.01)' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block', textTransform: 'uppercase', marginBottom: 2 }}>Context</span>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{review.description}</p>
        </div>
      )}

      {/* Editor & Report Toggler */}
      <div className="card card-p-sm mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
          {viewCode ? 'Viewing Source Code' : 'Review Assessment'}
        </h3>
        <button className="btn btn-secondary btn-sm" onClick={() => setViewCode(!viewCode)}>
          {viewCode ? 'Show Report' : 'Show Original Code'}
        </button>
      </div>

      {viewCode ? (
        <div className="card">
          <CodeEditor
            value={review.source_code}
            language={review.language}
            readOnly
          />
        </div>
      ) : (
        <ReviewReport review={review} />
      )}
    </div>
  );
};

export default ReviewDetailPage;
