import { useNavigate } from 'react-router-dom';
import { Star, Clock, Code2, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from '../utils/dateUtils';

const langColors = {
  javascript: '#f7df1e', typescript: '#3178c6', python: '#3776ab',
  java: '#f89820', 'c++': '#00599c', c: '#a8b9cc', 'c#': '#239120',
  php: '#8892be',
};

const getScoreColor = (score) => {
  if (score >= 90) return 'var(--success)';
  if (score >= 75) return 'var(--accent-indigo-light)';
  if (score >= 60) return 'var(--warning)';
  return 'var(--danger)';
};

const ReviewCard = ({ review, onFavoriteToggle, onDelete, showDelete = false }) => {
  const navigate = useNavigate();
  const langColor = langColors[review.language?.toLowerCase()] || 'var(--accent-indigo-light)';

  return (
    <div
      className="card review-card animate-fade-in"
      onClick={() => navigate(`/review/${review.id}`)}
    >
      <div className="review-card-header">
        <div>
          <div className="review-card-title truncate" style={{ maxWidth: 200 }}>
            {review.title || 'Untitled Review'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <div
              className="review-card-lang"
              style={{ background: `${langColor}15`, color: langColor, borderColor: `${langColor}30` }}
            >
              {review.language}
            </div>
            {review.status === 'failed' && (
              <span className="badge badge-danger">Failed</span>
            )}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="review-card-score" style={{ color: getScoreColor(review.score) }}>
            {review.score}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>score</div>
        </div>
      </div>

      {/* Mini progress bar */}
      <div className="progress-bar">
        <div className="progress-fill" style={{
          width: `${review.score}%`,
          background: `linear-gradient(90deg, ${getScoreColor(review.score)}, ${getScoreColor(Math.min(review.score + 10, 100))})`
        }} />
      </div>

      <div className="review-card-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: 12 }}>
          <Clock size={11} />
          <span>{formatDistanceToNow(review.created_at)}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {onFavoriteToggle && (
            <button
              className={`btn btn-ghost btn-icon fav-btn${review.is_favorite ? ' active' : ''}`}
              onClick={e => { e.stopPropagation(); onFavoriteToggle(review.id, review.is_favorite); }}
              title={review.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star size={14} fill={review.is_favorite ? 'currentColor' : 'none'} />
            </button>
          )}
          {showDelete && onDelete && (
            <button
              className="btn btn-ghost btn-icon"
              onClick={e => { e.stopPropagation(); onDelete(review.id); }}
              title="Delete review"
              style={{ color: 'var(--danger)' }}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;
