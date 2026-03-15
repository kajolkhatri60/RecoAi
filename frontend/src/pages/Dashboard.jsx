import { useState, useEffect, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Film, Music, Book, Plane, Sparkles, LogOut, User } from "lucide-react";
import { recommendationAPI } from "../services/api";
import RecommendationCard from "../components/recommendations/RecommendationCard";

const categories = [
  { id: "movies", name: "Movies", icon: Film, color: "from-purple-600 to-pink-600" },
  { id: "songs", name: "Music", icon: Music, color: "from-blue-600 to-cyan-600" },
  { id: "books", name: "Books", icon: Book, color: "from-green-600 to-emerald-600" },
  { id: "travel", name: "Travel", icon: Plane, color: "from-orange-600 to-red-600" },
];

export default function Dashboard() {
  const { isDark } = useTheme();
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(() => searchParams.get("category") || "songs");
  const [activeMood, setActiveMood] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const moods = [
    { id: "hype", name: "Hype", emoji: "🔥", color: "from-red-500 to-orange-500" },
    { id: "chill", name: "Chill", emoji: "😌", color: "from-blue-500 to-cyan-500" },
    { id: "slow", name: "Slow", emoji: "🌙", color: "from-purple-500 to-pink-500" },
    { id: "inspired", name: "Inspired", emoji: "✨", color: "from-yellow-500 to-green-500" },
  ];

  useEffect(() => { 
    const cat = searchParams.get("category");
    if (cat) setActiveCategory(cat);
  }, [searchParams]);

  useEffect(() => { 
    if (activeMood) {
      loadMoodRecommendations(activeMood);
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
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950' : 'bg-gradient-to-br from-purple-50 via-white to-blue-50'}`}>
      <header className={`sticky top-0 z-50 backdrop-blur-xl border-b ${isDark ? 'bg-gray-900/80 border-gray-800' : 'bg-white/80 border-gray-200'}`}>
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div><h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>RecoAI</h1><p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Your Personal Recommendations</p></div>
            </div>
            <div className="flex items-center gap-4">
              <div className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Welcome, <span className="font-semibold">{user?.name || 'Guest'}</span></div>
              <div className="relative">
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowUserMenu(!showUserMenu)} className={`p-2 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}><User className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} /></motion.button>
                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg overflow-hidden ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
                      <button onClick={() => { setShowUserMenu(false); navigate("/profile"); }} className={`w-full px-4 py-3 text-left flex items-center gap-3 ${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-50 text-gray-700'}`}><User className="w-4 h-4" /><span className="text-sm">My Profile</span></button>
                      <div className={`border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`} />
                      <button onClick={() => { logout(); window.location.href = "/"; }} className={`w-full px-4 py-3 text-left flex items-center gap-3 ${isDark ? 'hover:bg-red-900/20 text-red-400' : 'hover:bg-red-50 text-red-600'}`}><LogOut className="w-4 h-4" /><span className="text-sm">Logout</span></button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {/* Category Tabs */}
        <div className="mb-8"><div className="flex gap-2 overflow-x-auto pb-2">{categories.map((category) => { const Icon = category.icon; const isActive = activeCategory === category.id; return (<motion.button key={category.id} whileTap={{ scale: 0.95 }} onClick={() => category.id === "movies" ? navigate("/movies") : setActiveCategory(category.id)} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium whitespace-nowrap ${isActive ? `bg-gradient-to-r ${category.color} text-white shadow-lg` : isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 border'}`}><Icon className="w-5 h-5" />{category.name}</motion.button>); })}</div></div>
        
        {/* NEW: Mood Selector */}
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
        
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Recommended {activeCategoryData?.name} for You</h2>
            <button onClick={() => loadRecommendations(activeCategory)} className={`text-sm font-medium flex items-center gap-2 px-4 py-2 rounded-lg ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 border'}`}><Sparkles className="w-4 h-4" />Refresh</button>
          </div>
          {loading ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[1, 2, 3, 4, 5, 6].map((i) => (<div key={i} className={`h-64 rounded-xl animate-pulse ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`} />))}</div>) : recommendations.length > 0 ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{recommendations.map((item, index) => (<RecommendationCard key={index} item={item} onFeedback={handleFeedback} isDark={isDark} />))}</div>) : (<div className={`text-center py-16 rounded-xl ${isDark ? 'bg-gray-800/50' : 'bg-white'}`}>{activeCategoryData && <activeCategoryData.icon className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />}<h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>No recommendations yet</h3><p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>We are learning your preferences. Check back soon!</p></div>)}
        </div>
      </main>
    </div>
  );
}
