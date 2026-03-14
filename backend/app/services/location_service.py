"""
Location-based recommendation service
Uses OpenStreetMap Overpass API — completely free, no API key required

Key features:
- Natural language query → OSM tag mapping
- Mood-based place filtering
- Scoring based on user travel preferences
"""
import httpx
import re
import logging
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

OVERPASS_URL = "https://overpass-api.de/api/interpreter"

# OSM tags per place type
PLACE_TYPE_MAP = {
    "restaurant":  [("amenity", "restaurant")],
    "cafe":        [("amenity", "cafe")],
    "bar":         [("amenity", "bar"), ("amenity", "pub")],
    "club":        [("amenity", "nightclub")],
    "museum":      [("tourism", "museum")],
    "gallery":     [("tourism", "gallery")],
    "park":        [("leisure", "park")],
    "nature":      [("leisure", "nature_reserve"), ("natural", "wood")],
    "beach":       [("natural", "beach"), ("leisure", "beach_resort")],
    "mountain":    [("natural", "peak")],
    "temple":      [("amenity", "place_of_worship"), ("historic", "temple"),
                    ("historic", "monastery"), ("tourism", "attraction")],
    "historic":    [("historic", "monument"), ("historic", "ruins"), ("tourism", "attraction")],
    "viewpoint":   [("tourism", "viewpoint")],
    "adventure":   [("sport", "climbing"), ("leisure", "sports_centre")],
    "wildlife":    [("leisure", "nature_reserve"), ("tourism", "zoo")],
    "shopping":    [("shop", "mall"), ("shop", "department_store")],
    "cinema":      [("amenity", "cinema")],
    "theatre":     [("amenity", "theatre")],
    "library":     [("amenity", "library")],
    "bookshop":    [("shop", "books")],
    "spa":         [("leisure", "spa"), ("amenity", "spa")],
    "gym":         [("leisure", "fitness_centre")],
    "food":        [("amenity", "restaurant"), ("amenity", "fast_food"), ("amenity", "food_court")],
    "street_food": [("amenity", "fast_food"), ("amenity", "food_court")],
    "rooftop":     [("tourism", "viewpoint"), ("amenity", "bar")],
    "garden":      [("leisure", "garden"), ("tourism", "attraction")],
    "waterfall":   [("natural", "waterfall"), ("tourism", "attraction")],
    "lake":        [("natural", "water"), ("natural", "lake")],
}

# Mood → place types that fit that vibe
MOOD_PLACE_MAP = {
    "hype":     ["bar", "club", "cinema", "adventure", "gym", "shopping", "rooftop"],
    "chill":    ["cafe", "park", "garden", "beach", "spa", "library", "bookshop"],
    "inspired": ["museum", "gallery", "theatre", "historic", "viewpoint", "temple"],
    "slow":     ["nature", "mountain", "wildlife", "lake", "waterfall", "garden", "temple"],
}

