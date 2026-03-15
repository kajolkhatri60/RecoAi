import React from "react";
import { motion } from "motion/react";
import { UserPlus, Sliders, Sparkles, Rocket } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create Your Profile",
    description: "Sign up in seconds. No lengthy forms — just the basics to get you started.",
  },
  {
    icon: Sliders,
    step: "02",
    title: "Set Your Preferences",
    description: "Tell us what you love across movies, music, books, TV, and travel. The AI starts learning immediately.",
  },
  {
    icon: Sparkles,
    step: "03",
    title: "Get Recommendations",
    description: "Receive personalized picks across all categories, filtered through your actual taste profile.",
  },
  {
    icon: Rocket,
    step: "04",
    title: "Discover and Refine",
    description: "Like, skip, save. Every interaction makes the next recommendation sharper.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-zinc-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 mb-6">
            <Rocket className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-red-300">Simple Process</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Up and running in
            <span className="block text-red-500 mt-1">four steps</span>
          </h2>
          <p className="text-zinc-400 text-lg">No complicated setup. From signup to personalized recommendations in minutes.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-red-600/0 via-red-600/40 to-red-600/0" />

          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="relative"
            >
              <div className="p-7 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-red-500/30 transition-all duration-300 h-full">
                <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-sm mb-5">
                  {s.step}
                </div>
                <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center mb-4">
                  <s.icon className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{s.description}</p>
              </div>

              {i < steps.length - 1 && (
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="hidden lg:block absolute top-10 -right-3 text-zinc-600 text-xl z-10"
                >
                  {">"}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
