import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { musicVibeAPI } from "../services/api";
import { Music, Search, X, RefreshCw, Bookmark } from "lucide-react";

// ── Data ──────────────────────────────────────────────────────────────────
const MOODS = [
  { id: "chill",    emoji: "😌", label: "Chill" },
  { id: "hype",     emoji: "⚡", label: "Hype" },
  { id: "inspired", emoji: "💭", label: "Inspired" },
  { id: "slow",     emoji: "🌊", label: "Slow" },
];

const MUSIC_TYPES = [
  { id: "pop",        emoji: "🎵", label: "Pop" },
  { id: "rock",       emoji: "🎸", label: "Rock" },
  { id: "hiphop",     emoji: "🎤", label: "Hip Hop" },
  { id: "classical",  emoji: "🎹", label: "Classical" },
  { id: "jazz",       emoji: "🎺", label: "Jazz" },
  { id: "electronic", emoji: "🎧", label: "Electronic" },
  { id: "bollywood",  emoji: "🎶", label: "Bollywood" },
  { id: "folk",       emoji: "🪗", label: "Folk" },
  { id: "devotional", emoji: "🙏", label: "Devotional" },
  { id: "indie",      emoji: "🎼", label: "Indie" },
  { id: "rb",         emoji: "🎵", label: "R&B" },
  { id: "metal",      emoji: "🤘", label: "Metal" },
  { id: "regional",   emoji: "🌍", label: "Regional/World" },
];

const LANGUAGES = [
  { id: "hindi",    emoji: "🇮🇳", label: "Hindi" },
  { id: "english",  emoji: "🌍", label: "English" },
  { id: "mixed",    emoji: "🔀", label: "Mixed" },
  { id: "regional", emoji: "🗺️", label: "Regional" },
];

const ARTIST_GROUPS = [
  {
    label: "Bollywood / Hindi",
    artists: [
      "Arijit Singh","Shreya Ghoshal","Atif Aslam","Jubin Nautiyal",
      "Neha Kakkar","Sonu Nigam","Kumar Sanu","Udit Narayan",
      "Lata Mangeshkar","Kishore Kumar","Mohammed Rafi","Asha Bhosle",
      "Armaan Malik","Darshan Raval","Pritam","A.R. Rahman",
      "Shankar Ehsaan Loy","Vishal Shekhar","Amit Trivedi",
      "Badshah","Yo Yo Honey Singh","Divine","Raftaar","Nucleya",
    ],
  },
  {
    label: "South Indian",
    artists: [
      "S.P. Balasubrahmanyam","Ilaiyaraaja","A.R. Rahman (Tamil)",
      "Sid Sriram","Anirudh Ravichander","Devi Sri Prasad",
      "Thaman S","Yuvan Shankar Raja",
    ],
  },
  {
    label: "International",
    artists: [
      "The Weeknd","Drake","Taylor Swift","Ed Sheeran","Billie Eilish",
      "Post Malone","Kendrick Lamar","Dua Lipa","Harry Styles",
      "BTS","Blackpink","Coldplay","Imagine Dragons","Linkin Park",
      "Eminem","Rihanna","Bruno Mars","Justin Bieber","Ariana Grande",
      "SZA","Frank Ocean","Tyler the Creator","Mac Miller","J. Cole","Travis Scott",
    ],
  },
  {
    label: "Classics / Legends",
    artists: [
      "Michael Jackson","Elvis Presley","The Beatles","Led Zeppelin",
      "Pink Floyd","Queen","Bob Dylan","Johnny Cash",
      "Elton John","David Bowie",
    ],
  },
];

// ── Mood colour helper ────────────────────────────────────────────────────
function moodColor(mood) {
  return { hype: "text-yellow-400", chill: "text-blue-400", inspired: "text-purple-400", slow: "text-cyan-400" }[mood] || "text-purple-400";
}

// ── Mood border helper ────────────────────────────────────────────────────
function moodBorderColor(mood) {
  return {
    hype:     "border-l-orange-500",
    chill:    "border-l-blue-500",
    inspired: "border-l-purple-500",
    slow:     "border-l-teal-500",
  }[mood] || "border-l-purple-500";
}

