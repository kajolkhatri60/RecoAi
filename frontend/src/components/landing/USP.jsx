import React from "react";
import { motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext.jsx";

const usps = [
  {
    title: "Cross‑domain taste intelligence",
    body: "Connects your taste across movies, music, books and travel into one evolving intelligence layer.",
    gradient: "from-[#4f46e5]/40 via-[#06b6d4]/30 to-transparent"
  },
  {
    title: "Personality‑driven recommendations",
    body: "Goes beyond 'people like you watched' to infer who you are and what truly resonates.",
    gradient: "from-[#ec4899]/40 via-[#f59e0b]/30 to-transparent"
  },
  {
    title: "Mood & context awareness",
    body: "Every suggestion respects how you feel in this moment and where you are in the world.",
    gradient: "from-[#06b6d4]/40 via-[#10b981]/30 to-transparent"
  },
  {
    title: "Vibe‑based human discovery",
    body: "Connects you with people through shared taste, not social noise or surface‑level profiles.",
    gradient: "from-[#ec4899]/40 via-[#4f46e5]/30 to-transparent"
  },
  {
    title: "Self‑learning AI engine",
    body: "Every like, save and skip makes your future recommendations sharper and more intuitive.",
    gradient: "from-[#10b981]/40 via-[#4f46e5]/30 to-transparent"
  }
];

export function USP() {
  const { isDark } = useTheme();

  return (
    <section className="relative mx-auto mt-20 max-w-6xl px-4 md:px-6 lg:mt-28 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="section-label">Why VibeMatch AI</p>
        <h2 className={`mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>
          Built for deeper, more human discovery
        </h2>
      </div>

      <motion.div
        className="grid auto-rows-[minmax(110px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={{
          hidden: { opacity: 0, y: 16 },
          visible: {
            opacity: 1,
            y: 0,
            transition: { staggerChildren: 0.06, ease: "easeOut" }
          }
        }}
      >
        {usps.map((usp, idx) => {
          const layout =
            idx === 0
              ? "lg:row-span-2"
              : idx === 3
                ? "lg:row-span-2"
                : "lg:row-span-1";

          return (
            <motion.article
              key={usp.title}
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.4, ease: "easeOut", delay: idx * 0.03 }
                }
              }}
              whileHover={{ scale: 1.03, y: -3 }}
              className={`group relative overflow-hidden rounded-3xl border p-5 text-sm shadow-sm transition-all duration-300 ${layout} ${isDark
                ? "border-slate-700/70 bg-slate-950/95"
                : "border-slate-200/80 bg-white"
                }`}
            >
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${usp.gradient} ${isDark ? "opacity-60" : "opacity-25"}`} />
              {/* Hover glow */}
              <div className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 ring-1 ring-[#4f46e5]/40" />
              <div className="relative space-y-2">
                <h3 className={`text-[0.95rem] font-semibold transition-colors ${isDark ? "text-slate-50" : "text-slate-900"}`}>
                  {usp.title}
                </h3>
                <p className={`text-[0.8rem] leading-relaxed transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                  {usp.body}
                </p>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
    </section>
  );
}
