import { useEffect, useState } from 'react';
import api from '../api/axios';
import ReviewCard from '../components/ui/ReviewCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const FavoritesPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    try {
      const res = await api.get('/reviews/favorites');
      setReviews(res.data.reviews || []);
    } catch {
      toast.error('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleFavoriteToggle = async (id) => {
    try {
      await api.post(`/reviews/${id}/favorite`);
      setReviews(prev => prev.filter(r => r.id !== id));
      toast.success('Removed from favorites');
    } catch {
      toast.error('Failed to update favorite status');
    }
  };

  if (loading) return <LoadingSpinner text="Retrieving favorites..." />;

  return (
    <div className="page-container animate-fade-in">
      {reviews.length > 0 ? (
        <div className="grid-3">
          {reviews.map(review => (
            <ReviewCard
              key={review.id}
              review={review}
              onFavoriteToggle={handleFavoriteToggle}
            />
          ))}
        </div>
      ) : (
        <div className="card card-p text-center text-muted" style={{ padding: 60 }}>
          <h3>No favorite reviews yet.</h3>
          <p style={{ marginTop: 8 }}>Click the star icon on any review card to bookmark it here.</p>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
