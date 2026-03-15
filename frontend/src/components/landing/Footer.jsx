import React from "react";
import { motion } from "motion/react";
import { Github, Twitter, Linkedin, Mail, Heart, Sparkles } from "lucide-react";

const footerLinks = {
  Product: [
    { name: "Features", href: "#features" },
    { name: "How It Works", href: "#how-it-works" },
    { name: "About", href: "#about" },
  ],
  Legal: [
    { name: "Privacy Policy", href: "/privacy-policy.html" },
    { name: "Terms of Service", href: "/terms-of-service.html" },
  ],
};

const socialLinks = [
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Github, href: "#", label: "GitHub" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Mail, href: "#", label: "Email" },
];

export function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-800 pt-16 pb-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-red-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">RecoAI</span>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-xs mb-5">
              AI-powered personalized recommendations for movies, music, books, TV shows, and travel.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((s) => (
                <motion.a
                  key={s.label}
                  href={s.href}
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="w-9 h-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                  aria-label={s.label}
                >
                  <s.icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([cat, links]) => (
            <div key={cat}>
              <h3 className="text-white font-semibold mb-4 text-sm">{cat}</h3>
              <ul className="space-y-3">
                {links.map((l) => (
                  <li key={l.name}>
                    <a href={l.href} className="text-zinc-400 hover:text-white text-sm transition-colors">
                      {l.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-zinc-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-zinc-500">
          <div className="flex items-center gap-1">
            <span>© 2026 RecoAI. Made with</span>
            <Heart className="w-4 h-4 text-red-500 fill-current mx-1" />
            <span>for better recommendations</span>
          </div>
          <div className="flex gap-6">
            <a href="/privacy-policy.html" className="hover:text-red-400 transition-colors">Privacy</a>
            <a href="/terms-of-service.html" className="hover:text-red-400 transition-colors">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
