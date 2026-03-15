import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle } from "lucide-react";
import AuthModal from "../auth/AuthModal";

const benefits = [
  "Personalized picks across 5 categories",
  "AI that learns with every interaction",
  "Location-based travel suggestions",
  "Free to start, no credit card needed",
];

export function CTA() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <section id="cta" className="py-24 bg-[#141414] relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-red-600/8 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto rounded-3xl bg-zinc-900 border border-zinc-800 p-10 md:p-14"
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div className="space-y-6">
              <h2 className="text-4xl md:text-5xl font-bold text-white">
                Start your
                <span className="block text-red-500 mt-1">personalized journey</span>
                today
              </h2>
              <p className="text-zinc-400 text-lg">
                Join thousands of users who found content and places they actually love. Takes less than 2 minutes.
              </p>
              <div className="space-y-3">
                {benefits.map((b, i) => (
                  <motion.div
                    key={b}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <span className="text-zinc-300 text-sm">{b}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="p-8 rounded-2xl bg-zinc-800 border border-zinc-700"
            >
              <h3 className="text-2xl font-bold text-white mb-2">Create your free account</h3>
              <p className="text-zinc-400 text-sm mb-8">No credit card required. Start discovering in minutes.</p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-red-600/20"
              >
                Get Started Free <ArrowRight className="w-5 h-5" />
              </motion.button>

              <p className="text-xs text-zinc-500 text-center mt-4">
                By signing up you agree to our Terms of Service and Privacy Policy
              </p>

              <div className="mt-6 pt-6 border-t border-zinc-700 flex justify-around text-center">
                {["50K+ Users", "4.9/5 Rating", "100% Free"].map((b) => (
                  <div key={b} className="text-xs text-zinc-400 font-medium">{b}</div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} initialMode="signup" />
    </section>
  );
}
