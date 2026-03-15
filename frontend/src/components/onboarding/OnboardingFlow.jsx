import React, { useState, useContext, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../../context/ThemeContext";
import { AuthContext } from "../../context/AuthContext";
import { Film, Music, Book, Plane, Tv, Sparkles, ArrowRight, ArrowLeft, Check, CheckCircle, Search, X } from "lucide-react";
import { userAPI, subscriptionsAPI } from "../../services/api";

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
    id: "tvShows",
    title: "Which TV shows hook you?",
    subtitle: "Pick your favourite genres",
    icon: Tv,
    options: [
      { id: "crime", name: "Crime", emoji: "🔫" },
      { id: "fantasy", name: "Fantasy", emoji: "🧙" },
      { id: "sci-fi", name: "Sci-Fi", emoji: "🚀" },
      { id: "comedy", name: "Comedy", emoji: "😂" },
      { id: "drama", name: "Drama", emoji: "🎭" },
      { id: "reality", name: "Reality", emoji: "📺" },
      { id: "anime", name: "Anime", emoji: "🎌" },
      { id: "documentary", name: "Documentary", emoji: "📽️" },
      { id: "thriller", name: "Thriller", emoji: "😱" },
      { id: "romance", name: "Romance", emoji: "💕" },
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
  },
  {
    id: "music_prefs",
    title: "Your Music Taste",
    subtitle: "Help us find your perfect soundtrack",
    icon: Music,
    isMusicStep: true
  },
  {
    id: "vibe",
    title: "What's your current vibe?",
    subtitle: "This helps us tune your recommendations right now",
    icon: Sparkles,
    isVibeStep: true
  },
  {
    id: "subscriptions",
    title: "Your Streaming Platforms",
    subtitle: "We'll only recommend what you can actually watch",
    icon: Tv,
    isSubscriptionStep: true
  }
];

const SUBSCRIPTION_PLATFORMS = [
  { id: "netflix",   label: "Netflix",         color: "#E50914", emoji: "🎬" },
  { id: "prime",     label: "Prime Video",     color: "#00A8E1", emoji: "📦" },
  { id: "hotstar",   label: "Hotstar",         color: "#1F80E0", emoji: "⭐" },
  { id: "jiocinema", label: "JioCinema",       color: "#7B2FBE", emoji: "🎥" },
  { id: "zee5",      label: "Zee5",            color: "#8B2FC9", emoji: "📺" },
  { id: "appletv",   label: "Apple TV+",       color: "#555555", emoji: "🍎" },
  { id: "sonyliv",   label: "Sony LIV",        color: "#0057A8", emoji: "📡" },
  { id: "mubi",      label: "Mubi",            color: "#1A1A1A", emoji: "🎞️" },
  { id: "youtube",   label: "YouTube Premium", color: "#FF0000", emoji: "▶️" },
];

const MUSIC_TYPE_OPTIONS = [
  { id: "pop",        emoji: "🎵", label: "Pop" },
  { id: "rock",       emoji: "🎸", label: "Rock" },
  { id: "hiphop",     emoji: "🎤", label: "Hip Hop" },
  { id: "classical",  emoji: "🎹", label: "Classical" },
  { id: "jazz",       emoji: "🎺", label: "Jazz" },
  { id: "electronic", emoji: "🎧", label: "Electronic" },
  { id: "bollywood",  emoji: "🎶", label: "Bollywood" },
  { id: "folk",       emoji: "🪗", label: "Folk" },
  { id: "devotional", emoji: "🙏", label: "Devotional" },
  { id: "indie",      emoji: "🎼", label: "Indie" },
  { id: "rb",         emoji: "🎵", label: "R&B" },
  { id: "metal",      emoji: "🤘", label: "Metal" },
  { id: "regional",   emoji: "🌍", label: "Regional/World" },
];

const MUSIC_LANGUAGE_OPTIONS = [
  { id: "hindi",    emoji: "🇮🇳", label: "Hindi" },
  { id: "english",  emoji: "🌍", label: "English" },
  { id: "mixed",    emoji: "🔀", label: "Mixed" },
  { id: "regional", emoji: "🗺️", label: "Regional" },
];

