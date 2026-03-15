import { useState, useEffect, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../context/AuthContext";
import { userAPI, arcAPI, subscriptionsAPI } from "../services/api";
import {
  User, Mail, Heart, Film, Music, Book, Plane, Tv,
  Zap, TrendingUp, Activity, Bookmark, BarChart2, Star, Settings
} from "lucide-react";

const CATEGORY_ICONS = { movies: Film, songs: Music, books: Book, travel: Plane, tvShows: Tv };
const MOOD_EMOJI = { hype: "🔥", chill: "😌", slow: "🌧", inspired: "🌟", low: "🌧" };

const TABS = [
  { id: "stats",    label: "Stats",    icon: BarChart2 },
  { id: "liked",    label: "Liked",    icon: Heart },
  { id: "saved",    label: "Saved",    icon: Bookmark },
  { id: "arcs",     label: "My Arcs",  icon: Zap },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings },
];

function GenreBar({ genre, weight }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium capitalize text-gray-300">{genre}</span>
        <span className="text-xs text-gray-500">{Math.round(weight * 100)}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/5">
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

function StatCard({ label, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-5 rounded-xl bg-white/5 border border-white/5"
    >
      <div className="text-3xl font-bold mb-1 text-white">{value}</div>
      <div className="text-sm text-gray-400">{label}</div>
    </motion.div>
  );
}

function StatsTab({ stats }) {
  const topGenres = stats?.top_genres || [];
  const categoryBreakdown = stats?.category_counts || {};
  const energyPref = stats?.taste_vector?.energy_preference ?? 0.5;
  const preferences = stats?.preferences || {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Liked" value={stats?.liked_count ?? 0} />
        <StatCard label="Movies" value={categoryBreakdown.movies ?? 0} />
        <StatCard label="Songs" value={categoryBreakdown.songs ?? 0} />
        <StatCard label="Books" value={categoryBreakdown.books ?? 0} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Taste Profile */}
        <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-white">Taste Profile</h3>
          </div>
          {topGenres.length > 0 ? (
            topGenres.map(({ genre, weight }) => (
              <GenreBar key={genre} genre={genre} weight={weight} />
            ))
          ) : (
            <p className="text-sm text-gray-500">Like some recommendations to build your taste profile.</p>
          )}
          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-medium text-gray-300">Energy Level</span>
              <span className="ml-auto text-xs text-gray-500">
                {energyPref < 0.35 ? "Calm" : energyPref > 0.65 ? "High Energy" : "Balanced"}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${energyPref * 100}%` }}
                transition={{ duration: 0.8 }}
                className="h-2 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
              />
            </div>
          </div>
        </div>

        {/* Preferences by Category */}
        <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-pink-400" />
            <h3 className="font-bold text-white">Your Preferences</h3>
          </div>
          {Object.entries(preferences).filter(([, v]) => v?.length > 0).length > 0 ? (
            Object.entries(preferences).map(([cat, genres]) => {
              if (!genres?.length) return null;
              const Icon = CATEGORY_ICONS[cat] || Film;
              return (
                <div key={cat} className="mb-3">
                  <div className="flex items-center gap-2 mb-1 text-sm font-medium capitalize text-gray-300">
                    <Icon className="w-4 h-4" />
                    {cat === "tvShows" ? "TV Shows" : cat}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {genres.map(g => (
                      <span key={g} className="text-xs px-2 py-0.5 rounded-full capitalize bg-purple-900/40 text-purple-300">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-gray-500">Complete onboarding to see your preferences here.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function LikedTab({ stats }) {
  const liked = stats?.liked_items || [];
  if (!liked.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-500">
        <Heart className="w-12 h-12 mb-3 opacity-30" />
        <p className="text-sm">Nothing liked yet. Start rating recommendations!</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {liked.map((item, i) => (
        <div key={i} className="rounded-xl bg-white/5 border border-white/5 overflow-hidden">
          {item.poster_url ? (
            <img src={item.poster_url} alt={item.title} className="w-full aspect-[2/3] object-cover" />
          ) : (
            <div className="w-full aspect-[2/3] bg-gradient-to-br from-purple-900/40 to-blue-900/40 flex items-center justify-center">
              <Film className="w-8 h-8 text-white/20" />
            </div>
          )}
          <div className="p-2">
            <p className="text-white text-xs font-semibold line-clamp-1">{item.title}</p>
            <p className="text-gray-500 text-[10px]">{item.genre}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function SavedTab() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
      <Bookmark className="w-12 h-12 mb-3 opacity-30" />
      <p className="text-sm">Saved items will appear here.</p>
    </div>
  );
}

function ArcsTab({ userId }) {
  const [arcs, setArcs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    arcAPI.getMyArcs(userId)
      .then(setArcs)
      .catch(() => setArcs([]))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-20 rounded-xl animate-pulse bg-white/5" />
        ))}
      </div>
    );
  }

  if (!arcs.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-500">
        <Zap className="w-12 h-12 mb-3 opacity-30" />
        <p className="text-sm">No arcs yet. Create one from the Arc page!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {arcs.map((arc, i) => (
        <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-semibold text-sm">{arc.theme || "Untitled Arc"}</h4>
            <span className="text-xs text-gray-500">{arc.steps?.filter(s => s.completed).length || 0}/{arc.steps?.length || 0} steps</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/5">
            <div
              className="h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all"
              style={{ width: `${arc.steps?.length ? (arc.steps.filter(s => s.completed).length / arc.steps.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function ActivityTab({ stats }) {
  const moodHistory = stats?.mood_history || [];
  const recentFeedback = stats?.recent_feedback || [];

  return (
    <div className="space-y-6">
      {moodHistory.length > 0 && (
        <div className="p-5 rounded-xl bg-white/5 border border-white/5">
          <h3 className="text-white font-semibold mb-3 text-sm">Recent Moods</h3>
          <div className="flex gap-2 flex-wrap">
            {moodHistory.slice(-10).reverse().map((m, i) => (
              <span key={i} className="text-2xl" title={m}>{MOOD_EMOJI[m] || "🎵"}</span>
            ))}
          </div>
        </div>
      )}
      {recentFeedback.length > 0 ? (
        <div className="p-5 rounded-xl bg-white/5 border border-white/5">
          <h3 className="text-white font-semibold mb-3 text-sm">Recent Ratings</h3>
          <div className="space-y-2">
            {recentFeedback.slice(0, 10).map((f, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-300 line-clamp-1">{f.item_id}</span>
                <span className={f.liked ? "text-green-400" : "text-red-400"}>
                  {f.liked ? "👍" : "👎"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <Activity className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">No activity yet. Start exploring!</p>
        </div>
      )}
    </div>
  );
}

const PLATFORMS = [
  { id: "netflix",   label: "Netflix",    color: "#E50914" },
  { id: "prime",     label: "Prime Video",color: "#00A8E1" },
  { id: "hotstar",   label: "Hotstar",    color: "#1F80E0" },
  { id: "jiocinema", label: "JioCinema",  color: "#7B2FBE" },
  { id: "zee5",      label: "Zee5",       color: "#8B2FC9" },
  { id: "appletv",   label: "Apple TV+",  color: "#555555" },
];

function SettingsTab() {
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggle = (id) =>
    setSelected((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await subscriptionsAPI.update(selected);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      // silent — show nothing on error
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
        <h3 className="text-white font-bold mb-1">My Subscriptions</h3>
        <p className="text-xs text-gray-500 mb-5">Select the platforms you're subscribed to for personalised availability info.</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {PLATFORMS.map((p) => {
            const active = selected.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggle(p.id)}
                className={`relative p-4 rounded-xl border text-sm font-semibold transition-all ${
                  active ? "border-transparent text-white" : "border-white/10 text-gray-400 bg-white/5 hover:bg-white/10"
                }`}
                style={active ? { backgroundColor: p.color + "33", borderColor: p.color } : {}}
              >
                {active && (
                  <span
                    className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center text-[10px] text-white font-bold"
                    style={{ backgroundColor: p.color }}
                  >✓</span>
                )}
                <span style={active ? { color: p.color } : {}}>{p.label}</span>
              </button>
            );
          })}
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? "Saving…" : saved ? "✓ Saved" : "Save Subscriptions"}
        </button>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    userAPI.getProfileStats()
      .then(setStats)
      .catch(() => setError("Could not load profile stats"))
      .finally(() => setLoading(false));
  }, []);

  const moodHistory = stats?.mood_history || [];

  return (
    <div className="bg-[#0f0f0f] min-h-screen pb-20 lg:pb-0">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-6 mb-6 bg-white/5 border border-white/5"
        >
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{user?.name || "User"}</h1>
              <div className="flex items-center gap-2 text-sm mt-1 text-gray-400">
                <Mail className="w-4 h-4" />
                {user?.email || ""}
              </div>
              {moodHistory.length > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-500">Recent vibe:</span>
                  {moodHistory.slice(-3).reverse().map((m, i) => (
                    <span key={i} className="text-lg">{MOOD_EMOJI[m] || "🎵"}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto mb-6 pb-1" style={{ scrollbarWidth: "none" }}>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "bg-white/10 text-white"
                    : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 rounded-xl animate-pulse bg-white/5" />
            ))}
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl text-center bg-red-900/20 text-red-400">{error}</div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "stats"    && <StatsTab stats={stats} />}
              {activeTab === "liked"    && <LikedTab stats={stats} />}
              {activeTab === "saved"    && <SavedTab />}
              {activeTab === "arcs"     && <ArcsTab userId={user?.id || user?.uid} />}
              {activeTab === "activity" && <ActivityTab stats={stats} />}
              {activeTab === "settings" && <SettingsTab />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
