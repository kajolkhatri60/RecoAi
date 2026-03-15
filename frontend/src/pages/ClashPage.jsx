import { useState, useEffect, useContext, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../context/AuthContext";
import { clashAPI } from "../services/api";
import { Swords, Copy, Check, RefreshCw, Users, Sparkles, Film } from "lucide-react";

const CATEGORY_OPTIONS = [
  { id: null,     label: "All" },
  { id: "movies", label: "Movies" },
  { id: "songs",  label: "Music" },
  { id: "books",  label: "Books" },
];

function ParticipantAvatar({ participant }) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center gap-2"
    >
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
        {participant.name?.charAt(0).toUpperCase() || "?"}
      </div>
      <p className="text-xs text-gray-300 font-medium text-center max-w-[60px] truncate">{participant.name}</p>
      <div className="flex flex-wrap gap-1 justify-center max-w-[80px]">
        {(participant.top_genres || []).slice(0, 2).map(({ genre }) => (
          <span key={genre} className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/20">
            {genre}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

function ClashResultCard({ item, index }) {
  const [imgErr, setImgErr] = useState(false);
  const score = item.clash_score || 0;
  const scoreColor = score >= 75 ? "text-green-400" : score >= 50 ? "text-yellow-400" : "text-gray-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="shrink-0 w-40 bg-white/5 border border-white/10 rounded-2xl overflow-hidden"
    >
      <div className="relative h-52">
        {item.poster_url && !imgErr ? (
          <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover" onError={() => setImgErr(true)} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-blue-900/40">
            <Film className="w-10 h-10 text-white/20" />
          </div>
        )}
        <div className="absolute top-2 right-2 bg-black/70 px-2 py-1 rounded-lg">
          <span className={`text-xs font-bold ${scoreColor}`}>{score}%</span>
        </div>
      </div>
      <div className="p-3">
        <p className="text-white text-xs font-semibold line-clamp-2 mb-2">{item.title}</p>
        <div className="flex gap-1 flex-wrap">
          {(item.per_person || []).map((p) => (
            <div
              key={p.user_id}
              title={`${p.name}: ${p.label}`}
              className={`w-2.5 h-2.5 rounded-full ${
                p.label === "loves it" ? "bg-green-500" : p.label === "neutral" ? "bg-yellow-500" : "bg-gray-500"
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function ClashPage() {
  const { user } = useContext(AuthContext);
  const [step, setStep] = useState("entry");
  const [mode, setMode] = useState(null);
  const [roomCode, setRoomCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [category, setCategory] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);
  const pollRef = useRef(null);

  useEffect(() => {
    if (step !== "lobby" || !roomCode) return;
    const poll = async () => {
      try {
        const data = await clashAPI.getStatus(roomCode);
        setParticipants(data.participants || []);
        if (data.status === "completed" && data.results?.length) {
          setResults(data.results);
          setStep("results");
        }
      } catch {}
    };
    poll();
    pollRef.current = setInterval(poll, 3000);
    return () => clearInterval(pollRef.current);
  }, [step, roomCode]);

  const handleCreate = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const userId = user?.id || user?.uid;
      if (!userId) {
        setError("You must be logged in to create a room.");
        return;
      }
      const data = await clashAPI.createClash(userId, category);
      setRoomCode(data.room_code);
      setStep("lobby");
    } catch (e) {
      const msg = e?.message || "";
      if (msg.includes("Firebase") || msg.includes("firestore") || msg.includes("permission")) {
        setError("Database error — check Firebase credentials.");
      } else if (msg.includes("401") || msg.includes("auth")) {
        setError("Session expired. Please log out and log back in.");
      } else {
        setError("Could not create room. Check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim() || !user) return;
    setLoading(true);
    setError(null);
    try {
      const userId = user?.id || user?.uid;
      const data = await clashAPI.joinClash(joinCode.trim().toUpperCase(), userId);
      setRoomCode(joinCode.trim().toUpperCase());
      setStep("lobby");
    } catch (e) {
      const msg = e?.message || "";
      if (msg.includes("404") || msg.includes("not found")) {
        setError("Room not found. Double-check the 6-character code.");
      } else {
        setError("Could not join room. Check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const data = await clashAPI.generate(roomCode);
      setResults(data.results || []);
      setStep("results");
    } catch {
      setError("Failed to generate results. Try again.");
    } finally {
      setGenerating(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isHost = participants[0]?.user_id === user?.id;

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 md:px-8 py-8 pb-24 lg:pb-8 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-600 to-rose-600 flex items-center justify-center">
            <Swords className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Taste Clash</h1>
            <p className="text-sm text-gray-400">Group recommendations from merged taste vectors</p>
          </div>
        </div>
      </motion.div>

      {/* Entry */}
      {step === "entry" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {!mode ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setMode("create")}
                className="p-6 rounded-2xl bg-gradient-to-br from-pink-600/20 to-rose-600/20 border border-pink-500/30 text-left">
                <Swords className="w-8 h-8 text-pink-400 mb-3" />
                <h3 className="text-white font-bold text-lg mb-1">Start a Clash</h3>
                <p className="text-gray-400 text-sm">Create a room and invite friends</p>
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setMode("join")}
                className="p-6 rounded-2xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-500/30 text-left">
                <Users className="w-8 h-8 text-blue-400 mb-3" />
                <h3 className="text-white font-bold text-lg mb-1">Join with Code</h3>
                <p className="text-gray-400 text-sm">Enter a 6-character room code</p>
              </motion.button>
            </div>
          ) : mode === "create" ? (
            <div>
              <button onClick={() => setMode(null)} className="text-sm text-gray-500 hover:text-gray-300 mb-5 transition-colors">← Back</button>
              <p className="text-gray-300 text-sm mb-3">Category (optional)</p>
              <div className="flex gap-2 mb-6">
                {CATEGORY_OPTIONS.map((c) => (
                  <button key={String(c.id)} onClick={() => setCategory(c.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                      category === c.id
                        ? "bg-pink-600/20 border-pink-500/60 text-white"
                        : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                    }`}>
                    {c.label}
                  </button>
                ))}
              </div>
              {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleCreate} disabled={loading}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-bold text-base disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Swords className="w-5 h-5" />}
                {loading ? "Creating..." : "Create Room"}
              </motion.button>
            </div>
          ) : (
            <div>
              <button onClick={() => setMode(null)} className="text-sm text-gray-500 hover:text-gray-300 mb-5 transition-colors">← Back</button>
              <p className="text-gray-300 text-sm mb-3">Enter room code</p>
              <div className="flex gap-3 mb-4">
                <input type="text" value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
                  placeholder="ABC123" maxLength={6}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-lg font-mono tracking-widest outline-none focus:border-blue-500/60 uppercase" />
                <motion.button whileTap={{ scale: 0.97 }} onClick={handleJoin} disabled={loading || joinCode.length < 6}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold text-sm disabled:opacity-50">
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Join"}
                </motion.button>
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
            </div>
          )}
        </motion.div>
      )}

      {/* Lobby */}
      {step === "lobby" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Room code card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6 text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-3">Room Code</p>
            <div className="flex items-center justify-center gap-4 mb-3">
              <span className="text-5xl font-mono font-bold text-white tracking-[0.2em]">{roomCode}</span>
              <button onClick={copyCode} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-gray-500">Share this code with friends to join</p>
            {/* QR placeholder */}
            <div className="mt-4 mx-auto w-24 h-24 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <div className="grid grid-cols-3 gap-0.5 opacity-30">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className={`w-6 h-6 rounded-sm ${[0,2,4,6,8].includes(i) ? "bg-white" : "bg-transparent"}`} />
                ))}
              </div>
            </div>
            <p className="text-[10px] text-gray-600 mt-1">QR code</p>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-300">Participants ({participants.length})</p>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
              </div>
            </div>
            <div className="flex gap-6 flex-wrap">
              {participants.map((p) => <ParticipantAvatar key={p.user_id} participant={p} />)}
              {participants.length < 2 && (
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="w-14 h-14 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-gray-500" />
                  </div>
                  <p className="text-xs text-gray-500">Waiting...</p>
                </motion.div>
              )}
            </div>
          </div>

          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          {isHost ? (
            <motion.button whileTap={{ scale: 0.97 }} onClick={handleGenerate}
              disabled={generating || participants.length < 2}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-bold text-base disabled:opacity-50 flex items-center justify-center gap-2">
              {generating ? (
                <><RefreshCw className="w-5 h-5 animate-spin" /> Mixing taste vectors...</>
              ) : (
                <><Sparkles className="w-5 h-5" />{participants.length < 2 ? "Need 2+ people to start" : "Start Clash!"}</>
              )}
            </motion.button>
          ) : (
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-center text-gray-500 text-sm py-4"
            >
              Waiting for the host to start the clash...
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Results */}
      {step === "results" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-white mb-1">Clash Results</h2>
            <p className="text-sm text-gray-400">Recommendations that work for everyone</p>
          </div>
          <div className="flex gap-3 mb-4 text-xs text-gray-400">
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500" /> Loves it</div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> Neutral</div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-gray-500" /> Stretch</div>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-4" style={{ scrollbarWidth: "none" }}>
            {results.map((item, i) => <ClashResultCard key={i} item={item} index={i} />)}
          </div>
          <button onClick={() => { setStep("entry"); setMode(null); setRoomCode(""); setResults([]); setParticipants([]); }}
            className="mt-6 w-full py-3 rounded-2xl bg-white/5 border border-white/10 text-gray-300 font-medium text-sm hover:bg-white/10 transition-colors">
            Start New Clash
          </button>
        </motion.div>
      )}
    </div>
  );
}
