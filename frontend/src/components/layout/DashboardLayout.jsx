import { useState, useContext, useEffect, useRef } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../../context/ThemeContext";
import { AuthContext } from "../../context/AuthContext";
import {
  Sparkles, MapPin, Globe, MessageCircle, User,
  LogOut, Menu, X, Sun, Moon,
  Film, Music, Book, Plane, ChevronDown, Tv, Zap, Swords,
} from "lucide-react";
import JustOneButton from "../features/JustOneButton.jsx";

const discoverItems = [
  { id: "movies",     name: "Movies",      icon: Film,    action: "navigate", target: "/movies" },
  { id: "songs",      name: "Songs",       icon: Music,   action: "navigate", target: "/songs" },
  { id: "music-vibe", name: "Music Vibe",  icon: Music,   action: "navigate", target: "/music-vibe" },
  { id: "tvshows",    name: "TV Shows",    icon: Tv,      action: "navigate", target: "/tvshows" },
  { id: "books",      name: "Books",       icon: Book,    action: "category", target: "books" },
  { id: "travel",     name: "Travel",      icon: Plane,   action: "navigate", target: "/travel" },
];

const navItems = [
  { id: "arc",         name: "The Arc",      path: "/dashboard/arc",         icon: Zap },
  { id: "clash",       name: "Taste Clash",  path: "/dashboard/clash",       icon: Swords },
  { id: "vibe-match",  name: "Explore",      path: "/dashboard/vibe-match",  icon: MapPin },
  { id: "communities", name: "Communities",  path: "/dashboard/communities", icon: Globe },
  { id: "chat",        name: "Chat",         path: "/dashboard/chat",        icon: MessageCircle },
];

export default function DashboardLayout() {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu]     = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showDiscoverMenu, setShowDiscoverMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState(null);
  const discoverRef = useRef(null);
  const userMenuRef = useRef(null);

  const isActive = (path) => location.pathname === path;
  const isDiscoverActive = ["/dashboard", "/movies", "/songs", "/tvshows"].includes(location.pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (showUserMenu && userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
      if (showDiscoverMenu && discoverRef.current && !discoverRef.current.contains(e.target)) setShowDiscoverMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showUserMenu, showDiscoverMenu]);

  const handleLogout = () => { logout(); navigate("/"); };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleDiscoverItem = (item) => {
    setShowDiscoverMenu(false);
    setShowMobileMenu(false);
    if (item.action === "navigate") navigate(item.target);
    else navigate(`/dashboard?category=${item.target}`);
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      {/* ── Netflix-style Navbar ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-[#141414]" : "bg-gradient-to-b from-black/80 to-transparent"
        }`}
      >
        <div className="px-4 md:px-12 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <button onClick={() => navigate("/movies")} className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-red-600 font-black text-xl tracking-tight">RecoAI</span>
            </button>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {/* Discover dropdown */}
              <div ref={discoverRef} className="relative">
                <button
                  onClick={() => setShowDiscoverMenu(v => !v)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    isDiscoverActive ? "text-white" : "text-gray-300 hover:text-white"
                  }`}
                >
                  Discover
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showDiscoverMenu ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {showDiscoverMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.12 }}
                      className="absolute top-full left-0 mt-2 w-48 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                    >
                      {discoverItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleDiscoverItem(item)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                          >
                            <Icon className="w-4 h-4 text-red-500" />
                            {item.name}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    isActive(item.path) ? "text-white" : "text-gray-300 hover:text-white"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-white/10 transition-colors text-gray-300 hover:text-white"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User avatar */}
            <div ref={userMenuRef} className="relative hidden md:block">
              <button
                onClick={() => setShowUserMenu(v => !v)}
                className="flex items-center gap-2 group"
              >
                <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center text-white font-bold text-sm">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-gray-300 transition-transform duration-200 ${showUserMenu ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 mt-3 w-52 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-sm font-semibold text-white">{user?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => { navigate("/profile"); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </button>
                    <div className="border-t border-white/10" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setShowMobileMenu(v => !v)}
              className="md:hidden p-2 rounded hover:bg-white/10 transition-colors"
            >
              {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#1a1a1a] border-t border-white/10 px-4 py-4 space-y-1"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 px-3 pb-2">Discover</p>
              {discoverItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => handleDiscoverItem(item)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors">
                    <Icon className="w-4 h-4 text-red-500" />{item.name}
                  </button>
                );
              })}
              <div className="border-t border-white/10 my-2" />
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => { navigate(item.path); setShowMobileMenu(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isActive(item.path) ? "bg-white/10 text-white" : "text-gray-300 hover:bg-white/10 hover:text-white"
                    }`}>
                    <Icon className="w-4 h-4" />{item.name}
                  </button>
                );
              })}
              <div className="border-t border-white/10 my-2" />
              <button onClick={() => { navigate("/profile"); setShowMobileMenu(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors">
                <User className="w-4 h-4" /> Profile
              </button>
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page content — padded for fixed navbar */}
      <main className="pt-16 min-h-screen">
        <Outlet />
      </main>

      {/* Just One floating button — available on every page */}
      <JustOneButton onToast={showToast} />

      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-28 lg:bottom-28 right-4 lg:right-8 z-50 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm font-semibold shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
