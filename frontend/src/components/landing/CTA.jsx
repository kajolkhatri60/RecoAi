import React, { useState } from "react";
import { motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext.jsx";
import { ArrowRight, CheckCircle } from "lucide-react";
import AuthModal from "../auth/AuthModal";

export function CTA() {
  const { isDark } = useTheme();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const benefits = [
    "Personalized recommendations across 5 categories",
    "AI that learns and improves with every interaction",
    "Location-based travel suggestions",
    "100% free to start, no credit card required"
  ];

  return (
    <section id="cta" className={`py-24 relative overflow-hidden ${
      isDark ? 'bg-slate-950' : 'bg-gray-50'
    }`}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0]
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90]
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-pink-500/10 to-purple-500/10 rounded-full blur-3xl"
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={`max-w-5xl mx-auto rounded-3xl p-12 md:p-16 relative overflow-hidden ${
            isDark 
              ? 'bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700' 
              : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200 shadow-2xl'
          }`}
        >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-br from-blue-500/20 to-transparent rounded-full blur-3xl" />

          <div className="relative grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20"
              >
                <span className={`text-sm font-medium ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
                  🎉 Limited Time Offer
                </span>
              </motion.div>

              <h2 className={`text-4xl md:text-5xl font-bold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                Start Your
                <span className="block bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Personalized Journey
                </span>
                Today
              </h2>

              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Join thousands of users who have discovered content and places they truly love. Get started in less than 2 minutes.
              </p>

              {/* Benefits List */}
              <div className="space-y-3">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={benefit}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                      {benefit}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right CTA Form */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className={`p-8 rounded-2xl ${
                isDark 
                  ? 'bg-gray-800/50 border border-gray-700' 
                  : 'bg-white border border-gray-200 shadow-xl'
              }`}
            >
              <h3 className={`text-2xl font-bold mb-6 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                Create Your Free Account
              </h3>

              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Join thousands of users discovering content they love
              </p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsAuthModalOpen(true)}
                type="button"
                className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold text-lg shadow-lg shadow-purple-500/50 hover:shadow-purple-500/70 transition-all flex items-center justify-center gap-2"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </motion.button>

              <p className={`text-sm text-center mt-4 ${
                isDark ? 'text-gray-500' : 'text-gray-500'
              }`}>
                By signing up, you agree to our Terms of Service and Privacy Policy
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className={`text-sm mb-4 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
            Trusted by over 50,000 users worldwide
          </p>
          <div className="flex justify-center items-center gap-8 flex-wrap">
            {['⭐⭐⭐⭐⭐', '4.9/5 Rating', '50K+ Users', '100% Secure'].map((badge) => (
              <div key={badge} className={`text-sm font-medium ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {badge}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        initialMode="signup"
      />
    </section>
  );
}
