import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import {
  Film, Music, Book, Plane, Sparkles, MapPin, ChevronLeft, ChevronRight,
  Star, RefreshCw, Search, X, Music2, ThumbsUp, ThumbsDown, Eye
} from "lucide-react";
import { recommendationAPI, musicDiscoverAPI } from "../services/api";

const CATEGORIES = [
  { id: "movies", label: "Movies", icon: Film,  color: "from-purple-600 to-pink-600" },
  { id: "songs",  label: "Music",  icon: Music, color: "from-blue-600 to-cyan-600" },
  { id: "books",  label: "Books",  icon: Book,  color: "from-green-600 to-emerald-600" },
  { id: "travel", label: "Travel", icon: Plane,  color: "from-orange-600 to-red-600" },
];

const MOODS = [
  { id: "hype",     label: "Hype",     emoji: "🔥", color: "from-orange-500 to-red-500" },
  { id: "chill",    label: "Chill",    emoji: "😌", color: "from-blue-500 to-cyan-500" },
  { id: "slow",     label: "Slow",     emoji: "🌙", color: "from-indigo-500 to-purple-500" },
  { id: "inspired", label: "Inspired", emoji: "✨", color: "from-yellow-500 to-orange-500" },
];

const SEARCH_TYPES = [
  { id: "artist", label: "By Artist" },
  { id: "song",   label: "By Song" },
  { id: "album",  label: "By Album" },
  { id: "mood",   label: "By Mood" },
];

const MOOD_COLORS = {
  hype:     "bg-orange-500/20 text-orange-300 border-orange-500/30",
  chill:    "bg-blue-500/20 text-blue-300 border-blue-500/30",
  slow:     "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  inspired: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
};

const MOOD_BORDER = {
  hype:     "border-l-orange-500",
  chill:    "border-l-blue-500",
  slow:     "border-l-indigo-500",
  inspired: "border-l-yellow-500",
};

// Gradient palette for music placeholder cards
const ARTIST_GRADIENTS = [
  "from-purple-700 to-pink-700",   // A-E
  "from-blue-700 to-cyan-700",     // F-J
  "from-green-700 to-teal-700",    // K-O
  "from-orange-700 to-red-700",    // P-T
  "from-yellow-600 to-orange-600", // U-Z
];

function getArtistGradient(name = "") {
  const c = (name[0] || "A").toUpperCase().charCodeAt(0) - 65;
  return ARTIST_GRADIENTS[Math.min(Math.floor(c / 5), 4)];
}

const CARD_DIMS = {
  movies: "w-36 aspect-[2/3]",
  songs:  "w-36 aspect-square",
  books:  "w-28 aspect-[2/3]",
  travel: "w-44 aspect-[16/9]",
};

function SkeletonCard({ dims }) {
  return <div className={`shrink-0 rounded-xl animate-pulse bg-white/5 ${dims}`} />;
}

// ── Highlight matching text ──────────────────────────────────────────────────
function Highlight({ text = "", query = "" }) {
  if (!query || !text) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <span className="text-yellow-300 font-bold">{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </span>
  );
}

