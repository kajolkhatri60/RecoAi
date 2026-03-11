import { useState } from 'react';

const RecommendationCard = ({ recommendation, onFeedback }) => {
  const [rating, setRating] = useState(0);

  const handleLike = () => {
    onFeedback({ liked: true, rating });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-2">{recommendation.title}</h3>
      <p className="text-gray-600 mb-4">{recommendation.description}</p>
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">{recommendation.genre}</span>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={handleLike}
        className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
      >
        Save to Favorites
      </button>
    </div>
  );
};

export default RecommendationCard;
