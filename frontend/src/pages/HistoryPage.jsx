import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ReviewCard from '../components/ui/ReviewCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const HistoryPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search filter states
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [language, setLanguage] = useState('all');
  const [rating, setRating] = useState('all');
  const [scoreMin, setScoreMin] = useState('');
  const [scoreMax, setScoreMax] = useState('');

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const isFilterApplied = keyword || language !== 'all' || rating !== 'all' || scoreMin || scoreMax;
      
      let res;
      if (isFilterApplied) {
        res = await api.get('/reviews/search', {
          params: {
            keyword: keyword || undefined,
            language: language !== 'all' ? language : undefined,
            rating: rating !== 'all' ? rating : undefined,
            score_min: scoreMin || undefined,
            score_max: scoreMax || undefined,
          }
        });
      } else {
        res = await api.get('/reviews');
      }
      setReviews(res.data.reviews || []);
    } catch {
      toast.error('Failed to retrieve review history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchReviews();
  };

  const handleFavoriteToggle = async (id, isFavorite) => {
    try {
      await api.post(`/reviews/${id}/favorite`);
      setReviews(prev => prev.map(r => r.id === id ? { ...r, is_favorite: !isFavorite } : r));
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } catch {
      toast.error('Could not toggle favorite');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this code review permanent?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setReviews(prev => prev.filter(r => r.id !== id));
      toast.success('Review deleted');
    } catch {
      toast.error('Could not delete review');
    }
  };

  return (
    <div className="page-container animate-fade-in">
      {/* Search Filters Row */}
      <form onSubmit={handleSearchSubmit} className="card card-p mb-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, alignItems: 'end' }}>
        <div className="form-group">
          <label className="form-label">Search Keyword</label>
          <input
            type="text"
            placeholder="Search titles..."
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Language</label>
          <select value={language} onChange={e => setLanguage(e.target.value)} className="form-input">
            <option value="all">All Languages</option>
            <option value="Java">Java</option>
            <option value="Python">Python</option>
            <option value="C++">C++</option>
            <option value="JavaScript">JavaScript</option>
            <option value="TypeScript">TypeScript</option>
            <option value="C">C</option>
            <option value="C#">C#</option>
            <option value="PHP">PHP</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Rating</label>
          <select value={rating} onChange={e => setRating(e.target.value)} className="form-input">
            <option value="all">All Ratings</option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Average">Average</option>
            <option value="Poor">Poor</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Min Score</label>
          <input
            type="number"
            min="0" max="100"
            placeholder="0"
            value={scoreMin}
            onChange={e => setScoreMin(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <button type="submit" className="btn btn-primary btn-full" style={{ height: 42 }}>
            Apply Filter
          </button>
        </div>
      </form>

      {/* Results grid */}
      {loading ? (
        <LoadingSpinner text="Searching through code reviews..." />
      ) : reviews.length > 0 ? (
        <div className="grid-3">
          {reviews.map(review => (
            <ReviewCard
              key={review.id}
              review={review}
              onFavoriteToggle={handleFavoriteToggle}
              onDelete={handleDelete}
              showDelete
            />
          ))}
        </div>
      ) : (
        <div className="card card-p text-center text-muted" style={{ padding: 60 }}>
          <h3>No matching reviews found.</h3>
          <p style={{ marginTop: 8 }}>Try expanding your search query filters.</p>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
