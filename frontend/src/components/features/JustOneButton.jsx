import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { justOneAPI } from "../../services/api";
import { Sparkles, X, Play, RefreshCw, Film, Music, Book, Plane, Bookmark, ExternalLink } from "lucide-react";

const MOODS = [
  { id: "chill",    emoji: "😌", label: "Chill" },
  { id: "hype",     emoji: "⚡", label: "Hype" },
  { id: "inspired", emoji: "💭", label: "Inspired" },
  { id: "slow",     emoji: "🌊", label: "Slow" },
];

const TIMES = [
  { id: "20min", label: "20 min" },
  { id: "1hr",   label: "1 hour" },
  { id: "2hr+",  label: "2 hours+" },
];

const CATEGORIES = [
  { id: null,      label: "All",    icon: Sparkles },
  { id: "movies",  label: "Movies", icon: Film },
  { id: "songs",   label: "Music",  icon: Music },
  { id: "books",   label: "Books",  icon: Book },
  { id: "travel",  label: "Travel", icon: Plane },
];

// Build the best watch/listen/read link for an item
function buildPlatformLink(item, category) {
  const title = encodeURIComponent(item?.title || "");
  const artist = encodeURIComponent(item?.artist || item?.author || "");
  const cat = category || item?.category || "movies";
  const platformName = (item?.platform_name || "").toLowerCase();

  // If item already has a real platform link (not a generic search), use it
  if (item?.platform_link && !item.platform_link.includes("/search?q=")) {
    return item.platform_link;
  }

  // Music
  if (cat === "songs" || cat === "music") {
    return `https://open.spotify.com/search/${encodeURIComponent((item?.artist || "") + " " + (item?.title || ""))}`;
  }
  // Books
  if (cat === "books") {
    return `https://books.google.com/books?q=${title}+${artist}`;
  }
  // Travel
  if (cat === "travel") {
    return `https://www.google.com/maps/search/${title}`;
  }

  // Movies/TV — pick platform by name
  const raw = item?.title || "";
  const q = encodeURIComponent(raw);
  if (platformName.includes("netflix"))  return `https://www.netflix.com/search?q=${q}`;
  if (platformName.includes("prime"))    return `https://www.primevideo.com/search?phrase=${q}`;
  if (platformName.includes("hotstar"))  return `https://www.hotstar.com/in/search?q=${q}`;
  if (platformName.includes("jio"))      return `https://www.jiocinema.com/search/${q}`;
  if (platformName.includes("zee"))      return `https://www.zee5.com/search?q=${q}`;
  if (platformName.includes("apple"))    return `https://tv.apple.com/search?term=${q}`;
  if (platformName.includes("youtube"))  return `https://www.youtube.com/results?search_query=${q}+full+movie`;
  // Default: Google search
  return `https://www.google.com/search?q=${q}+watch+online`;
}

