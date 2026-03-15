import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import {
  Tv, Search, X, RefreshCw, Heart, Eye, ThumbsDown,
  Star, ExternalLink, Sparkles, ChevronDown,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const MOODS = [
  { id: null,       label: "For You",  emoji: "✨" },
  { id: "hype",     label: "Hype",     emoji: "🔥" },
  { id: "chill",    label: "Chill",    emoji: "😌" },
  { id: "slow",     label: "Slow",     emoji: "🌙" },
  { id: "inspired", label: "Inspired", emoji: "💡" },
];

const GENRE_GRADIENTS = {
  thriller:  "from-red-900/60 to-zinc-900",
  drama:     "from-blue-900/60 to-zinc-900",
  comedy:    "from-yellow-800/60 to-zinc-900",
  crime:     "from-gray-800/60 to-zinc-900",
  "sci-fi":  "from-cyan-900/60 to-zinc-900",
  fantasy:   "from-purple-900/60 to-zinc-900",
  romance:   "from-pink-900/60 to-zinc-900",
  action:    "from-orange-900/60 to-zinc-900",
  horror:    "from-red-950/80 to-zinc-900",
  default:   "from-zinc-800/60 to-zinc-900",
};

function getGrad(genre = "") {
  const key = Object.keys(GENRE_GRADIENTS).find(k => genre.toLowerCase().includes(k));
  return GENRE_GRADIENTS[key] || GENRE_GRADIENTS.default;
}

function TVCard({ show, onFeedback, index }) {
  const [action, setAction] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const grad = getGrad(show.genre || "");

  const handleAction = (a) => {
    setAction(a);
    onFeedback(show, a);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 group cursor-pointer"
      style={{ aspectRatio: "2/3" }}
    >
      {/* Poster */}
      {show.poster_url && !imgError ? (
        <img src={show.poster_url} alt={show.title} onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-b ${grad} flex items-center justify-center`}>
          <Tv className="w-16 h-16 text-white/20" />
        </div>
      )}

      {/* Gradient overlay always */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

      {/* Rating badge */}
      {show.rating && (
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-lg">
          <Star className="w-3 h-3 text-yellow-400 fill-current" />
          <span className="text-xs font-bold text-white">{Number(show.rating).toFixed(1)}</span>
        </div>
      )}

      {/* Bottom info */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p className="font-bold text-white text-sm leading-tight line-clamp-2">{show.title}</p>
        <div className="flex items-center gap-2 mt-1">
          {show.year && <span className="text-xs text-zinc-400">{show.year}</span>}
          {show.language && <span className="text-xs text-zinc-500 capitalize">{show.language}</span>}
        </div>
      </div>

      {/* Hover overlay */}
      <AnimatePresence>
        {hovered && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col justify-between p-4">
            <div>
              <p className="font-black text-white text-sm mb-1">{show.title}</p>
              {show.genre && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 capitalize">{show.genre}</span>
              )}
              {show.reason && (
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed line-clamp-3">{show.reason}</p>
              )}
              {show.overview && !show.reason && (
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed line-clamp-3">{show.overview}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                {show.netflix_link && (
                  <a href={show.netflix_link} target="_blank" rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors">
                    <ExternalLink className="w-3 h-3" /> Netflix
                  </a>
                )}
                {show.prime_link && (
                  <a href={show.prime_link} target="_blank" rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors">
                    <ExternalLink className="w-3 h-3" /> Prime
                  </a>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleAction("love")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all border ${
                    action === "love" ? "bg-pink-600 border-pink-600 text-white" : "bg-white/5 border-white/10 text-zinc-300 hover:border-pink-500 hover:text-pink-400"
                  }`}>
                  <Heart className="w-3 h-3" /> Love it
                </button>
                <button onClick={() => handleAction("seen")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all border ${
                    action === "seen" ? "bg-zinc-600 border-zinc-500 text-white" : "bg-white/5 border-white/10 text-zinc-300 hover:border-zinc-500"
                  }`}>
                  <Eye className="w-3 h-3" /> Seen
                </button>
                <button onClick={() => handleAction("dislike")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all border ${
                    action === "dislike" ? "bg-zinc-800 border-zinc-600 text-zinc-400" : "bg-white/5 border-white/10 text-zinc-500 hover:border-zinc-600"
                  }`}>
                  <ThumbsDown className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function TVShowsPage() {
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const [shows, setShows]           = useState([]);
  const [loading, setLoading]       = useState(false);
  const [activeMood, setActiveMood] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [basedOn, setBasedOn]       = useState("");
  const [basedOnInput, setBasedOnInput] = useState("");

  const load = useCallback(async (mood, basedOnShow) => {
    setLoading(true);
    try {
      // Reuse the movies/discover endpoint — it handles TV shows too (Groq knows both)
      const res = await axios.post(`${API}/recommendations/movies/discover`, {
        mode: basedOnShow ? "similar" : "auto",
        mood: mood || undefined,
        based_on: basedOnShow || undefined,
        // hint Groq to focus on TV shows
        category_hint: "tv_shows",
      }, { headers });

      // Filter/tag results — Groq may return movies too, we show all
      setShows(res.data.results || []);
    } catch {
      // Fallback: mood endpoint
      try {
        const res = await axios.post(`${API}/recommendations/mood`,
          { mood: mood || "chill", category: "tvShows" },
          { headers }
        );
        setShows(res.data.recommendations || []);
      } catch {
        setShows([]);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(activeMood, basedOn); }, [activeMood, basedOn]);

  const handleFeedback = async (show, action) => {
    try {
      await axios.post(`${API}/recommendations/movies/feedback`, {
        movie_title: show.title,
        action,
        genre: show.genre || "",
        language: show.language || "",
      }, { headers });
    } catch { /* silent */ }
  };

  const handleBasedOnSubmit = (e) => {
    e.preventDefault();
    setBasedOn(basedOnInput.trim());
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      {/* Hero */}
      <div className="bg-gradient-to-b from-purple-900/40 via-black/60 to-[#141414] px-6 md:px-12 pt-10 pb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Tv className="w-5 h-5 text-purple-400" />
          </div>
          <h1 className="text-3xl font-black text-white">TV Shows for You</h1>
        </div>
        <p className="text-zinc-400 text-sm ml-[52px]">Series, web shows & binge-worthy picks based on your taste</p>

        {/* "Based on" search */}
        <form onSubmit={handleBasedOnSubmit} className="mt-5 flex gap-2 max-w-md ml-[52px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              value={basedOnInput}
              onChange={e => setBasedOnInput(e.target.value)}
              placeholder="Loved a show? e.g. Panchayat, Breaking Bad…"
              className="w-full pl-9 pr-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
          <button type="submit"
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold transition-colors">
            Find
          </button>
          {basedOn && (
            <button type="button" onClick={() => { setBasedOn(""); setBasedOnInput(""); }}
              className="p-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>

      <div className="px-6 md:px-12 pb-16">
        {/* Mood pills */}
        <div className="flex items-center gap-2 mb-8 flex-wrap">
          {MOODS.map(m => (
            <button key={String(m.id)} onClick={() => setActiveMood(m.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                activeMood === m.id
                  ? "bg-purple-500 border-purple-500 text-white"
                  : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-purple-500/50 hover:text-white"
              }`}>
              <span>{m.emoji}</span> {m.label}
            </button>
          ))}
          <button onClick={() => load(activeMood, basedOn)}
            className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Header */}
        <div className="flex items-center gap-2 mb-5">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-bold">
            {basedOn
              ? `Because you liked "${basedOn}"`
              : activeMood
                ? `${MOODS.find(m => m.id === activeMood)?.emoji} ${MOODS.find(m => m.id === activeMood)?.label} Shows`
                : "Top Shows for You"}
          </h2>
          <span className="text-xs text-zinc-600 ml-1">({shows.length} shows)</span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="rounded-xl bg-zinc-800 animate-pulse" style={{ aspectRatio: "2/3" }} />
            ))}
          </div>
        ) : shows.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {shows.map((show, i) => (
              <TVCard key={i} show={show} onFeedback={handleFeedback} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Tv className="w-14 h-14 text-zinc-700" />
            <p className="text-zinc-500 text-sm">No shows found — try a different mood or search</p>
          </div>
        )}
      </div>
    </div>
  );
}
