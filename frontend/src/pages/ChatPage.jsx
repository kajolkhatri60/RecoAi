import { motion } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { MessageCircle, Sparkles } from "lucide-react";

export default function ChatPage() {
  const { isDark } = useTheme();

  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`max-w-2xl mx-auto text-center rounded-2xl p-12 ${isDark ? 'bg-gray-800/50' : 'bg-white'} shadow-xl`}
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="inline-block mb-6"
        >
          <MessageCircle className={`w-24 h-24 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
        </motion.div>
        
        <h1 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Chat
        </h1>
        
        <p className={`text-lg mb-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
          Chat with your matches and discuss your favorite recommendations
        </p>
        
        <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full ${isDark ? 'bg-green-900/30 text-green-300' : 'bg-green-50 text-green-700'}`}>
          <Sparkles className="w-5 h-5" />
          <span className="font-semibold">Coming Soon</span>
        </div>
        
        <p className={`mt-8 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Real-time messaging to connect with people who share your taste
        </p>
      </motion.div>
    </div>
  );
}
