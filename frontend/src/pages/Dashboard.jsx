import { useState, useEffect, useContext, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { recommendationAPI, subscriptionsAPI } from "../services/api";
import {
  Play, Info, ChevronLeft, ChevronRight, Star,
  Sparkles, Film, Music, Book, Plane, Zap
} from "lucide-react";
import JustOneButton from "../components/features/JustOneButton";

// ── Skeleton loader ────────────────────────────────────────────────────────
function SkeletonCard({ dims }) {
  return <div className={`shrink-0 rounded-xl animate-pulse bg-white/5 ${dims}`} />;
}

// ── Recommendation Card (horizontal row) ──────────────────────────────────
function RowCard({ item, onClick, cardDims }) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      className="relative shrink-0 cursor-pointer"
      style={{ zIndex: hovered ? 20 : 1 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick && onClick(item)}
    >
      <motion.div
        animate={{ scale: hovered ? 1.08 : 1 }}
        transition={{ duration: 0.2 }}
        className={`${cardDims} rounded-xl overflow-hidden bg-white/5 relative`}
      >
        {item.poster_url && !imgErr ? (
          <img
            src={item.poster_url}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-blue-900/40">
            <Film className="w-8 h-8 text-white/20" />
          </div>
        )}
        {/* Hover overlay */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 flex flex-col justify-end p-2"
            >
              <p className="text-white text-xs font-semibold leading-tight line-clamp-2">{item.title}</p>
              {item.vote_average > 0 && (
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
                  <span className="text-yellow-400 text-[10px] font-bold">{item.vote_average?.toFixed(1)}</span>
                </div>
              )}
              {item.reason && (
                <p className="text-white/60 text-[10px] mt-0.5 line-clamp-1">{item.reason}</p>
              )}
              {item.platform_name && (
                <span className="mt-1 text-[9px] px-1.5 py-0.5 rounded bg-white/20 text-white w-fit">
                  {item.platform_name}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        {/* Score badge */}
        {item.score > 0 && (
          <div className="absolute top-1.5 right-1.5 bg-black/70 px-1.5 py-0.5 rounded text-[10px] text-white font-bold flex items-center gap-0.5">
            <Sparkles className="w-2.5 h-2.5 text-yellow-300" />
            {Math.round(item.score * 100)}%
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ── Horizontal scroll row ──────────────────────────────────────────────────
function ScrollRow({ title, items, loading, cardDims = "w-36 aspect-[2/3]", onCardClick }) {
  const rowRef = useRef(null);
  const scroll = (dir) => {
    if (rowRef.current) rowRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between px-4 md:px-8 mb-3">
        <h2 className="text-base md:text-lg font-bold text-white">{title}</h2>
        <div className="flex gap-1">
          <button onClick={() => scroll(-1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => scroll(1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div
        ref={rowRef}
        className="flex gap-3 overflow-x-auto px-4 md:px-8 pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {loading
          ? [...Array(8)].map((_, i) => <SkeletonCard key={i} dims={cardDims} />)
          : items.map((item, i) => (
              <RowCard key={`${item.title}-${i}`} item={item} cardDims={cardDims} onClick={onCardClick} />
            ))
        }
      </div>
    </div>
  );
}

// ── Hero Banner ────────────────────────────────────────────────────────────
function HeroBanner({ items }) {
  const [idx, setIdx] = useState(0);
  // Per-item error tracking so one broken image doesn't kill the whole banner
  const [imgErrors, setImgErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (!items.length) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % items.length);
    }, 8000);
    return () => clearInterval(t);
  }, [items.length]);

  const markError = (i) => setImgErrors((prev) => ({ ...prev, [i]: true }));

  if (!items.length) {
    return (
      <div className="relative w-full h-[50vh] md:h-[65vh] bg-gradient-to-br from-purple-950 to-slate-950 flex items-end">
        <div className="px-8 pb-12">
          <div className="h-8 w-64 bg-white/10 rounded animate-pulse mb-3" />
          <div className="h-4 w-48 bg-white/5 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  const item = items[idx];
  // Prefer wide backdrop for hero; fall back to poster
  const bgImage = item.backdrop_url || item.poster_url;
  const hasImage = bgImage && !imgErrors[idx];

  return (
    <div className="relative w-full h-[50vh] md:h-[65vh] overflow-hidden">
      {/* Background image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {hasImage ? (
            <img
              src={bgImage}
              alt={item.title}
              className="w-full h-full object-cover object-center"
              onError={() => markError(idx)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-950 via-slate-900 to-blue-950" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0f0f0f]/80 via-transparent to-transparent" />

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`content-${idx}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="absolute bottom-0 left-0 px-4 md:px-8 pb-8 md:pb-12 max-w-xl"
        >
          <div className="flex flex-wrap gap-2 mb-3">
            {item.genre && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-white/80 font-medium">
                {item.genre}
              </span>
            )}
            {item.reason && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-purple-600/40 text-purple-200 font-medium">
                {item.reason}
              </span>
            )}
            {item.score > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-500/20 text-yellow-300 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {Math.round(item.score * 100)}% match
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-4xl font-bold text-white mb-2 leading-tight">{item.title}</h1>

          {item.description && (
            <p className="text-sm text-white/70 mb-4 line-clamp-2 hidden md:block">{item.description}</p>
          )}

          <div className="flex gap-3">
            <a
              href={item.platform_link || item.netflix_link || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-bold text-sm hover:bg-white/90 transition-colors"
            >
              <Play className="w-4 h-4 fill-black" /> Watch Now
            </a>
            <button
              onClick={() => navigate("/movies")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 text-white font-bold text-sm hover:bg-white/20 transition-colors backdrop-blur-sm"
            >
              <Info className="w-4 h-4" /> More Info
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dot indicators */}
      <div className="absolute bottom-4 right-4 md:right-8 flex gap-1.5">
        {items.slice(0, 5).map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-1 rounded-full transition-all ${i === idx ? "w-6 bg-white" : "w-1.5 bg-white/30"}`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [movieRecs, setMovieRecs] = useState([]);
  const [musicRecs, setMusicRecs] = useState([]);
  const [bookRecs, setBookRecs] = useState([]);
  const [availableNowRecs, setAvailableNowRecs] = useState([]);
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [loadingMusic, setLoadingMusic] = useState(true);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingAvailable, setLoadingAvailable] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    recommendationAPI.getRecommendations("movies")
      .then(setMovieRecs).catch(() => setMovieRecs([]))
      .finally(() => setLoadingMovies(false));
    recommendationAPI.getRecommendations("songs")
      .then(setMusicRecs).catch(() => setMusicRecs([]))
      .finally(() => setLoadingMusic(false));
    recommendationAPI.getRecommendations("books")
      .then(setBookRecs).catch(() => setBookRecs([]))
      .finally(() => setLoadingBooks(false));
    if (user?.id || user?.uid) {
      subscriptionsAPI.getAvailableNow(user.id || user.uid)
        .then((data) => setAvailableNowRecs(data?.results || []))
        .catch(() => setAvailableNowRecs([]))
        .finally(() => setLoadingAvailable(false));
    } else {
      setLoadingAvailable(false);
    }
  }, [user]);

  // Hero uses items that have either backdrop or poster
  const heroItems = movieRecs.slice(0, 5).filter(m => m.backdrop_url || m.poster_url);

  return (
    <div className="bg-[#0f0f0f] min-h-screen pb-20 lg:pb-0">
      {/* Hero */}
      <HeroBanner items={heroItems} />

      {/* Rows */}
      <div className="mt-2">
        <ScrollRow
          title="Picked For You — Movies"
          items={movieRecs.slice(0, 20)}
          loading={loadingMovies}
          cardDims="w-36 aspect-[2/3]"
          onCardClick={() => navigate("/movies")}
        />
        <ScrollRow
          title="Picked For You — Music"
          items={musicRecs.slice(0, 20)}
          loading={loadingMusic}
          cardDims="w-32 aspect-square"
        />
        <ScrollRow
          title="Books You'll Love"
          items={bookRecs.slice(0, 20)}
          loading={loadingBooks}
          cardDims="w-28 aspect-[2/3]"
        />
        <ScrollRow
          title="Trending Now"
          items={movieRecs.slice(5, 20)}
          loading={loadingMovies}
          cardDims="w-36 aspect-[2/3]"
          onCardClick={() => navigate("/movies")}
        />
        {(loadingAvailable || availableNowRecs.length > 0) && (
          <ScrollRow
            title="🟢 Available on Your Platforms"
            items={availableNowRecs.slice(0, 20)}
            loading={loadingAvailable}
            cardDims="w-36 aspect-[2/3]"
            onCardClick={() => navigate("/movies")}
          />
        )}
        <ScrollRow
          title="Explore Outside Your Taste"
          items={[...movieRecs].reverse().slice(0, 15)}
          loading={loadingMovies}
          cardDims="w-36 aspect-[2/3]"
          onCardClick={() => navigate("/movies")}
        />
      </div>

      {/* Quick nav cards */}
      <div className="px-4 md:px-8 mb-10">
        <h2 className="text-base md:text-lg font-bold text-white mb-4">Explore More</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "The Arc", desc: "Cross-media journeys", icon: Zap, path: "/dashboard/arc", color: "from-purple-600 to-indigo-600" },
            { label: "Taste Clash", desc: "Group recommendations", icon: Sparkles, path: "/dashboard/clash", color: "from-pink-600 to-rose-600" },
            { label: "Explore Nearby", desc: "Places near you", icon: Plane, path: "/dashboard/vibe-match", color: "from-orange-600 to-amber-600" },
            { label: "Music Vibe", desc: "Your perfect soundtrack", icon: Music, path: "/dashboard/music-vibe", color: "from-violet-600 to-purple-600" },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.label}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(card.path)}
                className={`p-4 rounded-2xl bg-gradient-to-br ${card.color} text-left`}
              >
                <Icon className="w-6 h-6 text-white mb-2" />
                <p className="text-white font-bold text-sm">{card.label}</p>
                <p className="text-white/70 text-xs mt-0.5">{card.desc}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Just One floating button */}
      <JustOneButton onToast={showToast} />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm px-5 py-2.5 rounded-full shadow-xl z-50 font-medium whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
