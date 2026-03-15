import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Film, Music, Book, Plane, MapPin, RefreshCw } from "lucide-react";
import { recommendationAPI } from "../services/api";
import RecommendationCard from "../components/recommendations/RecommendationCard";

const categories = [
  { id: "books",  name: "Books",  icon: Book,  accent: "#22c55e" },
];

const moods = [
  { id: "hype",     name: "Hype",     emoji: "🔥" },
  { id: "chill",    name: "Chill",    emoji: "😌" },
  { id: "slow",     name: "Slow",     emoji: "🌙" },
  { id: "inspired", name: "Inspired", emoji: "✨" },
];

export default function DiscoverPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(() => searchParams.get("category") || "books");
  const [activeMood, setActiveMood]         = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading]               = useState(false);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && cat !== activeCategory) setActiveCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    if (activeMood) loadMood(activeMood);
    else loadRecs(activeCategory);
  }, [activeCategory, activeMood]);

  const loadRecs = async (cat) => {
    setLoading(true); setActiveMood(null);
    try { setRecommendations(await recommendationAPI.getRecommendations(cat)); }
    catch { setRecommendations([]); }
    finally { setLoading(false); }
  };

  const loadMood = async (mood) => {
    setLoading(true);
    try {
      const r = await recommendationAPI.getMoodRecommendations(mood, activeCategory);
      setRecommendations(r.recommendations || []);
    } catch { setRecommendations([]); }
    finally { setLoading(false); }
  };

  const handleFeedback = async (item, liked) => {
    try { await recommendationAPI.submitFeedback({ category: activeCategory, item_id: item.id || item.title, liked, rating: liked ? 5 : 1, genre: item.genre }); }
    catch (e) { console.error(e); }
  };

  const activeCat = categories.find(c => c.id === activeCategory) || categories[0];

  return (
    <div className="min-h-screen bg-[#141414] text-white px-4 md:px-12 py-8">

      {/* Mood filter */}
      <div className="flex items-center gap-2 mb-8 flex-wrap">
        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider mr-1">Mood:</span>
        <button onClick={() => setActiveMood(null)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            !activeMood ? "bg-white text-black border-white" : "bg-zinc-800 border-zinc-700 text-gray-400 hover:text-white"
          }`}>All</button>
        {moods.map(m => (
          <button key={m.id} onClick={() => setActiveMood(m.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              activeMood === m.id ? "bg-red-600 border-red-600 text-white" : "bg-zinc-800 border-zinc-700 text-gray-400 hover:border-red-500 hover:text-white"
            }`}>
            {m.emoji} {m.name}
          </button>
        ))}
      </div>

      {/* Row header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold">
          {activeMood ? `${moods.find(m=>m.id===activeMood)?.emoji} ${moods.find(m=>m.id===activeMood)?.name} Books` : "Top Books for You"}
        </h2>
        <button onClick={() => loadRecs(activeCategory)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-56 rounded-xl bg-zinc-800 animate-pulse" />)}
        </div>
      ) : recommendations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.map((item, i) => (
            <RecommendationCard key={i} item={item} onFeedback={handleFeedback} isDark={true} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Book className="w-14 h-14 text-zinc-700" />
          <p className="text-gray-500 text-sm">No book recommendations yet — we're learning your taste</p>
        </div>
      )}
    </div>
  );
}
