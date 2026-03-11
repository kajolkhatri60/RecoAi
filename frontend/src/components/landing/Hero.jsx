import React from "react";
import { motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext.jsx";
import { Sparkles, TrendingUp, Users, MapPin, Film, Music, Book, Plane, Heart, Star } from "lucide-react";

export function Hero() {
  const { isDark } = useTheme();

  // Floating icons for background animation
  const floatingIcons = [
    { Icon: Film, delay: 0, duration: 20, x: "10%", y: "20%" },
    { Icon: Music, delay: 2, duration: 25, x: "80%", y: "15%" },
    { Icon: Book, delay: 4, duration: 22, x: "15%", y: "70%" },
    { Icon: Plane, delay: 1, duration: 23, x: "85%", y: "75%" },
    { Icon: Heart, delay: 3, duration: 18, x: "50%", y: "10%" },
    { Icon: Star, delay: 5, duration: 21, x: "90%", y: "45%" },
    { Icon: Sparkles, delay: 2.5, duration: 19, x: "20%", y: "50%" },
    { Icon: MapPin, delay: 4.5, duration: 24, x: "70%", y: "60%" },
  ];

  return (
    <section id="top" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 -z-10">
        <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50'}`} />
        
        {/* Animated Gradient Blobs */}
        <motion.div
          className="absolute top-20 left-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{ duration: 8, repeat: Infinity, delay: 1 }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }}
        />

        {/* Floating Themed Icons */}
        {floatingIcons.map((item, index) => (
          <motion.div
            key={index}
            className={`absolute ${isDark ? 'text-purple-500/20' : 'text-purple-400/30'}`}
            style={{ left: item.x, top: item.y }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 10, -10, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: item.duration,
              repeat: Infinity,
              delay: item.delay,
              ease: "easeInOut"
            }}
          >
            <item.Icon className="w-12 h-12" />
          </motion.div>
        ))}

        {/* Particle Effect */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute w-2 h-2 rounded-full ${
              isDark ? 'bg-purple-400/30' : 'bg-purple-500/40'
            }`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20"
            >
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span className={`text-sm font-medium ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
                AI-Powered Personalization
              </span>
            </motion.div>

            {/* Main Headline */}
            <div className="space-y-4">
              <h1 className={`text-5xl md:text-6xl lg:text-7xl font-bold leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Discover What
                <span className="block bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
                  Truly Resonates
                </span>
                With You
              </h1>
              <p className={`text-lg md:text-xl leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Get personalized recommendations for movies, music, books, TV shows, and travel destinations—all powered by AI that learns your unique taste.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const el = document.getElementById("cta");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full font-semibold text-lg shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 transition-all"
              >
                Start Your Journey
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const el = document.getElementById("how-it-works");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`px-8 py-4 rounded-full font-semibold text-lg border-2 transition-all ${
                  isDark 
                    ? 'border-gray-700 text-white hover:bg-gray-800' 
                    : 'border-gray-300 text-gray-900 hover:bg-gray-50'
                }`}
              >
                See How It Works
              </motion.button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8">
              {[
                { icon: Users, value: "50K+", label: "Active Users" },
                { icon: TrendingUp, value: "95%", label: "Match Accuracy" },
                { icon: MapPin, value: "100+", label: "Destinations" }
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="space-y-2"
                >
                  <stat.icon className="w-6 h-6 text-purple-500" />
                  <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {stat.value}
                  </div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            {/* Main Card */}
            <div className={`relative rounded-3xl p-8 ${
              isDark 
                ? 'bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700' 
                : 'bg-white border border-gray-200 shadow-2xl'
            }`}>
              {/* Floating Cards */}
              <div className="space-y-4">
                {[
                  { category: "Movies", items: ["Inception", "Interstellar", "The Matrix"], color: "from-red-500 to-pink-500" },
                  { category: "Music", items: ["Indie Rock", "Lo-fi Beats", "Jazz"], color: "from-purple-500 to-indigo-500" },
                  { category: "Books", items: ["Sci-Fi", "Philosophy", "Biographies"], color: "from-blue-500 to-cyan-500" },
                  { category: "Travel", items: ["Mountains", "Beaches", "Historic Cities"], color: "from-green-500 to-emerald-500" }
                ].map((item, index) => (
                  <motion.div
                    key={item.category}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 10 }}
                    className={`p-4 rounded-xl ${
                      isDark ? 'bg-gray-800/50' : 'bg-gray-50'
                    } border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center text-white font-bold`}>
                        {item.category[0]}
                      </div>
                      <div className="flex-1">
                        <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {item.category}
                        </h3>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {item.items.join(" • ")}
                        </p>
                      </div>
                      <div className="text-2xl">✨</div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* AI Badge */}
              <motion.div
                animate={{ 
                  scale: [1, 1.05, 1],
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-4 -right-4 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full font-semibold shadow-lg"
              >
                AI Powered
              </motion.div>
            </div>

            {/* Decorative Elements */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/20 rounded-full blur-xl" />
              <div className="absolute bottom-0 left-0 w-20 h-20 bg-blue-500/20 rounded-full blur-xl" />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className={`w-6 h-10 rounded-full border-2 ${
          isDark ? 'border-gray-700' : 'border-gray-300'
        } flex justify-center pt-2`}>
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`w-1.5 h-1.5 rounded-full ${
              isDark ? 'bg-gray-500' : 'bg-gray-400'
            }`}
          />
        </div>
      </motion.div>
    </section>
  );
}
