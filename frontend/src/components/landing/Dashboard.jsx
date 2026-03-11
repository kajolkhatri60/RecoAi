import React from "react";
import { motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext.jsx";

export function Dashboard() {
  const { isDark } = useTheme();

  const outerCard = isDark
    ? "border-slate-700/80 bg-slate-950/95"
    : "border-slate-200/80 bg-white";

  const sidebar = isDark
    ? "bg-slate-950/98 border-slate-800/80"
    : "bg-slate-50 border-slate-200/80";

  const mainPanel = isDark
    ? "bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 border-slate-800/80"
    : "bg-gradient-to-br from-white via-slate-50/80 to-white border-slate-200/70";

  const innerCard = isDark
    ? "border-slate-700/80 bg-slate-950/90"
    : "border-slate-200/70 bg-slate-50/90";

  const pill = isDark
    ? "bg-slate-950/90 text-slate-300 ring-slate-700/80"
    : "bg-white text-slate-600 ring-slate-200/80 shadow-sm";

  return (
    <section
      id="dashboard"
      className="relative mx-auto mt-20 max-w-6xl px-4 md:px-6 lg:mt-28 lg:px-8"
    >
      <div className="mb-10 max-w-2xl">
        <p className="section-label">Product preview</p>
        <h2 className={`mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>
          Your taste, visualized like a startup dashboard
        </h2>
        <p className={`mt-3 text-sm leading-relaxed transition-colors ${isDark ? "text-slate-400" : "text-slate-600"}`}>
          A live, interactive cockpit for your personality, preferences and evolving vibe – perfect for demos and
          investor storytelling.
        </p>
      </div>

      <motion.div
        className={`overflow-hidden rounded-3xl border shadow-lg transition-colors ${outerCard}`}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="flex flex-col md:flex-row">
          {/* Sidebar */}
          <aside className={`w-full border-b px-4 py-4 text-xs md:w-52 md:border-b-0 md:border-r transition-colors ${sidebar}`}>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#06b6d4] via-[#4f46e5] to-[#ec4899] text-[0.7rem] font-semibold text-slate-50 shadow-[0_0_0_1px_rgba(15,23,42,0.3)]">
                Y
              </div>
              <div>
                <p className={`text-[0.8rem] font-semibold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>Your Vibe Profile</p>
                <p className={`text-[0.7rem] transition-colors ${isDark ? "text-slate-400" : "text-slate-500"}`}>Explorer • Empath • Night owl</p>
              </div>
            </div>
            <div className="mt-5 space-y-1">
              <p className={`text-[0.65rem] font-semibold uppercase tracking-[0.18em] transition-colors ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                Overview
              </p>
              <button className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-[0.75rem] font-medium transition-colors ${isDark ? "bg-slate-900/80 text-slate-100" : "bg-indigo-50 text-indigo-700"}`}>
                Taste dashboard
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </button>
              <button className={`w-full rounded-xl px-2.5 py-2 text-left text-[0.75rem] transition-colors ${isDark ? "text-slate-400 hover:bg-slate-900/60 hover:text-slate-100" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}>
                Mood timeline
              </button>
              <button className={`w-full rounded-xl px-2.5 py-2 text-left text-[0.75rem] transition-colors ${isDark ? "text-slate-400 hover:bg-slate-900/60 hover:text-slate-100" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}>
                Vibe matches
              </button>
            </div>
          </aside>

          {/* Main panel */}
          <div className={`flex-1 border-t px-4 py-4 text-xs md:border-t-0 md:px-5 md:py-5 transition-colors ${mainPanel}`}>
            <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className={`text-[0.7rem] uppercase tracking-[0.18em] transition-colors ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                  This week&apos;s vibe
                </p>
                <p className={`text-[0.9rem] font-semibold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>
                  Top vibes, mood patterns &amp; closest matches
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {["Movies 78%", "Music 91%", "Travel 84%"].map((tag) => (
                  <span key={tag} className={`rounded-full px-2.5 py-1 text-[0.65rem] ring-1 transition-colors ${pill}`}>
                    {tag}
                  </span>
                ))}
              </div>
            </header>

            <div className="grid gap-3 md:grid-cols-3">
              {/* Top vibes */}
              <div className={`rounded-2xl border p-3 transition-colors ${innerCard}`}>
                <h3 className={`text-[0.8rem] font-semibold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>Top vibes this week</h3>
                <ul className="mt-2.5 space-y-2">
                  {[
                    { color: "from-[#ec4899] to-[#f59e0b]", label: "Slow‑burn sci‑fi with emotional cores" },
                    { color: "from-[#06b6d4] to-[#4f46e5]", label: "Lo‑fi playlists for late‑night focus" },
                    { color: "from-[#f59e0b] to-[#10b981]", label: "Quiet hill stations with indie cafes" }
                  ].map(({ color, label }) => (
                    <li key={label} className="flex items-start gap-2">
                      <span className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-gradient-to-br ${color}`} />
                      <span className={`text-[0.75rem] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mood timeline */}
              <div className={`rounded-2xl border p-3 transition-colors ${innerCard}`}>
                <h3 className={`text-[0.8rem] font-semibold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>Mood timeline</h3>
                <div className={`mt-2.5 flex h-20 items-end gap-1.5 rounded-xl px-2 py-2 transition-colors ${isDark ? "bg-slate-900/80" : "bg-slate-100/80"}`}>
                  {[
                    { cls: "flex-1 rounded-full bg-gradient-to-t from-[#4f46e5]/10 via-[#4f46e5] to-[#06b6d4]", shadow: "0 0 20px rgba(79,70,229,0.6)" },
                    { cls: "flex-1 rounded-full bg-gradient-to-t from-[#06b6d4]/10 via-[#06b6d4] to-[#10b981] h-[70%]", shadow: "0 0 20px rgba(6,182,212,0.6)" },
                    { cls: "flex-1 rounded-full bg-gradient-to-t from-[#ec4899]/10 via-[#ec4899] to-[#f59e0b] h-[55%]", shadow: "0 0 20px rgba(236,72,153,0.6)" },
                    { cls: "flex-1 rounded-full bg-gradient-to-t from-[#f59e0b]/10 via-[#f59e0b] to-[#4f46e5] h-[80%]", shadow: "0 0 20px rgba(245,158,11,0.6)" }
                  ].map(({ cls, shadow }, i) => (
                    <div key={i} className={cls} style={{ boxShadow: shadow }} />
                  ))}
                </div>
                <p className={`mt-2 text-[0.7rem] transition-colors ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Calm evenings, energetic weekends, reflective late nights.
                </p>
              </div>

              {/* Vibe matches + trend */}
              <div className="space-y-3">
                <div className={`rounded-2xl border p-3 transition-colors ${innerCard}`}>
                  <h3 className={`text-[0.8rem] font-semibold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>Vibe matches</h3>
                  <div className="mt-2.5 space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#06b6d4] to-[#4f46e5] text-[0.65rem] text-slate-50">
                        A
                      </div>
                      <div>
                        <p className={`text-[0.75rem] font-semibold transition-colors ${isDark ? "text-slate-100" : "text-slate-900"}`}>Alex • 82%</p>
                        <p className={`text-[0.7rem] transition-colors ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                          Shares your love for soulful sci‑fi &amp; solo trips.
                        </p>
                      </div>
                    </div>
                    <button className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-[0.7rem] font-medium transition-all hover:scale-105 ${isDark
                        ? "border-slate-600/80 text-slate-200 hover:border-[#4f46e5]/60"
                        : "border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                      }`}>
                      View profile preview
                    </button>
                  </div>
                </div>

                <div className={`rounded-2xl border p-3 transition-colors ${innerCard}`}>
                  <div className="flex items-start gap-2">
                    <div className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-emerald-400" />
                    <div>
                      <p className={`text-[0.75rem] font-semibold transition-colors ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                        Trend vs personalized
                      </p>
                      <p className={`mt-0.5 text-[0.75rem] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                        64% of your current queue is{" "}
                        <span className={`font-semibold ${isDark ? "text-slate-50" : "text-slate-900"}`}>quietly personalized</span>{" "}
                        beyond global trends.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
