import { useState, useContext, useEffect, useRef } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../../context/AuthContext";
import {
  Sparkles, MapPin, Globe, MessageCircle, User,
  LogOut, Menu, X, Film, Music, Book, Plane,
  Compass, Swords, Zap, Search, Bell, ChevronDown
} from "lucide-react";

const navItems = [
  { id: "home",        name: "Home",        path: "/dashboard",              icon: Sparkles },
  { id: "discover",    name: "Discover",    path: "/dashboard/discover",     icon: Compass },
  { id: "arc",         name: "The Arc",     path: "/dashboard/arc",          icon: Zap },
  { id: "clash",       name: "Taste Clash", path: "/dashboard/clash",        icon: Swords },
  { id: "movies",      name: "Movies",      path: "/movies",                 icon: Film },
  { id: "music",       name: "Music",       path: "/dashboard/music",        icon: Music },
  { id: "music-vibe",  name: "Music Vibe",  path: "/dashboard/music-vibe",   icon: Music },
  { id: "books",       name: "Books",       path: "/dashboard/books",        icon: Book },
  { id: "travel",      name: "Travel",      path: "/dashboard/vibe-match",   icon: Plane },
  { id: "communities", name: "Communities", path: "/dashboard/communities",  icon: Globe },
  { id: "chat",        name: "Chat",        path: "/dashboard/chat",         icon: MessageCircle },
  { id: "profile",     name: "Profile",     path: "/dashboard/profile",      icon: User },
];

const mobileNavItems = [
  { id: "home",    name: "Home",    path: "/dashboard",            icon: Sparkles },
  { id: "movies",  name: "Movies",  path: "/movies",               icon: Film },
  { id: "arc",     name: "Arc",     path: "/dashboard/arc",        icon: Zap },
  { id: "clash",   name: "Clash",   path: "/dashboard/clash",      icon: Swords },
  { id: "profile", name: "Profile", path: "/dashboard/profile",    icon: User },
];

export default function DashboardLayout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const menuRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      {/* ── Top Navbar ─────────────────────────────────────────────── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-[#0f0f0f]/95 backdrop-blur-xl shadow-lg shadow-black/40" : "bg-gradient-to-b from-black/80 to-transparent"
        }`}
      >
        <div className="flex items-center justify-between px-4 md:px-8 h-16">
          {/* Logo */}
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white hidden sm:block">RecoAI</span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    active
                      ? "text-white bg-white/10"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            <button className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors hidden md:flex">
              <Search className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors hidden md:flex">
              <Bell className="w-4 h-4" />
            </button>

            {/* User menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform hidden md:block ${showUserMenu ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-52 rounded-xl bg-[#1a1a1a] border border-white/10 shadow-2xl overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-sm font-semibold text-white">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => { navigate("/dashboard/profile"); setShowUserMenu(false); }}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:bg-white/5 flex items-center gap-3"
                    >
                      <User className="w-4 h-4" /> Profile & Settings
                    </button>
                    <div className="border-t border-white/10" />
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-3"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
            >
              {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile full menu */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#0f0f0f]/98 border-t border-white/10 overflow-hidden"
            >
              <nav className="px-4 py-4 grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.id}
                      onClick={() => { navigate(item.path); setShowMobileMenu(false); }}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? "bg-gradient-to-r from-purple-600/30 to-blue-600/30 text-white border border-purple-500/30"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.name}
                    </button>
                  );
                })}
              </nav>
              <div className="px-4 pb-4 border-t border-white/10 pt-3">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content — padded for fixed header */}
      <main className="pt-16 min-h-screen">
        <Outlet />
      </main>

      {/* ── Mobile Bottom Tab Bar ──────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0f0f0f]/95 backdrop-blur-xl border-t border-white/10 flex items-center justify-around px-2 py-2 safe-area-pb">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                active ? "text-white" : "text-gray-500"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "text-purple-400" : ""}`} />
              <span className="text-[10px] font-medium">{item.name}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
