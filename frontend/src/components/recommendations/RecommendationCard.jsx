import { useState } from "react";
import { motion } from "motion/react";
import { ThumbsUp, ThumbsDown, Sparkles, TrendingUp, Film, Music, Book, Plane } from "lucide-react";

const GENRE_GRADIENTS = {
  action:      "from-red-700 to-orange-600",
  thriller:    "from-gray-800 to-red-900",
  horror:      "from-gray-900 to-purple-900",
  comedy:      "from-yellow-600 to-orange-500",
  romance:     "from-pink-600 to-rose-500",
  drama:       "from-blue-700 to-indigo-600",
  animation:   "from-cyan-600 to-blue-500",
  documentary: "from-green-700 to-teal-600",
  "sci-fi":    "from-indigo-700 to-purple-600",
  fantasy:     "from-purple-700 to-pink-600",
  adventure:   "from-emerald-600 to-cyan-500",
  mystery:     "from-slate-700 to-gray-600",
  default:     "from-purple-600 to-blue-600",
};

function getGradient(genre = "") {
  const key = genre.toLowerCase().replace(/[^a-z-]/g, "");
  return GENRE_GRADIENTS[key] || GENRE_GRADIENTS.default;
}

function CategoryIcon({ item }) {
  if (item.source === "tmdb" || item.tmdb_link) return <Film className="w-12 h-12 text-white/40" />;
  if (item.platform_name === "Spotify") return <Music className="w-12 h-12 text-white/40" />;
  if (item.platform_name === "Goodreads") return <Book className="w-12 h-12 text-white/40" />;
  return <Plane className="w-12 h-12 text-white/40" />;
}

function PlaceholderHeader({ item }) {
  const gradient = getGradient(item.genre);
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center gap-2 relative`}>
      <CategoryIcon item={item} />
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3 className="text-base font-bold text-white leading-tight">{item.title}</h3>
        <p className="text-xs text-white/70">
          {item.genre}{item.artist ? ` · ${item.artist}` : ''}{item.author ? ` · ${item.author}` : ''}
        </p>
      </div>
    </div>
  );
}

function ImageWithFallback({ item }) {
  const [failed, setFailed] = useState(false);
  if (failed || !item.poster_url) return <PlaceholderHeader item={item} />;
  return (
    <>
      <img
        src={item.poster_url}
        alt={item.title}
        className="w-full h-full object-cover"
        onError={() => setFailed(true)}
      />
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
        <h3 className="text-base font-bold text-white leading-tight">{item.title}</h3>
        <p className="text-xs text-white/70">
          {item.genre}{item.artist ? ` · ${item.artist}` : ''}{item.author ? ` · ${item.author}` : ''}
        </p>
      </div>
    </>
  );
}

export default function RecommendationCard({ item, onFeedback }) {
  const [feedback, setFeedback] = useState(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl overflow-hidden shadow-lg bg-zinc-900 border border-white/5"
    >
      {/* Card Header */}
      <div className="relative h-48 overflow-hidden">
        <ImageWithFallback item={item} />
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full z-10">
          <Sparkles className="w-3 h-3 text-yellow-300" />
          <span className="text-xs font-bold text-white">{Math.round(item.score * 100)}%</span>
        </div>
      </div>

      <div className="p-4">
        {/* Platform availability badges */}
        {item.availability && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(item.availability.on_subscription || []).map((platform) => (
              <span
                key={platform}
                className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-green-500/20 text-green-400 border border-green-500/30"
              >
                ✓ {platform}
              </span>
            ))}
            {(item.availability.available_on || [])
              .filter((p) => !(item.availability.on_subscription || []).includes(p))
              .map((platform) => (
                <span
                  key={platform}
                  className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-white/5 text-gray-400 border border-white/10"
                >
                  {platform}
                </span>
              ))}
          </div>
        )}
        <p className="text-sm mb-4 text-gray-400">{item.description}</p>

        {item.reason && (
          <div className="text-xs mb-3 p-3 rounded-lg flex items-start gap-2 bg-purple-900/30 text-purple-300">
            <TrendingUp className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{item.reason}</span>
          </div>
        )}

        {/* Platform Action Button */}
        {item.platform_link && (
          <div className="mb-3 space-y-2">
            <a
              href={item.platform_link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all hover:opacity-90 active:scale-95 text-white"
              style={{ backgroundColor: item.platform_color || '#6366f1' }}
            >
              {item.platform_name === 'Spotify' && '♫'}
              {item.platform_name === 'Netflix' && '▶'}
              {item.platform_name === 'Goodreads' && '📖'}
              {' '}{item.platform_action}
            </a>

            {item.amazon_link && (
              <a
                href={item.amazon_link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-medium transition-all hover:opacity-90 text-black"
                style={{ backgroundColor: '#FF9900' }}
              >
                🛒 Buy on Amazon India
              </a>
            )}

            {item.tmdb_link && (
              <a
                href={item.tmdb_link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-medium transition-all hover:opacity-90 bg-zinc-800 text-gray-300"
              >
                ℹ️ View details on TMDB
              </a>
            )}
          </div>
        )}

        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => { setFeedback(true); onFeedback(item, true); }}
            disabled={feedback !== null}
            className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
              feedback === true
                ? 'bg-green-600 text-white'
                : 'bg-zinc-800 hover:bg-green-600 text-gray-300'
            }`}
          >
            <ThumbsUp className="w-4 h-4" />
            {feedback === true ? 'Liked' : 'Like'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => { setFeedback(false); onFeedback(item, false); }}
            disabled={feedback !== null}
            className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
              feedback === false
                ? 'bg-red-600 text-white'
                : 'bg-zinc-800 hover:bg-red-600 text-gray-300'
            }`}
          >
            <ThumbsDown className="w-4 h-4" />
            {feedback === false ? 'Disliked' : 'Dislike'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
