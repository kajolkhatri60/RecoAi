import { useState } from "react";
import { motion } from "motion/react";
import { ThumbsUp, ThumbsDown, Sparkles, TrendingUp } from "lucide-react";

export default function RecommendationCard({ item, onFeedback, isDark }) {
  const [feedback, setFeedback] = useState(null);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      className={`rounded-xl overflow-hidden shadow-lg ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}
    >
      {/* Card Header — poster if available, gradient fallback */}
      <div className="relative">
        {item.poster_url ? (
          <div className="relative h-48 overflow-hidden">
            <img
              src={item.poster_url}
              alt={item.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            {/* Score badge overlay */}
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full">
              <Sparkles className="w-3 h-3 text-yellow-300" />
              <span className="text-xs font-bold text-white">{Math.round(item.score * 100)}%</span>
            </div>
            {/* Title overlay at bottom of image */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
              <h3 className="text-base font-bold text-white leading-tight">{item.title}</h3>
              <p className="text-xs text-white/70">
                {item.genre}
                {item.artist ? ` · ${item.artist}` : ''}
                {item.author ? ` · ${item.author}` : ''}
              </p>
            </div>
          </div>
        ) : (
          <div className={`p-4 bg-gradient-to-r from-purple-600 to-blue-600`}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-1">{item.title}</h3>
                <p className="text-sm text-white/80">
                  {item.genre}
                  {item.artist ? ` · ${item.artist}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span className="text-sm font-bold text-white">{Math.round(item.score * 100)}%</span>
              </div>
            </div>
          </div>
        )}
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
