import React, { useState, useEffect, useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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
import Dashboard from "./pages/Dashboard.jsx";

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
  const { user } = useContext(AuthContext);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (user && localStorage.getItem("needsOnboarding") === "true") {
      setShowOnboarding(true);
    }
  }, [user]);

  const handleOnboardingComplete = () => {
    localStorage.removeItem("needsOnboarding");
    setShowOnboarding(false);
    window.location.href = "/dashboard";
  };

  if (showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route 
        path="/dashboard" 
        element={user ? <Dashboard /> : <Navigate to="/" replace />} 
      />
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
