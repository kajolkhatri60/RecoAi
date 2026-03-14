import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { motion } from "motion/react";

export default function ProtectedRoute() {
  const { user, loading } = useContext(AuthContext);
  const { isDark } = useTheme();

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950' : 'bg-gradient-to-br from-purple-50 via-white to-blue-50'}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  // Redirect to landing if not authenticated
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Render protected content
  return <Outlet />;
}
