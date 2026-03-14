import { useState, useEffect, useContext, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { AuthContext } from "../context/AuthContext";
import { Search, Play, Star, Film, X, ChevronRight, Sparkles, RefreshCw } from "lucide-react";
import axios from "axios";

const API = "http://localhost:5000/api";

const MOODS = [
  { id: "tired_easy",      label: "Easy watch", emoji: "😴" },
  { id: "stressed_escape", label: "Escape",     emoji: "😤" },
  { id: "emotional",       label: "Emotional",  emoji: "😢" },
  { id: "need_laugh",      label: "Laugh",      emoji: "😂" },
  { id: "mind_blown",      label: "Mind-blown", emoji: "🤯" },
  { id: "edge_seat",       label: "Intense",    emoji: "🔥" },
];

const WHY_NOT = ["Wrong genre", "Too old", "Wrong language", "Too intense", "Already seen"];

// ── Netflix-style card with hover popup ───────────────────────────────────
function NetflixCard({ movie, isDark, onFeedback }) {
  const [hovered, setHovered]     = useState(false);
  const [imgError, setImgError]   = useState(false);
  const [feedback, setFeedback]   = useState(null);
  const [showWhyNot, setShowWhyNot] = useState(false);
  const [removed, setRemoved]     = useState(false);
  const hoverTimer = useRef(null);

  const handleMouseEnter = () => { hoverTimer.current = setTimeout(() => setHovered(true), 400); };
  const handleMouseLeave = () => { clearTimeout(hoverTimer.current); setHovered(false); setShowWhyNot(false); };

  const handleFeedback = (action, reason = null) => {
    setFeedback(action);
    onFeedback(movie, action, reason);
    if (action === "seen" || action === "dislike") {
      setTimeout(() => setRemoved(true), 300);
    }
  };

  if (removed) return null;

  return (
    <div
      className="relative"
      style={{ zIndex: hovered ? 50 : 1 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        animate={{ scale: hovered ? 1.12 : 1 }}
        transition={{ duration: 0.2 }}
        className={`rounded-md overflow-visible cursor-pointer ${isDark ? "bg-zinc-900" : "bg-white"}`}
        style={{ transformOrigin: "center center" }}
      >
        {/* Poster */}
        <div className="relative aspect-[2/3] rounded-md overflow-hidden">
          {movie.poster_url && !imgError ? (
            <img
              src={movie.poster_url}
              alt={movie.title}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-700 to-zinc-900">
              <Film className="w-8 h-8 text-zinc-500" />
              <span className="text-zinc-400 text-xs text-center px-2 leading-tight font-medium">{movie.title}</span>
            </div>
          )}
          {movie.rating > 0 && (
            <div className="absolute top-1 right-1 flex items-center gap-0.5 bg-black/70 px-1.5 py-0.5 rounded text-xs text-white font-bold">
              <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
              {movie.rating}
            </div>
          )}
        </div>

        {/* Hover popup */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className={`absolute left-0 right-0 rounded-b-xl p-3 shadow-2xl ${
                isDark ? "bg-zinc-900 border border-zinc-700" : "bg-white border border-gray-200"
              }`}
              style={{ top: "100%", zIndex: 100 }}
            >
              <h3 className={`font-bold text-sm mb-0.5 ${isDark ? "text-white" : "text-gray-900"}`}>{movie.title}</h3>
              <div className="flex items-center gap-2 mb-2">
                {movie.year     && <span className="text-xs text-green-400 font-semibold">{movie.year}</span>}
                {movie.language && <span className={`text-xs ${isDark ? "text-zinc-400" : "text-gray-500"}`}>{movie.language}</span>}
              </div>
              {movie.reason && (
                <p className={`text-xs mb-2 italic ${isDark ? "text-zinc-400" : "text-gray-500"}`}>{movie.reason}</p>
              )}
              {movie.overview && (
                <p className={`text-xs mb-3 line-clamp-2 ${isDark ? "text-zinc-400" : "text-gray-600"}`}>{movie.overview}</p>
              )}

              {/* Stream buttons */}
              <div className="flex gap-2 mb-3">
                <a href={movie.netflix_link} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1.5 rounded-lg transition-colors">
                  <Play className="w-3 h-3" /> Netflix
                </a>
                <a href={movie.prime_link} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1.5 rounded-lg transition-colors">
                  <Play className="w-3 h-3" /> Prime
                </a>
              </div>

              {/* Feedback */}
              {!showWhyNot ? (
                <div className="flex gap-2">
                  <button onClick={() => handleFeedback("love")}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      feedback === "love"
                        ? "bg-green-600 text-white"
                        : isDark ? "bg-zinc-800 hover:bg-green-600/20 text-zinc-300" : "bg-gray-100 hover:bg-green-50 text-gray-700"
                    }`}>
                    👍 Love it
                  </button>
                  <button onClick={() => handleFeedback("seen")}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isDark ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-300" : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                    }`}>
                    ✋ Seen it
                  </button>
                  <button onClick={() => setShowWhyNot(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isDark ? "bg-zinc-800 hover:bg-red-900/30 text-zinc-300" : "bg-gray-100 hover:bg-red-50 text-gray-700"
                    }`}>
                    👎 Nope
                  </button>
                </div>
              ) : (
                <div>
                  <p className={`text-xs mb-2 ${isDark ? "text-zinc-400" : "text-gray-500"}`}>Why not?</p>
                  <div className="flex flex-wrap gap-1">
                    {WHY_NOT.map(reason => (
                      <button key={reason} onClick={() => handleFeedback("dislike", reason)}
                        className={`px-2 py-1 rounded-full text-xs transition-all border ${
                          isDark
                            ? "bg-zinc-800 hover:bg-red-900/40 text-zinc-300 border-zinc-700"
                            : "bg-gray-100 hover:bg-red-50 text-gray-600 border-gray-200"
                        }`}>
                        {reason}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function SkeletonGrid({ isDark }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
      {[...Array(12)].map((_, i) => (
        <div key={i} className={`aspect-[2/3] rounded-xl animate-pulse ${isDark ? "bg-white/5" : "bg-purple-100/60"}`} />
      ))}
    </div>
  );
}

export default function MoviesPage() {
  const { isDark } = useTheme();
  const { user } = useContext(AuthContext);
  const token = localStorage.getItem("token");

  const [movies, setMovies]           = useState([]);
  const [loading, setLoading]         = useState(false);
  const [activeMood, setActiveMood]   = useState(() => localStorage.getItem("lastMood") || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [genres, setGenres]           = useState([]);
  const [error, setError]             = useState(null);
  const [resultLabel, setResultLabel] = useState("");

  useEffect(() => { loadMovies(); }, [activeMood]); // eslint-disable-line

  const loadMovies = async (basedOn = null) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(
        `${API}/recommendations/movies/discover`,
        { mode: basedOn ? "similar" : "auto", mood: activeMood, based_on: basedOn || null },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMovies(res.data.results || []);
      setGenres(res.data.genres || []);
      if (basedOn) {
        setResultLabel(`Because you watched ${basedOn}`);
      } else if (activeMood) {
        const moodLabel = MOODS.find(m => m.id === activeMood)?.label || activeMood;
        setResultLabel(`Perfect for: ${moodLabel}`);
      } else {
        setResultLabel("Based on your taste");
      }
    } catch (e) {
      setError("Could not load recommendations. Make sure backend is running.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMoodChange = (moodId) => {
    const newMood = activeMood === moodId ? null : moodId;
    setActiveMood(newMood);
    localStorage.setItem("lastMood", newMood || "");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    loadMovies(searchQuery.trim());
    setSearchQuery("");
  };

  const handleFeedback = async (movie, action, reason = null) => {
    try {
      await axios.post(
        `${API}/recommendations/feedback`,
        {
          category: "movies",
          item_id: movie.title,
          liked: action === "love",
          rating: action === "love" ? 5 : 1,
          genre: movie.language || "Unknown",
          reason,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (e) { console.error("Feedback error:", e); }
  };

  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleFeedbackWithToast = async (movie, action, reason = null) => {
    await handleFeedback(movie, action, reason);
    showToast("Got it — improving your recommendations");
  };

  return (
    <div className={`min-h-screen ${isDark ? "bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950" : "bg-gradient-to-br from-purple-50 via-white to-blue-50"}`}>

      {/* ── Cinematic Hero Header ─────────────────────────────────── */}
      <div className="relative overflow-hidden">
        {/* Background gradient layer */}
        <div className={`absolute inset-0 ${isDark
          ? "bg-gradient-to-br from-slate-900 via-purple-950/40 to-slate-900"
          : "bg-gradient-to-br from-purple-100 via-blue-50 to-white"
        }`} />
        {/* Decorative orbs */}
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-10 right-10 w-56 h-56 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative px-6 pt-10 pb-8">
          {/* Title row */}
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}>
                Movies &amp; Shows
              </h1>
              <p className={`text-xs ${isDark ? "text-purple-300/70" : "text-purple-600/80"}`}>
                AI-curated picks, personalised for you
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className={`my-5 h-px ${isDark ? "bg-white/5" : "bg-purple-200/60"}`} />

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex gap-2 mb-5">
            <div className={`flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
              isDark
                ? "bg-white/5 border-white/10 focus-within:border-purple-500/60 focus-within:bg-white/8"
                : "bg-white border-purple-200 focus-within:border-purple-400 shadow-sm"
            }`}>
              <Search className={`w-4 h-4 shrink-0 ${isDark ? "text-purple-400" : "text-purple-500"}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="I just watched… get similar picks"
                className={`flex-1 bg-transparent text-sm outline-none ${
                  isDark ? "text-white placeholder-white/30" : "text-gray-800 placeholder-gray-400"
                }`}
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")}>
                  <X className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-purple-500/25 transition-all"
            >
              Go
            </motion.button>
          </form>

          {/* Mood pills */}
          <div className="flex gap-2 flex-wrap">
            {MOODS.map(m => (
              <motion.button
                key={m.id}
                whileTap={{ scale: 0.93 }}
                onClick={() => handleMoodChange(m.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  activeMood === m.id
                    ? "bg-gradient-to-r from-purple-600 to-blue-600 border-transparent text-white shadow-md shadow-purple-500/30"
                    : isDark
                      ? "bg-white/5 border-white/10 text-white/70 hover:border-purple-500/50 hover:text-white"
                      : "bg-white border-purple-200 text-gray-600 hover:border-purple-400 hover:text-purple-700"
                }`}
              >
                {m.emoji} {m.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {/* Result label + refresh */}
        {resultLabel && !loading && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
              <span className={`text-sm font-semibold ${isDark ? "text-white/80" : "text-gray-700"}`}>
                {resultLabel}
              </span>
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => loadMovies()}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                isDark
                  ? "bg-white/5 hover:bg-white/10 text-white/60 border border-white/10"
                  : "bg-white hover:bg-purple-50 text-gray-600 border border-purple-200"
              }`}
            >
              <RefreshCw className="w-3 h-3" /> Refresh
            </motion.button>
          </div>
        )}

        {/* Genre chips */}
        {genres.length > 0 && !loading && (
          <div className="flex gap-2 flex-wrap mb-4">
            {genres.map(g => (
              <span key={g} className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                isDark
                  ? "bg-purple-500/10 border-purple-500/20 text-purple-300"
                  : "bg-purple-50 border-purple-200 text-purple-700"
              }`}>{g}</span>
            ))}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && <SkeletonGrid isDark={isDark} />}

        {/* Error */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDark ? "bg-white/5" : "bg-purple-50"}`}>
              <Film className={`w-8 h-8 ${isDark ? "text-purple-400" : "text-purple-500"}`} />
            </div>
            <p className={`text-sm ${isDark ? "text-white/50" : "text-gray-500"}`}>{error}</p>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => loadMovies()}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm rounded-xl font-semibold shadow-lg shadow-purple-500/25">
              Try again
            </motion.button>
          </div>
        )}

        {/* Movie grid */}
        {!loading && !error && movies.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {movies.map((movie, i) => (
              <NetflixCard
                key={`${movie.title}-${i}`}
                movie={movie}
                isDark={isDark}
                onFeedback={handleFeedbackWithToast}
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && movies.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDark ? "bg-white/5" : "bg-purple-50"}`}>
              <Film className={`w-8 h-8 ${isDark ? "text-purple-400" : "text-purple-500"}`} />
            </div>
            <p className={`text-sm ${isDark ? "text-white/50" : "text-gray-500"}`}>Pick a mood or search a title to get started</p>
          </div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm px-5 py-2.5 rounded-full shadow-xl shadow-purple-500/30 z-50 font-medium"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