const ONBOARDING_ARTIST_GROUPS = [
  {
    label: "Pakistani Drama / Shows",
    artists: ["Rahat Fateh Ali Khan","Atif Aslam","Ali Zafar","Momina Mustehsan","Aima Baig","Asim Azhar"],
  },
  {
    label: "Bollywood / Hindi",
    artists: [
      "Anuv Jain","A.P. Dhillon","Arijit Singh","Shreya Ghoshal","Atif Aslam",
      "Jubin Nautiyal","Neha Kakkar","Sonu Nigam","Kumar Sanu","Udit Narayan",
      "Lata Mangeshkar","Kishore Kumar","Mohammed Rafi","Asha Bhosle",
      "Armaan Malik","Darshan Raval","Pritam","A.R. Rahman",
      "Amit Trivedi","Badshah","Yo Yo Honey Singh","Divine","Raftaar",
    ],
  },
  {
    label: "South Indian",
    artists: [
      "S.P. Balasubrahmanyam","Ilaiyaraaja","Sid Sriram",
      "Anirudh Ravichander","Devi Sri Prasad","Thaman S","Yuvan Shankar Raja",
    ],
  },
  {
    label: "International",
    artists: [
      "The Weeknd","Drake","Taylor Swift","Ed Sheeran","Billie Eilish",
      "Post Malone","Kendrick Lamar","Dua Lipa","Harry Styles",
      "Coldplay","Imagine Dragons","Linkin Park","Eminem","Rihanna",
      "Bruno Mars","Justin Bieber","Ariana Grande","SZA",
      "Frank Ocean","Tyler the Creator","Mac Miller","J. Cole","Travis Scott",
    ],
  },
  {
    label: "Classics",
    artists: [
      "Michael Jackson","Elvis Presley","The Beatles","Led Zeppelin",
      "Pink Floyd","Queen","Bob Dylan","Elton John",
    ],
  },
];

const moodOptions = [
  { id: "hype", name: "Hype", emoji: "🔥", color: "from-red-500 to-orange-500" },
  { id: "chill", name: "Chill", emoji: "😌", color: "from-blue-500 to-cyan-500" },
  { id: "slow", name: "Low", emoji: "🌧", color: "from-gray-500 to-slate-500" },
  { id: "inspired", name: "Inspired", emoji: "🌟", color: "from-yellow-500 to-green-500" },
];

