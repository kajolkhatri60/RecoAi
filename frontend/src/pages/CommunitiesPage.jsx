import { motion } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { Globe, Sparkles } from "lucide-react";

export default function CommunitiesPage() {
  const { isDark } = useTheme();

  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`max-w-2xl mx-auto text-center rounded-2xl p-12 ${isDark ? 'bg-gray-800/50' : 'bg-white'} shadow-xl`}
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="inline-block mb-6"
        >
          <Globe className={`w-24 h-24 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
        </motion.div>
        
        <h1 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Communities
        </h1>
        
        <p className={`text-lg mb-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
          Join communities based on your favorite genres and interests
        </p>
        
        <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full ${isDark ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>
          <Sparkles className="w-5 h-5" />
          <span className="font-semibold">Coming Soon</span>
        </div>
        
        <p className={`mt-8 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Connect with communities that share your passion for movies, music, books, and more
        </p>
      </motion.div>
    </div>
  );
}