# Natural language keywords → place types
NL_KEYWORD_MAP = {
    # food & drink
    "food": ["food", "restaurant", "cafe"],
    "eat": ["restaurant", "food"],
    "hungry": ["restaurant", "food", "street_food"],
    "restaurant": ["restaurant"],
    "coffee": ["cafe"],
    "cafe": ["cafe"],
    "drink": ["bar", "cafe"],
    "bar": ["bar"],
    "pub": ["bar"],
    "party": ["club", "bar"],
    "nightlife": ["club", "bar", "rooftop"],
    "rooftop": ["rooftop", "viewpoint"],
    "street food": ["street_food", "food"],
    "snack": ["street_food", "cafe"],
    # religion & spirituality
    "religious": ["temple"],
    "religion": ["temple"],
    "spiritual": ["temple"],
    "worship": ["temple"],
    "prayer": ["temple"],
    "temple": ["temple"],
    "mandir": ["temple"],
    "mosque": ["temple"],
    "masjid": ["temple"],
    "church": ["temple"],
    "gurudwara": ["temple"],
    "gurdwara": ["temple"],
    "shrine": ["temple"],
    "dargah": ["temple"],
    "monastery": ["temple"],
    "chapel": ["temple"],
    "cathedral": ["temple"],
    "synagogue": ["temple"],
    "pagoda": ["temple"],
    "holy": ["temple"],
    "sacred": ["temple"],
    "pilgrimage": ["temple"],
    # culture & history
    "museum": ["museum"],
    "art": ["gallery", "museum"],
    "gallery": ["gallery"],
    "history": ["historic", "museum", "temple"],
    "historic": ["historic", "temple"],
    "heritage": ["historic", "temple", "museum"],
    "ruins": ["historic"],
    "fort": ["historic"],
    "palace": ["historic"],
    "monument": ["historic"],
    "statue": ["historic"],
    # nature
    "nature": ["nature", "park", "wildlife"],
    "park": ["park", "garden"],
    "garden": ["garden", "park"],
    "beach": ["beach"],
    "mountain": ["mountain", "adventure"],
    "hill": ["mountain", "viewpoint"],
    "hike": ["mountain", "nature", "adventure"],
    "trek": ["mountain", "adventure"],
    "waterfall": ["waterfall"],
    "lake": ["lake"],
    "river": ["lake", "nature"],
    "forest": ["nature", "wildlife"],
    "jungle": ["nature", "wildlife"],
    # chill & wellness
    "relax": ["spa", "park", "cafe", "beach"],
    "chill": ["cafe", "park", "garden", "beach"],
    "peaceful": ["nature", "garden", "temple"],
    "quiet": ["library", "garden", "nature"],
    "spa": ["spa"],
    "wellness": ["spa", "park"],
    # entertainment
    "movie": ["cinema"],
    "film": ["cinema"],
    "cinema": ["cinema"],
    "show": ["theatre"],
    "theatre": ["theatre"],
    "book": ["library", "bookshop"],
    "library": ["library"],
    "bookshop": ["bookshop"],
    "shopping": ["shopping"],
    "mall": ["shopping"],
    "market": ["shopping", "street_food"],
    # fitness
    "gym": ["gym"],
    "sport": ["gym", "adventure"],
    "climb": ["adventure"],
    "adventure": ["adventure", "mountain"],
    # animals
    "zoo": ["wildlife"],
    "animals": ["wildlife"],
    "wildlife": ["wildlife"],
    "safari": ["wildlife"],
    # viewpoints
    "view": ["viewpoint"],
    "viewpoint": ["viewpoint"],
    "sunset": ["viewpoint", "beach"],
    "sunrise": ["viewpoint", "mountain"],
    "scenic": ["viewpoint", "nature"],
}

# User travel preference → place types
PREFERENCE_TO_TYPES = {
    "beach":       ["beach"],
    "mountains":   ["mountain", "adventure", "nature"],
    "cities":      ["museum", "historic", "restaurant", "shopping"],
    "countryside": ["park", "wildlife", "nature"],
    "historical":  ["historic", "temple", "museum"],
    "adventure":   ["adventure", "mountain", "gym"],
    "wildlife":    ["wildlife", "nature"],
    "cultural":    ["temple", "museum", "historic", "gallery"],
    "relaxation":  ["park", "cafe", "beach", "spa", "garden"],
    "food":        ["restaurant", "cafe", "street_food"],
}

MAPS_LINK_TEMPLATE = "https://www.google.com/maps/search/?api=1&query={lat},{lng}"
OSMAP_LINK_TEMPLATE = "https://www.openstreetmap.org/?mlat={lat}&mlon={lng}&zoom=16"

