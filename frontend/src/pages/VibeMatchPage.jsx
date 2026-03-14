import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { locationAPI } from "../services/api";
import {
  MapPin, Navigation, ExternalLink, RefreshCw, AlertCircle,
  Search, Heart, ThumbsDown, EyeOff, Sparkles, X, Info,
  BookmarkCheck, ChevronRight, Map, Zap
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MOODS = [
  { id: "hype",     label: "Hype",     emoji: "ðŸ”¥", desc: "Bars, clubs, adventure" },
  { id: "chill",    label: "Chill",    emoji: "ðŸ˜Œ", desc: "Cafes, parks, spas" },
  { id: "inspired", label: "Inspired", emoji: "ðŸŒŸ", desc: "Museums, galleries, theatre" },
  { id: "slow",     label: "Slow",     emoji: "ðŸŒ§", desc: "Nature, temples, lakes" },
];

const GENRE_COLORS = {
  restaurant: "#f97316", cafe: "#a78bfa", bar: "#ec4899",
  museum: "#3b82f6", gallery: "#8b5cf6", park: "#22c55e",
  beach: "#06b6d4", mountain: "#6b7280", historic: "#d97706",
  temple: "#f59e0b", nature: "#16a34a", worship: "#f59e0b",
  attraction: "#7c3aed", default: "#7c3aed",
};

function vibeColor(score) {
  if (score >= 80) return { ring: "#22c55e", label: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/40" };
  if (score >= 60) return { ring: "#eab308", label: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/40" };
  return { ring: "#6b7280", label: "text-gray-400", bg: "bg-gray-500/10", border: "border-gray-500/20" };
}

function genreColor(genre = "") {
  const g = genre.toLowerCase();
  for (const [key, color] of Object.entries(GENRE_COLORS)) {
    if (g.includes(key)) return color;
  }
  return GENRE_COLORS.default;
}

function createPlaceIcon(color = "#7c3aed", isLiked = false) {
  const border = isLiked ? "#22c55e" : "white";
  return L.divIcon({
    className: "",
    html: `<div style="width:28px;height:28px;background:${color};border:3px solid ${border};border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
    iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -28],
  });
}
// â”€â”€â”€ Taste DNA Banner â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function TasteDNABanner({ isDark, tasteDna }) {
  if (!tasteDna?.top_genres?.length) return null;
  const top = tasteDna.top_genres.slice(0, 3);
  const explorerType = tasteDna.explorer_type || "Eclectic Explorer";
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-4 mb-5 border ${isDark ? "bg-gradient-to-r from-purple-900/30 to-blue-900/30 border-purple-700/40" : "bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200"}`}>
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 mb-2">
          <Zap className={`w-4 h-4 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
          <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-purple-400" : "text-purple-600"}`}>Your Taste DNA</span>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${isDark ? "bg-purple-800/60 text-purple-200" : "bg-purple-100 text-purple-700"}`}>{explorerType}</span>
      </div>
      <p className={`text-xs mb-3 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
        Places scored by cross-domain taste â€” your movies, music &amp; books combined.
      </p>
      <div className="flex flex-wrap gap-2">
        {top.map(({ genre, weight }) => (
          <div key={genre} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${isDark ? "bg-gray-800/60 border-gray-700 text-gray-200" : "bg-white border-gray-200 text-gray-700"}`}>
            <div className="w-2 h-2 rounded-full bg-purple-500" style={{ opacity: 0.4 + weight * 0.6 }} />
            {genre}
            <span className={`${isDark ? "text-gray-500" : "text-gray-400"}`}>{Math.round(weight * 100)}%</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// â”€â”€â”€ Vibe Score Badge â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function VibeScoreBadge({ score, isDark }) {
  if (score == null) return null;
  const vc = vibeColor(score);
  return (
    <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-full border-2 shrink-0 ${vc.bg} ${vc.border}`} style={{ borderColor: vc.ring }}>
      <span className={`text-sm font-bold leading-none ${vc.label}`}>{score}</span>
      <span className={`text-[9px] leading-none mt-0.5 ${isDark ? "text-gray-500" : "text-gray-400"}`}>vibe</span>
    </div>
  );
}

// â”€â”€â”€ Map Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function MapModal({ isDark, coords, places, feedbackMap, onClose }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  useEffect(() => {
    if (!mapRef.current || !coords) return;
    const t = setTimeout(() => {
      if (!mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapRef.current).setView([coords.lat, coords.lng], 14);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "Â© OpenStreetMap", maxZoom: 19,
        }).addTo(mapInstanceRef.current);
      }
      L.circleMarker([coords.lat, coords.lng], { radius: 12, color: "#7c3aed", fillColor: "#7c3aed", fillOpacity: 0.9, weight: 3 })
        .addTo(mapInstanceRef.current).bindPopup("<b>You are here</b>").openPopup();
      places.forEach(place => {
        if (!place.lat || !place.lng) return;
        const color = genreColor(place.genre);
        const isLiked = feedbackMap[place.id] === "like";
        L.marker([place.lat, place.lng], { icon: createPlaceIcon(color, isLiked) })
          .addTo(mapInstanceRef.current)
          .bindPopup(`<b>${place.title}</b><br/><span style="color:${color};font-size:11px">${place.genre}</span>${place.vibe_score != null ? `<br/>Vibe: <b>${place.vibe_score}</b>/100` : ""}`);
      });
      mapInstanceRef.current.invalidateSize();
    }, 100);
    return () => { clearTimeout(t); if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; } };
  }, []); // eslint-disable-line
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col" style={{ background: "rgba(0,0,0,0.85)" }}>
      <div className={`flex items-center justify-between px-5 py-3 ${isDark ? "bg-gray-900" : "bg-white"} shadow`}>
        <div className="flex items-center gap-2">
          <Map className={`w-4 h-4 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
          <span className={`font-semibold text-sm ${isDark ? "text-white" : "text-gray-900"}`}>Map View Â· {places.length} places near you</span>
        </div>
        <button onClick={onClose} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${isDark ? "bg-gray-800 text-gray-300 hover:bg-gray-700" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
          <X className="w-4 h-4" /> Close
        </button>
      </div>
      <div ref={mapRef} className="flex-1 w-full" style={{ minHeight: 0 }} />
      <div className={`px-5 py-2 flex items-center gap-4 text-xs ${isDark ? "bg-gray-900 text-gray-400" : "bg-white text-gray-500"}`}>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-purple-600" />You</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-orange-500" />Restaurant</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-yellow-500" />Temple/Historic</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-500" />Park/Nature</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full border-2 border-green-500 bg-transparent" />Liked</div>
      </div>
    </motion.div>
  );
}

// â”€â”€â”€ Liked Drawer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function LikedDrawer({ isDark, onClose, likedPlaces, onRemove }) {
  return (
    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 28, stiffness: 300 }}
      className={`fixed top-0 right-0 h-full w-80 z-50 shadow-2xl flex flex-col ${isDark ? "bg-gray-900 border-l border-gray-800" : "bg-white border-l border-gray-200"}`}>
      <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? "border-gray-800" : "border-gray-100"}`}>
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-green-500 fill-green-500" />
          <h2 className={`font-bold text-sm ${isDark ? "text-white" : "text-gray-900"}`}>Liked Places</h2>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-600"}`}>{likedPlaces.length}</span>
        </div>
        <button onClick={onClose} className={`p-1.5 rounded-lg ${isDark ? "hover:bg-gray-800 text-gray-400" : "hover:bg-gray-100 text-gray-500"}`}><X className="w-4 h-4" /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {likedPlaces.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Heart className={`w-12 h-12 mb-3 ${isDark ? "text-gray-700" : "text-gray-200"}`} />
            <p className={`text-sm font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>No liked places yet</p>
            <p className={`text-xs mt-1 ${isDark ? "text-gray-600" : "text-gray-400"}`}>Tap the heart on any place to save it</p>
          </div>
        ) : likedPlaces.map((place) => {
          const color = genreColor(place.genre);
          return (
            <motion.div key={place.place_id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              className={`rounded-xl p-3 border ${isDark ? "bg-gray-800/60 border-gray-700/50" : "bg-gray-50 border-gray-100"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${isDark ? "text-white" : "text-gray-900"}`}>{place.title}</p>
                  <span className="text-xs px-1.5 py-0.5 rounded-full text-white mt-1 inline-block" style={{ background: color }}>{place.genre}</span>
                </div>
                <button onClick={() => onRemove(place)} className={`p-1 rounded-lg shrink-0 ${isDark ? "hover:bg-gray-700 text-gray-500" : "hover:bg-gray-200 text-gray-400"}`}><X className="w-3 h-3" /></button>
              </div>
              <a href={place.maps_link} target="_blank" rel="noopener noreferrer"
                className="mt-2 flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-fit">
                <ExternalLink className="w-3 h-3" /> Maps
              </a>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// â”€â”€â”€ Toast â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Toast({ toast, onViewLiked }) {
  if (!toast) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.95 }}
      className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-gray-900 text-white text-sm shadow-2xl whitespace-nowrap">
      {toast.icon && <span>{toast.icon}</span>}
      <span>{toast.msg}</span>
      {toast.showView && (
        <button onClick={onViewLiked} className="flex items-center gap-1 text-xs text-green-400 font-semibold hover:text-green-300 ml-1">
          View all <ChevronRight className="w-3 h-3" />
        </button>
      )}
    </motion.div>
  );
}

// â”€â”€â”€ Place Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function PlaceCard({ place, isDark, onFeedback, feedbackGiven }) {
  const color = genreColor(place.genre);
  const [expanded, setExpanded] = useState(false);
  const isLiked = feedbackGiven === "like";
  const isDisliked = feedbackGiven === "dislike";
  const isHidden = feedbackGiven === "not_interested";
  const hasVibeScore = place.vibe_score != null;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: isHidden ? 0.3 : 1, y: 0 }}
      className={`rounded-xl ${isDark ? "bg-gray-800/70" : "bg-white"} shadow-md border ${isDark ? "border-gray-700/50" : "border-gray-100"} flex flex-col`}>
      <div className="h-1 w-full rounded-t-xl shrink-0" style={{ background: color }} />
      <div className="p-4">
        <div className="flex items-start gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <h3 className={`font-semibold text-sm leading-tight ${isDark ? "text-white" : "text-gray-900"}`}>{place.title}</h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-xs px-2 py-0.5 rounded-full font-medium text-white" style={{ background: color }}>{place.genre}</span>
              {place.tags?.cuisine && <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>ðŸ½ {place.tags.cuisine}</span>}
              {place.tags?.opening_hours && <span className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>ðŸ• {place.tags.opening_hours.split(";")[0]}</span>}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {hasVibeScore && <VibeScoreBadge score={place.vibe_score} isDark={isDark} />}
            <button onClick={() => setExpanded(e => !e)} className={`p-1 rounded-lg ${isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-gray-100 text-gray-400"}`}>
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {place.dna_reasons?.length > 0 && (
          <div className={`flex items-start gap-1.5 text-xs mb-2 px-2 py-1.5 rounded-lg ${isDark ? "bg-purple-900/20 border border-purple-700/30" : "bg-purple-50 border border-purple-100"}`}>
            <Zap className={`w-3 h-3 shrink-0 mt-0.5 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
            <span className={isDark ? "text-purple-300" : "text-purple-700"}>
              {place.dna_reasons.join(" + ")} â†’ {place.vibe_score}% match
            </span>
          </div>
        )}

        {!place.dna_reasons?.length && place.why && (
          <div className={`flex items-center gap-1.5 text-xs mb-2 px-2 py-1 rounded-lg ${isDark ? "bg-gray-700/40 text-gray-400" : "bg-gray-50 text-gray-500"}`}>
            <Sparkles className="w-3 h-3 shrink-0" />{place.why}
          </div>
        )}

        <AnimatePresence>
          {expanded && place.description && (
            <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className={`text-xs mb-2 overflow-hidden ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              {place.description}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 mt-3">
          <a href={place.platform_link} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            <ExternalLink className="w-3 h-3" />Maps
          </a>
          {place.website && (
            <a href={place.website} target="_blank" rel="noopener noreferrer"
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${isDark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
              Website
            </a>
          )}
          <div className="flex gap-1 ml-auto">
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => onFeedback(place, isLiked ? "unlike" : "like")} title={isLiked ? "Remove from liked" : "Love it"}
              className={`p-1.5 rounded-lg transition-all ${isLiked ? "bg-green-500 text-white shadow-md" : isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-gray-100 text-gray-400"}`}>
              <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-white" : ""}`} />
            </motion.button>
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => onFeedback(place, "dislike")} title="Not for me"
              className={`p-1.5 rounded-lg transition-colors ${isDisliked ? "bg-red-500 text-white" : isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-gray-100 text-gray-400"}`}>
              <ThumbsDown className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => onFeedback(place, "not_interested")} title="Hide this"
              className={`p-1.5 rounded-lg transition-colors ${isHidden ? "bg-gray-500 text-white" : isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-gray-100 text-gray-400"}`}>
              <EyeOff className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// â”€â”€â”€ Main Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const LOCATION_CACHE_KEY = "explore_last_coords";

export default function VibeMatchPage() {
  const { isDark } = useTheme();
  const [coords, setCoords] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCATION_CACHE_KEY)); } catch { return null; }
  });
  const [places, setPlaces] = useState([]);
  const [tasteDna, setTasteDna] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locError, setLocError] = useState(null);
  const [radius, setRadius] = useState(10000);
  const [activeMood, setActiveMood] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [feedbackMap, setFeedbackMap] = useState({});
  const [toast, setToast] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [likedPlaces, setLikedPlaces] = useState([]);
  const toastTimer = useRef(null);

  useEffect(() => {
    locationAPI.getLikedPlaces().then(data => {
      setLikedPlaces(data.places || []);
      const map = {};
      (data.places || []).forEach(p => { map[p.place_id] = "like"; });
      setFeedbackMap(map);
    }).catch(() => {});
  }, []);

  // On mount: silently refresh GPS. If moved >500m from cache, update and re-fetch.
  useEffect(() => {
    if (!navigator.geolocation) {
      if (coords) fetchPlaces(coords.lat, coords.lng, null, "");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const fresh = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const cached = coords;
        const moved = cached
          ? Math.abs(fresh.lat - cached.lat) > 0.005 || Math.abs(fresh.lng - cached.lng) > 0.005
          : true;
        if (moved) {
          setCoords(fresh);
          localStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(fresh));
          fetchPlaces(fresh.lat, fresh.lng, null, "");
          if (cached) showToast("Location updated", "📍");
        } else {
          fetchPlaces(cached.lat, cached.lng, null, "");
        }
      },
      () => {
        // Permission denied or unavailable — use cache if we have it
        if (coords) fetchPlaces(coords.lat, coords.lng, null, "");
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  }, []); // eslint-disable-line

  useEffect(() => { if (coords) fetchPlaces(coords.lat, coords.lng, activeMood, searchQuery); }, [activeMood, radius, searchQuery]); // eslint-disable-line

  const showToast = useCallback((msg, icon = null, showView = false) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, icon, showView });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchPlaces = async (lat, lng, mood = null, query = null) => {
    setLoading(true); setLocError(null);
    try {
      const data = await locationAPI.getNearbyPlaces(lat, lng, radius, mood, query || null);
      setPlaces(data.recommendations || []);
      if (data.taste_dna) setTasteDna(data.taste_dna);
      if (!(data.recommendations || []).length)
        setLocError("No places found. Try a different mood, search, or larger radius.");
    } catch { setLocError("Could not fetch places. Check your connection."); }
    finally { setLoading(false); }
  };

  const getLocation = () => {
    setLocError(null);
    if (!navigator.geolocation) { setLocError("Geolocation not supported."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        localStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(c));
        fetchPlaces(c.lat, c.lng, activeMood, searchQuery);
      },
      () => setLocError("Location access denied. Please allow it in your browser settings.")
    );
  };

  const handleSearch = (e) => { e.preventDefault(); setSearchQuery(searchInput.trim()); setActiveMood(null); };
  const clearSearch = () => { setSearchInput(""); setSearchQuery(""); };

  const handleFeedback = useCallback(async (place, action) => {
    setFeedbackMap(prev => ({ ...prev, [place.id]: action === "unlike" ? null : action }));
    if (action === "like") {
      setLikedPlaces(prev => [{ place_id: place.id, title: place.title, genre: place.genre, lat: place.lat, lng: place.lng, maps_link: place.platform_link, saved_at: new Date().toISOString() }, ...prev.filter(p => p.place_id !== place.id)]);
      showToast("Added to your liked places", "â¤ï¸", true);
    } else if (action === "unlike") {
      setLikedPlaces(prev => prev.filter(p => p.place_id !== place.id));
      showToast("Removed from liked places", "ðŸ’”");
    } else if (action === "dislike") {
      showToast("Got it â€” won't suggest similar", "ðŸ‘Ž");
    } else if (action === "not_interested") {
      showToast("Hidden from this session", "ðŸ™ˆ");
    }
    try { await locationAPI.submitPlaceFeedback({ place_id: place.id, place_title: place.title, place_genre: place.genre, action, lat: place.lat, lng: place.lng }); } catch {}
  }, [showToast]);

  const handleRemoveLiked = useCallback(async (place) => {
    setLikedPlaces(prev => prev.filter(p => p.place_id !== place.place_id));
    setFeedbackMap(prev => ({ ...prev, [place.place_id]: null }));
    showToast("Removed from liked places", "ðŸ’”");
    try { await locationAPI.submitPlaceFeedback({ place_id: place.place_id, place_title: place.title, place_genre: place.genre, action: "unlike", lat: place.lat, lng: place.lng }); } catch {}
  }, [showToast]);

  const visiblePlaces = places.filter(p => feedbackMap[p.id] !== "not_interested");
  const dnaMatchCount = visiblePlaces.filter(p => p.vibe_score >= 80).length;

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <AnimatePresence>
        {showMap && coords && <MapModal isDark={isDark} coords={coords} places={visiblePlaces} feedbackMap={feedbackMap} onClose={() => setShowMap(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showDrawer && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-40" onClick={() => setShowDrawer(false)} />
            <LikedDrawer isDark={isDark} onClose={() => setShowDrawer(false)} likedPlaces={likedPlaces} onRemove={handleRemoveLiked} />
          </>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && <Toast toast={toast} onViewLiked={() => { setShowDrawer(true); setToast(null); }} />}
      </AnimatePresence>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between mb-5 gap-3">
        <div>
          <h1 className={`text-3xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>Explore Nearby</h1>
          <p className={`text-sm mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            Scored by your Taste DNA â€” movies, music &amp; books combined
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {coords && (
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowMap(true)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}>
              <Map className="w-4 h-4 text-blue-500" />View Map
            </motion.button>
          )}
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowDrawer(true)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}>
            <BookmarkCheck className="w-4 h-4 text-green-500" />Liked
            {likedPlaces.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-green-500 text-white text-xs flex items-center justify-center font-bold">
                {likedPlaces.length > 9 ? "9+" : likedPlaces.length}
              </span>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Taste DNA Banner â€” only when we have data */}
      {coords && tasteDna && <TasteDNABanner isDark={isDark} tasteDna={tasteDna} />}

      {/* Search bar */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border ${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-300"} shadow-sm`}>
          <Search className="w-4 h-4 shrink-0 text-gray-400" />
          <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)}
            placeholder='Try "religious places", "good food", "chill cafe", "historic monuments"...'
            className={`flex-1 bg-transparent text-sm outline-none ${isDark ? "text-white placeholder-gray-500" : "text-gray-900 placeholder-gray-400"}`} />
          {searchInput && <button type="button" onClick={clearSearch}><X className="w-4 h-4 text-gray-400" /></button>}
          <button type="submit" className="px-3 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-medium">Search</button>
        </div>
      </form>

      {/* Controls row */}
      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <motion.button whileTap={{ scale: 0.95 }} onClick={getLocation}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium shadow">
          <Navigation className="w-4 h-4" />{coords ? "Update Location" : "Use My Location"}
        </motion.button>
        {coords && (
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => fetchPlaces(coords.lat, coords.lng, activeMood, searchQuery)} disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border ${isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />Refresh
          </motion.button>
        )}
        <select value={radius} onChange={e => setRadius(Number(e.target.value))}
          className={`px-3 py-2 rounded-xl text-sm border ${isDark ? "bg-gray-800 border-gray-700 text-gray-300" : "bg-white border-gray-300 text-gray-700"}`}>
          <option value={2000}>2 km</option>
          <option value={5000}>5 km</option>
          <option value={10000}>10 km</option>
          <option value={20000}>20 km</option>
        </select>
      </div>

      {/* Mood pills â€” hidden when searching */}
      {!searchQuery && (
        <div className="flex gap-2 mb-5 flex-wrap">
          <button onClick={() => setActiveMood(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${!activeMood ? (isDark ? "bg-gray-700 text-white border-gray-600" : "bg-gray-200 text-gray-900 border-gray-300") : (isDark ? "border-gray-700 text-gray-400" : "border-gray-300 text-gray-500")}`}>
            All vibes
          </button>
          {MOODS.map(m => (
            <motion.button key={m.id} whileTap={{ scale: 0.95 }} onClick={() => setActiveMood(activeMood === m.id ? null : m.id)} title={m.desc}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${activeMood === m.id ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white border-transparent shadow" : isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
              <span>{m.emoji}</span>{m.label}
            </motion.button>
          ))}
        </div>
      )}

      {searchQuery && (
        <div className={`flex items-center gap-2 mb-4 text-sm ${isDark ? "text-purple-300" : "text-purple-700"}`}>
          <Search className="w-4 h-4" />
          Results for "<span className="font-semibold">{searchQuery}</span>"
          <button onClick={clearSearch} className="ml-1 underline text-xs opacity-70">clear</button>
        </div>
      )}

      {locError && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className={`flex items-center gap-2 p-3 rounded-xl mb-4 text-sm ${isDark ? "bg-red-900/20 text-red-400" : "bg-red-50 text-red-600"}`}>
          <AlertCircle className="w-4 h-4 shrink-0" />{locError}
        </motion.div>
      )}

      {/* No location yet */}
      {!coords ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className={`flex flex-col items-center justify-center py-24 rounded-2xl ${isDark ? "bg-gray-800/40" : "bg-white"} shadow`}>
          <MapPin className={`w-16 h-16 mb-4 ${isDark ? "text-gray-600" : "text-gray-300"}`} />
          <h2 className={`text-xl font-semibold mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Share your location once</h2>
          <p className={`text-sm mb-1 text-center max-w-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>We remember it â€” no re-clicking every visit.</p>
          <p className={`text-xs mb-6 text-center max-w-xs ${isDark ? "text-gray-600" : "text-gray-400"}`}>
            Places are scored by your Taste DNA â€” movies, music &amp; books taste mapped to the real world.
          </p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={getLocation}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium shadow-lg">
            <Navigation className="w-4 h-4" />Use My Location
          </motion.button>
        </motion.div>
      ) : (
        <div>
          {/* Stats bar */}
          <div className="flex items-center gap-3 mb-4 px-1 flex-wrap">
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              {loading ? "Finding places..." : `${visiblePlaces.length} places found`}
            </p>
            {dnaMatchCount > 0 && !loading && (
              <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${isDark ? "bg-green-900/30 text-green-400" : "bg-green-50 text-green-600"}`}>
                <Zap className="w-3 h-3" />{dnaMatchCount} strong DNA match{dnaMatchCount > 1 ? "es" : ""}
              </span>
            )}
            {activeMood && (
              <span className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                {MOODS.find(m => m.id === activeMood)?.emoji} {activeMood} mode
              </span>
            )}
            {coords && <span className={`text-xs ${isDark ? "text-gray-600" : "text-gray-400"}`}>ðŸ“ {coords.lat.toFixed(3)}, {coords.lng.toFixed(3)}</span>}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`h-44 rounded-xl animate-pulse ${isDark ? "bg-gray-800" : "bg-gray-200"}`} />
              ))}
            </div>
          ) : visiblePlaces.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visiblePlaces.map(place => (
                <PlaceCard key={place.id} place={place} isDark={isDark} onFeedback={handleFeedback} feedbackGiven={feedbackMap[place.id]} />
              ))}
            </div>
          ) : (
            <div className={`text-center py-20 rounded-2xl ${isDark ? "bg-gray-800/40" : "bg-white"}`}>
              <MapPin className={`w-12 h-12 mx-auto mb-3 ${isDark ? "text-gray-600" : "text-gray-300"}`} />
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>No places found. Try a different mood or increase the radius.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
