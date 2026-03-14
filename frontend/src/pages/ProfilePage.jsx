import { useState, useEffect, useContext } from "react";
import { motion } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { AuthContext } from "../context/AuthContext";
import { userAPI } from "../services/api";
import { User, Mail, Heart, Film, Music, Book, Plane, Tv, Zap, TrendingUp } from "lucide-react";

const CATEGORY_ICONS = { movies: Film, songs: Music, books: Book, travel: Plane, tvShows: Tv };
const MOOD_EMOJI = { hype: "🔥", chill: "😌", slow: "🌧", inspired: "🌟", low: "🌧" };

function StatCard({ label, value, isDark }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-5 rounded-xl ${isDark ? "bg-gray-800/60" : "bg-white"} shadow`}
    >
      <div className={`text-3xl font-bold mb-1 ${isDark ? "text-white" : "text-gray-900"}`}>{value}</div>
      <div className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>{label}</div>
    </motion.div>
  );
}

function GenreBar({ genre, weight, isDark }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between mb-1">
        <span className={`text-sm font-medium capitalize ${isDark ? "text-gray-300" : "text-gray-700"}`}>{genre}</span>
        <span className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>{Math.round(weight * 100)}%</span>
      </div>
      <div className={`h-2 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${weight * 100}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
        />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { isDark } = useTheme();
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    userAPI.getProfileStats()
      .then(setStats)
      .catch(() => setError("Could not load profile stats"))
      .finally(() => setLoading(false));
  }, []);

  const topGenres = stats?.top_genres || [];
  const categoryBreakdown = stats?.category_counts || {};
  const moodHistory = stats?.mood_history || [];
  const energyPref = stats?.taste_vector?.energy_preference ?? 0.5;
  const preferences = stats?.preferences || {};

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-8 mb-6 ${isDark ? "bg-gray-800/50" : "bg-white"} shadow-xl`}
      >
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-3xl font-bold shrink-0">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>{user?.name || "User"}</h1>
            <div className={`flex items-center gap-2 text-sm mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              <Mail className="w-4 h-4" />
              {user?.email || ""}
            </div>
            {moodHistory.length > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>Recent vibe:</span>
                {moodHistory.slice(-3).reverse().map((m, i) => (
                  <span key={i} className="text-lg">{MOOD_EMOJI[m] || "🎵"}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[1,2,3,4].map(i => (
            <div key={i} className={`h-24 rounded-xl animate-pulse ${isDark ? "bg-gray-800" : "bg-gray-200"}`} />
          ))}
        </div>
      ) : error ? (
        <div className={`p-4 rounded-xl mb-6 text-center ${isDark ? "bg-red-900/20 text-red-400" : "bg-red-50 text-red-600"}`}>{error}</div>
      ) : (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Liked" value={stats?.liked_count ?? 0} isDark={isDark} />
            <StatCard label="Movies Liked" value={categoryBreakdown.movies ?? 0} isDark={isDark} />
            <StatCard label="Songs Liked" value={categoryBreakdown.songs ?? 0} isDark={isDark} />
            <StatCard label="Books Liked" value={categoryBreakdown.books ?? 0} isDark={isDark} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Taste Profile */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-6 rounded-2xl ${isDark ? "bg-gray-800/50" : "bg-white"} shadow`}
            >
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className={`w-5 h-5 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
                <h2 className={`font-bold ${isDark ? "text-white" : "text-gray-900"}`}>Taste Profile</h2>
              </div>
              {topGenres.length > 0 ? (
                topGenres.map(({ genre, weight }) => (
                  <GenreBar key={genre} genre={genre} weight={weight} isDark={isDark} />
                ))
              ) : (
                <p className={`text-sm ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                  Like some recommendations to build your taste profile.
                </p>
              )}

              {/* Energy preference */}
              <div className="mt-4 pt-4 border-t border-gray-700/30">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className={`w-4 h-4 ${isDark ? "text-yellow-400" : "text-yellow-500"}`} />
                  <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>Energy Level</span>
                  <span className={`ml-auto text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                    {energyPref < 0.35 ? "Calm" : energyPref > 0.65 ? "High Energy" : "Balanced"}
                  </span>
                </div>
                <div className={`h-2 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${energyPref * 100}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-2 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
                  />
                </div>
              </div>
            </motion.div>

            {/* Preferences by Category */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-6 rounded-2xl ${isDark ? "bg-gray-800/50" : "bg-white"} shadow`}
            >
              <div className="flex items-center gap-2 mb-4">
                <Heart className={`w-5 h-5 ${isDark ? "text-pink-400" : "text-pink-600"}`} />
                <h2 className={`font-bold ${isDark ? "text-white" : "text-gray-900"}`}>Your Preferences</h2>
              </div>
              {Object.entries(preferences).filter(([, v]) => v?.length > 0).length > 0 ? (
                Object.entries(preferences).map(([cat, genres]) => {
                  if (!genres?.length) return null;
                  const Icon = CATEGORY_ICONS[cat] || Film;
                  return (
                    <div key={cat} className="mb-3">
                      <div className={`flex items-center gap-2 mb-1 text-sm font-medium capitalize ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                        <Icon className="w-4 h-4" />
                        {cat === "tvShows" ? "TV Shows" : cat}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {genres.map(g => (
                          <span key={g} className={`text-xs px-2 py-0.5 rounded-full capitalize ${isDark ? "bg-purple-900/40 text-purple-300" : "bg-purple-100 text-purple-700"}`}>
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className={`text-sm ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                  Complete onboarding to see your preferences here.
                </p>
              )}
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
