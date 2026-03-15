import { useState, useEffect, useContext, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthContext } from "../context/AuthContext";
import {
  MapPin, Navigation, Search, Heart, X, Star,
  ExternalLink, RefreshCw, ChevronDown, ChevronUp,
  Sparkles, Clock, ArrowRight, Compass, Music, Film,
  BookOpen, Zap, Coffee, TreePine, Waves, Brain,
  Route, List, TrendingUp, CheckCircle, Trash2,
  MessageSquare, Users, ThumbsUp, Meh, ThumbsDown, Map
} from "lucide-react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default marker icons (broken with bundlers)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const API = "http://localhost:5000/api";

// ── Toast system ─────────────────────────────────────────────────────────────

// ── Map helpers ──────────────────────────────────────────────────────────────

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng], map.getZoom()); }, [lat, lng]);
  return null;
}

// Custom colored marker for vibe score
function vibeIcon(score) {
  const color = score >= 80 ? "#ef4444" : score >= 60 ? "#f97316" : "#6b7280";
  return L.divIcon({
    className: "",
    html: `<div style="
      width:28px;height:28px;border-radius:50% 50% 50% 0;
      background:${color};border:2px solid white;
      transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.5);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  });
}

function MapView({ places, userLocation, onPlaceClick }) {
  const [showMap, setShowMap] = useState(true);

  if (!userLocation) return null;

  return (
    <div className="mb-5 rounded-2xl overflow-hidden border border-zinc-800">
      {/* Map header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Map className="w-4 h-4 text-red-400" />
          <span className="text-sm font-bold text-white">Live Map</span>
          <span className="text-xs text-zinc-500">{places.length} places pinned</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> High vibe
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block ml-1" /> Medium
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-500 inline-block ml-1" /> Low
          </div>
          <button onClick={() => setShowMap(v => !v)}
            className="text-xs text-zinc-500 hover:text-white transition-colors flex items-center gap-1">
            {showMap ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showMap ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      {showMap && (
        <div style={{ height: "340px" }}>
          <MapContainer
            center={[userLocation.lat, userLocation.lng]}
            zoom={13}
            style={{ height: "100%", width: "100%", background: "#1a1a1a" }}
            zoomControl={true}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            />
            <RecenterMap lat={userLocation.lat} lng={userLocation.lng} />

            {/* User location marker */}
            <Marker
              position={[userLocation.lat, userLocation.lng]}
              icon={L.divIcon({
                className: "",
                html: `<div style="
                  width:16px;height:16px;border-radius:50%;
                  background:#3b82f6;border:3px solid white;
                  box-shadow:0 0 0 4px rgba(59,130,246,0.3);
                "></div>`,
                iconSize: [16, 16],
                iconAnchor: [8, 8],
              })}
            >
              <Popup>
                <div style={{ color: "#000", fontWeight: "bold", fontSize: "12px" }}>📍 You are here</div>
              </Popup>
            </Marker>

            {/* Place markers */}
            {places.map((place, i) => {
              if (!place.lat || !place.lng) return null;
              return (
                <Marker
                  key={place.id || i}
                  position={[place.lat, place.lng]}
                  icon={vibeIcon(place.vibe_score || 50)}
                  eventHandlers={{ click: () => onPlaceClick && onPlaceClick(place) }}
                >
                  <Popup>
                    <div style={{ minWidth: "160px" }}>
                      <p style={{ fontWeight: "bold", fontSize: "13px", marginBottom: "4px" }}>{place.title}</p>
                      <p style={{ fontSize: "11px", color: "#666", marginBottom: "4px", textTransform: "capitalize" }}>{place.genre}</p>
                      {place.vibe_score && (
                        <p style={{ fontSize: "11px", color: "#ef4444", fontWeight: "bold" }}>
                          ✦ {place.vibe_score}% vibe match
                        </p>
                      )}
                      {place.platform_link && (
                        <a href={place.platform_link} target="_blank" rel="noopener noreferrer"
                          style={{ fontSize: "11px", color: "#3b82f6", display: "block", marginTop: "4px" }}>
                          Open in Maps →
                        </a>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      )}
    </div>
  );
}

function Toast({ toasts }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-semibold pointer-events-auto ${
              t.type === "success"
                ? "bg-zinc-900 border-green-500/40 text-white"
                : "bg-zinc-900 border-red-500/40 text-white"
            }`}
          >
            {t.type === "success"
              ? <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
              : <X className="w-4 h-4 text-red-400 shrink-0" />
            }
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };
  return { toasts, show };
}

// ── Review Modal ──────────────────────────────────────────────────────────────
const VIBE_REACTIONS = [
  { id: "matched", emoji: "🔥", label: "Matched perfectly", color: "border-green-500/60 bg-green-500/10 text-green-400" },
  { id: "okay",    emoji: "😐", label: "It was okay",       color: "border-yellow-500/60 bg-yellow-500/10 text-yellow-400" },
  { id: "missed",  emoji: "💀", label: "Didn't match",      color: "border-red-500/60 bg-red-500/10 text-red-400" },
];

function ReviewModal({ place, onClose, onSubmit }) {
  const [reaction, setReaction] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reaction) return;
    setSubmitting(true);
    try {
      await onSubmit({ place, reaction, note: note.trim() });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: "spring", damping: 25 }}
          className="w-full max-w-sm bg-zinc-900 border border-zinc-700 rounded-2xl p-5 shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-0.5">You visited</p>
              <h3 className="text-white font-bold text-base leading-tight">{place.title}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">{place.genre}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Question */}
          <p className="text-sm font-semibold text-zinc-300 mb-3">Did it match your vibe?</p>

          {/* Reaction buttons */}
          <div className="flex flex-col gap-2 mb-4">
            {VIBE_REACTIONS.map(r => (
              <button
                key={r.id}
                onClick={() => setReaction(r.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left ${
                  reaction === r.id ? r.color : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-500"
                }`}
              >
                <span className="text-xl">{r.emoji}</span>
                <span className="text-sm font-semibold">{r.label}</span>
                {reaction === r.id && <CheckCircle className="w-4 h-4 ml-auto" />}
              </button>
            ))}
          </div>

          {/* Optional note */}
          <div className="mb-4">
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              maxLength={100}
              placeholder="One line about it… (optional)"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-red-500 transition-colors"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!reaction || submitting}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm transition-colors"
          >
            {submitting ? "Saving…" : "Submit review"}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Community Vibe Score badge ────────────────────────────────────────────────
