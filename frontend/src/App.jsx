import React, { useState, useEffect, useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider, AuthContext } from "./context/AuthContext.jsx";
import { useTheme } from "./context/ThemeContext.jsx";
import { Navbar } from "./components/landing/Navbar.jsx";
import { Hero } from "./components/landing/Hero.jsx";
import { Features } from "./components/landing/Features.jsx";
import { HowItWorks } from "./components/landing/HowItWorks.jsx";
import { About } from "./components/landing/About.jsx";
import { CTA } from "./components/landing/CTA.jsx";
import { Footer } from "./components/landing/Footer.jsx";
import OnboardingFlow from "./components/onboarding/OnboardingFlow.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import ProtectedRoute from "./components/layout/ProtectedRoute.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MoviesPage from "./pages/MoviesPage.jsx";
import DiscoverPage from "./pages/DiscoverPage.jsx";
import VibeMatchPage from "./pages/VibeMatchPage.jsx";
import CommunitiesPage from "./pages/CommunitiesPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import ArcPage from "./pages/ArcPage.jsx";
import ClashPage from "./pages/ClashPage.jsx";
import MusicVibePage from "./pages/MusicVibePage.jsx";

function LandingPage() {
  const { isDark } = useTheme();
  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "dark" : "light"}`}>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <About />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

function AppContent() {
  const { user, justLoggedIn, setJustLoggedIn } = useContext(AuthContext);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user && justLoggedIn && location.pathname === "/") {
      setJustLoggedIn(false);
      navigate("/dashboard");
    }
  }, [user, justLoggedIn, location.pathname, navigate, setJustLoggedIn]);

  useEffect(() => {
    if (user && localStorage.getItem("needsOnboarding") === "true") {
      setShowOnboarding(true);
    }
  }, [user]);

  const handleOnboardingComplete = () => {
    localStorage.removeItem("needsOnboarding");
    setShowOnboarding(false);
    navigate("/dashboard");
  };

  if (showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/discover" element={<DiscoverPage />} />
          <Route path="/dashboard/arc" element={<ArcPage />} />
          <Route path="/dashboard/clash" element={<ClashPage />} />
          <Route path="/dashboard/music" element={<DiscoverPage defaultCategory="songs" />} />
          <Route path="/dashboard/books" element={<DiscoverPage defaultCategory="books" />} />
          <Route path="/dashboard/vibe-match" element={<VibeMatchPage />} />
          <Route path="/dashboard/music-vibe" element={<MusicVibePage />} />
          <Route path="/dashboard/communities" element={<CommunitiesPage />} />
          <Route path="/dashboard/chat" element={<ChatPage />} />
          <Route path="/dashboard/profile" element={<ProfilePage />} />
          <Route path="/movies" element={<MoviesPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