// ── Track Card ────────────────────────────────────────────────────────────
function TrackCard({ track, index, mood }) {
  const mc = moodColor(mood);
  const borderColor = moodBorderColor(mood);
  const artist = track.artist || "";
  const title  = track.title || "";
  const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(`${artist} ${title}`)}`;
  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${artist} ${title}`)}`;
  const gaanaUrl   = `https://gaana.com/search/${encodeURIComponent(title)}`;
  const saavnUrl   = `https://www.jiosaavn.com/search/${encodeURIComponent(title)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className={`flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 border-l-4 ${borderColor} hover:bg-white/8 transition-colors`}
    >
      <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
        <Music className={`w-4 h-4 ${mc}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-semibold truncate">{title}</p>
        <p className="text-gray-400 text-xs truncate">{artist}</p>
        {track.album && <p className="text-gray-600 text-[10px] truncate">{track.album}</p>}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-600/20 text-purple-300 font-medium">
          {track.mood_match}%
        </span>
        <a href={spotifyUrl} target="_blank" rel="noopener noreferrer" title="Open in Spotify"
          className="w-7 h-7 rounded-lg bg-green-600/20 flex items-center justify-center hover:bg-green-600/40 transition-colors">
          <span className="text-green-400 text-xs font-bold">S</span>
        </a>
        <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" title="Search on YouTube"
          className="w-7 h-7 rounded-lg bg-red-600/20 flex items-center justify-center hover:bg-red-600/40 transition-colors">
          <span className="text-red-400 text-xs font-bold">▶</span>
        </a>
        <a href={gaanaUrl} target="_blank" rel="noopener noreferrer" title="Open in Gaana"
          className="w-7 h-7 rounded-lg bg-orange-600/20 flex items-center justify-center hover:bg-orange-600/40 transition-colors">
          <span className="text-orange-400 text-xs font-bold">G</span>
        </a>
        <a href={saavnUrl} target="_blank" rel="noopener noreferrer" title="Open in JioSaavn"
          className="w-7 h-7 rounded-lg bg-blue-600/20 flex items-center justify-center hover:bg-blue-600/40 transition-colors">
          <span className="text-blue-400 text-xs font-bold">J</span>
        </a>
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────
export default function MusicVibePage() {
  const [mood, setMood] = useState(null);
  const [musicTypes, setMusicTypes] = useState([]);
  const [selectedArtists, setSelectedArtists] = useState([]);
  const [language, setLanguage] = useState("mixed");
  const [artistSearch, setArtistSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [excludedTitles, setExcludedTitles] = useState([]);

  const toggleMusicType = (id) =>
    setMusicTypes((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const toggleArtist = (name) =>
    setSelectedArtists((prev) => prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]);

  const filteredGroups = useMemo(() => {
    if (!artistSearch.trim()) return ARTIST_GROUPS;
    const q = artistSearch.toLowerCase();
    return ARTIST_GROUPS.map((g) => ({
      ...g,
      artists: g.artists.filter((a) => a.toLowerCase().includes(q)),
    })).filter((g) => g.artists.length > 0);
  }, [artistSearch]);

  const canSubmit = mood && musicTypes.length > 0;

  const handleFind = async (excluded = excludedTitles) => {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setSaved(false);
    try {
      const data = await musicVibeAPI.getPlaylist({
        mood,
        music_type: musicTypes,
        artists: selectedArtists,
        language,
        excluded_titles: excluded,
      });
      setResult(data);
      // Track all returned titles so Shuffle Again gets different ones
      const newTitles = (data.tracks || []).map((t) => t.title).filter(Boolean);
      setExcludedTitles((prev) => [...new Set([...prev, ...newTitles])]);
    } catch (e) {
      setError("Couldn't generate your playlist right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleShuffle = () => handleFind(excludedTitles);

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 md:px-8 py-8 pb-24 lg:pb-8 max-w-2xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
            <Music className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Music Vibe</h1>
            <p className="text-sm text-gray-400">Find your perfect soundtrack</p>
          </div>
        </div>
      </motion.div>

      {!result ? (
        <div className="space-y-7">
          {/* Section 2 — Mood */}
          <div>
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

          {/* Section 3 — Music Type */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">What kind of music?</p>
            <div className="flex flex-wrap gap-2">
              {MUSIC_TYPES.map((t) => (
                <button key={t.id} onClick={() => toggleMusicType(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
                    musicTypes.includes(t.id)
                      ? "bg-purple-600/20 border-purple-500/60 text-white"
                      : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                  }`}>
                  <span>{t.emoji}</span>{t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 4 — Artist Selector */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Pick your favourite artists</p>
            <p className="text-xs text-gray-500 mb-3">Select any you love — we'll find similar vibes</p>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 mb-4">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                value={artistSearch}
                onChange={(e) => setArtistSearch(e.target.value)}
                placeholder="Search artists..."
                className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
              />
              {artistSearch && (
                <button onClick={() => setArtistSearch("")}><X className="w-4 h-4 text-gray-400" /></button>
              )}
            </div>
            <div className="space-y-4 max-h-72 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin", scrollbarColor: "#333 transparent" }}>
              {filteredGroups.map((group) => (
                <div key={group.label}>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">{group.label}</p>
                  <div className="flex flex-wrap gap-2">
                    {group.artists.map((artist) => {
                      const sel = selectedArtists.includes(artist);
                      return (
                        <button key={artist} onClick={() => toggleArtist(artist)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            sel
                              ? "bg-purple-600/30 border-purple-500/60 text-purple-200"
                              : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                          }`}>
                          {sel && <span className="mr-1">✓</span>}{artist}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {selectedArtists.length > 0 && (
              <p className="text-xs text-purple-400 mt-2">{selectedArtists.length} artist{selectedArtists.length > 1 ? "s" : ""} selected</p>
            )}
          </div>

          {/* Section 5 — Language */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Language</p>
            <div className="flex gap-2 flex-wrap">
              {LANGUAGES.map((l) => (
                <button key={l.id} onClick={() => setLanguage(l.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                    language === l.id
                      ? "bg-blue-600/20 border-blue-500/60 text-white"
                      : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                  }`}>
                  <span>{l.emoji}</span>{l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 6 — Find Button */}
          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleFind}
            disabled={loading || !canSubmit}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-base shadow-lg shadow-purple-500/30 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><RefreshCw className="w-5 h-5 animate-spin" /> Building your playlist...</>
            ) : (
              <>Find My Vibe 🎵</>
            )}
          </motion.button>
          {!mood && <p className="text-xs text-gray-500 text-center -mt-4">Select a mood to continue</p>}
          {mood && musicTypes.length === 0 && <p className="text-xs text-gray-500 text-center -mt-4">Select at least one music type</p>}
        </div>
      ) : (
        /* Section 7 — Results */
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Vibe description card */}
          <div className="mb-6 p-5 rounded-2xl bg-gradient-to-br from-purple-900/50 to-pink-900/30 border border-purple-500/30">
            <div className="flex items-center gap-2 mb-3">
              <Music className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Your Vibe</span>
            </div>
            <p className="text-white/90 text-sm italic leading-relaxed">{result.vibe_description}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {(result.music_types || []).map((t) => (
                <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/20">{t}</span>
              ))}
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300">{result.language}</span>
            </div>
          </div>

          {/* Track list */}
          <div className="space-y-2 mb-6">
            {(result.tracks || []).map((track, i) => (
              <TrackCard key={i} track={track} index={i} mood={result.mood} />
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button onClick={handleShuffle} disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/10 text-white font-bold text-sm hover:bg-white/15 transition-colors disabled:opacity-50">
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Shuffle Again
            </button>
            <button
              onClick={() => { setSaved(true); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border font-bold text-sm transition-colors ${
                saved
                  ? "bg-purple-600/20 border-purple-500/40 text-purple-300"
                  : "border-white/10 text-gray-300 hover:bg-white/5"
              }`}>
              <Bookmark className={`w-4 h-4 ${saved ? "fill-purple-400 text-purple-400" : ""}`} />
              {saved ? "Saved!" : "Save as Playlist"}
            </button>
          </div>
          <button onClick={() => { setResult(null); setExcludedTitles([]); }} className="mt-4 w-full py-2.5 text-sm text-gray-500 hover:text-gray-300 transition-colors">
            ← Change settings
          </button>
        </motion.div>
      )}
    </div>
  );
}