function CommunityScore({ stats }) {
  if (!stats || stats.total === 0) return null;
  const score = stats.community_vibe_score;
  const color = score >= 70 ? "text-green-400 border-green-500/30" : score >= 40 ? "text-yellow-400 border-yellow-500/30" : "text-red-400 border-red-500/30";

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border bg-zinc-800/80 ${color}`}>
      <Users className="w-3 h-3" />
      <span className="text-xs font-bold">{score}%</span>
      <span className="text-xs text-zinc-500">({stats.total})</span>
    </div>
  );
}

const MOODS = [
  { id: "hype",     label: "Hype",     emoji: "🔥", desc: "Bars, clubs, adventure" },
  { id: "chill",    label: "Chill",    emoji: "😌", desc: "Cafes, parks, beaches" },
  { id: "inspired", label: "Inspired", emoji: "✨", desc: "Museums, galleries, temples" },
  { id: "slow",     label: "Slow day", emoji: "🌙", desc: "Nature, lakes, quiet spots" },
];

const RADIUS_OPTIONS = [
  { label: "2 km",  value: 2000 },
  { label: "5 km",  value: 5000 },
  { label: "10 km", value: 10000 },
  { label: "25 km", value: 25000 },
];

const DURATION_OPTIONS = [
  { label: "1 hr",     value: 1 },
  { label: "2 hrs",    value: 2 },
  { label: "3 hrs",    value: 3 },
  { label: "Half day", value: 5 },
];

// Genre → icon + color
const GENRE_META = {
  thriller:    { Icon: Film,     color: "text-purple-400" },
  horror:      { Icon: Film,     color: "text-red-400" },
  mystery:     { Icon: Film,     color: "text-indigo-400" },
  crime:       { Icon: Film,     color: "text-orange-400" },
  documentary: { Icon: BookOpen, color: "text-blue-400" },
  biography:   { Icon: BookOpen, color: "text-cyan-400" },
  adventure:   { Icon: Zap,      color: "text-yellow-400" },
  action:      { Icon: Zap,      color: "text-orange-400" },
  romance:     { Icon: Heart,    color: "text-pink-400" },
  jazz:        { Icon: Music,    color: "text-amber-400" },
  classical:   { Icon: Music,    color: "text-violet-400" },
  rock:        { Icon: Music,    color: "text-red-400" },
  pop:         { Icon: Music,    color: "text-pink-400" },
  "lo-fi":     { Icon: Music,    color: "text-blue-400" },
  ambient:     { Icon: Waves,    color: "text-teal-400" },
  folk:        { Icon: Music,    color: "text-green-400" },
  indie:       { Icon: Music,    color: "text-purple-400" },
  comedy:      { Icon: Film,     color: "text-yellow-400" },
  drama:       { Icon: Film,     color: "text-blue-400" },
  cafe:        { Icon: Coffee,   color: "text-amber-400" },
  park:        { Icon: TreePine, color: "text-green-400" },
  beach:       { Icon: Waves,    color: "text-cyan-400" },
  nature:      { Icon: TreePine, color: "text-green-400" },
  fiction:     { Icon: BookOpen, color: "text-purple-400" },
  poetry:      { Icon: BookOpen, color: "text-pink-400" },
};

function getGenreMeta(genre) {
  const key = (genre || "").toLowerCase();
  for (const [k, meta] of Object.entries(GENRE_META)) {
    if (key.includes(k)) return meta;
  }
  return { Icon: Compass, color: "text-zinc-400" };
}

// ── Taste DNA Sidebar Panel ──────────────────────────────────────────────────
// This is the "AI knows you" panel — shows cross-domain taste connections
function TasteDNAPanel({ tasteDNA, activeMood, onMoodChange, radius, onRadiusChange, durationHours, onDurationChange, mode }) {
  if (!tasteDNA) return null;
  const topGenres = tasteDNA.top_genres || [];

  return (
    <div className="flex flex-col gap-4">
      {/* Explorer type */}
      <div className="rounded-xl bg-gradient-to-br from-red-600/20 to-zinc-900 border border-red-500/20 p-4">
        <div className="flex items-center gap-2 mb-1">
          <Brain className="w-4 h-4 text-red-400" />
          <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Your Taste DNA</span>
        </div>
        <p className="text-white font-bold text-base">{tasteDNA.explorer_type}</p>
        <p className="text-zinc-500 text-xs mt-1">
          Your cross-domain taste shapes every recommendation below
        </p>
      </div>

      {/* Top genres with bars */}
      {topGenres.length > 0 && (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">What drives your picks</p>
          <div className="flex flex-col gap-2.5">
            {topGenres.slice(0, 5).map((g, i) => {
              const { Icon, color } = getGenreMeta(g.genre);
              const pct = Math.round((g.weight || 0) * 100);
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${color}`} />
                      <span className="text-xs text-zinc-300 font-medium capitalize">{g.genre}</span>
                    </div>
                    <span className="text-xs text-zinc-500">{pct}%</span>
                  </div>
                  <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mood selector */}
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
        <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Current Mood</p>
        <div className="grid grid-cols-2 gap-2">
          {MOODS.map(m => (
            <button
              key={m.id}
              onClick={() => onMoodChange(m.id)}
              className={`flex flex-col items-start p-2.5 rounded-lg border text-left transition-all ${
                activeMood === m.id
                  ? "bg-red-600/20 border-red-500/50 text-white"
                  : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-500"
              }`}
            >
              <span className="text-lg mb-0.5">{m.emoji}</span>
              <span className="text-xs font-bold">{m.label}</span>
              <span className="text-xs text-zinc-500 leading-tight">{m.desc}</span>
            </button>
          ))}
        </div>
        {activeMood && (
          <button onClick={() => onMoodChange(null)} className="mt-2 text-xs text-zinc-600 hover:text-zinc-400 flex items-center gap-1">
            <X className="w-3 h-3" /> Clear mood
          </button>
        )}
      </div>

      {/* Radius */}
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
        <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Search Radius</p>
        <div className="flex gap-2 flex-wrap">
          {RADIUS_OPTIONS.map(r => (
            <button
              key={r.value}
              onClick={() => onRadiusChange(r.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                radius === r.value ? "bg-white text-black border-white" : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Duration (plan mode only) */}
      {mode === "plan" && (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Time Available</p>
          <div className="flex gap-2 flex-wrap">
            {DURATION_OPTIONS.map(d => (
              <button
                key={d.value}
                onClick={() => onDurationChange(d.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  durationHours === d.value ? "bg-red-600 border-red-600 text-white" : "border-zinc-700 text-zinc-400 hover:border-red-500 hover:text-white"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Favourites Panel ─────────────────────────────────────────────────────────
function FavouritesPanel({ likedPlaces, allPlaces, onUnlike }) {
  const liked = allPlaces.filter(p => likedPlaces.has(p.id));
  if (liked.length === 0) return null;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center gap-2">
        <Heart className="w-4 h-4 text-red-400 fill-current" />
        <span className="text-xs font-bold text-white uppercase tracking-wider">Favourite Places</span>
        <span className="ml-auto text-xs text-zinc-500">{liked.length}</span>
      </div>
      <div className="divide-y divide-zinc-800">
        {liked.map(place => (
          <div key={place.id} className="flex items-center gap-3 px-4 py-3">
            <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{place.title}</p>
              <p className="text-xs text-zinc-500">{place.genre}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={place.platform_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                Maps
              </a>
              <button
                onClick={() => onUnlike(place)}
                className="p-1 rounded text-zinc-600 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Itinerary Stop Card ──────────────────────────────────────────────────────
function StopCard({ stop, index, isLast }) {
  const [expanded, setExpanded] = useState(index === 0);
  const { Icon, color } = getGenreMeta(stop.genre);
  const scoreColor = stop.vibe_score >= 80 ? "text-green-400" : stop.vibe_score >= 60 ? "text-yellow-400" : "text-zinc-400";

  return (
    <div className="relative">
      {!isLast && (
        <div
          className="absolute left-5 top-full z-10"
          style={{ width: "2px", height: "20px", background: "linear-gradient(to bottom, rgba(239,68,68,0.5), transparent)" }}
        />
      )}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.12 }}
        className="rounded-xl bg-zinc-800/60 border border-zinc-700 hover:border-red-500/30 transition-all overflow-hidden"
      >
        <div className="p-4 cursor-pointer" onClick={() => setExpanded(v => !v)}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center shrink-0 font-black text-white text-sm">
              {stop.order}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className={`flex items-center gap-1 text-xs font-semibold ${color}`}>
                  <Icon className="w-3 h-3" /> {stop.genre}
                </span>
                <span className={`flex items-center gap-1 text-xs font-bold ${scoreColor}`}>
                  <Star className="w-3 h-3 fill-current" /> {stop.vibe_score}%
                </span>
                <span className="text-xs text-zinc-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {stop.duration_mins} min
                </span>
              </div>
              <h3 className="font-bold text-white text-sm leading-tight">{stop.title}</h3>
              {!expanded && (
                <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{stop.personal_reason}</p>
              )}
            </div>
            <div className="shrink-0 text-zinc-600 mt-1">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-t border-zinc-700 px-4 pb-4 pt-3"
            >
              <p className="text-sm text-zinc-300 mb-3 leading-relaxed">{stop.personal_reason}</p>
              <a
                href={stop.maps_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors"
              >
                <MapPin className="w-4 h-4" /> Open in Maps
              </a>
            </motion.div>
          )}
        </AnimatePresence>

        {!isLast && stop.transition && (
          <div className="px-4 pb-3 flex items-center gap-2 text-xs text-zinc-600">
            <ArrowRight className="w-3 h-3" /> {stop.transition}
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ── Itinerary Result Panel ───────────────────────────────────────────────────
function ItineraryResult({ itinerary, explorerType, topGenres, mood, onRegenerate, loading }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full"
        />
        <p className="text-zinc-300 text-sm font-semibold">Crafting your personal escape…</p>
        <p className="text-zinc-600 text-xs">Reading your taste DNA · Scoring nearby places · Building your story</p>
      </div>
    );
  }

  if (!itinerary) return null;
  const stops = itinerary.stops || [];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      {/* Narrative header */}
      <div className="rounded-xl bg-gradient-to-br from-red-600/15 to-zinc-900 border border-red-500/25 p-5 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-red-400" />
          <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Your Escape</span>
          <span className="text-xs text-zinc-600 ml-auto flex items-center gap-1">
            <Clock className="w-3 h-3" /> {itinerary.total_hours}h
          </span>
        </div>
        <p className="text-white font-bold text-base leading-snug mb-3">
          {itinerary.narrative}
        </p>
        {/* DNA connection tags */}
        {topGenres && topGenres.length > 0 && (
          <div className="flex gap-1.5 flex-wrap">
            {topGenres.slice(0, 4).map((g, i) => {
              const { Icon, color } = getGenreMeta(g);
              return (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 flex items-center gap-1">
                  <Icon className={`w-3 h-3 ${color}`} /> {g}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Stops */}
      <div className="flex flex-col gap-5 mb-4">
        {stops.map((stop, i) => (
          <StopCard key={i} stop={stop} index={i} isLast={i === stops.length - 1} />
        ))}
      </div>

      <button
        onClick={onRegenerate}
        className="flex items-center gap-2 text-xs text-zinc-500 hover:text-white transition-colors"
      >
        <RefreshCw className="w-3.5 h-3.5" /> Generate a different escape
      </button>
    </motion.div>
  );
}

// ── Place Card ───────────────────────────────────────────────────────────────
function PlaceCard({ place, onLike, onDislike, liked, onReview, communityStats }) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  // vibe_score from backend; if 0 or missing, show genre icon instead of a broken circle
  const rawScore = place.vibe_score ?? Math.round((place.score || 0) * 100);
  const score = rawScore > 0 ? rawScore : null;
  const scoreColor = score >= 80 ? "text-green-400" : score >= 60 ? "text-yellow-400" : "text-zinc-400";
  const { Icon, color } = getGenreMeta(place.genre);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition-all overflow-hidden"
    >
      {/* Place image */}
      {place.image_url && !imgError && (
        <div className="relative h-36 overflow-hidden bg-zinc-800">
          {/* Shimmer skeleton while loading */}
          {!imgLoaded && (
            <div className="absolute inset-0 bg-zinc-800 animate-pulse" />
          )}
          <img
            src={place.image_url}
            alt={place.title}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
          />
          {/* Genre badge over image */}
          <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm">
            <Icon className={`w-3 h-3 ${color}`} />
            <span className={`text-xs font-semibold ${color}`}>{place.genre}</span>
          </div>
          {/* Score badge over image */}
          {score !== null && (
            <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-xs font-black ${scoreColor}`}>
              {score}%
            </div>
          )}
          {/* Like button over image */}
          <button
            onClick={e => { e.stopPropagation(); liked ? onDislike(place) : onLike(place); }}
            className={`absolute top-2 left-2 p-1.5 rounded-full transition-all ${liked ? "bg-red-600 text-white" : "bg-black/60 backdrop-blur-sm text-zinc-300 hover:text-red-400"}`}
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
          </button>
        </div>
      )}

      <div className="p-4 cursor-pointer" onClick={() => setExpanded(v => !v)}>
        <div className="flex items-start gap-3">
          {/* Score circle — only when no image and score exists */}
          {(!place.image_url || imgError) && (
            score !== null ? (
              <div className={`w-11 h-11 rounded-full border-2 flex flex-col items-center justify-center shrink-0 ${
                score >= 80 ? "border-green-500/50 bg-green-500/10" : score >= 60 ? "border-yellow-500/50 bg-yellow-500/10" : "border-zinc-700 bg-zinc-800"
              }`}>
                <span className={`text-xs font-black leading-none ${scoreColor}`}>{score}</span>
                <span className="text-zinc-600 text-xs leading-none">%</span>
              </div>
            ) : (
              <div className="w-11 h-11 rounded-full border-2 border-zinc-700 bg-zinc-800 flex items-center justify-center shrink-0">
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
            )
          )}

          <div className="flex-1 min-w-0">
            {/* Genre label — hide if image already shows it */}
            {(!place.image_url || imgError) && (
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className={`w-3.5 h-3.5 ${color}`} />
                <span className={`text-xs font-semibold ${color}`}>{place.genre}</span>
              </div>
            )}
            <h3 className="font-bold text-sm text-white leading-tight">{place.title}</h3>
            {/* Distance + community score row */}
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              {place.distance_m != null && (
                <span className="text-xs text-zinc-600">
                  {place.distance_m < 1000
                    ? `${place.distance_m}m away`
                    : `${(place.distance_m / 1000).toFixed(1)}km away`}
                </span>
              )}
              <CommunityScore stats={communityStats} />
            </div>

            {/* DNA reasons — the actual differentiator, shown prominently */}
            {place.dna_reasons && place.dna_reasons.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {place.dna_reasons.map((r, i) => (
                  <span key={i} className="text-xs px-1.5 py-0.5 rounded bg-red-600/10 border border-red-500/20 text-red-400">
                    {r}
                  </span>
                ))}
              </div>
            )}
            {(!place.dna_reasons || place.dna_reasons.length === 0) && (
              <p className="text-xs mt-1 text-zinc-500">{place.why}</p>
            )}
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            {/* Like button — only in body when no image (image has its own like button) */}
            {(!place.image_url || imgError) && (
              <button
                onClick={e => { e.stopPropagation(); liked ? onDislike(place) : onLike(place); }}
                className={`p-2 rounded-full transition-all ${liked ? "bg-red-600 text-white" : "bg-zinc-800 text-zinc-400 hover:bg-red-600/20 hover:text-red-400"}`}
              >
                <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
              </button>
            )}
            {expanded ? <ChevronUp className="w-4 h-4 text-zinc-600" /> : <ChevronDown className="w-4 h-4 text-zinc-600" />}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-zinc-800 px-4 pb-4 pt-3"
          >
            <p className="text-sm text-zinc-400 mb-3">{place.description}</p>
            {Object.keys(place.tags || {}).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {Object.entries(place.tags).map(([k, v]) => (
                  <span key={k} className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
                    {k}: {v}
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <a href={place.platform_link} target="_blank" rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors">
                <MapPin className="w-4 h-4" /> Directions
              </a>
              {place.website && (
                <a href={place.website} target="_blank" rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm transition-colors flex items-center gap-1">
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <button
                onClick={e => { e.stopPropagation(); onReview(place); }}
                className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-sm transition-colors flex items-center gap-1.5 font-semibold"
              >
                <MessageSquare className="w-4 h-4" /> I visited
              </button>
            </div>

            {/* Community notes */}
            {communityStats?.notes?.length > 0 && (
              <div className="mt-3 flex flex-col gap-1.5">
                <p className="text-xs text-zinc-500 font-semibold flex items-center gap-1">
                  <Users className="w-3 h-3" /> What others said
                </p>
                {communityStats.notes.map((note, i) => (
                  <p key={i} className="text-xs text-zinc-400 italic">"{note}"</p>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function TravelPage() {
  const token = localStorage.getItem("token");
  const { toasts, show: showToast } = useToast();

  // Review modal state
  const [reviewPlace, setReviewPlace] = useState(null);
  const [communityStats, setCommunityStats] = useState({});

  const [location, setLocation]               = useState(null);
  const [locationError, setLocationError]     = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [cityName, setCityName]               = useState("");

  const [places, setPlaces]           = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);
  const [likedPlaces, setLikedPlaces] = useState(new Set());
  const [tasteDNA, setTasteDNA]       = useState(null);

  const [itinerary, setItinerary]               = useState(null);
  const [itineraryLoading, setItineraryLoading] = useState(false);
  const [itineraryError, setItineraryError]     = useState(null);
  const [itineraryMeta, setItineraryMeta]       = useState(null);
  const [durationHours, setDurationHours]       = useState(3);

  const [mode, setMode]               = useState("explore");
  const [activeMood, setActiveMood]   = useState(() => localStorage.getItem("travelMood") || null);
  const [radius, setRadius]           = useState(10000);
  const [searchQuery, setSearchQuery] = useState("");

  const topRef = useRef(null);

  const getCityName = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await res.json();
      setCityName(data.address?.city || data.address?.town || data.address?.village || data.address?.county || "");
    } catch { setCityName(""); }
  };

  const requestLocation = () => {
    setGettingLocation(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        localStorage.setItem("lastLocation", JSON.stringify(coords));
        setGettingLocation(false);
        getCityName(coords.lat, coords.lng);
      },
      () => {
        setLocationError("Location access denied. Please enable location in your browser.");
        setGettingLocation(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    const saved = localStorage.getItem("lastLocation");
    if (saved) {
      try { const c = JSON.parse(saved); setLocation(c); getCityName(c.lat, c.lng); } catch {}
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (location && mode === "explore") loadPlaces(); }, [location, activeMood, radius]);

  const loadPlaces = async (query = null) => {
    if (!location) return;
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams({ lat: location.lat, lng: location.lng, radius });
      if (activeMood) params.append("mood", activeMood);
      if (query)      params.append("query", query);
      const res = await axios.get(`${API}/recommendations/travel/nearby?${params}`,
        { headers: { Authorization: `Bearer ${token}` } });
      setPlaces(res.data.recommendations || []);
      if (res.data.taste_dna) setTasteDNA(res.data.taste_dna);

      // Fetch community stats for all returned places
      const ids = (res.data.recommendations || []).map(p => p.id).filter(Boolean);
      if (ids.length > 0) {
        try {
          const statsRes = await axios.get(
            `${API}/recommendations/travel/stats?place_ids=${ids.join(",")}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setCommunityStats(statsRes.data || {});
        } catch { /* stats are optional */ }
      }
    } catch {
      setError("Could not load places. Make sure the backend is running.");
    } finally { setLoading(false); }
  };

  const planMyEscape = async () => {
    if (!location) return;
    setItineraryLoading(true); setItineraryError(null); setItinerary(null);
    try {
      const res = await axios.post(
        `${API}/recommendations/travel/itinerary`,
        { lat: location.lat, lng: location.lng, radius, mood: activeMood, duration_hours: durationHours },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setItinerary(res.data.itinerary);
      setItineraryMeta({ explorerType: res.data.explorer_type, topGenres: res.data.top_genres });
      if (res.data.taste_dna) setTasteDNA(res.data.taste_dna);
    } catch (e) {
      setItineraryError(e.response?.data?.detail || "Could not generate itinerary. Try again.");
    } finally { setItineraryLoading(false); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || !location) return;
    loadPlaces(searchQuery.trim());
    setSearchQuery("");
  };

  const handleMoodChange = (id) => {
    const next = activeMood === id ? null : id;
    setActiveMood(next);
    localStorage.setItem("travelMood", next || "");
  };

  const handleLike = async (place) => {
    setLikedPlaces(prev => new Set([...prev, place.id]));
    showToast(`❤️ ${place.title} added to favourites`);
    try {
      await axios.post(`${API}/recommendations/travel/feedback`,
        { place_id: place.id, place_title: place.title, place_genre: place.genre, action: "like", lat: place.lat, lng: place.lng },
        { headers: { Authorization: `Bearer ${token}` } });
    } catch {}
  };

  const handleDislike = async (place) => {
    setLikedPlaces(prev => { const s = new Set(prev); s.delete(place.id); return s; });
    showToast(`Removed from favourites`, "error");
    try {
      await axios.post(`${API}/recommendations/travel/feedback`,
        { place_id: place.id, place_title: place.title, place_genre: place.genre, action: "unlike", lat: place.lat, lng: place.lng },
        { headers: { Authorization: `Bearer ${token}` } });
    } catch {}
  };

  const handleReviewSubmit = async ({ place, reaction, note }) => {
    try {
      const res = await axios.post(
        `${API}/recommendations/travel/review`,
        {
          place_id: place.id,
          place_title: place.title,
          place_genre: place.genre,
          vibe_reaction: reaction,
          note,
          lat: place.lat,
          lng: place.lng,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.community_vibe_score !== undefined) {
        setCommunityStats(prev => ({
          ...prev,
          [place.id]: {
            community_vibe_score: res.data.community_vibe_score,
            total: res.data.total_reviews,
          }
        }));
      }
      const labels = { matched: "🔥 Vibe matched!", okay: "😐 Noted!", missed: "💀 We'll improve your picks" };
      showToast(labels[reaction] || "Review saved");
    } catch (e) {
      console.error("Review error:", e.response?.data || e.message);
      showToast("Could not save review — " + (e.response?.data?.detail || "try again"), "error");
    }
  };

  const switchToplan = () => {
    setMode("plan");
    if (!itinerary && !itineraryLoading) planMyEscape();
  };

  const activeMoodData = MOODS.find(m => m.id === activeMood);

  // ── No location screen ───────────────────────────────────────────────────
  if (!location && !gettingLocation) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex flex-col items-center justify-center px-4 text-center gap-6">
        <div className="w-24 h-24 rounded-3xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
          <MapPin className="w-12 h-12 text-zinc-600" />
        </div>
        <div>
          <h1 className="text-3xl font-black mb-2">Spontaneous <span className="text-red-500">Escapes</span></h1>
          <p className="text-zinc-400 text-sm max-w-sm">
            Share your location and we&apos;ll score every nearby place against your taste DNA — not just what&apos;s popular.
          </p>
        </div>
        {locationError && <p className="text-red-400 text-sm">{locationError}</p>}
        <button
          onClick={requestLocation}
          className="flex items-center gap-2 px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors text-base"
        >
          <Navigation className="w-5 h-5" /> Find places near me
        </button>
        <p className="text-zinc-600 text-xs">Your location is never stored on our servers</p>
      </div>
    );
  }

  if (gettingLocation) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex flex-col items-center justify-center gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full" />
        <p className="text-zinc-400 text-sm">Getting your location…</p>
      </div>
    );
  }

  // ── Main layout (two-column) ─────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#141414] text-white" ref={topRef}>

      {/* ── Top bar ── */}
      <div className="bg-gradient-to-b from-black to-[#141414] px-4 md:px-10 pt-8 pb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight">
              Spontaneous <span className="text-red-500">Escapes</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1.5 text-green-400 text-sm font-semibold">
                <Navigation className="w-3.5 h-3.5" />
                {cityName || "Your location"}
              </div>
              <button onClick={requestLocation} className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors">
                · Update
              </button>
            </div>
          </div>

          {/* Mode toggle */}
          <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-xl">
            <button
              onClick={() => setMode("explore")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${mode === "explore" ? "bg-zinc-700 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <List className="w-4 h-4" /> Explore
            </button>
            <button
              onClick={switchToplan}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${mode === "plan" ? "bg-red-600 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <Route className="w-4 h-4" /> Plan My Escape
            </button>
          </div>
        </div>

        {/* Search bar (explore mode) */}
        {mode === "explore" && (
          <form onSubmit={handleSearch} className="flex gap-2 max-w-xl">
            <div className="flex-1 flex items-center gap-2 px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg focus-within:border-red-500 transition-colors">
              <Search className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="peaceful cafe, rooftop bar, ancient temple…"
                className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")}>
                  <X className="w-3.5 h-3.5 text-zinc-500 hover:text-white" />
                </button>
              )}
            </div>
            <button type="submit" className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors">
              Go
            </button>
          </form>
        )}
      </div>

      {/* ── Two-column layout ── */}
      <div className="px-4 md:px-10 pb-16 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">

        {/* LEFT: Taste DNA sidebar */}
        <div className="lg:sticky lg:top-6 lg:self-start flex flex-col gap-4">
          {tasteDNA ? (
            <TasteDNAPanel
              tasteDNA={tasteDNA}
              activeMood={activeMood}
              onMoodChange={handleMoodChange}
              radius={radius}
              onRadiusChange={setRadius}
              durationHours={durationHours}
              onDurationChange={setDurationHours}
              mode={mode}
            />
          ) : (
            /* Fallback controls when DNA not loaded yet */
            <div className="flex flex-col gap-4">
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Mood</p>
                <div className="grid grid-cols-2 gap-2">
                  {MOODS.map(m => (
                    <button key={m.id} onClick={() => handleMoodChange(m.id)}
                      className={`flex flex-col items-start p-2.5 rounded-lg border text-left transition-all ${activeMood === m.id ? "bg-red-600/20 border-red-500/50 text-white" : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-500"}`}>
                      <span className="text-lg mb-0.5">{m.emoji}</span>
                      <span className="text-xs font-bold">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Radius</p>
                <div className="flex gap-2 flex-wrap">
                  {RADIUS_OPTIONS.map(r => (
                    <button key={r.value} onClick={() => setRadius(r.value)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${radius === r.value ? "bg-white text-black border-white" : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"}`}>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
              {mode === "plan" && (
                <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Time Available</p>
                  <div className="flex gap-2 flex-wrap">
                    {DURATION_OPTIONS.map(d => (
                      <button key={d.value} onClick={() => setDurationHours(d.value)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${durationHours === d.value ? "bg-red-600 border-red-600 text-white" : "border-zinc-700 text-zinc-400 hover:border-red-500 hover:text-white"}`}>
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Favourites panel — always shown at bottom of sidebar when places are liked */}
          <FavouritesPanel
            likedPlaces={likedPlaces}
            allPlaces={places}
            onUnlike={handleDislike}
          />
        </div>

        {/* RIGHT: Main content */}
        <div>
          {/* ── PLAN MODE ── */}
          {mode === "plan" && (
            <>
              {itineraryError && !itineraryLoading && (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <p className="text-red-400 text-sm">{itineraryError}</p>
                  <button onClick={planMyEscape} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors">
                    Try again
                  </button>
                </div>
              )}
              <ItineraryResult
                itinerary={itinerary}
                explorerType={itineraryMeta?.explorerType}
                topGenres={itineraryMeta?.topGenres}
                mood={activeMood}
                onRegenerate={planMyEscape}
                loading={itineraryLoading}
              />
            </>
          )}

          {/* ── EXPLORE MODE ── */}
          {mode === "explore" && (
            <>
              {loading && (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full" />
                  <p className="text-zinc-500 text-sm">Finding places that match your vibe…</p>
                </div>
              )}

              {error && !loading && (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <p className="text-red-400 text-sm">{error}</p>
                  <button onClick={() => loadPlaces()} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors">
                    Try again
                  </button>
                </div>
              )}

              {!loading && places.length > 0 && (
                <>
                  {/* Results header */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-bold">
                        {activeMoodData ? `${activeMoodData.emoji} ${activeMoodData.desc}` : "Places near you"}
                        {cityName ? ` · ${cityName}` : ""}
                      </h2>
                      <p className="text-zinc-500 text-xs flex items-center gap-1 mt-0.5">
                        <TrendingUp className="w-3 h-3" />
                        {places.length} places · Ranked by your Taste DNA
                      </p>
                    </div>
                    <button onClick={() => loadPlaces()} className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white transition-colors">
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh
                    </button>
                  </div>

                  {/* Plan CTA banner */}
                  <div className="mb-5 p-4 rounded-xl bg-gradient-to-r from-red-600/10 to-transparent border border-red-500/20 flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <p className="text-sm font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-red-400" />
                        Want a story, not just a list?
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Get a sequenced itinerary written around your taste DNA — no other app does this.
                      </p>
                    </div>
                    <button
                      onClick={switchToplan}
                      className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors shrink-0"
                    >
                      <Route className="w-4 h-4" /> Plan my escape
                    </button>
                  </div>

                  {/* Map view */}
                  <MapView
                    places={places}
                    userLocation={location}
                    onPlaceClick={(place) => {
                      // Scroll to the matching card
                      document.getElementById(`place-${place.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                  />

                  {/* Place cards grid */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                    {places.map((place, i) => (
                      <div key={place.id || i} id={`place-${place.id}`}>
                        <PlaceCard
                          place={place}
                          onLike={handleLike}
                          onDislike={handleDislike}
                          liked={likedPlaces.has(place.id)}
                          onReview={setReviewPlace}
                          communityStats={communityStats[place.id]}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}

              {!loading && !error && places.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                  <MapPin className="w-12 h-12 text-zinc-700" />
                  <p className="text-zinc-400 font-semibold">No places found nearby</p>
                  <p className="text-zinc-600 text-sm">Try increasing the radius or changing your mood</p>
                  <button onClick={() => setRadius(25000)} className="text-red-500 text-sm hover:underline">
                    Expand to 25 km
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Review modal */}
      {reviewPlace && (
        <ReviewModal
          place={reviewPlace}
          onClose={() => setReviewPlace(null)}
          onSubmit={handleReviewSubmit}
        />
      )}

      {/* Toast notifications */}
      <Toast toasts={toasts} />
    </div>
  );
}
