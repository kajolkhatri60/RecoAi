import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Film, Music, BookOpen, Plane, Check, RefreshCw, ChevronDown, ChevronUp, Star, ExternalLink } from "lucide-react";
import axios from "axios";

const API = "http://localhost:5000/api";

const SUGGESTIONS = [
  { label: "Inspired",             emoji: "✨" },
  { label: "Adventurous",          emoji: "🌍" },
  { label: "Peaceful",             emoji: "🌿" },
  { label: "Understand grief",     emoji: "🌧️" },
  { label: "Feel the universe",    emoji: "🌌" },
  { label: "Fall in love with life", emoji: "💛" },
];

const TYPE_META = {
  movie:  { icon: Film,     label: "Movie",       color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", badge: "bg-purple-600" },
  song:   { icon: Music,    label: "Music",       color: "text-pink-400",   bg: "bg-pink-500/10 border-pink-500/20",     badge: "bg-pink-600" },
  book:   { icon: BookOpen, label: "Book",        color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20",   badge: "bg-green-600" },
  travel: { icon: Plane,    label: "Travel",      color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20", badge: "bg-yellow-600" },
};

function StepCard({ step, completed, onComplete, arcId, index }) {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [imgError, setImgError] = useState(false);
  const meta = TYPE_META[step.type] || TYPE_META.movie;
  const Icon = meta.icon;

  const handleComplete = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API}/recommendations/arc/${arcId}/complete-step`,
        { step_order: step.order },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onComplete(step.order);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden transition-all duration-200 ${completed ? "opacity-50" : "hover:border-zinc-700"}`}
    >
      {/* Movie poster strip */}
      {step.poster_url && !imgError && (
        <div className="relative h-28 overflow-hidden">
          <img
            src={step.poster_url}
            alt={step.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />
          {step.rating && (
            <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-black/80 px-1.5 py-0.5 rounded text-[10px] text-white font-bold">
              <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />{step.rating}
            </div>
          )}
        </div>
      )}

      <div className="p-4">
        {/* Type badge + step number */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.bg} ${meta.color}`}>
              <Icon className="w-3 h-3" /> {meta.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {completed && (
              <span className="flex items-center gap-1 text-xs text-green-400 font-semibold">
                <Check className="w-3.5 h-3.5" /> Done
              </span>
            )}
            <span className="text-xs text-zinc-600 font-bold">Step {step.order}</span>
          </div>
        </div>

        {/* Title + creator */}
        <h3 className="font-black text-white text-base leading-tight mb-0.5">{step.title}</h3>
        <p className="text-zinc-400 text-sm mb-3">{step.creator}{step.year ? ` · ${step.year}` : ""}</p>

        {/* Reason (collapsible) */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors mb-3"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? "Hide reason" : "Why this?"}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.p
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="text-sm text-zinc-400 italic leading-relaxed mb-3 overflow-hidden"
            >
              {step.reason}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Actions row */}
        <div className="flex items-center gap-2">
          {step.tmdb_link && (
            <a
              href={step.tmdb_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold border border-zinc-700 transition-colors"
            >
              <ExternalLink className="w-3 h-3" /> View
            </a>
          )}
          {!completed ? (
            <button
              onClick={handleComplete}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
              Mark done
            </button>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600/20 text-green-400 text-xs font-bold border border-green-500/20">
              <Check className="w-3 h-3" /> Completed
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function ArcPage() {
  const [theme, setTheme]               = useState("");
  const [loading, setLoading]           = useState(false);
  const [arc, setArc]                   = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [error, setError]               = useState(null);
  const [toast, setToast]               = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const handleCreate = async () => {
    if (!theme.trim()) return;
    setLoading(true);
    setError(null);
    setArc(null);
    setCompletedSteps([]);
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.post(
        `${API}/recommendations/arc`,
        { theme: theme.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setArc(data);
    } catch {
      setError("Couldn't create your arc. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleStepComplete = (order) => {
    setCompletedSteps((prev) => [...new Set([...prev, order])]);
    showToast("Step completed ✓");
  };

  const progress = arc ? (completedSteps.length / (arc.steps?.length || 4)) * 100 : 0;
  const allDone  = arc && completedSteps.length >= (arc.steps?.length || 4);

  return (
    <div className="min-h-screen bg-[#141414] text-white">

      {/* ── Hero banner ── */}
      <div className="bg-gradient-to-b from-purple-900/40 via-black/60 to-[#141414] px-6 md:px-12 pt-10 pb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Zap className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white">The Arc</h1>
            <p className="text-zinc-400 text-sm">Tell us how you want to feel — we build a journey around it</p>
          </div>
        </div>

        {/* Explainer — shown only when no arc is active */}
        {!arc && !loading && (
          <div className="mt-5 ml-[52px] max-w-2xl">
            <p className="text-zinc-300 text-sm leading-relaxed mb-4">
              You type a feeling — like <span className="text-white font-semibold">"Inspired"</span> or <span className="text-white font-semibold">"Understand grief"</span> — and The Arc gives you 4 things that take you through that emotion together:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">
              {[
                { icon: Film,     label: "A Movie",       color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
                { icon: Music,    label: "A Song",        color: "text-pink-400",   bg: "bg-pink-500/10 border-pink-500/20" },
                { icon: BookOpen, label: "A Book",        color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20" },
                { icon: Plane,    label: "A Place",       color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
              ].map(({ icon: Icon, label, color, bg }) => (
                <div key={label} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${bg} text-sm font-medium`}>
                  <Icon className={`w-4 h-4 ${color} shrink-0`} />
                  <span className="text-zinc-300">{label}</span>
                </div>
              ))}
            </div>
            <p className="text-zinc-500 text-xs">Each one is picked by AI to match your feeling. Mark them done as you go.</p>
          </div>
        )}

        {/* Input area — only when no arc active */}
        {!arc && (
          <div className="mt-6 max-w-xl ml-[52px]">
            <p className="text-zinc-400 text-sm mb-3">What do you want to feel?</p>

            {/* Suggestion pills */}
            <div className="flex flex-wrap gap-2 mb-4">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => setTheme(s.label)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    theme === s.label
                      ? "bg-purple-600 border-purple-600 text-white"
                      : "bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-purple-500 hover:text-white"
                  }`}
                >
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>

            {/* Text input + button */}
            <div className="flex gap-2">
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                placeholder="Or type your own feeling…"
                className="flex-1 px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
              <button
                onClick={handleCreate}
                disabled={loading || !theme.trim()}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                {loading ? "Building…" : "Create Arc"}
              </button>
            </div>

            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          </div>
        )}
      </div>

      {/* ── Arc content ── */}
      <div className="px-6 md:px-12 pb-16">

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl bg-zinc-900 border border-zinc-800 h-48 animate-pulse" />
            ))}
          </div>
        )}

        {/* Arc display */}
        {arc && !loading && (
          <>
            {/* Arc header row */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-white mb-1">{arc.title}</h2>
                <p className="text-zinc-400 text-sm max-w-xl">{arc.description}</p>
              </div>
              <button
                onClick={() => { setArc(null); setTheme(""); setCompletedSteps([]); }}
                className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white transition-colors shrink-0 ml-4"
              >
                <RefreshCw className="w-3.5 h-3.5" /> New Arc
              </button>
            </div>

            {/* Progress bar */}
            <div className="flex items-center gap-3 mb-8">
              <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                />
              </div>
              <span className="text-xs text-zinc-500 shrink-0 font-semibold">
                {completedSteps.length} / {arc.steps?.length || 4} done
              </span>
            </div>

            {/* Steps grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(arc.steps || []).map((step, i) => (
                <StepCard
                  key={step.order}
                  step={step}
                  index={i}
                  completed={completedSteps.includes(step.order)}
                  onComplete={handleStepComplete}
                  arcId={arc.arc_id}
                />
              ))}
            </div>

            {/* Completion banner */}
            <AnimatePresence>
              {allDone && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-8 rounded-2xl bg-zinc-900 border border-purple-500/30 text-center"
                >
                  <div className="text-4xl mb-3">🎉</div>
                  <h3 className="text-xl font-black text-white mb-2">Arc Complete!</h3>
                  <p className="text-zinc-400 text-sm mb-5">
                    You finished "{arc.title}" — a full emotional journey through {arc.theme}.
                  </p>
                  <button
                    onClick={() => { setArc(null); setTheme(""); setCompletedSteps([]); }}
                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm rounded-xl transition-colors"
                  >
                    Start a New Arc
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {/* Empty state */}
        {!arc && !loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Zap className="w-14 h-14 text-zinc-700" />
            <p className="text-zinc-500 text-sm">Pick a feeling above to generate your arc</p>
          </div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 border border-white/10 text-white text-sm px-5 py-2.5 rounded-full shadow-2xl z-50"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
