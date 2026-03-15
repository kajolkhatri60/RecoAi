import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import {
  Music, Heart, X, RefreshCw, Search, Play,
  ExternalLink, ThumbsUp, ThumbsDown, Sparkles,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const MOODS = [
  { id: null,       label: "All",      emoji: "🎵" },
  { id: "hype",     label: "Hype",     emoji: "🔥" },
  { id: "chill",    label: "Chill",    emoji: "😌" },
  { id: "slow",     label: "Slow",     emoji: "🌙" },
  { id: "inspired", label: "Inspired", emoji: "✨" },
];

const GENRE_COLORS = {
  pop:        "from-pink-600/30 to-pink-900/10 border-pink-500/20",
  rock:       "from-red-700/30 to-red-900/10 border-red-500/20",
  "hip-hop":  "from-yellow-600/30 to-yellow-900/10 border-yellow-500/20",
  jazz:       "from-blue-600/30 to-blue-900/10 border-blue-500/20",
  classical:  "from-purple-600/30 to-purple-900/10 border-purple-500/20",
  electronic: "from-cyan-600/30 to-cyan-900/10 border-cyan-500/20",
  folk:       "from-green-600/30 to-green-900/10 border-green-500/20",
  "lo-fi":    "from-indigo-600/30 to-indigo-900/10 border-indigo-500/20",
  acoustic:   "from-amber-600/30 to-amber-900/10 border-amber-500/20",
  default:    "from-zinc-700/30 to-zinc-900/10 border-zinc-600/20",
};

function getGradient(genre = "") {
  const key = Object.keys(GENRE_COLORS).find(k => genre.toLowerCase().includes(k));
  return GENRE_COLORS[key] || GENRE_COLORS.default;
}

function SongCard({ song, onFeedback, index }) {
  const [liked, setLiked]     = useState(null); // null | true | false
  const [hovered, setHovered] = useState(false);
  const grad = getGradient(song.genre || "");

  const handleFeedback = (isLiked) => {
    setLiked(isLiked);
    onFeedback(song, isLiked);
  };

  const spotifySearch = `https://open.spotify.com/search/${encodeURIComponent(song.title + " " + (song.artist || ""))}`;
  const ytSearch      = `https://www.youtube.com/results?search_query=${encodeURIComponent(song.title + " " + (song.artist || ""))}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative rounded-2xl bg-gradient-to-br ${grad} border p-5 flex flex-col gap-3 transition-all duration-200 ${hovered ? "scale-[1.02] shadow-2xl" : ""}`}
    >
      {/* Icon + title */}
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
          <Music className="w-6 h-6 text-white/70" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white text-sm leading-tight line-clamp-2">{song.title}</p>
          {song.artist && <p className="text-xs text-zinc-400 mt-0.5">{song.artist}</p>}
          {song.genre && (
            <span className="inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 capitalize">
              {song.genre}
            </span>
          )}
        </div>
      </div>

      {/* Reason */}
      {song.reason && (
        <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">{song.reason}</p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 mt-auto pt-1">
        <a href={spotifySearch} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1DB954]/20 border border-[#1DB954]/30 text-[#1DB954] text-xs font-semibold hover:bg-[#1DB954]/30 transition-colors">
          <Play className="w-3 h-3" /> Spotify
        </a>
        <a href={ytSearch} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-semibold hover:bg-red-600/30 transition-colors">
          <ExternalLink className="w-3 h-3" /> YouTube
        </a>
        <div className="ml-auto flex gap-1.5">
          <button onClick={() => handleFeedback(true)}
            className={`p-1.5 rounded-lg transition-all ${liked === true ? "bg-green-500/30 text-green-400" : "bg-white/5 text-zinc-500 hover:text-green-400 hover:bg-green-500/10"}`}>
            <ThumbsUp className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => handleFeedback(false)}
            className={`p-1.5 rounded-lg transition-all ${liked === false ? "bg-red-500/30 text-red-400" : "bg-white/5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10"}`}>
            <ThumbsDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function SongsPage() {
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const [songs, setSongs]           = useState([]);
  const [loading, setLoading]       = useState(false);
  const [activeMood, setActiveMood] = useState(null);
  const [search, setSearch]         = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [feedbackMap, setFeedbackMap] = useState({});

  const load = useCallback(async (mood, searchQuery) => {
    setLoading(true);
    try {
      let data;
      if (searchQuery) {
        // Use mood endpoint with search as category context
        const res = await axios.post(`${API}/recommendations/mood`,
          { mood: mood || "chill", category: "songs" },
          { headers }
        );
        data = res.data.recommendations || [];
      } else if (mood) {
        const res = await axios.post(`${API}/recommendations/mood`,
          { mood, category: "songs" },
          { headers }
        );
        data = res.data.recommendations || [];
      } else {
        const res = await axios.get(`${API}/recommendations/songs`, { headers });
        data = Array.isArray(res.data) ? res.data : res.data.recommendations || [];
      }
      setSongs(data);
    } catch {
      setSongs([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(activeMood, search); }, [activeMood, search]);

  const handleFeedback = async (song, liked) => {
    setFeedbackMap(prev => ({ ...prev, [song.title]: liked }));
    try {
      await axios.post(`${API}/recommendations/feedback`, {
        category: "songs",
        item_id: song.title,
        liked,
        rating: liked ? 5 : 1,
        genre: song.genre || "",
      }, { headers });
    } catch { /* silent */ }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const filtered = search
    ? songs.filter(s =>
        s.title?.toLowerCase().includes(search.toLowerCase()) ||
        s.artist?.toLowerCase().includes(search.toLowerCase()) ||
        s.genre?.toLowerCase().includes(search.toLowerCase())
      )
    : songs;

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      {/* Hero banner */}
      <div className="bg-gradient-to-b from-green-900/40 via-black/60 to-[#141414] px-6 md:px-12 pt-10 pb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
            <Music className="w-5 h-5 text-green-400" />
          </div>
          <h1 className="text-3xl font-black text-white">Songs for You</h1>
        </div>
        <p className="text-zinc-400 text-sm ml-[52px]">AI-curated music based on your taste DNA</p>

        {/* Search */}
        <form onSubmit={handleSearch} className="mt-5 flex gap-2 max-w-md ml-[52px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search songs, artists, genres…"
              className="w-full pl-9 pr-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-green-500 transition-colors"
            />
          </div>
          {search && (
            <button type="button" onClick={() => { setSearch(""); setSearchInput(""); }}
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
                  ? "bg-green-500 border-green-500 text-black"
                  : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-green-500/50 hover:text-white"
              }`}>
              <span>{m.emoji}</span> {m.label}
            </button>
          ))}
          <button onClick={() => load(activeMood, search)}
            className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Section header */}
        <div className="flex items-center gap-2 mb-5">
          <Sparkles className="w-4 h-4 text-green-400" />
          <h2 className="text-lg font-bold">
            {activeMood
              ? `${MOODS.find(m => m.id === activeMood)?.emoji} ${MOODS.find(m => m.id === activeMood)?.label} Picks`
              : search ? `Results for "${search}"` : "Top Picks for You"}
          </h2>
          <span className="text-xs text-zinc-600 ml-1">({filtered.length} songs)</span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl bg-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((song, i) => (
              <SongCard key={i} song={song} onFeedback={handleFeedback} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Music className="w-14 h-14 text-zinc-700" />
            <p className="text-zinc-500 text-sm">
              {search ? `No songs found for "${search}"` : "No songs yet — we're learning your taste"}
            </p>
            {search && (
              <button onClick={() => { setSearch(""); setSearchInput(""); }}
                className="text-xs text-green-400 hover:underline">Clear search</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
