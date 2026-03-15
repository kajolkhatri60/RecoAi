import React from "react";
import { motion } from "motion/react";

const CIRCUMFERENCE = 2 * Math.PI * 42;

export function VibeMatching() {
  const score = 82;
  const offset = CIRCUMFERENCE * (1 - score / 100);

  return (
    <section id="vibe-matching" className="py-20 bg-zinc-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="text-red-400 text-sm font-semibold uppercase tracking-widest mb-3">Taste Matching</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Discover people the way you discover songs
          </h2>
          <p className="mt-3 text-zinc-400 leading-relaxed">
            RecoAI computes a similarity score between you and others based purely on shared taste — not social clout.
          </p>
        </div>

        <div className="rounded-3xl bg-zinc-900 border border-zinc-800 p-8 md:p-12">
          <div className="flex flex-col md:flex-row gap-10 items-center">
            {/* Score visual */}
            <div className="flex flex-col items-center gap-6 flex-1">
              {/* Avatars + arc */}
              <div className="relative flex w-full max-w-sm items-center justify-between">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white text-xs font-bold uppercase tracking-widest shadow-lg shadow-red-600/30">
                    You
                  </div>
                  <p className="text-zinc-500 text-xs">Your taste graph</p>
                </div>

                {/* Arc */}
                <motion.svg
                  className="pointer-events-none absolute left-1/2 top-2 -z-10 h-24 w-[65%] -translate-x-1/2"
                  viewBox="0 0 400 140"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="vibe-arc-dark" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="100%" stopColor="#dc2626" />
                    </linearGradient>
                  </defs>
                  <motion.path
                    d="M 10 120 C 120 10 280 10 390 120"
                    fill="none"
                    stroke="url(#vibe-arc-dark)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.2 }}
                    whileInView={{ pathLength: 1, opacity: 0.7 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, ease: "easeInOut" }}
                  />
                </motion.svg>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                    A
                  </div>
                  <p className="text-zinc-500 text-xs">Alex — Taste twin</p>
                </div>
              </div>

              {/* Score ring */}
              <div className="flex items-center gap-5">
                <div className="relative h-28 w-28">
                  <svg viewBox="0 0 120 120" className="h-full w-full">
                    <circle cx="60" cy="60" r="42" stroke="rgba(63,63,70,0.8)" strokeWidth="5" fill="none" />
                    <motion.circle
                      cx="60" cy="60" r="42"
                      stroke="#ef4444"
                      strokeWidth="6" fill="none"
                      strokeLinecap="round"
                      strokeDasharray={CIRCUMFERENCE}
                      strokeDashoffset={offset}
                      initial={{ strokeDashoffset: CIRCUMFERENCE }}
                      whileInView={{ strokeDashoffset: offset }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-zinc-500 text-[0.6rem] uppercase tracking-widest">Vibe</p>
                      <p className="text-white text-lg font-bold">{score}%</p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-white font-semibold text-sm mb-1">Vibe similarity</p>
                  <span className="inline-flex rounded-full bg-green-500/15 px-3 py-1 text-xs font-medium text-green-400 ring-1 ring-green-500/30">
                    Highly aligned
                  </span>
                </div>
              </div>

              {/* Shared traits */}
              <ul className="space-y-2 text-sm text-zinc-400 w-full max-w-sm">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                  Both love slow-burn, character-driven films
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                  Saved multiple indie playlists with mellow beats
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-300 flex-shrink-0" />
                  Prefer quiet mountain towns over crowded cities
                </li>
              </ul>
            </div>

            {/* Privacy card */}
            <div className="flex-1 max-w-sm">
              <div className="p-6 rounded-2xl bg-zinc-800 border border-zinc-700">
                <h3 className="text-white font-semibold mb-3">Always optional. Always respectful.</h3>
                <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                  Vibe matching is opt-in, privacy-first and designed to feel safe. You control who sees your profile.
                </p>
                <ul className="space-y-2 text-sm text-zinc-400 mb-5">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    Anonymous preview before connecting
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    Full control over visibility
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    One-tap block, mute and report
                  </li>
                </ul>
                <div className="flex flex-wrap gap-2">
                  {["No public follower counts", "Taste graphs, not timelines"].map((t) => (
                    <span key={t} className="text-xs px-3 py-1 rounded-full bg-zinc-700 text-zinc-300 ring-1 ring-zinc-600">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
