import { useState, useEffect, useContext, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useParams, useSearchParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import {
  Swords, Copy, Check, RefreshCw, Users, Sparkles, Film,
  Star, ChevronRight, Bot, Share2, Zap, Link, Plus, Crown,
  Clock, Trophy, ArrowRight, Pencil, X, LogOut, UserMinus
} from "lucide-react";

const API = "http://localhost:5000/api";
const APP_URL = window.location.origin;

const CATEGORY_OPTIONS = [
  { id: null,     label: "All",    emoji: "✨" },
  { id: "movies", label: "Movies", emoji: "🎬" },
  { id: "songs",  label: "Music",  emoji: "🎵" },
  { id: "books",  label: "Books",  emoji: "📚" },
];

const SCORE_COLOR = (s) =>
  s >= 75 ? "text-green-400" : s >= 50 ? "text-yellow-400" : "text-zinc-400";
const SCORE_RING = (s) =>
  s >= 75 ? "ring-1 ring-green-500/30" : s >= 50 ? "ring-1 ring-yellow-500/20" : "";

const GENRE_COLORS = [
  "bg-red-600/20 text-red-300 border-red-500/30",
  "bg-purple-600/20 text-purple-300 border-purple-500/30",
  "bg-blue-600/20 text-blue-300 border-blue-500/30",
  "bg-green-600/20 text-green-300 border-green-500/30",
  "bg-yellow-600/20 text-yellow-300 border-yellow-500/30",
  "bg-pink-600/20 text-pink-300 border-pink-500/30",
];

function GenrePill({ genre, index, size = "sm" }) {
  const cls = GENRE_COLORS[index % GENRE_COLORS.length];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-semibold ${cls} ${size === "lg" ? "text-xs px-3 py-1" : ""}`}>
      {genre}
    </span>
  );
}

// ── Room card shown in "My Rooms" list ───────────────────────────────────────
function RoomCard({ room, onEnter }) {
  const isWaiting  = room.status === "waiting";
  const isComplete = room.status === "completed";

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 p-4 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Status + role badges */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              isWaiting  ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" :
              isComplete ? "bg-green-500/10 text-green-400 border-green-500/20" :
                           "bg-zinc-700 text-zinc-400 border-zinc-600"
            }`}>
              {isWaiting ? "⏳ Waiting" : isComplete ? "✅ Completed" : room.status}
            </span>
            {room.is_host && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1">
                <Crown className="w-2.5 h-2.5" /> Host
              </span>
            )}
            <span className="text-[10px] text-zinc-500 font-mono">{room.room_code}</span>
          </div>

          {/* Category + participants */}
          <p className="text-white font-bold text-sm mb-1 capitalize">
            {room.room_name || `${room.category || "All"} Clash`}
          </p>
          <p className="text-zinc-500 text-xs mb-2">
            <Users className="w-3 h-3 inline mr-1" />
            {room.participant_names?.join(", ") || "No participants yet"}
            {room.participant_count > 4 ? ` +${room.participant_count - 4} more` : ""}
          </p>

          {/* Merged genres if completed */}
          {isComplete && room.merged_genres?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {room.merged_genres.slice(0, 4).map((g, i) => <GenrePill key={g} genre={g} index={i} />)}
            </div>
          )}
        </div>

        {/* Action button */}
        <button onClick={() => onEnter(room)}
          className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
            isComplete
              ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700"
              : "bg-red-600 hover:bg-red-500 text-white"
          }`}>
          {isComplete ? <><Trophy className="w-3.5 h-3.5" /> Results</> : <><ArrowRight className="w-3.5 h-3.5" /> Enter</>}
        </button>
      </div>
    </motion.div>
  );
}

// ── Taste merge viz ──────────────────────────────────────────────────────────
function TasteMergeViz({ participants }) {
  if (!participants || participants.length < 2) return null;
  const p1 = participants[0], p2 = participants[1];
  const toArr = (p) => (p.top_genres || []).map(g => typeof g === "string" ? g : g.genre).filter(Boolean);
  const p1g = toArr(p1), p2g = toArr(p2);
  const shared = p1g.filter(g => p2g.includes(g));

  return (
    <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 mb-5">
      <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 text-center">Taste Overlap</p>
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 text-right">
          <p className="text-sm font-bold text-white mb-2 truncate">{p1.name}</p>
          <div className="flex flex-wrap gap-1 justify-end">
            {p1g.map((g, i) => <GenrePill key={g} genre={g} index={i} />)}
          </div>
        </div>
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-600 to-pink-600 flex items-center justify-center shadow-lg shadow-red-900/40">
            <Swords className="w-4 h-4 text-white" />
          </div>
          {shared.map((g, i) => (
            <motion.span key={g} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }}
              className="text-[9px] px-2 py-0.5 rounded-full bg-white/10 text-white font-semibold border border-white/20 whitespace-nowrap">
              {g}
            </motion.span>
          ))}
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-white mb-2 truncate">{p2.name}</p>
          <div className="flex flex-wrap gap-1">
            {p2g.map((g, i) => <GenrePill key={g} genre={g} index={i} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function ParticipantAvatar({ participant }) {
  const genres = (participant.top_genres || []).slice(0, 2)
    .map(g => typeof g === "string" ? g : g.genre).filter(Boolean);
  return (
    <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center gap-2">
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-pink-600 flex items-center justify-center text-white text-xl font-black shadow-lg">
        {participant.name?.charAt(0).toUpperCase() || "?"}
      </div>
      <p className="text-xs text-zinc-300 font-medium text-center max-w-[72px] truncate">{participant.name}</p>
      <div className="flex flex-wrap gap-1 justify-center max-w-[90px]">
        {genres.map((g, i) => <GenrePill key={g} genre={g} index={i} />)}
      </div>
    </motion.div>
  );
}

function VibeSummaryCard({ summary, mergedGenres }) {
  if (!summary) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-zinc-900 border border-red-500/20 p-5 mb-5">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4 text-red-400" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mb-1.5">AI Vibe Read</p>
          <p className="text-zinc-200 text-sm leading-relaxed">{summary}</p>
          {mergedGenres?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {mergedGenres.map((g, i) => <GenrePill key={g} genre={g} index={i} size="lg" />)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ClashResultCard({ item, index }) {
  const [imgErr, setImgErr] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const score = item.clash_score || 0;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-zinc-700 transition-all ${SCORE_RING(score)}`}>
      <div className="relative aspect-[2/3]">
        {item.poster_url && !imgErr ? (
          <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover" onError={() => setImgErr(true)} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-800">
            <Film className="w-8 h-8 text-zinc-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute top-2 right-2 bg-black/80 px-1.5 py-0.5 rounded-lg flex items-center gap-1">
          <Swords className="w-2.5 h-2.5 text-red-400" />
          <span className={`text-[10px] font-black ${SCORE_COLOR(score)}`}>{score}%</span>
        </div>
        {item.rating > 0 && (
          <div className="absolute top-2 left-2 bg-black/80 px-1.5 py-0.5 rounded flex items-center gap-0.5">
            <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
            <span className="text-[10px] text-white font-bold">{item.rating}</span>
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="text-white text-xs font-black line-clamp-2 mb-1">{item.title}</p>
        {item.year && <p className="text-zinc-500 text-[10px] mb-2">{item.year}</p>}
        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1.5 w-full mb-1">
          {(item.per_person || []).map((p) => (
            <div key={p.user_id} title={`${p.name}: ${p.label}`}
              className={`w-3 h-3 rounded-full border-2 border-black ${
                p.label === "loves it" ? "bg-green-500" :
                p.label === "neutral" ? "bg-yellow-500" : "bg-zinc-600"
              }`} />
          ))}
          <span className="text-[9px] text-zinc-600 ml-auto">{expanded ? "▲" : "▼"}</span>
        </button>
        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              {(item.per_person || []).map((p) => (
                <div key={p.user_id} className="flex items-center justify-between py-0.5">
                  <span className="text-[10px] text-zinc-400">{p.name}</span>
                  <span className={`text-[10px] font-semibold ${
                    p.label === "loves it" ? "text-green-400" :
                    p.label === "neutral" ? "text-yellow-400" : "text-zinc-500"
                  }`}>{p.label}</span>
                </div>
              ))}
              {item.reason && <p className="text-[10px] text-zinc-500 italic mt-1 line-clamp-2">{item.reason}</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function ClashPage() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const { roomCode: urlRoomCode } = useParams();
  const [searchParams] = useSearchParams();

  const getToken  = () => localStorage.getItem("token");
  const getHeaders = useCallback(() => ({ Authorization: `Bearer ${getToken()}` }), []);
  const getUserId  = () => user?.id || user?.uid;

  // ── view: "home" | "create" | "join" | "lobby" | "results"
  const [view, setView]               = useState("home");
  const [myRooms, setMyRooms]         = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [joinCode, setJoinCode]       = useState("");
  const [category, setCategory]       = useState(null);
  const [roomName, setRoomName]       = useState("");
  const [roomCode, setRoomCode]       = useState("");
  const [roomDisplayName, setRoomDisplayName] = useState("");
  const [renaming, setRenaming]       = useState(false);
  const [renameVal, setRenameVal]     = useState("");
  const [participants, setParticipants] = useState([]);
  const [results, setResults]         = useState([]);
  const [vibeSummary, setVibeSummary] = useState("");
  const [mergedGenres, setMergedGenres] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [generating, setGenerating]   = useState(false);
  const [copied, setCopied]           = useState(false);
  const [linkCopied, setLinkCopied]   = useState(false);
  const [error, setError]             = useState(null);
  const [toast, setToast]             = useState(null);
  const pollRef = useRef(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2800); };

  // Load my rooms on mount and after sign-in
  const loadMyRooms = useCallback(async () => {
    if (!getToken()) return;
    setRoomsLoading(true);
    try {
      const { data } = await axios.get(`${API}/clash/my-rooms`, { headers: getHeaders() });
      setMyRooms(data.rooms || []);
    } catch (e) {
      console.error("my-rooms error:", e?.response?.status, e?.response?.data);
    } finally { setRoomsLoading(false); }
  }, [getHeaders]);

  useEffect(() => {
    if (!authLoading && user) loadMyRooms();
  }, [authLoading, user, loadMyRooms]);

  // Auto-fill join code from URL
  useEffect(() => {
    const code = urlRoomCode || searchParams.get("join");
    if (code) {
      setJoinCode(code.toUpperCase().slice(0, 6));
      setView("join");
    }
  }, [urlRoomCode, searchParams]);

  // Poll lobby
  useEffect(() => {
    if (view !== "lobby" || !roomCode) return;
    const poll = async () => {
      try {
        const { data } = await axios.get(`${API}/clash/${roomCode}/status`, { headers: getHeaders() });
        setParticipants(data.participants || []);
        if (data.room_name) setRoomDisplayName(data.room_name);
        if (data.status === "completed" && data.results?.length) {
          setResults(data.results);
          setVibeSummary(data.vibe_summary || "");
          setMergedGenres(data.merged_genres || []);
          setView("results");
          loadMyRooms();
        }
      } catch {}
    };
    poll();
    pollRef.current = setInterval(poll, 3000);
    return () => clearInterval(pollRef.current);
  }, [view, roomCode, getHeaders, loadMyRooms]);

  // ── Enter an existing room from My Rooms list
  const enterRoom = (room) => {
    setRoomCode(room.room_code);
    setRoomDisplayName(room.room_name || "Clash Room");
    if (room.status === "completed") {
      setResults(room.results || []);
      setVibeSummary(room.vibe_summary || "");
      setMergedGenres(room.merged_genres || []);
      setParticipants(room.participant_names?.map((name, i) => ({ user_id: `p${i}`, name })) || []);
      setView("results");
    } else {
      setView("lobby");
    }
  };

  const handleCreate = async () => {
    const userId = getUserId();
    if (!userId) { setError("Not logged in."); return; }
    setLoading(true); setError(null);
    try {
      const { data } = await axios.post(`${API}/clash/create`,
        { host_user_id: userId, category, room_name: roomName.trim() || undefined },
        { headers: getHeaders() }
      );
      setRoomCode(data.room_code);
      setRoomDisplayName(roomName.trim() || `${user?.name || "Your"} Clash`);
      setView("lobby");
      showToast("Room created! Share the code with a friend.");
      loadMyRooms();
    } catch (e) {
      const s = e?.response?.status;
      setError(s === 401 ? "Session expired — log out and back in." :
               s === 500 ? "Server error — check backend terminal." :
               e?.response?.data?.detail || e?.message || "Could not create room.");
    } finally { setLoading(false); }
  };

  const handleJoin = async () => {
    const userId = getUserId();
    const code = joinCode.trim().toUpperCase();
    if (code.length < 6) { setError("Enter a 6-character room code."); return; }
    if (!userId) { setError("Not logged in."); return; }
    setLoading(true); setError(null);
    try {
      await axios.post(`${API}/clash/join`,
        { room_code: code, user_id: userId },
        { headers: getHeaders() }
      );
      setRoomCode(code);
      setView("lobby");
      showToast("Joined the room!");
      loadMyRooms();
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || "Could not join. Check the code.");
    } finally { setLoading(false); }
  };

  const handleGenerate = async () => {
    setGenerating(true); setError(null);
    try {
      const { data } = await axios.post(`${API}/clash/${roomCode}/generate`, {}, { headers: getHeaders() });
      setResults(data.results || []);
      setVibeSummary(data.vibe_summary || "");
      setMergedGenres(data.merged_genres || []);
      setParticipants(prev => data.participants?.length ? data.participants : prev);
      setView("results");
      loadMyRooms();
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || "Failed to generate.");
    } finally { setGenerating(false); }
  };

  const handleSolo = async () => {
    const userId = getUserId();
    if (!userId) { setError("Not logged in."); return; }
    setGenerating(true); setError(null);
    try {
      const { data } = await axios.post(`${API}/clash/solo`,
        { user_id: userId, category: category || "movies" },
        { headers: getHeaders() }
      );
      setResults(data.results || []);
      setVibeSummary(data.vibe_summary || "");
      setMergedGenres(data.merged_genres || []);
      setParticipants(data.participants || []);
      setView("results");
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || "Solo clash failed.");
    } finally { setGenerating(false); }
  };

  const handleRename = async () => {
    const name = renameVal.trim();
    if (!name) return;
    try {
      await axios.patch(`${API}/clash/${roomCode}/rename`, { room_name: name }, { headers: getHeaders() });
      setRoomDisplayName(name);
      setRenaming(false);
      showToast("Room renamed!");
      loadMyRooms();
    } catch (e) {
      showToast(e?.response?.data?.detail || "Could not rename.");
    }
  };

  const handleRemoveMember = async (targetUserId, targetName) => {
    if (!window.confirm(`Remove ${targetName} from the room?`)) return;
    try {
      await axios.post(`${API}/clash/${roomCode}/remove-member`,
        { target_user_id: targetUserId }, { headers: getHeaders() });
      showToast(`${targetName} removed.`);
    } catch (e) {
      showToast(e?.response?.data?.detail || "Could not remove member.");
    }
  };

  const handleLeave = async () => {
    if (!window.confirm("Leave this room? If you're the host, a new host will be chosen randomly.")) return;
    try {
      const { data } = await axios.post(`${API}/clash/${roomCode}/leave`, {}, { headers: getHeaders() });
      if (data.new_host) showToast(`You left. ${data.new_host} is now the host.`);
      else showToast("You left the room.");
      goHome();
    } catch (e) {
      showToast(e?.response?.data?.detail || "Could not leave.");
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true); showToast("Room code copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(`${APP_URL}/dashboard/clash/${roomCode}`);
    setLinkCopied(true); showToast("Invite link copied — send it to your friend!");
    setTimeout(() => setLinkCopied(false), 2500);
  };

  const shareResults = () => {
    const text = `🎮 Taste Clash — our vibe is ${mergedGenres.slice(0, 3).join(", ") || "eclectic"}. Try RecoAI!`;
    if (navigator.share) navigator.share({ title: "Taste Clash", text }).catch(() => {});
    else { navigator.clipboard.writeText(text); showToast("Copied!"); }
  };

  const goHome = () => {
    clearInterval(pollRef.current);
    setView("home"); setRoomCode(""); setJoinCode("");
    setResults([]); setParticipants([]); setVibeSummary(""); setMergedGenres([]);
    setError(null); setLoading(false); setGenerating(false);
    loadMyRooms();
  };

  const isHost = !!getUserId() && participants[0]?.user_id === getUserId();

  if (authLoading) return (
    <div className="min-h-screen bg-[#141414] flex items-center justify-center">
      <RefreshCw className="w-6 h-6 text-zinc-500 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#141414] text-white">

      {/* Hero */}
      <div className="bg-gradient-to-b from-red-900/40 via-black/60 to-[#141414] px-6 md:px-12 pt-10 pb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
              <Swords className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">Taste Clash</h1>
              <p className="text-zinc-400 text-sm">Merge your taste with friends — get picks everyone will love</p>
            </div>
          </div>
          {view !== "home" && (
            <button onClick={goHome} className="text-sm text-zinc-500 hover:text-white transition-colors">
              ← Back
            </button>
          )}
        </div>
      </div>

      <div className="px-6 md:px-12 pb-16 max-w-3xl">

        {/* ── HOME ── */}
        {view === "home" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">

            {/* Action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button onClick={() => { setView("create"); setError(null); }}
                className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-red-500/50 text-left transition-all group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <Plus className="w-5 h-5 text-red-400" />
                  </div>
                  <h3 className="text-white font-black text-lg">Start a Clash</h3>
                </div>
                <p className="text-zinc-400 text-sm">Create a room and invite a friend via link or code</p>
                <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-red-400 mt-3 transition-colors" />
              </button>

              <button onClick={() => { setView("join"); setError(null); }}
                className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 text-left transition-all group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-white font-black text-lg">Join with Code</h3>
                </div>
                <p className="text-zinc-400 text-sm">Enter a 6-character room code or use an invite link</p>
                <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-blue-400 mt-3 transition-colors" />
              </button>
            </div>

            {/* Solo demo */}
            <div className="rounded-2xl bg-zinc-900/60 border border-dashed border-zinc-700 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Bot className="w-6 h-6 text-purple-400 shrink-0" />
                  <div>
                    <p className="text-white font-bold text-sm">Solo Demo Mode</p>
                    <p className="text-zinc-500 text-xs">Clash against an AI opponent — no friend needed</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select value={category || ""} onChange={e => setCategory(e.target.value || null)}
                    className="bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none">
                    <option value="">All</option>
                    <option value="movies">Movies</option>
                    <option value="songs">Music</option>
                    <option value="books">Books</option>
                  </select>
                  <button onClick={handleSolo} disabled={generating}
                    className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1.5">
                    {generating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                    {generating ? "Clashing…" : "Solo Clash"}
                  </button>
                </div>
              </div>
              {error && view === "home" && <p className="text-red-400 text-xs mt-3">{error}</p>}
            </div>

            {/* My Rooms */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-black text-white">My Rooms</h2>
                <button onClick={loadMyRooms} className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors">
                  <RefreshCw className={`w-3 h-3 ${roomsLoading ? "animate-spin" : ""}`} /> Refresh
                </button>
              </div>

              {roomsLoading && (
                <div className="space-y-3">
                  {[1,2].map(i => <div key={i} className="h-20 rounded-2xl bg-zinc-900 animate-pulse" />)}
                </div>
              )}

              {!roomsLoading && myRooms.length === 0 && (
                <div className="rounded-2xl bg-zinc-900/50 border border-dashed border-zinc-800 p-8 text-center">
                  <Clock className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                  <p className="text-zinc-500 text-sm">No rooms yet — create one above</p>
                </div>
              )}

              {!roomsLoading && myRooms.length > 0 && (
                <div className="space-y-3">
                  {myRooms.map(room => (
                    <RoomCard key={room.session_id} room={room} onEnter={enterRoom} />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── CREATE ── */}
        {view === "create" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-5">
              <p className="text-zinc-400 text-sm mb-2">Room name (optional)</p>
              <input
                type="text" value={roomName}
                onChange={e => setRoomName(e.target.value.slice(0, 60))}
                placeholder={`${user?.name || "My"}'s Clash`}
                className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
            <p className="text-zinc-400 text-sm mb-3">Category (optional)</p>
            <div className="flex gap-2 flex-wrap mb-6">
              {CATEGORY_OPTIONS.map((c) => (
                <button key={String(c.id)} onClick={() => setCategory(c.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                    category === c.id
                      ? "bg-red-600 border-red-600 text-white"
                      : "bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-red-500 hover:text-white"
                  }`}>
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
            {error && <p className="text-red-400 text-sm mb-4 p-3 bg-red-900/20 rounded-xl border border-red-500/20">{error}</p>}
            <button onClick={handleCreate} disabled={loading}
              className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Swords className="w-4 h-4" />}
              {loading ? "Creating room…" : "Create Room"}
            </button>
          </motion.div>
        )}

        {/* ── JOIN ── */}
        {view === "join" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-zinc-400 text-sm mb-3">Enter room code</p>
            <div className="flex gap-3 mb-4">
              <input type="text" value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                placeholder="ABC123" maxLength={6}
                className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 text-2xl font-mono tracking-[0.3em] focus:outline-none focus:border-blue-500 transition-colors uppercase text-center"
              />
              <button onClick={handleJoin} disabled={loading || joinCode.length < 6}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors disabled:opacity-50 flex items-center gap-2">
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Join"}
              </button>
            </div>
            {error && <p className="text-red-400 text-sm p-3 bg-red-900/20 rounded-xl border border-red-500/20">{error}</p>}
          </motion.div>
        )}

        {/* ── LOBBY ── */}
        {view === "lobby" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Room name + rename */}
            <div className="flex items-center gap-2 mb-4">
              {renaming ? (
                <div className="flex items-center gap-2 flex-1">
                  <input autoFocus type="text" value={renameVal}
                    onChange={e => setRenameVal(e.target.value.slice(0, 60))}
                    onKeyDown={e => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setRenaming(false); }}
                    className="flex-1 px-3 py-1.5 bg-zinc-800 border border-zinc-600 rounded-lg text-white text-sm focus:outline-none focus:border-red-500"
                  />
                  <button onClick={handleRename} className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-colors">Save</button>
                  <button onClick={() => setRenaming(false)} className="p-1.5 text-zinc-500 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-1">
                  <h2 className="text-lg font-black text-white truncate">{roomDisplayName || "Clash Room"}</h2>
                  {isHost && (
                    <button onClick={() => { setRenameVal(roomDisplayName); setRenaming(true); }}
                      className="p-1.5 text-zinc-600 hover:text-zinc-300 transition-colors shrink-0">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
              {/* Leave button */}
              <button onClick={handleLeave}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700 hover:border-red-500/40 text-zinc-400 hover:text-red-400 text-xs font-semibold transition-all shrink-0">
                <LogOut className="w-3.5 h-3.5" /> Leave
              </button>
            </div>

            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 mb-5">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-3 text-center">Room Code</p>
              <div className="flex items-center justify-center gap-4 mb-4">
                <span className="text-5xl font-mono font-black text-white tracking-[0.25em]">{roomCode}</span>
                <button onClick={copyCode} className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors border border-zinc-700">
                  {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
              <button onClick={copyShareLink}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 hover:text-white text-sm font-semibold transition-all">
                {linkCopied ? <Check className="w-4 h-4 text-green-400" /> : <Link className="w-4 h-4" />}
                {linkCopied ? "Link copied!" : "Copy invite link"}
              </button>
              <p className="text-[10px] text-zinc-600 text-center mt-2">Anyone with the link joins directly</p>
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-bold text-zinc-300">Participants ({participants.length})</p>
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
                </div>
              </div>
              <div className="flex gap-4 flex-wrap">
                {participants.map((p) => (
                  <div key={p.user_id} className="relative">
                    <ParticipantAvatar participant={p} />
                    {isHost && p.user_id !== getUserId() && (
                      <button
                        onClick={() => handleRemoveMember(p.user_id, p.name)}
                        title={`Remove ${p.name}`}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center transition-colors shadow-lg">
                        <X className="w-2.5 h-2.5 text-white" />
                      </button>
                    )}
                  </div>
                ))}
                {participants.length < 2 && (
                  <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}
                    className="flex flex-col items-center gap-2">
                    <div className="w-14 h-14 rounded-full border-2 border-dashed border-zinc-700 flex items-center justify-center">
                      <Users className="w-5 h-5 text-zinc-600" />
                    </div>
                    <p className="text-xs text-zinc-600">Waiting…</p>
                  </motion.div>
                )}
              </div>
            </div>

            {participants.length >= 2 && <TasteMergeViz participants={participants} />}
            {error && <p className="text-red-400 text-sm mb-4 p-3 bg-red-900/20 rounded-xl border border-red-500/20">{error}</p>}

            {isHost ? (
              <button onClick={handleGenerate} disabled={generating || participants.length < 2}
                className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {generating
                  ? <><RefreshCw className="w-4 h-4 animate-spin" /> Mixing taste vectors…</>
                  : <><Sparkles className="w-4 h-4" />{participants.length < 2 ? "Waiting for friend to join…" : "Start Clash!"}</>
                }
              </button>
            ) : (
              <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}
                className="text-center text-zinc-500 text-sm py-4">
                Waiting for the host to start the clash…
              </motion.p>
            )}
          </motion.div>
        )}

        {/* ── RESULTS ── */}
        {view === "results" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-white">Clash Results</h2>
                <p className="text-zinc-400 text-sm">Picks that work for everyone</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={shareResults}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700 hover:border-zinc-600 text-zinc-300 text-xs font-semibold transition-colors">
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
                <button onClick={goHome} className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white transition-colors">
                  <RefreshCw className="w-3.5 h-3.5" /> New
                </button>
              </div>
            </div>

            {participants.length > 0 && (
              <div className="flex items-center gap-3 mb-5 p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex-wrap">
                {participants.map((p, i) => (
                  <div key={p.user_id || i} className="flex items-center gap-2">
                    {i > 0 && <Swords className="w-4 h-4 text-red-500 shrink-0" />}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-pink-600 flex items-center justify-center text-white text-sm font-black shrink-0">
                      {p.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-semibold text-white">{p.name}</span>
                  </div>
                ))}
              </div>
            )}

            {participants.length >= 2 && <TasteMergeViz participants={participants} />}
            <VibeSummaryCard summary={vibeSummary} mergedGenres={mergedGenres} />

            <div className="flex gap-3 mb-5 text-xs text-zinc-400 flex-wrap">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-500" /> Loves it</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-yellow-500" /> Neutral</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-zinc-600" /> Stretch</div>
              <div className="flex items-center gap-1.5 ml-auto"><Swords className="w-3 h-3 text-red-400" /> Clash score</div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {results.map((item, i) => <ClashResultCard key={i} item={item} index={i} />)}
            </div>

            <button onClick={goHome} className="mt-8 w-full py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 font-semibold text-sm transition-colors">
              Back to My Rooms
            </button>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 border border-white/10 text-white text-sm px-5 py-2.5 rounded-full shadow-2xl z-50 whitespace-nowrap">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
