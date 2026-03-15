import React from "react";
import { motion } from "motion/react";
import { Users, Target, Globe, Award } from "lucide-react";

const stats = [
  { icon: Users, value: "50K+", label: "Happy Users" },
  { icon: Target, value: "95%", label: "Accuracy Rate" },
  { icon: Globe, value: "100+", label: "Countries" },
  { icon: Award, value: "#1", label: "AI Recommendations" },
];

export function About() {
  return (
    <section id="about" className="py-24 bg-zinc-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20">
              <span className="text-sm font-medium text-red-300">About RecoAI</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              Rethinking how you
              <span className="block text-red-500 mt-1">discover content</span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              RecoAI uses advanced AI to understand your unique preferences across movies, music, books, TV shows, and travel. It doesn't just show you what's popular — it learns who you are and what actually resonates with you.
            </p>
            <p className="text-zinc-400 leading-relaxed">
              We built this because discovering great content should feel effortless. The more you use it, the more it feels like it just gets you.
            </p>
          </motion.div>

          {/* Right — Stats */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-5"
          >
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="p-7 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-red-500/30 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center mb-4">
                  <s.icon className="w-6 h-6 text-red-400" />
                </div>
                <div className="text-3xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-sm text-zinc-400">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
