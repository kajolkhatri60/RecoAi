import React from "react";
import { motion } from "motion/react";
import { Brain, Heart, MapPin, TrendingUp, Zap, Shield } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Smart AI Learning",
    description: "Learns your preferences across all categories to build a taste profile that's uniquely yours.",
    accent: "text-red-400",
    border: "hover:border-red-500/30",
  },
  {
    icon: Heart,
    title: "Personalized Matches",
    description: "No more endless scrolling. Every recommendation is filtered through your actual taste.",
    accent: "text-pink-400",
    border: "hover:border-pink-500/30",
  },
  {
    icon: MapPin,
    title: "Location-Based Travel",
    description: "Discover places near you — temples, beaches, mountains — matched to your vibe.",
    accent: "text-blue-400",
    border: "hover:border-blue-500/30",
  },
  {
    icon: TrendingUp,
    title: "Gets Better Over Time",
    description: "Every like, skip, and save sharpens future recommendations automatically.",
    accent: "text-green-400",
    border: "hover:border-green-500/30",
  },
  {
    icon: Zap,
    title: "Mood-Aware",
    description: "Tell it how you feel right now and get suggestions that match your current energy.",
    accent: "text-yellow-400",
    border: "hover:border-yellow-500/30",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Your data stays yours. We never sell or share your personal information.",
    accent: "text-purple-400",
    border: "hover:border-purple-500/30",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 bg-[#141414] relative">
      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 mb-6">
            <Zap className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-red-300">What Makes It Different</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Built for real taste,
            <span className="block text-red-500 mt-1">not just popularity</span>
          </h2>
          <p className="text-zinc-400 text-lg">
            Most recommendation engines show you what's trending. RecoAI shows you what's right for you.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className={`group p-7 rounded-2xl bg-zinc-900 border border-zinc-800 ${f.border} transition-all duration-300`}
            >
              <div className={`w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <f.icon className={`w-6 h-6 ${f.accent}`} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
