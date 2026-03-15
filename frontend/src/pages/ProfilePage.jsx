import { useState, useEffect, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Film, Music, MapPin, TrendingUp, Users, Sparkles,
  Share2, X, CheckCircle, ArrowRight, Zap, BookOpen,
  Plane, Tv, RefreshCw, Heart, Star,
} from "lucide-react";
import axios from "axios";

const API = "http://localhost:5000/api";

// ── Taste Score — gamified completeness ──────────────────────────────────────
function TasteScore({ stats, topGenres, preferences }) {
  const checks = [
    { label: "Set up your taste profile",  done: Object.values(preferences || {}).some(v => v?.length > 0), tip: "Done during signup" },
    { label: "Liked a movie",              done: (stats?.movies_liked  || 0) > 0, tip: "Go to Movies → ❤️ any film" },
    { label: "Saved a place",              done: (stats?.places_saved  || 0) > 0, tip: "Go to Travel → ❤️ any place" },
    { label: "Your taste DNA is building", done: (topGenres?.length    || 0) >= 3, tip: "Like more content to build it" },
    { label: "Explored music",             done: (stats?.songs_liked   || 0) > 0, tip: "Go to Music → like a song" },
  ];
  const score = Math.round((checks.filter(c => c.done).length / checks.length) * 100);
  const color = score >= 80 ? "text-green-400" : score >= 50 ? "text-yellow-400" : "text-red-400";
  const ring  = score >= 80 ? "border-green-500/50" : score >= 50 ? "border-yellow-500/50" : "border-red-500/50";
  const label = score >= 80 ? "Almost there!" : score >= 50 ? "Getting personal" : "Just getting started";

  return (
    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-0.5">Profile Strength</p>
          <p className="text-xs text-zinc-600">{label}</p>
        </div>
        <div className={`w-16 h-16 rounded-full border-4 ${ring} flex flex-col items-center justify-center shrink-0`}>
          <span className={`text-xl font-black leading-none ${color}`}>{score}</span>
          <span className="text-zinc-600 text-xs">/ 100</span>
        </div>
      </div>
      <div className="space-y-2.5">
        {checks.map((c, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${c.done ? "bg-green-500/20 border border-green-500/40" : "bg-zinc-800 border border-zinc-700"}`}>
              {c.done && <CheckCircle className="w-3 h-3 text-green-400" />}
            </div>
            <div>
              <p className={`text-xs font-semibold ${c.done ? "text-zinc-200" : "text-zinc-500"}`}>{c.label}</p>
              {!c.done && <p className="text-xs text-zinc-700 mt-0.5">{c.tip}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Onboarding taste fingerprint ─────────────────────────────────────────────
const CATEGORY_META = {
  movies:  { icon: Film,     color: "text-red-400",    bg: "bg-red-500/10 border-red-500/20",    label: "Movies"  },
  songs:   { icon: Music,    color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20", label: "Music"   },
  tvShows: { icon: Tv,       color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", label: "TV Shows" },
  books:   { icon: BookOpen, color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20",  label: "Books"   },
  travel:  { icon: Plane,    color: "text-amber-400",  bg: "bg-amber-500/10 border-amber-500/20", label: "Travel"  },
};

function TasteFingerprint({ preferences }) {
  const cats = Object.entries(CATEGORY_META).filter(([k]) => preferences?.[k]?.length > 0);
  if (cats.length === 0) return null;

  return (
    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 mb-6">
      <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Your Taste Fingerprint</p>
      <p className="text-xs text-zinc-600 mb-4">What you told us when you joined — this is how we personalise everything</p>
      <div className="space-y-4">
        {cats.map(([key, meta]) => {
          const Icon = meta.icon;
          const picks = preferences[key] || [];
          return (
            <div key={key}>
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`w-3.5 h-3.5 ${meta.color}`} />
                <span className={`text-xs font-bold ${meta.color}`}>{meta.label}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {picks.map((p, i) => (
                  <span key={i} className={`text-xs px-2.5 py-1 rounded-full border capitalize font-medium ${meta.bg} ${meta.color}`}>
                    {p}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Genre bar ─────────────────────────────────────────────────────────────────
function GenreBar({ genre, weight, index, onboardingPick }) {
  const pct = Math.round(weight * 100);
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="mb-3"
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-semibold capitalize text-zinc-200">{genre}</span>
          {onboardingPick && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-red-600/20 border border-red-500/20 text-red-400 font-semibold">picked</span>
          )}
        </div>
        <span className="text-xs font-bold text-zinc-500">{pct}%</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden bg-zinc-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: index * 0.07, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-red-600 to-red-400"
        />
      </div>
    </motion.div>
  );
}

// ── Social trending card ──────────────────────────────────────────────────────
function SocialTrendingCard({ title, items, icon: Icon, color }) {
  if (!items?.length) return null;
  return (
    <div className="rounded-xl p-4 bg-zinc-800/60 border border-zinc-700">
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-sm font-bold text-white">{title}</span>
      </div>
      <div className="space-y-2.5">
        {items.slice(0, 4).map((item, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-sm truncate flex-1 mr-2 text-zinc-300">{item.title}</span>
            <span className="text-xs font-semibold whitespace-nowrap text-zinc-500">
              {item.count} {item.count === 1 ? "person" : "people"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [profile, setProfile]               = useState(null);
  const [personality, setPersonality]       = useState(null);
  const [socialTrending, setSocialTrending] = useState(null);
  const [loading, setLoading]               = useState(true);
  const [personalityLoading, setPersonalityLoading] = useState(false);
  const [error, setError]                   = useState(null);
  const [sharePopup, setSharePopup]         = useState(false);
  const [copied, setCopied]                 = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    setLoading(true); setError(null);
    try {
      const res = await axios.get(`${API}/users/profile/full`, { headers });
      setProfile(res.data);
      setLoading(false);
      loadPersonality();
      axios.get(`${API}/users/profile/social-trending`, { headers })
        .then(r => setSocialTrending(r.data)).catch(() => {});
    } catch {
      setError("Could not load profile.");
      setLoading(false);
    }
  };

  const loadPersonality = async () => {
    setPersonalityLoading(true);
    try {
      const res = await axios.post(`${API}/users/profile/personality`, {}, { headers });
      setPersonality(res.data.personality);
    } catch {}
    finally { setPersonalityLoading(false); }
  };

  const handleCopy = () => {
    const text = `My RecoAI Taste Identity: ${profile?.explorer_type}\n${personality?.slice(0, 120)}...\nTop genres: ${profile?.top_genres?.slice(0, 3).map(g => g.genre).join(", ")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => { setCopied(false); setSharePopup(false); }, 1500);
  };

  // All onboarding picks flattened for "picked" badge on genre bars
  const allOnboardingPicks = new Set(
    Object.values(profile?.preferences || {}).flat().map(s => s.toLowerCase())
  );

  const radarData = [
    { value: profile?.radar_data?.movies  || 0 },
    { value: profile?.radar_data?.music   || 0 },
    { value: profile?.radar_data?.books   || 0 },
    { value: profile?.radar_data?.tvShows || 0 },
    { value: profile?.radar_data?.travel  || 0 },
  ];

  if (loading) return (
    <div className="min-h-screen bg-[#141414] flex items-center justify-center">
      <div className="text-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-sm text-zinc-400">Loading your taste identity…</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#141414] flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={loadProfile} className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold">Retry</button>
      </div>
    </div>
  );

  const hasSocial = socialTrending && (socialTrending.movies?.length > 0 || socialTrending.songs?.length > 0 || socialTrending.places?.length > 0);

  return (
    <div className="min-h-screen bg-[#141414] text-white">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-b from-black via-black/70 to-[#141414] px-6 md:px-10 pt-10 pb-10">
        <div className="max-w-5xl mx-auto flex items-start gap-6 flex-wrap">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 to-purple-700 flex items-center justify-center text-white text-3xl font-black shrink-0 shadow-2xl">
            {(profile?.name || user?.name || "U")[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-black text-white mb-0.5">{profile?.name || user?.name || "Explorer"}</h1>
            <p className="text-red-400 font-bold text-sm mb-2">✦ {profile?.explorer_type || "Eclectic Explorer"}</p>
            {personalityLoading ? (
              <div className="flex items-center gap-2 mt-1">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full shrink-0" />
                <span className="text-zinc-500 text-sm">Reading your taste…</span>
              </div>
            ) : personality ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-zinc-400 text-sm leading-relaxed max-w-xl mt-1">{personality}</motion.p>
            ) : null}
          </div>
          <button onClick={() => setSharePopup(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-white text-sm font-semibold hover:border-red-500 transition-all shrink-0">
            <Share2 className="w-4 h-4" /> Share Taste
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 md:px-10 pb-16">

        {/* ── Quick-launch row ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: "Discover Movies", icon: Film,    path: "/movies",   color: "hover:border-red-500/60",    accent: "text-red-400"    },
            { label: "Find Music",      icon: Music,   path: "/songs",    color: "hover:border-green-500/60",  accent: "text-green-400"  },
            { label: "Explore Places",  icon: MapPin,  path: "/travel",   color: "hover:border-blue-500/60",   accent: "text-blue-400"   },
            { label: "Read Books",      icon: BookOpen,path: "/dashboard?category=books", color: "hover:border-amber-500/60",  accent: "text-amber-400"  },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.button key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 p-4 rounded-xl bg-zinc-900 border border-zinc-800 ${item.color} transition-all group`}>
                <Icon className={`w-5 h-5 ${item.accent} shrink-0`} />
                <span className="text-sm font-semibold text-zinc-300 group-hover:text-white transition-colors text-left">{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-700 group-hover:text-zinc-400 ml-auto transition-colors" />
              </motion.button>
            );
          })}
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">

          {/* LEFT — main content */}
          <div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {[
                { icon: Film,       label: "Movies liked",   value: profile?.stats?.movies_liked  || 0, color: "text-red-400",    sub: "❤️ on movies"       },
                { icon: Music,      label: "Songs liked",    value: profile?.stats?.songs_liked   || 0, color: "text-green-400",  sub: "❤️ on songs"        },
                { icon: MapPin,     label: "Places saved",   value: profile?.stats?.places_saved  || 0, color: "text-blue-400",   sub: "saved in Travel"    },
                { icon: TrendingUp, label: "Genres learned", value: profile?.top_genres?.length   || 0, color: "text-purple-400", sub: "from your activity" },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="rounded-xl p-4 bg-zinc-900 border border-zinc-800">
                    <Icon className={`w-5 h-5 mb-2 ${s.color}`} />
                    <p className="text-2xl font-black text-white">{s.value}</p>
                    <p className="text-xs mt-0.5 text-zinc-400 font-semibold">{s.label}</p>
                    <p className="text-xs text-zinc-600">{s.sub}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* How active you are */}
            <div className="rounded-2xl p-5 bg-zinc-900 border border-zinc-800 mb-6">
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">How active you are</p>
              <p className="text-xs text-zinc-600 mb-4">Based on your likes, saves and mood sessions</p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { label: "Movies", value: radarData[0].value, emoji: "🎬", grad: "from-red-600/25 to-red-600/5",    border: "border-red-500/20"    },
                  { label: "Music",  value: radarData[1].value, emoji: "🎵", grad: "from-green-600/25 to-green-600/5", border: "border-green-500/20"  },
                  { label: "Books",  value: radarData[2].value, emoji: "📚", grad: "from-blue-600/25 to-blue-600/5",   border: "border-blue-500/20"   },
                  { label: "TV",     value: radarData[3].value, emoji: "📺", grad: "from-purple-600/25 to-purple-600/5", border: "border-purple-500/20" },
                  { label: "Travel", value: radarData[4].value, emoji: "🗺️", grad: "from-amber-600/25 to-amber-600/5",  border: "border-amber-500/20"  },
                ].map((d, i) => {
                  const level = d.value >= 70 ? "Very active" : d.value >= 50 ? "Active" : d.value >= 35 ? "Getting started" : "Not explored yet";
                  const lc    = d.value >= 70 ? "text-green-400" : d.value >= 50 ? "text-yellow-400" : d.value >= 35 ? "text-zinc-400" : "text-zinc-600";
                  return (
                    <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className={`rounded-xl p-4 bg-gradient-to-b ${d.grad} border ${d.border} flex flex-col gap-2`}>
                      <span className="text-2xl">{d.emoji}</span>
                      <p className="text-sm font-bold text-white">{d.label}</p>
                      <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${d.value}%` }}
                          transition={{ duration: 0.7, delay: i * 0.07 }}
                          className="h-full rounded-full bg-white/40" />
                      </div>
                      <p className={`text-xs font-semibold ${lc}`}>{level}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Taste Fingerprint — onboarding picks */}
            <TasteFingerprint preferences={profile?.preferences} />

            {/* What you love most — genre bars with "picked" badge */}
            {profile?.top_genres?.length > 0 && (
              <div className="rounded-2xl p-5 bg-zinc-900 border border-zinc-800 mb-6">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">What you love most</p>
                <p className="text-xs text-zinc-600 mb-4">
                  The higher the bar, the more you engage with it.
                  <span className="text-red-400 ml-1">picked</span> = you chose this during setup
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                  {profile.top_genres.slice(0, 8).map((g, i) => (
                    <GenreBar key={i} genre={g.genre} weight={g.weight} index={i}
                      onboardingPick={allOnboardingPicks.has(g.genre.toLowerCase())} />
                  ))}
                </div>
              </div>
            )}

            {/* Social Trending */}
            <AnimatePresence>
              {hasSocial && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-5 bg-zinc-900 border border-zinc-800 mb-6">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-red-400" />
                    <p className="text-sm font-bold text-white">Trending among people like you</p>
                  </div>
                  <p className="text-xs text-zinc-500 mb-4">
                    {socialTrending.similar_users_count || 0} people share your taste — here&apos;s what they&apos;re into
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <SocialTrendingCard title="Movies" items={socialTrending.movies} icon={Film}    color="text-red-400"   />
                    <SocialTrendingCard title="Music"  items={socialTrending.songs}  icon={Music}   color="text-green-400" />
                    <SocialTrendingCard title="Places" items={socialTrending.places} icon={MapPin}  color="text-blue-400"  />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Liked Movies */}
            {profile?.liked_movies?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Movies you loved</p>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {profile.liked_movies.map((m, i) => (
                    <motion.a key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      href={`https://www.netflix.com/search?q=${encodeURIComponent(m.movie_title || m.item_id || "")}`}
                      target="_blank" rel="noopener noreferrer"
                      className="shrink-0 flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-semibold text-white hover:border-red-500 transition-all">
                      <Heart className="w-3.5 h-3.5 text-red-400 fill-current" />
                      {m.movie_title || m.item_id}
                    </motion.a>
                  ))}
                </div>
              </div>
            )}

            {/* Saved Places */}
            {profile?.saved_places?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Places you saved</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profile.saved_places.map((place, i) => (
                    <motion.a key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      href={place.maps_link || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.title)}`}
                      target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-blue-500 transition-all">
                      <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                      <span className="text-sm font-semibold text-white">{place.title}</span>
                    </motion.a>
                  ))}
                </div>
              </div>
            )}

            {/* Empty state */}
            {!profile?.top_genres?.length && !profile?.stats?.movies_liked && (
              <div className="rounded-2xl p-10 bg-zinc-900 border border-zinc-800 text-center">
                <Sparkles className="w-10 h-10 mx-auto mb-3 text-zinc-700" />
                <p className="font-bold text-zinc-300 mb-1">Your taste profile is building</p>
                <p className="text-sm text-zinc-600 mb-4">Like movies, save songs, and explore places to unlock your full Taste Identity</p>
                <button onClick={() => navigate("/movies")}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors">
                  Start with Movies
                </button>
              </div>
            )}
          </div>

          {/* RIGHT — sticky sidebar */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
            <TasteScore stats={profile?.stats} topGenres={profile?.top_genres} preferences={profile?.preferences} />

            {/* Mood from onboarding */}
            {profile?.mood_history?.length > 0 && (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Recent Moods</p>
                <div className="flex flex-wrap gap-2">
                  {[...new Set(profile.mood_history)].map((m, i) => {
                    const meta = { hype: { emoji: "🔥", color: "border-red-500/40 text-red-400" }, chill: { emoji: "😌", color: "border-blue-500/40 text-blue-400" }, inspired: { emoji: "✨", color: "border-yellow-500/40 text-yellow-400" }, slow: { emoji: "🌙", color: "border-purple-500/40 text-purple-400" } };
                    const d = meta[m] || { emoji: "🎵", color: "border-zinc-600 text-zinc-400" };
                    return (
                      <span key={i} className={`text-xs px-3 py-1.5 rounded-full border bg-zinc-800 font-semibold capitalize ${d.color}`}>
                        {d.emoji} {m}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Refresh personality */}
            <button onClick={loadPersonality} disabled={personalityLoading}
              className="flex items-center justify-center gap-2 p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-600 text-xs font-semibold transition-all disabled:opacity-40">
              <RefreshCw className={`w-3.5 h-3.5 ${personalityLoading ? "animate-spin" : ""}`} />
              Refresh AI personality
            </button>
          </div>
        </div>
      </div>

      {/* ── Share popup ── */}
      <AnimatePresence>
        {sharePopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4"
            onClick={() => setSharePopup(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}
              className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-black text-lg">Your Taste Card</h3>
                <button onClick={() => setSharePopup(false)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-gradient-to-br from-red-900/40 to-zinc-900 border border-red-500/20 rounded-xl p-5 mb-4">
                <p className="text-red-400 text-xs font-bold mb-1">RecoAI · Taste Identity</p>
                <p className="text-white font-black text-base mb-1">{profile?.explorer_type}</p>
                <p className="text-zinc-400 text-xs mb-3 line-clamp-2">{personality}</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile?.top_genres?.slice(0, 4).map((g, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-red-600/20 border border-red-500/30 text-red-300 capitalize">{g.genre}</span>
                  ))}
                </div>
              </div>
              <button onClick={handleCopy}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                {copied ? <><CheckCircle className="w-4 h-4" /> Copied!</> : "Copy to clipboard"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
