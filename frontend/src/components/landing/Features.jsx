import React from "react";
import { motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext.jsx";
import { Brain, Heart, MapPin, TrendingUp, Zap, Shield } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Smart AI Learning",
    description: "Our AI learns from your preferences across movies, music, books, and travel to understand your unique taste profile.",
    color: "from-purple-500 to-pink-500"
  },
  {
    icon: Heart,
    title: "Personalized Matches",
    description: "Get recommendations that truly resonate with you. No more endless scrolling through irrelevant content.",
    color: "from-pink-500 to-red-500"
  },
  {
    icon: MapPin,
    title: "Location-Based Suggestions",
    description: "Discover amazing places near you—temples, beaches, mountains, and hidden gems tailored to your interests.",
    color: "from-blue-500 to-cyan-500"
  },
  {
    icon: TrendingUp,
    title: "Continuous Improvement",
    description: "The more you use it, the better it gets. Your feedback helps refine recommendations over time.",
    color: "from-green-500 to-emerald-500"
  },
  {
    icon: Zap,
    title: "Real-Time Updates",
    description: "Get instant recommendations based on your current mood, location, and trending content in your area.",
    color: "from-yellow-500 to-orange-500"
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Your data is encrypted and secure. We never share your personal information with third parties.",
    color: "from-indigo-500 to-purple-500"
  }
];

export function Features() {
  const { isDark } = useTheme();

  return (
    <section id="features" className={`py-24 relative overflow-hidden ${
      isDark ? 'bg-slate-950' : 'bg-gray-50'
    }`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${isDark ? '#fff' : '#000'} 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 mb-6"
          >
            <Zap className="w-4 h-4 text-purple-500" />
            <span className={`text-sm font-medium ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
              Powerful Features
            </span>
          </motion.div>

          <h2 className={`text-4xl md:text-5xl font-bold mb-6 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>
            Everything You Need for
            <span className="block bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Perfect Recommendations
            </span>
          </h2>
          <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Our AI-powered platform combines cutting-edge technology with intuitive design to deliver personalized experiences that feel magical.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className={`group relative p-8 rounded-2xl transition-all duration-300 ${
                isDark 
                  ? 'bg-gray-900/50 border border-gray-800 hover:border-gray-700' 
                  : 'bg-white border border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl'
              }`}
            >
              {/* Icon */}
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>

              {/* Content */}
              <h3 className={`text-xl font-bold mb-3 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                {feature.title}
              </h3>
              <p className={`leading-relaxed ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {feature.description}
              </p>

              {/* Hover Effect */}
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-16"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full font-semibold text-lg shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 transition-all"
          >
            Explore All Features
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
