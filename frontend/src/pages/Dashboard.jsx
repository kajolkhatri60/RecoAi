import { useState, useEffect, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { AuthContext } from "../context/AuthContext";
import { Film, Music, Book, Plane, ThumbsUp, ThumbsDown, Sparkles, TrendingUp, LogOut, User, Settings } from "lucide-react";
import { recommendationAPI } from "../services/api";

const categories = [
  { id: "movies", name: "Movies", icon: Film, color: "from-purple-600 to-pink-600" },
  { id: "songs", name: "Music", icon: Music, color: "from-blue-600 to-cyan-600" },
  { id: "books", name: "Books", icon: Book, color: "from-green-600 to-emerald-600" },
  { id: "travel", name: "Travel", icon: Plane, color: "from-orange-600 to-red-600" },
];

function RecommendationCard({ item, onFeedback, isDark }) {
  const [feedback, setFeedback] = useState(null);
  const [showReason, setShowReason] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`rounded-xl overflow-hidden shadow-lg ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
      <div className={`p-4 bg-gradient-to-r from-purple-600 to-blue-600`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white mb-1">{item.title}</h3>
            <p className="text-sm text-white/80">{item.genre}</p>
          </div>
          <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span className="text-sm font-bold text-white">{Math.round(item.score * 100)}%</span>
          </div>
        </div>
      </div>
      <div className="p-4">
        <p className={`text-sm mb-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{item.description}</p>
        <button onClick={() => setShowReason(!showReason)} className={`text-xs font-medium mb-3 flex items-center gap-1 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
          <TrendingUp className="w-3 h-3" />Why we recommend this
        </button>
        <AnimatePresence>
          {showReason && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={`text-xs mb-4 p-3 rounded-lg ${isDark ? 'bg-gray-700/50 text-gray-300' : 'bg-purple-50 text-gray-700'}`}>
              {item.reason || "Based on your preferences"}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex gap-2">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setFeedback(true); onFeedback(item, true); }} disabled={feedback !== null} className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 ${feedback === true ? 'bg-green-600 text-white' : isDark ? 'bg-gray-700 hover:bg-green-600 text-gray-300' : 'bg-gray-100 hover:bg-green-600 text-gray-700'}`}>
            <ThumbsUp className="w-4 h-4" />{feedback === true ? 'Liked' : 'Like'}
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setFeedback(false); onFeedback(item, false); }} disabled={feedback !== null} className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 ${feedback === false ? 'bg-red-600 text-white' : isDark ? 'bg-gray-700 hover:bg-red-600 text-gray-300' : 'bg-gray-100 hover:bg-red-600 text-gray-700'}`}>
            <ThumbsDown className="w-4 h-4" />{feedback === false ? 'Disliked' : 'Dislike'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { isDark } = useTheme();
  const { user, logout } = useContext(AuthContext);
  const [activeCategory, setActiveCategory] = useState("movies");
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => { loadRecommendations(activeCategory); }, [activeCategory]);

  const loadRecommendations = async (category) => {
    setLoading(true);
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

  const handleFeedback = async (item, liked) => {
    try {
      await recommendationAPI.submitFeedback({ category: activeCategory, item_id: item.title, liked, rating: liked ? 5 : 1 });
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
                      <button onClick={() => { setShowUserMenu(false); window.location.href = "/"; }} className={`w-full px-4 py-3 text-left flex items-center gap-3 ${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-50 text-gray-700'}`}><Settings className="w-4 h-4" /><span className="text-sm">Settings</span></button>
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
        <div className="mb-8"><div className="flex gap-2 overflow-x-auto pb-2">{categories.map((category) => { const Icon = category.icon; const isActive = activeCategory === category.id; return (<motion.button key={category.id} whileTap={{ scale: 0.95 }} onClick={() => setActiveCategory(category.id)} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium whitespace-nowrap ${isActive ? `bg-gradient-to-r ${category.color} text-white shadow-lg` : isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 border'}`}><Icon className="w-5 h-5" />{category.name}</motion.button>); })}</div></div>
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
