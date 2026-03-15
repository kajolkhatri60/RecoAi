import { useState, useEffect, useContext, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../context/AuthContext";
import { Search, Play, Star, Film, X, RefreshCw, ThumbsUp, Eye, ThumbsDown } from "lucide-react";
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

function NetflixCard({ movie, onFeedback }) {
  const [hovered, setHovered]       = useState(false);
  const [imgError, setImgError]     = useState(false);
  const [feedback, setFeedback]     = useState(null);
  const [showWhyNot, setShowWhyNot] = useState(false);
  const [removed, setRemoved]       = useState(false);
  const timer = useRef(null);

  const enter = () => { timer.current = setTimeout(() => setHovered(true), 350); };
  const leave = () => { clearTimeout(timer.current); setHovered(false); setShowWhyNot(false); };

  const doFeedback = (action, reason = null) => {
    setFeedback(action);
    onFeedback(movie, action, reason);
    if (action !== "love") setTimeout(() => setRemoved(true), 400);
  };

  if (removed) return null;

  return (
    <div className="relative" style={{ zIndex: hovered ? 50 : 1 }} onMouseEnter={enter} onMouseLeave={leave}>
      <motion.div
        animate={{ scale: hovered ? 1.15 : 1 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="rounded-md cursor-pointer overflow-visible"
        style={{ transformOrigin: "center bottom" }}
      >
        {/* Poster */}
        <div className={`relative aspect-[2/3] rounded-md overflow-hidden ${feedback === "love" ? "ring-2 ring-green-500" : ""}`}>
          {movie.poster_url && !imgError ? (
            <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover" loading="lazy" onError={() => setImgError(true)} />
          ) : (
            <div className="w-full h-full bg-zinc-800 flex flex-col items-center justify-center gap-2 p-2">
              <Film className="w-7 h-7 text-zinc-600" />
              <span className="text-zinc-500 text-[10px] text-center leading-tight">{movie.title}</span>
            </div>
          )}
          {/* Rating badge */}
          {movie.rating > 0 && (
            <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 bg-black/80 px-1.5 py-0.5 rounded text-[10px] text-white font-bold">
              <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />{movie.rating}
            </div>
          )}
          {/* Gradient overlay on hover */}
          {hovered && <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />}
        </div>

        {/* Hover card */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 bg-[#1a1a1a] border border-white/10 rounded-b-xl p-3 shadow-2xl"
              style={{ top: "100%", zIndex: 100 }}
            >
              <p className="font-bold text-sm text-white mb-0.5 line-clamp-1">{movie.title}</p>
              <div className="flex items-center gap-2 mb-2">
                {movie.year && <span className="text-xs text-green-400 font-semibold">{movie.year}</span>}
                {movie.language && <span className="text-xs text-gray-400">{movie.language}</span>}
              </div>
              {movie.reason && <p className="text-[11px] text-gray-400 italic mb-2 line-clamp-2">{movie.reason}</p>}

              {/* Watch links */}
              <div className="flex gap-1.5 mb-2.5">
                <a href={movie.netflix_link} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold py-1.5 rounded transition-colors">
                  <Play className="w-3 h-3 fill-white" /> Netflix
                </a>
                <a href={movie.prime_link} target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1 bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-bold py-1.5 rounded transition-colors">
                  <Play className="w-3 h-3 fill-white" /> Prime
                </a>
              </div>

              {/* Feedback */}
              {!showWhyNot ? (
                <div className="flex gap-1.5">
                  <button onClick={() => doFeedback("love")}
                    className={`flex-1 py-1.5 rounded text-[11px] font-semibold transition-all flex items-center justify-center gap-1 ${feedback === "love" ? "bg-green-600 text-white" : "bg-white/10 hover:bg-green-600/30 text-gray-300"}`}>
                    <ThumbsUp className="w-3 h-3" /> Love
                  </button>
                  <button onClick={() => doFeedback("seen")}
                    className="flex-1 py-1.5 rounded text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-gray-300 transition-all flex items-center justify-center gap-1">
                    <Eye className="w-3 h-3" /> Seen
                  </button>
                  <button onClick={() => setShowWhyNot(true)}
                    className="flex-1 py-1.5 rounded text-[11px] font-semibold bg-white/10 hover:bg-red-900/40 text-gray-300 transition-all flex items-center justify-center gap-1">
                    <ThumbsDown className="w-3 h-3" /> Nope
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-[11px] text-gray-400 mb-1.5">Why not?</p>
                  <div className="flex flex-wrap gap-1">
                    {WHY_NOT.map(r => (
                      <button key={r} onClick={() => doFeedback("dislike", r)}
                        className="px-2 py-0.5 rounded-full text-[10px] bg-white/10 hover:bg-red-900/40 text-gray-300 border border-white/10 transition-colors">
                        {r}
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

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2">
      {[...Array(14)].map((_, i) => (
        <div key={i} className="aspect-[2/3] rounded-md bg-zinc-800 animate-pulse" />
      ))}
    </div>
  );
}

export default function MoviesPage() {
  const { user } = useContext(AuthContext);
  const token = localStorage.getItem("token");

  const [movies, setMovies]           = useState([]);
  const [loading, setLoading]         = useState(false);
  const [activeMood, setActiveMood]   = useState(() => localStorage.getItem("lastMood") || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError]             = useState(null);
  const [resultLabel, setResultLabel] = useState("");
  const [toast, setToast]             = useState(null);
  const [slowHint, setSlowHint]       = useState(false);

  // activeMood ref so loadMovies always reads the latest value
  const activeMoodRef = useRef(activeMood);
  useEffect(() => { activeMoodRef.current = activeMood; }, [activeMood]);

  // Nuke any stale sessionStorage cache from previous broken builds
  useEffect(() => {
    Object.keys(sessionStorage)
      .filter(k => k.startsWith("movies_cache_"))
      .forEach(k => sessionStorage.removeItem(k));
  }, []);

  useEffect(() => { loadMovies(); }, [activeMood]); // eslint-disable-line

  const loadMovies = async (basedOn = null) => {
    const mood = activeMoodRef.current;
    setLoading(true); setError(null); setSlowHint(false);
    const hintTimer = setTimeout(() => setSlowHint(true), 6000);
    try {
      const res = await axios.post(
        `${API}/recommendations/movies/discover`,
        { mode: basedOn ? "similar" : "auto", mood, based_on: basedOn || null },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 60000 }
      );
      const results = res.data.results || [];
      const label = basedOn
        ? `Because you watched "${basedOn}"`
        : mood
          ? `${MOODS.find(m => m.id === mood)?.emoji} ${MOODS.find(m => m.id === mood)?.label}`
          : "Top picks for you";
      setMovies(results);
      setResultLabel(label);
    } catch {
      setError("Could not load recommendations. Is the backend running?");
    } finally {
      clearTimeout(hintTimer);
      setLoading(false);
      setSlowHint(false);
    }
  };

  const handleMoodChange = (id) => {
    const next = activeMood === id ? null : id;
    setActiveMood(next);
    localStorage.setItem("lastMood", next || "");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    loadMovies(searchQuery.trim());
    setSearchQuery("");
  };

  const handleFeedback = async (movie, action, reason = null) => {
    try {
      await axios.post(`${API}/recommendations/movies/feedback`,
        { movie_title: movie.title, action, reason, genre: movie.genre || "", language: movie.language || "" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setToast("Got it — improving your picks");
      setTimeout(() => setToast(null), 2500);
    } catch (e) { console.error(e); }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">

      {/* ── Hero banner area ── */}
      <div className="relative px-4 md:px-12 pt-10 pb-8 bg-gradient-to-b from-black/60 to-[#141414]">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-1">Movies <span className="text-red-500">&</span> Shows</h1>
        <p className="text-gray-400 text-sm mb-6">AI-curated picks, personalised for you</p>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-xl mb-6">
          <div className="flex-1 flex items-center gap-2 px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg focus-within:border-red-500 transition-colors">
            <Search className="w-4 h-4 text-gray-500 shrink-0" />
            <input
              type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="I just watched… find similar"
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            />
            {searchQuery && <button type="button" onClick={() => setSearchQuery("")}><X className="w-3.5 h-3.5 text-gray-500 hover:text-white" /></button>}
          </div>
          <button type="submit" className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors">
            Search
          </button>
        </form>

        {/* Mood pills */}
        <div className="flex gap-2 flex-wrap">
          {MOODS.map(m => (
            <button key={m.id} onClick={() => handleMoodChange(m.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                activeMood === m.id
                  ? "bg-red-600 border-red-600 text-white"
                  : "bg-zinc-800 border-zinc-700 text-gray-300 hover:border-red-500 hover:text-white"
              }`}>
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="px-4 md:px-12 pb-16">
        {/* Row header */}
        {resultLabel && !loading && (
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">{resultLabel}</h2>
            <button onClick={() => loadMovies(null)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        )}

        {loading && (
          <>
            <SkeletonGrid />
            {slowHint && (
              <p className="text-center text-zinc-500 text-xs mt-4 animate-pulse">
                AI is picking your movies… usually takes 5–10s ⏳
              </p>
            )}
          </>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Film className="w-14 h-14 text-zinc-700" />
            <p className="text-gray-500 text-sm">{error}</p>
            <button onClick={() => loadMovies()} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors">
              Try again
            </button>
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2">
            {movies.map((movie, i) => (
              <NetflixCard key={`${movie.title}-${i}`} movie={movie} onFeedback={handleFeedback} />
            ))}
          </div>
        )}

        {!loading && !error && movies.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Film className="w-14 h-14 text-zinc-700" />
            <p className="text-gray-500 text-sm">Pick a mood or search a title to get started</p>
          </div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 border border-white/10 text-white text-sm px-5 py-2.5 rounded-full shadow-2xl z-50">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