# ─── TASTE DNA → PLACE INFERENCE ─────────────────────────────────────────────
# This is the core differentiator: cross-domain taste → real-world place mapping
# "You love thriller movies + dark jazz + mystery books" → "moody bars, jazz clubs, old libraries"
TASTE_DNA_MAP: Dict[str, Dict[str, float]] = {
    # Movie genres → place affinities
    "action":      {"adventure": 0.9, "gym": 0.7, "rooftop": 0.6, "bar": 0.5},
    "thriller":    {"bar": 0.8, "historic": 0.7, "museum": 0.6, "viewpoint": 0.5},
    "horror":      {"historic": 0.8, "temple": 0.6, "museum": 0.5},
    "romance":     {"cafe": 0.9, "garden": 0.8, "viewpoint": 0.8, "beach": 0.7},
    "comedy":      {"cafe": 0.7, "bar": 0.7, "park": 0.6, "shopping": 0.5},
    "drama":       {"theatre": 0.9, "museum": 0.7, "gallery": 0.7, "cafe": 0.6},
    "sci-fi":      {"museum": 0.8, "gallery": 0.7, "viewpoint": 0.6, "adventure": 0.5},
    "fantasy":     {"historic": 0.8, "temple": 0.7, "nature": 0.7, "garden": 0.6},
    "documentary": {"museum": 0.9, "gallery": 0.8, "library": 0.7, "historic": 0.7},
    "animation":   {"park": 0.8, "garden": 0.7, "cafe": 0.6},
    "historical":  {"historic": 0.95, "museum": 0.9, "temple": 0.8, "library": 0.7},
    "biographical":{"museum": 0.9, "library": 0.8, "historic": 0.7},
    "adventure":   {"adventure": 0.95, "mountain": 0.9, "nature": 0.8, "beach": 0.7},
    "mystery":     {"historic": 0.8, "library": 0.8, "museum": 0.7, "bar": 0.6},
    # Music genres → place affinities
    "jazz":        {"bar": 0.9, "cafe": 0.8, "theatre": 0.7, "rooftop": 0.7},
    "lo-fi":       {"cafe": 0.95, "library": 0.8, "park": 0.7, "bookshop": 0.7},
    "classical":   {"theatre": 0.95, "museum": 0.8, "gallery": 0.8, "garden": 0.7},
    "rock":        {"bar": 0.9, "adventure": 0.7, "gym": 0.6, "rooftop": 0.6},
    "edm":         {"club": 0.95, "bar": 0.8, "rooftop": 0.7, "adventure": 0.6},
    "hip-hop":     {"bar": 0.8, "club": 0.7, "shopping": 0.6, "rooftop": 0.6},
    "acoustic":    {"cafe": 0.9, "park": 0.8, "garden": 0.7, "beach": 0.7},
    "indie":       {"cafe": 0.85, "gallery": 0.7, "bookshop": 0.7, "park": 0.6},
    "pop":         {"shopping": 0.7, "cafe": 0.7, "park": 0.6},
    "ambient":     {"nature": 0.9, "spa": 0.8, "garden": 0.8, "park": 0.7},
    "world":       {"temple": 0.8, "museum": 0.7, "historic": 0.7, "gallery": 0.6},
    "electronic":  {"club": 0.9, "rooftop": 0.7, "bar": 0.7},
    "folk":        {"park": 0.8, "cafe": 0.7, "nature": 0.7, "garden": 0.6},
    # Book genres → place affinities
    "fiction":     {"library": 0.8, "cafe": 0.7, "bookshop": 0.8, "park": 0.6},
    "non-fiction": {"library": 0.9, "museum": 0.8, "bookshop": 0.7},
    "philosophy":  {"library": 0.9, "cafe": 0.7, "garden": 0.7, "temple": 0.6},
    "self-help":   {"gym": 0.7, "spa": 0.7, "park": 0.7, "cafe": 0.6},
    "biography":   {"museum": 0.8, "library": 0.8, "historic": 0.7},
    "dystopian":   {"museum": 0.7, "gallery": 0.7, "library": 0.7},
    "poetry":      {"garden": 0.8, "cafe": 0.8, "park": 0.7, "library": 0.7},
    "crime":       {"bar": 0.7, "historic": 0.7, "museum": 0.6},
    "sci_fi":      {"museum": 0.8, "gallery": 0.7, "viewpoint": 0.6},
    # Travel preferences → place affinities (direct)
    "beach":       {"beach": 1.0, "spa": 0.6, "viewpoint": 0.5},
    "mountains":   {"mountain": 1.0, "adventure": 0.9, "nature": 0.8, "viewpoint": 0.7},
    "cultural":    {"temple": 0.9, "museum": 0.9, "historic": 0.9, "gallery": 0.8},
    "food":        {"restaurant": 1.0, "cafe": 0.8, "street_food": 0.9},
    "relaxation":  {"spa": 0.9, "park": 0.8, "cafe": 0.7, "garden": 0.8},
}

