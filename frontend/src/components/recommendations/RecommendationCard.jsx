import { useState } from "react";
import { motion } from "motion/react";
import { ThumbsUp, ThumbsDown, Sparkles, TrendingUp, Film, Music, Book, Plane } from "lucide-react";

const GENRE_GRADIENTS = {
  action:      "from-red-700 to-orange-600",
  thriller:    "from-gray-800 to-red-900",
  horror:      "from-gray-900 to-purple-900",
  comedy:      "from-yellow-500 to-orange-400",
  romance:     "from-pink-500 to-rose-400",
  drama:       "from-blue-700 to-indigo-600",
  animation:   "from-cyan-500 to-blue-400",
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

function ImageWithFallback({ item }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <PlaceholderHeader item={item} />;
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

export default function RecommendationCard({ item, onFeedback, isDark }) {
  const [feedback, setFeedback] = useState(null);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      className={`rounded-xl overflow-hidden shadow-lg ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}
    >
      {/* Card Header — always fixed height, poster or styled placeholder */}
      <div className="relative h-48 overflow-hidden">
        {item.poster_url ? (
          <ImageWithFallback item={item} />
        ) : (
          <PlaceholderHeader item={item} />
        )}
        {/* Score badge — always shown */}
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full z-10">
          <Sparkles className="w-3 h-3 text-yellow-300" />
          <span className="text-xs font-bold text-white">{Math.round(item.score * 100)}%</span>
        </div>
      </div>
      
      <div className="p-4">
        <p className={`text-sm mb-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
          {item.description}
        </p>
        
        {/* Match reason */}
        {item.reason && (
          <div className={`text-xs mb-3 p-3 rounded-lg flex items-start gap-2 ${isDark ? 'bg-purple-900/30 text-purple-300' : 'bg-purple-50 text-purple-700'}`}>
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
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all hover:opacity-90 active:scale-95"
              style={{
                backgroundColor: item.platform_color || '#6366f1',
                color: item.platform_name === 'Goodreads' ? '#1f1f1f' : '#ffffff'
              }}
            >
              {item.platform_name === 'Spotify' && '♫'}
              {item.platform_name === 'Netflix' && '▶'}
              {item.platform_name === 'Goodreads' && '📖'}
              {' '}{item.platform_action}
            </a>
            
            {/* Amazon secondary link for books */}
            {item.amazon_link && (
              <a
                href={item.amazon_link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-medium transition-all hover:opacity-90"
                style={{ backgroundColor: '#FF9900', color: '#1f1f1f' }}
              >
                🛒 Buy on Amazon India
              </a>
            )}
            
            {/* TMDB details link for movies */}
            {item.tmdb_link && (
              <a
                href={item.tmdb_link}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-medium transition-all hover:opacity-90 ${
                  isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                }`}
              >
                ℹ️ View details on TMDB
              </a>
            )}
          </div>
        )}
        
        <div className="flex gap-2">
          <motion.button 
            whileTap={{ scale: 0.95 }} 
            onClick={() => { 
              setFeedback(true); 
              onFeedback(item, true); 
            }} 
            disabled={feedback !== null} 
            className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 ${
              feedback === true 
                ? 'bg-green-600 text-white' 
                : isDark 
                ? 'bg-gray-700 hover:bg-green-600 text-gray-300' 
                : 'bg-gray-100 hover:bg-green-600 text-gray-700'
            }`}
          >
            <ThumbsUp className="w-4 h-4" />
            {feedback === true ? 'Liked' : 'Like'}
          </motion.button>
          
          <motion.button 
            whileTap={{ scale: 0.95 }} 
            onClick={() => { 
              setFeedback(false); 
              onFeedback(item, false); 
            }} 
            disabled={feedback !== null} 
            className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 ${
              feedback === false 
                ? 'bg-red-600 text-white' 
                : isDark 
                ? 'bg-gray-700 hover:bg-red-600 text-gray-300' 
                : 'bg-gray-100 hover:bg-red-600 text-gray-700'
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