export default function OnboardingFlow({ onComplete }) {
  const { isDark } = useTheme();
  const { user } = useContext(AuthContext);
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState({
    movies: [],
    songs: [],
    tvShows: [],
    books: [],
    travel: []
  });
  const [mood, setMood] = useState("chill");
  const [energy, setEnergy] = useState(0.5);
  const [selectedSubscriptions, setSelectedSubscriptions] = useState([]);
  // Music preferences step
  const [musicTypes, setMusicTypes] = useState([]);
  const [favouriteArtists, setFavouriteArtists] = useState([]);
  const [musicLanguage, setMusicLanguage] = useState("mixed");
  const [artistSearch, setArtistSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  const filteredArtistGroups = useMemo(() => {
    if (!artistSearch.trim()) return ONBOARDING_ARTIST_GROUPS;
    const q = artistSearch.toLowerCase();
    return ONBOARDING_ARTIST_GROUPS
      .map((g) => ({ ...g, artists: g.artists.filter((a) => a.toLowerCase().includes(q)) }))
      .filter((g) => g.artists.length > 0);
  }, [artistSearch]);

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
      // Mark current step as completed
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps([...completedSteps, currentStep]);
      }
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

  const handleStepClick = (stepIndex) => {
    // Only allow clicking on completed steps or current step
    if (stepIndex <= currentStep && completedSteps.includes(stepIndex)) {
      setCurrentStep(stepIndex);
    }
  };

  const saveTasteVector = async (tasteData, retryCount = 0) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users/${user.id}/taste-vector`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(tasteData)
      });

      if (!response.ok) {
        throw new Error('Failed to save taste vector');
      }

      return await response.json();
    } catch (err) {
      if (retryCount < 1) {
        // Retry once
        return saveTasteVector(tasteData, retryCount + 1);
      }
      throw err;
    }
  };

  const generateSummary = () => {
    const topMovie = selections.movies[0] || "movie";
    const topMusic = selections.songs[0] || "music";
    const topTravel = selections.travel[0] || "adventure";
    
    return `You're a ${topMovie} fan who loves ${topMusic} and dreams of ${topTravel}`;
  };

  const handleComplete = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const tasteData = {
        movies: selections.movies,
        songs: selections.songs,
        tvShows: selections.tvShows,
        books: selections.books,
        travel: selections.travel,
        mood: mood,
        energy: energy,
        music_preferences: {
          music_types: musicTypes,
          favourite_artists: favouriteArtists,
          language: musicLanguage,
        },
      };

      await saveTasteVector(tasteData);
      
      // Save subscriptions
      if (selectedSubscriptions.length > 0) {
        try { await subscriptionsAPI.update(selectedSubscriptions); } catch { /* non-fatal */ }
      } else {
        // Flag that subscriptions haven't been set
        localStorage.setItem("subscriptions_not_set", "true");
      }
      
      // Show completion screen
      setShowCompletion(true);
      
      // Auto-redirect after 2.5 seconds
      setTimeout(() => {
        onComplete();
      }, 2500);
      
    } catch (err) {
      console.error("Error saving taste vector:", err);
      setError("Failed to save your preferences. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      // Save minimal default taste vector
      const defaultTasteData = {
        movies: [],
        songs: [],
        tvShows: [],
        books: [],
        travel: [],
        mood: "chill",
        energy: 0.5
      };

      await saveTasteVector(defaultTasteData);
      
      // Show toast
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
      // Redirect after short delay
      setTimeout(() => {
        onComplete();
      }, 1000);
      
    } catch (err) {
      console.error("Error saving default taste vector:", err);
      // Still complete even if there's an error
      onComplete();
    } finally {
      setLoading(false);
    }
  };

  const canProceed = currentStepData.isVibeStep || currentStepData.isSubscriptionStep || currentStepData.isMusicStep
    ? (currentStepData.isMusicStep ? musicTypes.length >= 1 : true)
    : selections[currentStepData.id]?.length >= 2;

  // Completion Screen
  if (showCompletion) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${
        isDark ? 'bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950' : 'bg-gradient-to-br from-purple-50 via-white to-blue-50'
      }`}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 mb-6"
          >
            <CheckCircle className="w-20 h-20 text-white" />
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}
          >
            Your taste profile is ready
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
          >
            {generateSummary()}
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      isDark ? 'bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950' : 'bg-gradient-to-br from-purple-50 via-white to-blue-50'
    }`}>
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 z-50 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg shadow-lg"
          >
            You can update your taste anytime from your profile
          </motion.div>
        )}
      </AnimatePresence>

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

          {/* Music Preferences Step */}
          {currentStepData.isMusicStep ? (
            <motion.div key="music-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              {/* Music Types */}
              <div className="mb-6">
                <p className={`text-sm font-semibold mb-3 ${isDark ? "text-gray-300" : "text-gray-700"}`}>What kind of music do you love?</p>
                <div className="flex flex-wrap gap-2">
                  {MUSIC_TYPE_OPTIONS.map((t) => {
                    const sel = musicTypes.includes(t.id);
                    return (
                      <button key={t.id}
                        onClick={() => setMusicTypes((prev) => sel ? prev.filter((x) => x !== t.id) : [...prev, t.id])}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
                          sel
                            ? "bg-purple-600/20 border-purple-500/60 text-white"
                            : isDark ? "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600" : "bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}>
                        <span>{t.emoji}</span>{t.label}
                        {sel && <Check className="w-3 h-3 ml-0.5 text-purple-400" />}
                      </button>
                    );
                  })}
                </div>
                {musicTypes.length === 0 && (
                  <p className="text-xs text-amber-400 mt-2">Select at least 1 to continue</p>
                )}
              </div>

              {/* Artist Selector */}
              <div className="mb-6">
                <p className={`text-sm font-semibold mb-1 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Your favourite artists</p>
                <p className={`text-xs mb-3 ${isDark ? "text-gray-500" : "text-gray-400"}`}>Pick any you love — optional</p>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border mb-3 ${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
                  <Search className="w-4 h-4 text-gray-400 shrink-0" />
                  <input type="text" value={artistSearch} onChange={(e) => setArtistSearch(e.target.value)}
                    placeholder="Search artists..."
                    className={`flex-1 bg-transparent text-sm outline-none ${isDark ? "text-white placeholder-gray-500" : "text-gray-900 placeholder-gray-400"}`} />
                  {artistSearch && <button onClick={() => setArtistSearch("")}><X className="w-4 h-4 text-gray-400" /></button>}
                </div>
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
                  {filteredArtistGroups.map((group) => (
                    <div key={group.label}>
                      <p className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-gray-500" : "text-gray-400"}`}>{group.label}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {group.artists.map((artist) => {
                          const sel = favouriteArtists.includes(artist);
                          return (
                            <button key={artist}
                              onClick={() => setFavouriteArtists((prev) => sel ? prev.filter((x) => x !== artist) : [...prev, artist])}
                              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                                sel
                                  ? "bg-purple-600/30 border-purple-500/60 text-purple-200"
                                  : isDark ? "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600" : "bg-gray-50 border-gray-200 text-gray-600"
                              }`}>
                              {sel && "✓ "}{artist}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                {favouriteArtists.length > 0 && (
                  <p className="text-xs text-purple-400 mt-2">{favouriteArtists.length} artist{favouriteArtists.length > 1 ? "s" : ""} selected</p>
                )}
              </div>

              {/* Language */}
              <div className="mb-6">
                <p className={`text-sm font-semibold mb-3 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Language preference</p>
                <div className="flex gap-2 flex-wrap">
                  {MUSIC_LANGUAGE_OPTIONS.map((l) => (
                    <button key={l.id} onClick={() => setMusicLanguage(l.id)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                        musicLanguage === l.id
                          ? "bg-blue-600/20 border-blue-500/60 text-white"
                          : isDark ? "bg-gray-800 border-gray-700 text-gray-400" : "bg-gray-50 border-gray-200 text-gray-600"
                      }`}>
                      <span>{l.emoji}</span>{l.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : currentStepData.isVibeStep ? (
            <motion.div
              key="vibe-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {/* Mood Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {moodOptions.map((moodOption, index) => (
                  <motion.button
                    key={moodOption.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMood(moodOption.id)}
                    className={`relative p-8 rounded-2xl transition-all ${
                      mood === moodOption.id
                        ? `bg-gradient-to-br ${moodOption.color} text-white shadow-2xl`
                        : isDark
                        ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    {mood === moodOption.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-4 right-4 w-8 h-8 bg-white rounded-full flex items-center justify-center"
                      >
                        <Check className="w-5 h-5 text-purple-600" />
                      </motion.div>
                    )}
                    <div className="text-5xl mb-3">{moodOption.emoji}</div>
                    <div className="text-2xl font-bold">{moodOption.name}</div>
                  </motion.button>
                ))}
              </div>

              {/* Energy Slider */}
              <div className="mb-8">
                <label className={`block text-sm font-semibold mb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Your energy
                </label>
                <div className="flex items-center gap-4">
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Calm</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={energy}
                    onChange={(e) => setEnergy(parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                    style={{
                      background: `linear-gradient(to right, rgb(147, 51, 234) 0%, rgb(59, 130, 246) ${energy * 100}%, ${isDark ? 'rgb(55, 65, 81)' : 'rgb(229, 231, 235)'} ${energy * 100}%, ${isDark ? 'rgb(55, 65, 81)' : 'rgb(229, 231, 235)'} 100%)`
                    }}
                  />
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>High Energy</span>
                </div>
              </div>
            </motion.div>
          ) : currentStepData.isSubscriptionStep ? (
            /* Subscription Step */
            <motion.div
              key="subscription-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8"
            >
              {SUBSCRIPTION_PLATFORMS.map((p, index) => {
                const active = selectedSubscriptions.includes(p.id);
                return (
                  <motion.button
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.07 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() =>
                      setSelectedSubscriptions((prev) =>
                        prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                      )
                    }
                    className={`relative p-6 rounded-2xl border text-center transition-all ${
                      active
                        ? "border-transparent text-white shadow-lg"
                        : isDark
                        ? "bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-700"
                        : "bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200"
                    }`}
                    style={active ? { backgroundColor: p.color + "33", borderColor: p.color } : {}}
                  >
                    {active && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: p.color }}
                      >✓</motion.div>
                    )}
                    <div className="text-3xl mb-2">{p.emoji}</div>
                    <div className="text-sm font-semibold" style={active ? { color: p.color } : {}}>{p.label}</div>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            /* Options Grid */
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
          )}

          {/* Selection Count / Helper Text */}
          <div className="text-center mb-6">
            {currentStepData.isMusicStep ? (
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {musicTypes.length >= 1
                  ? `${musicTypes.length} genre${musicTypes.length > 1 ? "s" : ""} selected`
                  : "Select at least 1 music genre to continue"}
              </p>
            ) : currentStepData.isVibeStep ? (
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Choose your current mood and energy level
              </p>
            ) : currentStepData.isSubscriptionStep ? (
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {selectedSubscriptions.length > 0
                  ? `${selectedSubscriptions.length} platform${selectedSubscriptions.length > 1 ? "s" : ""} selected`
                  : "Skip if you don't have any subscriptions"}
              </p>
            ) : (
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {selections[currentStepData.id].length >= 2 
                  ? `${selections[currentStepData.id].length} selected — Pick as many as you like, more = better recommendations`
                  : `Pick at least 2 to continue`
                }
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm text-center"
            >
              {error}
            </motion.div>
          )}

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
                <motion.button
                  key={index}
                  whileHover={{ scale: completedSteps.includes(index) ? 1.2 : 1 }}
                  onClick={() => handleStepClick(index)}
                  disabled={!completedSteps.includes(index) && index !== currentStep}
                  className={`h-2 rounded-full transition-all ${
                    index === currentStep
                      ? 'bg-purple-600 w-8'
                      : completedSteps.includes(index)
                      ? 'bg-purple-400 w-2 cursor-pointer'
                      : isDark
                      ? 'bg-gray-700 w-2'
                      : 'bg-gray-300 w-2'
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
              onClick={handleSkip}
              disabled={loading}
              className={`text-sm ${
                isDark ? 'text-gray-500 hover:text-gray-400' : 'text-gray-400 hover:text-gray-600'
              } transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              I'll personalise later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