def compute_vibe_score(genre_weights: Dict[str, float], place_type: str) -> tuple[float, List[str]]:
    """
    Core algorithm: given a user's full taste DNA (genre_weights across all domains)
    and a place type, compute a 0-100 vibe compatibility score + reasons.
    
    This is what no other product does — cross-domain taste inference.
    """
    total_weight = 0.0
    total_score = 0.0
    reasons = []

    for genre, user_weight in genre_weights.items():
        if user_weight < 0.2:
            continue  # ignore weak signals
        genre_key = genre.lower().replace(" ", "_").replace("-", "_")
        # Try exact match, then partial
        affinities = TASTE_DNA_MAP.get(genre_key) or TASTE_DNA_MAP.get(genre.lower())
        if not affinities:
            continue
        place_affinity = affinities.get(place_type, 0.0)
        if place_affinity > 0:
            contribution = user_weight * place_affinity
            total_score += contribution
            total_weight += user_weight
            if place_affinity >= 0.7 and user_weight >= 0.5:
                reasons.append(f"your love of {genre}")

    if total_weight == 0:
        return 0.0, []

    # Normalize to 0-100
    raw = total_score / total_weight
    score = round(min(raw * 100, 99), 0)
    return score, reasons[:3]


def get_place_type_from_genre(genre: str) -> str:
    """Map an OSM genre label back to a place_type key for vibe scoring"""
    g = genre.lower()
    mapping = {
        "restaurant": "restaurant", "cafe": "cafe", "bar": "bar",
        "pub": "bar", "nightclub": "club", "museum": "museum",
        "gallery": "gallery", "park": "park", "nature reserve": "nature",
        "beach": "beach", "peak": "mountain", "place of worship": "temple",
        "temple": "temple", "monument": "historic", "ruins": "historic",
        "attraction": "historic", "viewpoint": "viewpoint",
        "sports centre": "adventure", "fitness centre": "gym",
        "spa": "spa", "library": "library", "books": "bookshop",
        "theatre": "theatre", "cinema": "cinema",
    }
    for key, ptype in mapping.items():
        if key in g:
            return ptype
    return "historic"  # default


def parse_natural_language_query(query: str) -> List[str]:
    """Convert a free-text query into a list of OSM place types"""
    q = query.lower().strip()
    place_types = []

    # Check multi-word phrases first (e.g. "street food")
    for keyword, types in sorted(NL_KEYWORD_MAP.items(), key=lambda x: -len(x[0])):
        if keyword in q:
            place_types.extend(types)

    # Deduplicate preserving order
    seen = set()
    result = []
    for t in place_types:
        if t not in seen:
            seen.add(t)
            result.append(t)

    if not result:
        logger.info(f"NL parse found no match for query: '{query}' — using generic attractions fallback")
        return ["historic", "viewpoint", "museum", "park"]  # generic, NOT food

    logger.info(f"NL parse '{query}' → {result}")
    return result