export default function JustOneButton({ onToast }) {
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState("chill");
  const [time, setTime] = useState("1hr");
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [excludedIds, setExcludedIds] = useState([]);

  const handleFind = async (excluded = excludedIds) => {
    setLoading(true);
    setResult(null);
    try {
      const data = await justOneAPI.getJustOne(mood, time, category, excluded);
      setResult(data);
      // Track this result so Try Another skips it
      const id = data?.item?.id;
      if (id && !excluded.includes(id)) {
        setExcludedIds((prev) => [...prev, id]);
      }
    } catch (e) {
      // Hardcoded fallback — never show an error
      setResult({
        item: {
          id: "fallback_inception",
          title: "Inception",
          genre: "Sci-Fi / Thriller",
          poster_url: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
          platform_name: "Netflix",
          category: "movies",
        },
        confidence_score: 72,
        reason: "Based on trending picks — a crowd favourite for any mood.",
        mood,
        time_available: time,
        category: "movies",
        is_fallback: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTryAnother = () => {
    // excludedIds already has the current item — just call handleFind
    handleFind(excludedIds);
  };

  const handleClose = () => {
    setOpen(false);
    setResult(null);
    setExcludedIds([]);
  };

  const handleOpen = () => {
    setOpen(true);
    setResult(null);
    setExcludedIds([]);
  };

  const platformLink = result
    ? buildPlatformLink(result.item, result.category)
    : "#";

  return (
    <>
      {/* Floating button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleOpen}
        className="fixed bottom-24 lg:bottom-8 right-4 lg:right-8 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-2xl shadow-purple-500/40"
        style={{ animation: "pulse-ring 2s ease-out infinite" }}
      >
        <Sparkles className="w-6 h-6 text-white" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-50 backdrop-blur-sm"
              onClick={handleClose}
            />

            {/* Sheet — full-screen on result, bottom sheet on selection */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className={`fixed left-0 right-0 z-50 bg-[#1a1a1a] border-t border-white/10 overflow-y-auto ${
                result ? "inset-0 rounded-none" : "bottom-0 rounded-t-3xl max-h-[90vh]"
              }`}
            >
              {/* ── RESULT VIEW ── */}
              {result ? (
                <div className="min-h-full flex flex-col">
                  {/* Poster */}
                  <div className="relative w-full" style={{ aspectRatio: result.category === "songs" ? "1/1" : "2/3", maxHeight: "55vh" }}>
                    {result.item?.poster_url ? (
                      <img
                        src={result.item.poster_url}
                        alt={result.item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center">
                        <Film className="w-20 h-20 text-white/20" />
                      </div>
                    )}
                    {/* Gradient overlay at bottom */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-transparent to-transparent" />
                    {/* Close button */}
                    <button
                      onClick={handleClose}
                      className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    {result.is_fallback && (
                      <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs">
                        Trending pick
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 px-6 pt-4 pb-8">
                    {/* Title + genre */}
                    <h2 className="text-3xl font-bold text-white mb-1">{result.item?.title}</h2>
                    <div className="flex items-center gap-2 mb-5">
                      {result.item?.genre && (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-gray-300">{result.item.genre}</span>
                      )}
                      {result.item?.platform_name && (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/20">
                          {result.item.platform_name}
                        </span>
                      )}
                    </div>

                    {/* Confidence bar */}
                    <div className="mb-5">
                      <div className="flex justify-between text-xs text-gray-400 mb-2">
                        <span>Confidence match</span>
                        <span className="text-purple-400 font-bold">{result.confidence_score}%</span>
                      </div>
                      <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${result.confidence_score}%` }}
                          transition={{ duration: 0.9, ease: "easeOut" }}
                          className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                        />
                      </div>
                    </div>

                    {/* Reason */}
                    <p className="text-base text-white/80 font-medium mb-6 leading-relaxed">{result.reason}</p>

                    {/* Buttons */}
                    <div className="flex gap-3 mb-3">
                      <a
                        href={platformLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-sm shadow-lg shadow-purple-500/30"
                      >
                        <Play className="w-4 h-4 fill-white" /> Let's Go
                      </a>
                      <button
                        onClick={handleTryAnother}
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white/10 text-white font-bold text-sm hover:bg-white/15 transition-colors disabled:opacity-50"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                        Try Another
                      </button>
                    </div>
                    <button
                      onClick={() => onToast && onToast(`"${result.item?.title}" saved!`)}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-white/10 text-gray-300 font-medium text-sm hover:bg-white/5 transition-colors"
                    >
                      <Bookmark className="w-4 h-4" /> Add to Saved
                    </button>
                  </div>
                </div>
              ) : (
                /* ── SELECTION VIEW ── */
                <div className="p-6">
                  <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-6" />

                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-white">Just One Thing</h2>
                      <p className="text-sm text-gray-400 mt-0.5">Tell me your vibe, I'll pick one perfect thing</p>
                    </div>
                    <button onClick={handleClose} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Mood */}
                  <div className="mb-5">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">How are you feeling?</p>
                    <div className="grid grid-cols-4 gap-2">
                      {MOODS.map((m) => (
                        <button key={m.id} onClick={() => setMood(m.id)}
                          className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border transition-all ${
                            mood === m.id
                              ? "bg-purple-600/20 border-purple-500/60 text-white"
                              : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                          }`}>
                          <span className="text-2xl">{m.emoji}</span>
                          <span className="text-xs font-medium">{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time */}
                  <div className="mb-5">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">How much time?</p>
                    <div className="flex gap-2">
                      {TIMES.map((t) => (
                        <button key={t.id} onClick={() => setTime(t.id)}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                            time === t.id
                              ? "bg-blue-600/20 border-blue-500/60 text-white"
                              : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                          }`}>
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category */}
                  <div className="mb-6">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Category (optional)</p>
                    <div className="flex gap-2 flex-wrap">
                      {CATEGORIES.map((c) => {
                        const Icon = c.icon;
                        return (
                          <button key={String(c.id)} onClick={() => setCategory(c.id)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
                              category === c.id
                                ? "bg-white/10 border-white/30 text-white"
                                : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                            }`}>
                            <Icon className="w-3.5 h-3.5" />{c.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleFind([])}
                    disabled={loading}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-base shadow-lg shadow-purple-500/30 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <><RefreshCw className="w-5 h-5 animate-spin" /> Finding your one thing...</>
                    ) : (
                      <><Sparkles className="w-5 h-5" /> Find My One Thing</>
                    )}
                  </motion.button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes pulse-ring {
          0%   { box-shadow: 0 0 0 0 rgba(147,51,234,0.4); }
          70%  { box-shadow: 0 0 0 12px rgba(147,51,234,0); }
          100% { box-shadow: 0 0 0 0 rgba(147,51,234,0); }
        }
      `}</style>
    </>
  );
}
