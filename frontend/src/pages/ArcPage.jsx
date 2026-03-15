import { useState, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../context/AuthContext";
import { arcAPI } from "../services/api";
import {
  Zap, Film, Music, Book, Plane, Check, RefreshCw,
  ChevronDown, ChevronUp, Sparkles
} from "lucide-react";

const SUGGESTIONS = ["Inspired", "Adventurous", "Peaceful", "Understand grief", "Feel the universe", "Fall in love with life"];

const TYPE_ICONS = { movie: Film, song: Music, book: Book, travel: Plane };
const TYPE_COLORS = {
  movie:  "from-purple-600 to-indigo-600",
  song:   "from-pink-600 to-rose-600",
  book:   "from-green-600 to-emerald-600",
  travel: "from-orange-600 to-amber-600",
};
const TYPE_LABELS = { movie: "Movie", song: "Music", book: "Book", travel: "Travel" };

function StepCard({ step, completed, onComplete, arcId }) {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const Icon = TYPE_ICONS[step.type] || Sparkles;
  const color = TYPE_COLORS[step.type] || "from-purple-600 to-blue-600";

  const handleComplete = async () => {
    setLoading(true);
    try {
      await arcAPI.completeStep(arcId, step.order);
      onComplete(step.order);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: completed ? 0.6 : 1, x: 0 }}
      transition={{ delay: step.order * 0.1 }}
      className={`relative flex gap-4 ${completed ? "opacity-60" : ""}`}
    >
      {/* Step number + connector */}
      <div className="flex flex-col items-center shrink-0">
        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${color} flex items-center justify-center shadow-lg relative z-10`}>
          {completed ? (
            <Check className="w-5 h-5 text-white" />
          ) : (
            <span className="text-white font-bold text-sm">{step.order}</span>
          )}
        </div>
        {step.order < 4 && (
          <div className="w-0.5 flex-1 bg-white/10 mt-1 mb-1 min-h-[2rem]" />
        )}
      </div>

      {/* Card */}
      <div className="flex-1 mb-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          {/* Poster for movies */}
          {step.poster_url && (
            <img src={step.poster_url} alt={step.title} className="w-full h-32 object-cover object-top" />
          )}
          <div className="p-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className={`p-1.5 rounded-lg bg-gradient-to-br ${color}`}>
                    <Icon className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    {TYPE_LABELS[step.type]}
                  </span>
                </div>
                <h3 className="text-white font-bold text-base leading-tight">{step.title}</h3>
                <p className="text-gray-400 text-sm mt-0.5">{step.creator}</p>
              </div>
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 shrink-0"
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            <AnimatePresence>
              {expanded && (
                <motion.p
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="text-sm text-gray-300 mb-3 overflow-hidden"
                >
                  {step.reason}
                </motion.p>
              )}
            </AnimatePresence>

            {!expanded && (
              <p className="text-sm text-gray-400 italic line-clamp-2 mb-3">{step.reason}</p>
            )}

            {!completed ? (
              <button
                onClick={handleComplete}
                disabled={loading}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r ${color} text-white disabled:opacity-60`}
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Mark Complete
              </button>
            ) : (
              <div className="flex items-center gap-2 text-green-400 text-sm font-semibold">
                <Check className="w-4 h-4" /> Completed
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function ArcPage() {
  const { user } = useContext(AuthContext);
  const [theme, setTheme] = useState("");
  const [loading, setLoading] = useState(false);
  const [arc, setArc] = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [error, setError] = useState(null);

  const handleCreate = async () => {
    if (!theme.trim()) return;
    setLoading(true);
    setError(null);
    setArc(null);
    setCompletedSteps([]);
    try {
      const data = await arcAPI.createArc(theme.trim());
      setArc(data);
    } catch (e) {
      setError("Couldn't create your arc. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleStepComplete = (order) => {
    setCompletedSteps((prev) => [...new Set([...prev, order])]);
  };

  const progress = arc ? (completedSteps.length / (arc.steps?.length || 4)) * 100 : 0;
  const allDone = arc && completedSteps.length >= (arc.steps?.length || 4);

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 md:px-8 py-8 pb-24 lg:pb-8 max-w-2xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">The Arc</h1>
            <p className="text-sm text-gray-400">A cross-media emotional journey</p>
          </div>
        </div>
      </motion.div>

      {/* Input */}
      {!arc && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <p className="text-gray-300 text-sm mb-4">What do you want to feel?</p>

          {/* Suggestion chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setTheme(s)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  theme === s
                    ? "bg-purple-600/20 border-purple-500/60 text-white"
                    : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex gap-3 mb-6">
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Or type your own feeling..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm outline-none focus:border-purple-500/60"
            />
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleCreate}
              disabled={loading || !theme.trim()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-sm disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              {loading ? "Creating..." : "Create Arc"}
            </motion.button>
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        </motion.div>
      )}

      {/* Arc display */}
      {arc && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Arc header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-white">{arc.title}</h2>
              <button
                onClick={() => { setArc(null); setTheme(""); }}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                New Arc
              </button>
            </div>
            <p className="text-gray-400 text-sm mb-4">{arc.description}</p>

            {/* Progress bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                />
              </div>
              <span className="text-xs text-gray-400 shrink-0">{completedSteps.length}/{arc.steps?.length || 4}</span>
            </div>
          </div>

          {/* Steps timeline */}
          <div>
            {(arc.steps || []).map((step) => (
              <StepCard
                key={step.order}
                step={step}
                completed={completedSteps.includes(step.order)}
                onComplete={handleStepComplete}
                arcId={arc.arc_id}
              />
            ))}
          </div>

          {/* Completion card */}
          <AnimatePresence>
            {allDone && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-6 rounded-2xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/30 text-center"
              >
                <div className="text-4xl mb-3">🎉</div>
                <h3 className="text-xl font-bold text-white mb-2">Arc Complete!</h3>
                <p className="text-gray-300 text-sm mb-4">
                  You completed "{arc.title}" — a full emotional journey through {arc.theme}.
                </p>
                <button
                  onClick={() => { setArc(null); setTheme(""); setCompletedSteps([]); }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-sm"
                >
                  Start a New Arc
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
