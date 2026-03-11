import React from "react";
import { motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext.jsx";

const CIRCUMFERENCE = 2 * Math.PI * 42;

export function VibeMatching() {
  const { isDark } = useTheme();
  const score = 82;
  const offset = CIRCUMFERENCE * (1 - score / 100);

  const cardCls = isDark
    ? "border-slate-700/70 bg-slate-900/80"
    : "border-slate-200/80 bg-slate-50";

  const tagCls = isDark
    ? "bg-slate-900/80 text-slate-200 ring-slate-600/80"
    : "bg-slate-100/80 text-slate-600 ring-slate-200/80";

  return (
    <section
      id="vibe-matching"
      className="relative mx-auto mt-20 max-w-6xl px-0 md:px-0 lg:mt-28"
    >
      <div className="px-4 md:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="section-label">Vibe‑based collaboration</p>
          <h2 className={`mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>
            Discover people the way you discover songs
          </h2>
          <p className={`mt-3 text-sm leading-relaxed transition-colors ${isDark ? "text-slate-400" : "text-slate-600"}`}>
            VibeMatch AI computes a similarity score between you and others, based purely on shared taste and energy –
            not social clout.
          </p>
        </div>
      </div>

      <div className="relative overflow-hidden">
        {/* Gradient strip */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-10 -z-10 h-48 bg-[radial-gradient(circle_at_0_0,rgba(6,182,212,0.22),transparent_55%),radial-gradient(circle_at_100%_0,rgba(236,72,153,0.22),transparent_55%)]"
          initial={{ opacity: 0.7, scale: 1 }}
          animate={{ opacity: [0.7, 1, 0.8], scale: [1, 1.03, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className={`mx-auto flex max-w-6xl flex-col items-center gap-8 rounded-t-3xl border-y px-4 py-10 md:flex-row md:items-stretch md:gap-10 md:px-6 lg:px-8 shadow-lg transition-colors ${isDark
            ? "border-slate-800/70 bg-slate-950/95"
            : "border-slate-200/70 bg-white"
          }`}>
          {/* Left: vibe connection visual */}
          <div className="relative flex flex-1 flex-col items-center justify-center gap-6">
            <div className="relative flex w-full max-w-md items-center justify-between pt-4">
              {/* "You" avatar */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#06b6d4] via-[#4f46e5] to-[#ec4899] text-xs font-semibold uppercase tracking-[0.18em] text-slate-50 shadow-[0_0_0_2px_rgba(15,23,42,0.5),0_18px_40px_rgba(79,70,229,0.5)]">
                  You
                </div>
                <p className={`text-[0.7rem] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>Your taste graph</p>
              </div>

              {/* Arc connector */}
              <motion.svg
                className="pointer-events-none absolute left-1/2 top-3 -z-10 h-28 w-[70%] -translate-x-1/2"
                viewBox="0 0 400 160"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="vibe-arc" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="40%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M 10 140 C 120 10 280 10 390 140"
                  fill="none"
                  stroke="url(#vibe-arc)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.2 }}
                  whileInView={{ pathLength: 1, opacity: 0.9 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 1.4, ease: "easeInOut" }}
                />
              </motion.svg>

              {/* "Alex" avatar */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#ec4899] via-[#4f46e5] to-[#06b6d4] text-xs font-semibold text-slate-50 shadow-[0_0_0_2px_rgba(15,23,42,0.5),0_16px_35px_rgba(236,72,153,0.5)]">
                  A
                </div>
                <p className={`text-[0.7rem] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>Alex • Taste twin</p>
              </div>
            </div>

            <div className="flex w-full max-w-md flex-col items-center gap-4 md:flex-row md:items-center md:justify-between">
              {/* Score ring */}
              <div className="flex items-center gap-4">
                <div className="relative h-28 w-28">
                  <svg viewBox="0 0 120 120" className="h-full w-full">
                    <defs>
                      <linearGradient id="score-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="40%" stopColor="#4f46e5" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                    <circle cx="60" cy="60" r="42" stroke={isDark ? "rgba(30,64,175,0.4)" : "rgba(203,213,225,0.8)"} strokeWidth="5" fill="none" />
                    <motion.circle
                      cx="60" cy="60" r="42"
                      stroke="url(#score-ring)"
                      strokeWidth="6" fill="none"
                      strokeLinecap="round"
                      strokeDasharray={CIRCUMFERENCE}
                      strokeDashoffset={offset}
                      initial={{ strokeDashoffset: CIRCUMFERENCE }}
                      whileInView={{ strokeDashoffset: offset }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ duration: 1.4, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className={`text-[0.65rem] uppercase tracking-[0.18em] transition-colors ${isDark ? "text-slate-400" : "text-slate-500"}`}>Vibe</p>
                      <p className={`text-lg font-bold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>{score}%</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <p className={`font-semibold text-sm transition-colors ${isDark ? "text-slate-100" : "text-slate-900"}`}>Vibe similarity</p>
                  <p className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[0.7rem] font-medium text-emerald-600 ring-1 ring-emerald-500/40">
                    Highly aligned
                  </p>
                </div>
              </div>

              <ul className={`space-y-1.5 text-[0.8rem] md:max-w-xs transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#ec4899] flex-shrink-0" />Both love slow‑burn, character‑driven films.</li>
                <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#06b6d4] flex-shrink-0" />Saved multiple indie playlists with mellow beats.</li>
                <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#10b981] flex-shrink-0" />Prefer quiet mountain towns over crowded cities.</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 md:justify-start">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#4f46e5] via-[#ec4899] to-[#06b6d4] px-5 py-2 text-[0.75rem] font-semibold text-slate-50 shadow-[0_16px_40px_rgba(79,70,229,0.5)] hover:shadow-[0_20px_50px_rgba(79,70,229,0.7)] transition-shadow"
              >
                Preview their vibe
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className={`inline-flex items-center justify-center rounded-full border px-5 py-2 text-[0.75rem] font-medium transition-all ${isDark
                    ? "border-slate-600/80 bg-slate-950/80 text-slate-200 hover:border-slate-500"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
              >
                Skip for now
              </motion.button>
            </div>
          </div>

          {/* Right: privacy info */}
          <div className="mt-8 flex-1 px-4 md:mt-0 md:px-0">
            <div className={`max-w-md space-y-4 rounded-2xl border p-5 transition-colors ${cardCls}`}>
              <h3 className={`text-[0.95rem] font-semibold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>
                Always optional. Always respectful.
              </h3>
              <p className={`text-[0.8rem] leading-relaxed transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                Vibe matching is opt‑in, privacy‑first and designed to feel safe. You control who sees your profile and
                how deep the connection goes.
              </p>
              <ul className={`space-y-1.5 text-[0.8rem] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#4f46e5]" />Anonymous similarity preview before connecting.</li>
                <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#ec4899]" />Full control over visibility and discoverability.</li>
                <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#06b6d4]" />One‑tap block, mute and report options.</li>
              </ul>
              <div className="flex flex-wrap gap-2 text-[0.7rem]">
                <span className={`rounded-full px-2.5 py-1 ring-1 transition-colors ${tagCls}`}>No public follower counts</span>
                <span className={`rounded-full px-2.5 py-1 ring-1 transition-colors ${tagCls}`}>Taste graphs, not timelines</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