// ── Music Card with gradient placeholder + rich hover popup ─────────────────
function MusicCard({ item, onFeedback, dismissed, searchQuery = "" }) {
  const [hovered, setHovered] = useState(false);
  const [hoverTimer, setHoverTimer] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [showDismissReasons, setShowDismissReasons] = useState(false);
  const [feedbackDone, setFeedbackDone] = useState(null);
  const [gone, setGone] = useState(false);

  if (gone || dismissed) return null;

  const artist = item.artist || item.description || "";
  const title  = item.title || "";
  const gradient = getArtistGradient(artist);
  const moodTag = item.mood_tag || item.mood || "";
  const moodBorder = MOOD_BORDER[moodTag] || "border-l-purple-500";

  // Always build correct Spotify URL: artist + title, properly encoded
  const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(`${artist} ${title}`)}`;
  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${artist} ${title}`)}`;
  const gaanaUrl   = `https://gaana.com/search/${encodeURIComponent(title)}`;
  const saavnUrl   = `https://www.jiosaavn.com/search/${encodeURIComponent(title)}`;

  const handleMouseEnter = () => {
    const t = setTimeout(() => setShowPopup(true), 300);
    setHoverTimer(t);
    setHovered(true);
  };
  const handleMouseLeave = () => {
    clearTimeout(hoverTimer);
    setHovered(false);
    setShowPopup(false);
    setShowDismissReasons(false);
  };

  const handleFeedback = (type) => {
    setFeedbackDone(type);
    if (type === "dislike") { setShowDismissReasons(true); return; }
    onFeedback?.(item, type);
  };

  const handleDismissReason = (reason) => {
    onFeedback?.(item, "dislike", reason);
    setGone(true);
  };

  return (
    <div
      className="relative shrink-0"
      style={{ zIndex: showPopup ? 30 : 1 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Card — clicking opens Spotify */}
      <motion.a
        href={spotifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        animate={{ scale: hovered ? 1.05 : 1 }}
        transition={{ duration: 0.2 }}
        className={`w-36 aspect-square rounded-xl overflow-hidden relative border-l-4 ${moodBorder} block cursor-pointer ${hovered ? "ring-1 ring-[#1DB954]/40 shadow-lg shadow-[#1DB954]/10" : ""}`}
        title="Open in Spotify"
      >
        {/* Gradient placeholder */}
        <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center relative`}>
          <Music2 className="absolute top-2 left-2 w-3.5 h-3.5 text-white/40" />
          <span className="text-5xl font-black text-white/80 select-none">
            {(artist[0] || "?").toUpperCase()}
          </span>
          <span className="text-[10px] text-white/60 mt-1 px-2 text-center line-clamp-1">{artist}</span>
        </div>

        {/* Score badge */}
        {item.score > 0 && (
          <div className="absolute top-1.5 right-1.5 bg-black/70 px-1.5 py-0.5 rounded text-[10px] text-white font-bold flex items-center gap-0.5">
            <Sparkles className="w-2.5 h-2.5 text-yellow-300" />
            {Math.round(item.score * 100)}%
          </div>
        )}

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-2">
          <p className="text-white text-[11px] font-bold leading-tight line-clamp-1">
            <Highlight text={title} query={searchQuery} />
          </p>
          <p className="text-white/60 text-[10px] line-clamp-1">
            <Highlight text={artist} query={searchQuery} />
          </p>
        </div>
      </motion.a>

      {/* Rich hover popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-64 rounded-xl bg-[#1a1a1a] border border-white/10 shadow-2xl z-50 overflow-hidden"
            onMouseEnter={() => setShowPopup(true)}
            onMouseLeave={handleMouseLeave}
          >
            <div className={`h-1.5 w-full bg-gradient-to-r ${gradient}`} />
            <div className="p-3">
              <p className="text-white font-bold text-sm leading-tight">{title}</p>
              <p className="text-gray-400 text-xs mt-0.5">{artist}</p>
              {item.album && <p className="text-gray-500 text-[11px] italic mt-0.5">{item.album}</p>}

              <div className="flex flex-wrap gap-1.5 mt-2">
                {item.genre && (
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/70 text-[10px] border border-white/10">{item.genre}</span>
                )}
                {moodTag && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] border ${MOOD_COLORS[moodTag] || "bg-white/10 text-white/70 border-white/10"}`}>
                    {MOODS.find(m => m.id === moodTag)?.emoji} {moodTag}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 mt-2">
                <Sparkles className="w-3 h-3 text-yellow-400" />
                <span className="text-yellow-400 text-[11px] font-bold">{Math.round((item.score || 0.65) * 100)}% match</span>
              </div>
              {item.reason && <p className="text-gray-500 text-[10px] mt-0.5 line-clamp-2">{item.reason}</p>}

              {/* Platform buttons */}
              <div className="grid grid-cols-2 gap-1.5 mt-3">
                <a href={spotifyUrl} target="_blank" rel="noopener noreferrer" title="Open in Spotify"
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-[#1DB954]/20 text-[#1DB954] text-[11px] font-medium hover:bg-[#1DB954]/30 transition-colors border border-[#1DB954]/30">
                  🎵 Spotify
                </a>
                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" title="Search on YouTube"
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-[11px] font-medium hover:bg-red-500/30 transition-colors border border-red-500/30">
                  ▶ YouTube
                </a>
                <a href={gaanaUrl} target="_blank" rel="noopener noreferrer" title="Open in Gaana"
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-orange-500/20 text-orange-400 text-[11px] font-medium hover:bg-orange-500/30 transition-colors border border-orange-500/30">
                  🎵 Gaana
                </a>
                <a href={saavnUrl} target="_blank" rel="noopener noreferrer" title="Open in JioSaavn"
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 text-[11px] font-medium hover:bg-blue-500/30 transition-colors border border-blue-500/30">
                  📱 JioSaavn
                </a>
              </div>

              {/* Feedback */}
              {!showDismissReasons ? (
                <div className="flex gap-1.5 mt-2 border-t border-white/5 pt-2">
                  <button onClick={() => handleFeedback("love")}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${feedbackDone === "love" ? "bg-green-500/30 text-green-300" : "bg-white/5 text-gray-400 hover:bg-green-500/20 hover:text-green-300"}`}>
                    <ThumbsUp className="w-3 h-3" /> Love it
                  </button>
                  <button onClick={() => handleFeedback("seen")}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${feedbackDone === "seen" ? "bg-yellow-500/30 text-yellow-300" : "bg-white/5 text-gray-400 hover:bg-yellow-500/20 hover:text-yellow-300"}`}>
                    <Eye className="w-3 h-3" /> Heard it
                  </button>
                  <button onClick={() => handleFeedback("dislike")}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium bg-white/5 text-gray-400 hover:bg-red-500/20 hover:text-red-300 transition-colors">
                    <ThumbsDown className="w-3 h-3" /> Nope
                  </button>
                </div>
              ) : (
                <div className="mt-2 border-t border-white/5 pt-2">
                  <p className="text-gray-500 text-[10px] mb-1.5">Why not?</p>
                  <div className="flex flex-wrap gap-1">
                    {["Wrong mood","Don't like artist","Wrong genre","Heard it too much"].map(r => (
                      <button key={r} onClick={() => handleDismissReason(r)}
                        className="px-2 py-1 rounded-lg bg-red-500/10 text-red-400 text-[10px] hover:bg-red-500/20 transition-colors border border-red-500/20">
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Generic card (movies/books/travel) ──────────────────────────────────────
function ItemCard({ item, category }) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const dims = CARD_DIMS[category] || "w-36 aspect-[2/3]";

  return (
    <div
      className="relative shrink-0 cursor-pointer"
      style={{ zIndex: hovered ? 20 : 1 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.div
        animate={{ scale: hovered ? 1.07 : 1 }}
        transition={{ duration: 0.2 }}
        className={`${dims} rounded-xl overflow-hidden bg-white/5 relative`}
      >
        {item.poster_url && !imgErr ? (
          <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover" loading="lazy" onError={() => setImgErr(true)} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-blue-900/40">
            <Film className="w-8 h-8 text-white/20" />
          </div>
        )}
        {item.score > 0 && (
          <div className="absolute top-1.5 right-1.5 bg-black/70 px-1.5 py-0.5 rounded text-[10px] text-white font-bold flex items-center gap-0.5">
            <Sparkles className="w-2.5 h-2.5 text-yellow-300" />
            {Math.round(item.score * 100)}%
          </div>
        )}
        <AnimatePresence>
          {hovered && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 flex flex-col justify-end p-2">
              <p className="text-white text-xs font-semibold leading-tight line-clamp-2">{item.title}</p>
              {item.vote_average > 0 && (
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
                  <span className="text-yellow-400 text-[10px] font-bold">{item.vote_average?.toFixed(1)}</span>
                </div>
              )}
              {item.reason && <p className="text-white/60 text-[10px] mt-0.5 line-clamp-1">{item.reason}</p>}
              {item.platform_link && (
                <a href={item.platform_link} target="_blank" rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="mt-1.5 text-[10px] px-2 py-0.5 rounded bg-white/20 text-white w-fit hover:bg-white/30 transition-colors">
                  {item.platform_name || "Open"}
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

// ── Scroll row ───────────────────────────────────────────────────────────────
function ScrollRow({ title, items, loading, category, onRefresh, onFeedback, dismissedIds, searchQuery = "" }) {
  const rowRef = useRef(null);
  const dims = CARD_DIMS[category] || "w-36 aspect-[2/3]";
  const scroll = (dir) => rowRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  const isSongs = category === "songs";

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between px-4 md:px-8 mb-3">
        <h2 className="text-base md:text-lg font-bold text-white">{title}</h2>
        <div className="flex items-center gap-2">
          {onRefresh && (
            <button onClick={onRefresh} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={() => scroll(-1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => scroll(1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div ref={rowRef} className="flex gap-3 overflow-x-auto px-4 md:px-8 pb-2" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
        {loading
          ? [...Array(10)].map((_, i) => <SkeletonCard key={i} dims={dims} />)
          : items.length > 0
            ? items.map((item, i) =>
                isSongs
                  ? <MusicCard key={`${item.title}-${i}`} item={item} onFeedback={onFeedback} dismissed={dismissedIds?.has(item.id || item.title)} searchQuery={searchQuery} />
                  : <ItemCard key={`${item.title}-${i}`} item={item} category={category} />
              )
            : <div className="flex items-center justify-center w-full py-8 text-white/30 text-sm">No results found</div>
        }
      </div>
    </div>
  );
}


// ── Full Music Page (mirrors Movies page quality) ────────────────────────────
function MusicPage({ activeMood: parentMood }) {
  const [songs, setSongs]           = useState([]);
  const [loading, setLoading]       = useState(false);
  const [activeMood, setActiveMood] = useState(parentMood || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [resultLabel, setResultLabel] = useState("");
  const [genres, setGenres]         = useState([]);
  const [error, setError]           = useState(null);
  const [toast, setToast]           = useState(null);
  const [dismissedIds, setDismissedIds] = useState(new Set());

  useEffect(() => { loadMusic(); }, [activeMood]); // eslint-disable-line

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const loadMusic = async (basedOn = null) => {
    setLoading(true);
    setError(null);
    try {
      const data = await musicDiscoverAPI.discover({
        mode: basedOn ? "similar" : "auto",
        based_on: basedOn || null,
        mood: activeMood || "chill",
        language: "mixed",
      });
      setSongs(data.results || []);
      setGenres(data.genres || []);
      setResultLabel(data.result_label || "Based on your taste");
    } catch {
      setError("Couldn't load music. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleMoodChange = (moodId) => {
    setActiveMood(prev => prev === moodId ? null : moodId);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    loadMusic(searchQuery.trim());
    setSearchQuery("");
  };

  const handleFeedback = async (item, type, reason = null) => {
    if (type === "dislike") setDismissedIds(prev => new Set([...prev, item.title]));
    showToast(type === "love" ? "❤️ Added to your taste profile" : "Got it — improving your picks");
    try {
      await recommendationAPI.submitFeedback({
        category: "songs",
        item_id: item.title,
        liked: type === "love",
        rating: type === "love" ? 5 : type === "seen" ? 3 : 1,
        genre: item.genre,
        reason,
      });
    } catch { /* silent */ }
  };

  const visibleSongs = songs.filter(s => !dismissedIds.has(s.title));

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      {/* ── Cinematic Hero Header ── */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/60 via-purple-950/40 to-[#0f0f0f]" />
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-10 right-10 w-56 h-56 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative px-6 pt-10 pb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Music className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Music</h1>
              <p className="text-xs text-blue-300/70">AI-curated picks, personalised for you</p>
            </div>
          </div>

          <div className="my-5 h-px bg-white/5" />

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex gap-2 mb-5">
            <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl border bg-white/5 border-white/10 focus-within:border-blue-500/60 transition-all">
              <Search className="w-4 h-4 shrink-0 text-blue-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="I just heard… get similar picks"
                className="flex-1 bg-transparent text-sm outline-none text-white placeholder-white/30"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")}>
                  <X className="w-3.5 h-3.5 text-gray-400 hover:text-white" />
                </button>
              )}
            </div>
            <motion.button whileTap={{ scale: 0.95 }} type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all">
              Go
            </motion.button>
          </form>

          {/* Mood pills */}
          <div className="flex gap-2 flex-wrap">
            {MOODS.map(m => (
              <motion.button key={m.id} whileTap={{ scale: 0.93 }} onClick={() => handleMoodChange(m.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  activeMood === m.id
                    ? `bg-gradient-to-r ${m.color} border-transparent text-white shadow-md`
                    : "bg-white/5 border-white/10 text-white/70 hover:border-blue-500/50 hover:text-white"
                }`}>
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
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold text-white/80">{resultLabel}</span>
            </div>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => loadMusic()}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium bg-white/5 hover:bg-white/10 text-white/60 border border-white/10 transition-colors">
              <RefreshCw className="w-3 h-3" /> Refresh
            </motion.button>
          </div>
        )}

        {/* Genre chips */}
        {genres.length > 0 && !loading && (
          <div className="flex gap-2 flex-wrap mb-4">
            {genres.map(g => (
              <span key={g} className="px-2.5 py-0.5 rounded-full text-xs font-medium border bg-blue-500/10 border-blue-500/20 text-blue-300">{g}</span>
            ))}
          </div>
        )}

        {/* Loading skeleton grid */}
        {loading && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="aspect-square rounded-xl animate-pulse bg-white/5" />
            ))}
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-white/5">
              <Music className="w-8 h-8 text-blue-400" />
            </div>
            <p className="text-sm text-white/50">{error}</p>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => loadMusic()}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm rounded-xl font-semibold shadow-lg shadow-blue-500/25">
              Try again
            </motion.button>
          </div>
        )}

        {/* Music grid */}
        {!loading && !error && visibleSongs.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {visibleSongs.map((song, i) => (
              <MusicCard key={`${song.title}-${i}`} item={song} onFeedback={handleFeedback} dismissed={false} />
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && visibleSongs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-white/5">
              <Music className="w-8 h-8 text-blue-400" />
            </div>
            <p className="text-sm text-white/50">Pick a mood or search a song to get started</p>
          </div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm px-5 py-2.5 rounded-full shadow-xl shadow-blue-500/30 z-50 font-medium whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main DiscoverPage ────────────────────────────────────────────────────────
export default function DiscoverPage({ defaultCategory }) {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(defaultCategory || "movies");
  const [activeMood, setActiveMood] = useState(null);
  const [items, setItems] = useState([]);
  const [moodItems, setMoodItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMood, setLoadingMood] = useState(false);

  useEffect(() => {
    if (activeCategory === "travel" || activeCategory === "songs") return;
    loadCategory(activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    if (!activeMood || activeCategory === "songs") { setMoodItems([]); return; }
    loadMood(activeMood);
  }, [activeMood, activeCategory]);

  const loadCategory = async (cat) => {
    setLoading(true);
    try {
      const data = await recommendationAPI.getRecommendations(cat);
      setItems(Array.isArray(data) ? data : []);
    } catch { setItems([]); }
    finally { setLoading(false); }
  };

  const loadMood = async (mood) => {
    setLoadingMood(true);
    try {
      const res = await recommendationAPI.getMoodRecommendations(mood, activeCategory);
      setMoodItems(res?.recommendations || []);
    } catch { setMoodItems([]); }
    finally { setLoadingMood(false); }
  };

  const activeCat = CATEGORIES.find(c => c.id === activeCategory);
  const isSongs = activeCategory === "songs";

  return (
    <div className="bg-[#0f0f0f] min-h-screen pb-20 lg:pb-0">
      {/* Category tabs */}
      <div className="px-4 md:px-8 pt-6 pb-4">
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <motion.button key={cat.id} whileTap={{ scale: 0.95 }}
                onClick={() => cat.id === "movies" ? navigate("/movies") : setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium whitespace-nowrap text-sm transition-all ${
                  isActive ? `bg-gradient-to-r ${cat.color} text-white shadow-lg` : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                }`}>
                <Icon className="w-4 h-4" />
                {cat.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Music gets its own full page experience */}
      {isSongs ? (
        <MusicPage activeMood={activeMood} />
      ) : activeCategory === "travel" ? (
        <div className="flex flex-col items-center justify-center py-24 px-4">
          <MapPin className="w-16 h-16 text-orange-400 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Explore Places Near You</h3>
          <p className="text-sm text-gray-400 text-center max-w-sm mb-6">
            Travel recommendations use your real location to find nearby places on a live map.
          </p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate('/dashboard/vibe-match')}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium">
            <MapPin className="w-4 h-4" /> Open Map Explorer
          </motion.button>
        </div>
      ) : (
        <>
          {/* Mood filter for non-music tabs */}
          <div className="px-4 md:px-8 mb-6">
            <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wider">Filter by mood</p>
            <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
              <button onClick={() => setActiveMood(null)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${!activeMood ? "bg-white/15 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
                All
              </button>
              {MOODS.map((mood) => (
                <button key={mood.id} onClick={() => setActiveMood(activeMood === mood.id ? null : mood.id)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    activeMood === mood.id ? `bg-gradient-to-r ${mood.color} text-white shadow-md` : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                  }`}>
                  {mood.emoji} {mood.label}
                </button>
              ))}
            </div>
          </div>

          {activeMood && (
            <ScrollRow title={`${MOODS.find(m => m.id === activeMood)?.emoji} ${MOODS.find(m => m.id === activeMood)?.label} picks`}
              items={moodItems} loading={loadingMood} category={activeCategory} onRefresh={() => loadMood(activeMood)} />
          )}
          <ScrollRow title={`${activeCat?.label} For You`} items={items} loading={loading} category={activeCategory}
            onRefresh={() => loadCategory(activeCategory)} />
          {!loading && items.length > 0 && (
            <ScrollRow title="Top Rated"
              items={[...items].sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0)).slice(0, 20)}
              loading={false} category={activeCategory} />
          )}
          {!loading && items.length > 0 && (
            <ScrollRow title="Recently Released"
              items={[...items].sort((a, b) => (b.release_date || "").localeCompare(a.release_date || "")).slice(0, 20)}
              loading={false} category={activeCategory} />
          )}
        </>
      )}
    </div>
  );
}