def _build_overpass_query(lat: float, lng: float, radius_m: int, place_types: List[str]) -> str:
    parts = []
    for ptype in place_types:
        tags = PLACE_TYPE_MAP.get(ptype, [])
        for key, value in tags:
            parts.append(f'node["{key}"="{value}"](around:{radius_m},{lat},{lng});')
            parts.append(f'way["{key}"="{value}"](around:{radius_m},{lat},{lng});')

    if not parts:
        parts = [
            f'node["tourism"="attraction"](around:{radius_m},{lat},{lng});',
            f'node["tourism"="viewpoint"](around:{radius_m},{lat},{lng});',
            f'node["historic"="monument"](around:{radius_m},{lat},{lng});',
        ]

    return f"""[out:json][timeout:20];
(
  {''.join(parts)}
);
out body center 40;
"""


def _score_place(place_types_requested: List[str], genre: str, user_prefs: List[str]) -> float:
    """Score a place 0-1 based on how well it matches user preferences"""
    base = 0.6
    genre_lower = genre.lower()
    # Boost if genre matches requested types
    for pt in place_types_requested:
        if pt in genre_lower or genre_lower in pt:
            base += 0.2
            break
    # Boost if matches user travel preferences
    for pref in user_prefs:
        mapped = PREFERENCE_TO_TYPES.get(pref.lower(), [])
        for pt in mapped:
            if pt in genre_lower or genre_lower in pt:
                base += 0.15
                break
    return min(round(base, 2), 1.0)


def _why_recommended(genre: str, user_prefs: List[str], mood: Optional[str]) -> str:
    """Generate a human-readable reason for the recommendation"""
    reasons = []
    genre_lower = genre.lower()

    if mood:
        mood_types = MOOD_PLACE_MAP.get(mood, [])
        for mt in mood_types:
            if mt in genre_lower or genre_lower in mt:
                mood_labels = {"hype": "your hype mood 🔥", "chill": "your chill vibe 😌",
                               "inspired": "your inspired state 🌟", "slow": "your slow day 🌧"}
                reasons.append(f"Matches {mood_labels.get(mood, mood)}")
                break

    for pref in user_prefs[:2]:
        mapped = PREFERENCE_TO_TYPES.get(pref.lower(), [])
        for pt in mapped:
            if pt in genre_lower or genre_lower in pt:
                reasons.append(f"Fits your love of {pref}")
                break

    return reasons[0] if reasons else "Popular near you"


def _process_osm_element(
    element: dict,
    place_types: List[str],
    user_prefs: List[str],
    mood: Optional[str],
    genre_weights: Optional[Dict[str, float]] = None,
) -> Optional[Dict]:
    try:
        tags = element.get("tags", {})
        name = tags.get("name") or tags.get("name:en") or tags.get("alt_name")
        if not name:
            return None

        if element.get("type") == "node":
            lat, lng = element.get("lat"), element.get("lon")
        else:
            center = element.get("center", {})
            lat, lng = center.get("lat"), center.get("lon")

        if not lat or not lng:
            return None

        # Determine genre label
        genre = "Attraction"
        if tags.get("natural") in ("beach", "peak", "waterfall", "water"):
            genre = tags["natural"].title()
        elif tags.get("tourism"):
            genre = tags["tourism"].replace("_", " ").title()
        elif tags.get("historic"):
            genre = tags["historic"].replace("_", " ").title()
        elif tags.get("amenity"):
            genre = tags["amenity"].replace("_", " ").title()
        elif tags.get("leisure"):
            genre = tags["leisure"].replace("_", " ").title()
        elif tags.get("shop"):
            genre = tags["shop"].replace("_", " ").title()
        elif tags.get("natural"):
            genre = tags["natural"].replace("_", " ").title()

        description = (tags.get("description") or
                       tags.get("wikipedia", "").replace("en:", "").replace("_", " ") or
                       f"A {genre.lower()} near your location")

        extra_tags = {k: v for k, v in tags.items()
                      if k in ("opening_hours", "phone", "cuisine", "religion", "stars", "fee")}

        # ── Taste DNA scoring (the differentiator) ──────────────────────────
        if genre_weights:
            place_type_key = get_place_type_from_genre(genre)
            vibe_score, dna_reasons = compute_vibe_score(genre_weights, place_type_key)
            score = round(vibe_score / 100, 2)  # keep 0-1 for backward compat
            if dna_reasons:
                why = "Matches " + " + ".join(dna_reasons)
            else:
                why = _why_recommended(genre, user_prefs, mood)
        else:
            vibe_score = round(_score_place(place_types, genre, user_prefs) * 100)
            score = round(vibe_score / 100, 2)
            why = _why_recommended(genre, user_prefs, mood)
            dna_reasons = []

        return {
            "id": str(element.get("id", "")),
            "title": name,
            "genre": genre,
            "description": description[:200],
            "score": score,
            "vibe_score": int(vibe_score),   # 0-100 for UI display
            "dna_reasons": dna_reasons,       # cross-domain reasons list
            "why": why,
            "lat": lat,
            "lng": lng,
            "platform_link": MAPS_LINK_TEMPLATE.format(lat=lat, lng=lng),
            "platform_name": "Google Maps",
            "platform_action": "View on Maps",
            "platform_color": "#4285F4",
            "osm_link": OSMAP_LINK_TEMPLATE.format(lat=lat, lng=lng),
            "website": tags.get("website") or tags.get("url") or "",
            "source": "openstreetmap",
            "tags": extra_tags,
        }
    except Exception as e:
        logger.error(f"Error processing OSM element: {e}")
        return None


