import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import { Film, Music, Book, Plane, Sparkles, MapPin } from "lucide-react";
import { recommendationAPI } from "../services/api";
import RecommendationCard from "../components/recommendations/RecommendationCard";

const categories = [
  { id: "movies", name: "Movies", icon: Film, color: "from-purple-600 to-pink-600" },
  { id: "songs", name: "Music", icon: Music, color: "from-blue-600 to-cyan-600" },
  { id: "books", name: "Books", icon: Book, color: "from-green-600 to-emerald-600" },
  { id: "travel", name: "Travel", icon: Plane, color: "from-orange-600 to-red-600" },
];

export default function DiscoverPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("movies");
  const [activeMood, setActiveMood] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  const moods = [
    { id: "hype", name: "Hype", emoji: "🔥", color: "from-red-500 to-orange-500" },
    { id: "chill", name: "Chill", emoji: "😌", color: "from-blue-500 to-cyan-500" },
    { id: "slow", name: "Slow", emoji: "🌙", color: "from-purple-500 to-pink-500" },
    { id: "inspired", name: "Inspired", emoji: "✨", color: "from-yellow-500 to-green-500" },
  ];

  useEffect(() => { 
    if (activeMood) {
      loadMoodRecommendations(activeMood);
    } else if (activeCategory === "travel") {
      // Travel has its own dedicated map page
    } else {
      loadRecommendations(activeCategory); 
    }
  }, [activeCategory, activeMood]);

  const loadRecommendations = async (category) => {
    setLoading(true);
    setActiveMood(null);
    try {
      const data = await recommendationAPI.getRecommendations(category);
      setRecommendations(data);
    } catch (error) {
      console.error("Error:", error);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMoodRecommendations = async (mood) => {
    setLoading(true);
    try {
      const response = await recommendationAPI.getMoodRecommendations(mood, activeCategory);
      setRecommendations(response.recommendations || []);
    } catch (error) {
      console.error("Error:", error);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (item, liked) => {
    try {
      await recommendationAPI.submitFeedback({ 
        category: activeCategory, 
        item_id: item.id || item.title, 
        liked, 
        rating: liked ? 5 : 1,
        genre: item.genre
      });
      console.log("✅ Feedback submitted and taste vector updated!");
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const activeCategoryData = categories.find(c => c.id === activeCategory);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Category Tabs */}
      <div className="mb-8">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => { 
            const Icon = category.icon; 
            const isActive = activeCategory === category.id; 
            return (
              <motion.button 
                key={category.id} 
                whileTap={{ scale: 0.95 }} 
                onClick={() => category.id === "movies" ? navigate("/movies") : setActiveCategory(category.id)} 
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium whitespace-nowrap ${isActive ? `bg-gradient-to-r ${category.color} text-white shadow-lg` : isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 border'}`}
              >
                <Icon className="w-5 h-5" />
                {category.name}
              </motion.button>
            ); 
          })}
        </div>
      </div>
      
      {/* Mood Selector */}
      <div className="mb-6">
        <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Filter by mood:
        </h3>
        <div className="flex gap-2 overflow-x-auto pb-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveMood(null)}
            className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
              !activeMood 
                ? isDark ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-900'
                : isDark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600 border'
            }`}
          >
            All
          </motion.button>
          {moods.map((mood) => (
            <motion.button
              key={mood.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveMood(mood.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                activeMood === mood.id
                  ? `bg-gradient-to-r ${mood.color} text-white shadow-lg`
                  : isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 border'
              }`}
            >
              <span>{mood.emoji}</span>
              {mood.name}
            </motion.button>
          ))}
        </div>
      </div>
      
      {/* Recommendations */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Recommended {activeCategoryData?.name} for You
          </h2>
          <button 
            onClick={() => loadRecommendations(activeCategory)} 
            className={`text-sm font-medium flex items-center gap-2 px-4 py-2 rounded-lg ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 border'}`}
          >
            <Sparkles className="w-4 h-4" />
            Refresh
          </button>
        </div>
        
        {activeCategory === "travel" ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col items-center justify-center py-20 rounded-2xl ${isDark ? 'bg-gray-800/50' : 'bg-white'} shadow`}
          >
            <MapPin className={`w-16 h-16 mb-4 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
            <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Explore Places Near You
            </h3>
            <p className={`text-sm mb-6 text-center max-w-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Travel recommendations use your real location to find nearby places on a live map.
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/dashboard/vibe-match')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium shadow-lg"
            >
              <MapPin className="w-4 h-4" />
              Open Map Explorer
            </motion.button>
          </motion.div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className={`h-64 rounded-xl animate-pulse ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`} />
            ))}
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((item, index) => (
              <RecommendationCard key={index} item={item} onFeedback={handleFeedback} isDark={isDark} />
            ))}
          </div>
        ) : (
          <div className={`text-center py-16 rounded-xl ${isDark ? 'bg-gray-800/50' : 'bg-white'}`}>
            {activeCategoryData && <activeCategoryData.icon className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />}
            <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              No recommendations yet
            </h3>
            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              We are learning your preferences. Check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}