import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../../context/ThemeContext";
import { Film, Music, Book, Plane, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { userAPI } from "../../services/api";

const steps = [
  {
    id: "movies",
    title: "What movies do you love?",
    subtitle: "Select your favorite genres",
    icon: Film,
    options: [
      { id: "action", name: "Action", emoji: "💥" },
      { id: "comedy", name: "Comedy", emoji: "😂" },
      { id: "drama", name: "Drama", emoji: "🎭" },
      { id: "horror", name: "Horror", emoji: "👻" },
      { id: "romance", name: "Romance", emoji: "💕" },
      { id: "sci-fi", name: "Sci-Fi", emoji: "🚀" },
      { id: "thriller", name: "Thriller", emoji: "🔪" },
      { id: "animation", name: "Animation", emoji: "🎨" },
      { id: "documentary", name: "Documentary", emoji: "📽️" },
      { id: "fantasy", name: "Fantasy", emoji: "🧙" },
    ]
  },
  {
    id: "songs",
    title: "What's your music vibe?",
    subtitle: "Pick your favorite music genres",
    icon: Music,
    options: [
      { id: "pop", name: "Pop", emoji: "🎤" },
      { id: "rock", name: "Rock", emoji: "🎸" },
      { id: "hip-hop", name: "Hip-Hop", emoji: "🎧" },
      { id: "jazz", name: "Jazz", emoji: "🎷" },
      { id: "classical", name: "Classical", emoji: "🎻" },
      { id: "electronic", name: "Electronic", emoji: "🎹" },
      { id: "country", name: "Country", emoji: "🤠" },
      { id: "r&b", name: "R&B", emoji: "🎵" },
      { id: "indie", name: "Indie", emoji: "🎼" },
      { id: "metal", name: "Metal", emoji: "🤘" },
    ]
  },
  {
    id: "books",
    title: "What do you like to read?",
    subtitle: "Choose your favorite book genres",
    icon: Book,
    options: [
      { id: "fiction", name: "Fiction", emoji: "📖" },
      { id: "mystery", name: "Mystery", emoji: "🔍" },
      { id: "fantasy", name: "Fantasy", emoji: "🐉" },
      { id: "sci-fi", name: "Sci-Fi", emoji: "🛸" },
      { id: "romance", name: "Romance", emoji: "💝" },
      { id: "thriller", name: "Thriller", emoji: "😱" },
      { id: "biography", name: "Biography", emoji: "👤" },
      { id: "self-help", name: "Self-Help", emoji: "💪" },
      { id: "history", name: "History", emoji: "📜" },
      { id: "poetry", name: "Poetry", emoji: "✍️" },
    ]
  },
  {
    id: "travel",
    title: "Where do you dream of going?",
    subtitle: "Select your travel preferences",
    icon: Plane,
    options: [
      { id: "beach", name: "Beach", emoji: "🏖️" },
      { id: "mountains", name: "Mountains", emoji: "⛰️" },
      { id: "cities", name: "Cities", emoji: "🏙️" },
      { id: "countryside", name: "Countryside", emoji: "🌾" },
      { id: "historical", name: "Historical Sites", emoji: "🏛️" },
      { id: "adventure", name: "Adventure", emoji: "🧗" },
      { id: "wildlife", name: "Wildlife", emoji: "🦁" },
      { id: "cultural", name: "Cultural", emoji: "🎎" },
      { id: "relaxation", name: "Relaxation", emoji: "🧘" },
      { id: "food", name: "Food Tours", emoji: "🍜" },
    ]
  }
];

export default function OnboardingFlow({ onComplete }) {
  const { isDark } = useTheme();
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState({
    movies: [],
    songs: [],
    books: [],
    travel: []
  });
  const [loading, setLoading] = useState(false);

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  const toggleSelection = (category, optionId) => {
    setSelections(prev => {
      const current = prev[category];
      if (current.includes(optionId)) {
        return { ...prev, [category]: current.filter(id => id !== optionId) };
      } else {
        return { ...prev, [category]: [...current, optionId] };
      }
    });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      // Save preferences to backend
      await userAPI.updatePreferences({
        category: "movies",
        preferences: selections.movies
      });
      await userAPI.updatePreferences({
        category: "songs",
        preferences: selections.songs
      });
      await userAPI.updatePreferences({
        category: "books",
        preferences: selections.books
      });
      await userAPI.updatePreferences({
        category: "travel",
        preferences: selections.travel
      });
      
      onComplete();
    } catch (error) {
      console.error("Error saving preferences:", error);
      // Still complete even if there's an error
      onComplete();
    } finally {
      setLoading(false);
    }
  };

  const canProceed = selections[currentStepData.id].length > 0;

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      isDark ? 'bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950' : 'bg-gradient-to-br from-purple-50 via-white to-blue-50'
    }`}>
      <div className={`w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden ${
        isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white'
      }`}>
        {/* Progress Bar */}
        <div className="h-2 bg-gray-200 dark:bg-gray-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-gradient-to-r from-purple-600 to-blue-600"
          />
        </div>

        {/* Content */}
        <div className="p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              key={currentStep}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 mb-6"
            >
              <currentStepData.icon className="w-10 h-10 text-white" />
            </motion.div>
            
            <motion.h2
              key={`title-${currentStep}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={`text-3xl md:text-4xl font-bold mb-2 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}
            >
              {currentStepData.title}
            </motion.h2>
            
            <motion.p
              key={`subtitle-${currentStep}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
            >
              {currentStepData.subtitle}
            </motion.p>
          </div>

          {/* Options Grid */}
          <motion.div
            key={`grid-${currentStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8"
          >
            {currentStepData.options.map((option, index) => {
              const isSelected = selections[currentStepData.id].includes(option.id);
              return (
                <motion.button
                  key={option.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleSelection(currentStepData.id, option.id)}
                  className={`relative p-4 rounded-xl transition-all ${
                    isSelected
                      ? 'bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/50'
                      : isDark
                      ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center"
                    >
                      <Check className="w-4 h-4 text-purple-600" />
                    </motion.div>
                  )}
                  <div className="text-3xl mb-2">{option.emoji}</div>
                  <div className="text-sm font-medium">{option.name}</div>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Selection Count */}
          <div className="text-center mb-6">
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {selections[currentStepData.id].length} selected
              {selections[currentStepData.id].length === 0 && " (select at least 1)"}
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleBack}
              disabled={currentStep === 0}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                currentStep === 0
                  ? 'opacity-50 cursor-not-allowed'
                  : isDark
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </motion.button>

            <div className="flex gap-2">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentStep
                      ? 'bg-purple-600 w-8'
                      : index < currentStep
                      ? 'bg-purple-400'
                      : isDark
                      ? 'bg-gray-700'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <motion.button
              whileHover={{ scale: canProceed ? 1.05 : 1 }}
              whileTap={{ scale: canProceed ? 0.95 : 1 }}
              onClick={handleNext}
              disabled={!canProceed || loading}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                canProceed && !loading
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/50 hover:shadow-purple-500/70'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : currentStep === steps.length - 1 ? (
                <>
                  Complete
                  <Check className="w-5 h-5" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </div>

          {/* Skip Option */}
          <div className="text-center mt-6">
            <button
              onClick={onComplete}
              className={`text-sm ${
                isDark ? 'text-gray-500 hover:text-gray-400' : 'text-gray-400 hover:text-gray-600'
              } transition-colors`}
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
