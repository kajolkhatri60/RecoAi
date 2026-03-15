import React from "react";
import { motion } from "motion/react";

const usps = [
  {
    title: "Cross-domain taste intelligence",
    body: "Connects your taste across movies, music, books and travel into one evolving intelligence layer.",
  },
  {
    title: "Personality-driven recommendations",
    body: "Goes beyond 'people like you watched' to infer who you are and what truly resonates.",
  },
  {
    title: "Mood and context awareness",
    body: "Every suggestion respects how you feel in this moment and where you are in the world.",
  },
  {
    title: "Vibe-based discovery",
    body: "Connects you with content through shared taste, not just surface-level popularity metrics.",
  },
  {
    title: "Self-learning AI engine",
    body: "Every like, save and skip makes your future recommendations sharper and more intuitive.",
  },
];

export function USP() {
  return (
    <section className="py-20 bg-[#141414]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="text-red-400 text-sm font-semibold uppercase tracking-widest mb-3">Why RecoAI</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Built for deeper, more human discovery
          </h2>
        </div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
        >
          {usps.map((usp, i) => (
            <motion.div
              key={usp.title}
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
              }}
              whileHover={{ y: -4 }}
              className={`p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-red-500/30 transition-all duration-300 ${
                i === 0 ? "sm:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-red-500 mb-4" />
              <h3 className="text-white font-semibold mb-2">{usp.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{usp.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
