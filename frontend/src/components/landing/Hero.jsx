import React, { useState } from "react";
import { motion } from "motion/react";
import { Film, Music, BookOpen, Plane, Tv, MapPin, Sparkles, ArrowRight } from "lucide-react";
import AuthModal from "../auth/AuthModal";

const categories = [
  { icon: Film, label: "Movies", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
  { icon: Music, label: "Music", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { icon: BookOpen, label: "Books", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { icon: Tv, label: "TV Shows", color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
  { icon: Plane, label: "Travel", color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
];

const floatingIcons = [
  { Icon: Film, x: "8%", y: "20%", delay: 0, dur: 18 },
  { Icon: Music, x: "82%", y: "15%", delay: 1.5, dur: 22 },
  { Icon: BookOpen, x: "12%", y: "72%", delay: 3, dur: 20 },
  { Icon: Plane, x: "86%", y: "70%", delay: 0.8, dur: 24 },
  { Icon: Tv, x: "50%", y: "8%", delay: 2, dur: 19 },
  { Icon: MapPin, x: "75%", y: "45%", delay: 4, dur: 21 },
];

export function Hero() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <section id="top" className="relative min-h-screen flex items-center overflow-hidden bg-[#141414]">
      {/* Background glow blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px]"
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-red-800/10 rounded-full blur-[100px]"
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 12, repeat: Infinity, delay: 2 }}
        />
        {/* Floating icons */}
        {floatingIcons.map(({ Icon, x, y, delay, dur }, i) => (
          <motion.div
            key={i}
            className="absolute text-zinc-700"
            style={{ left: x, top: y }}
            animate={{ y: [0, -25, 0], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: dur, repeat: Infinity, delay, ease: "easeInOut" }}
          >
            <Icon className="w-10 h-10" />
          </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20"
          >
            <Sparkles className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-red-300">AI-Powered Personalization</span>
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
              Discover What
              <span className="block text-red-500 mt-1">Truly Resonates</span>
              <span className="block text-zinc-300 text-4xl md:text-5xl lg:text-6xl mt-2">With You</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            One AI that learns your taste across movies, music, books, TV shows, and travel — then delivers recommendations that actually feel right.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsAuthModalOpen(true)}
              className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-full font-semibold text-lg flex items-center gap-2 transition-colors shadow-lg shadow-red-600/30"
            >
              Start Free <ArrowRight className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
              className="px-8 py-4 rounded-full font-semibold text-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              See How It Works
            </motion.button>
          </motion.div>

          {/* Category Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="flex flex-wrap gap-3 justify-center pt-4"
          >
            {categories.map(({ icon: Icon, label, color, bg }) => (
              <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-full border ${bg} text-sm font-medium`}>
                <Icon className={`w-4 h-4 ${color}`} />
                <span className="text-zinc-300">{label}</span>
              </div>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="grid grid-cols-3 gap-8 pt-8 max-w-lg mx-auto border-t border-zinc-800"
          >
            {[
              { value: "50K+", label: "Active Users" },
              { value: "95%", label: "Match Accuracy" },
              { value: "5", label: "Categories" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-bold text-white">{s.value}</div>
                <div className="text-sm text-zinc-500 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="w-6 h-10 rounded-full border-2 border-zinc-700 flex justify-center pt-2">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-zinc-500"
          />
        </div>
      </motion.div>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} initialMode="signup" />
    </section>
  );
}