async def get_nearby_places(
    lat: float,
    lng: float,
    place_types: List[str],
    radius_m: int = 10000,
    user_prefs: List[str] = None,
    mood: Optional[str] = None,
    genre_weights: Optional[Dict[str, float]] = None,
) -> List[Dict]:
    query = _build_overpass_query(lat, lng, radius_m, place_types)
    user_prefs = user_prefs or []

    try:
        async with httpx.AsyncClient(timeout=25.0) as client:
            response = await client.post(OVERPASS_URL, data={"data": query})
            response.raise_for_status()
            data = response.json()

        elements = data.get("elements", [])
        places = []
        seen_names = set()

        for el in elements:
            processed = _process_osm_element(el, place_types, user_prefs, mood, genre_weights)
            if processed and processed["title"] not in seen_names:
                seen_names.add(processed["title"])
                places.append(processed)

        # Sort by vibe_score (Taste DNA) if available, else by score
        places.sort(key=lambda x: x.get("vibe_score", x["score"] * 100), reverse=True)
        logger.info(f"Found {len(places)} nearby places for types: {place_types}")
        return places[:25]

    except Exception as e:
        logger.error(f"Overpass API error: {e}")
        return []


async def get_location_recommendations(
    lat: float,
    lng: float,
    user_travel_preferences: List[str] = None,
    radius_m: int = 10000,
    mood: Optional[str] = None,
    query: Optional[str] = None,
    genre_weights: Optional[Dict[str, float]] = None,
) -> List[Dict]:
    """
    Main entry point. Supports:
    - Natural language query ("good food places")
    - Mood-based filtering
    - User preference-based scoring
    - Taste DNA cross-domain vibe scoring (the differentiator)
    """
    user_prefs = user_travel_preferences or []

    if query and query.strip():
        place_types = parse_natural_language_query(query)
    elif mood and mood in MOOD_PLACE_MAP:
        mood_types = MOOD_PLACE_MAP[mood]
        pref_types = []
        for pref in user_prefs:
            pref_types.extend(PREFERENCE_TO_TYPES.get(pref.lower(), []))
        place_types = mood_types if not pref_types else list(dict.fromkeys(mood_types + pref_types))
    else:
        place_types = []
        for pref in user_prefs:
            place_types.extend(PREFERENCE_TO_TYPES.get(pref.lower(), []))
        place_types = list(dict.fromkeys(place_types))
        if not place_types:
            place_types = ["historic", "museum", "park", "cafe", "restaurant"]

    return await get_nearby_places(lat, lng, place_types, radius_m, user_prefs, mood, genre_weights)
