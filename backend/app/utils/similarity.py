from typing import List
import math

def cosine_similarity(vector_a: List[float], vector_b: List[float]) -> float:
    """
    Calculate cosine similarity between two vectors
    Used for recommendation scoring
    """
    if len(vector_a) != len(vector_b):
        return 0.0
    
    dot_product = sum(a * b for a, b in zip(vector_a, vector_b))
    magnitude_a = math.sqrt(sum(a * a for a in vector_a))
    magnitude_b = math.sqrt(sum(b * b for b in vector_b))
    
    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0
    
    return dot_product / (magnitude_a * magnitude_b)

def jaccard_similarity(set_a: set, set_b: set) -> float:
    """
    Calculate Jaccard similarity for categorical data
    """
    if not set_a or not set_b:
        return 0.0
    
    intersection = len(set_a.intersection(set_b))
    union = len(set_a.union(set_b))
    
    return intersection / union if union > 0 else 0.0

def euclidean_distance(vector_a: List[float], vector_b: List[float]) -> float:
    """
    Calculate Euclidean distance between two vectors
    """
    if len(vector_a) != len(vector_b):
        return float('inf')
    
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(vector_a, vector_b)))


def extract_keywords(text: str, max_keywords: int = 10) -> List[str]:
    """
    Extract keywords from text for feature vector building
    Simple implementation - can be enhanced with NLP
    """
    if not text:
        return []
    
    # Common stop words to filter out
    stop_words = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
        'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
        'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those'
    }
    
    # Clean and tokenize
    words = text.lower().replace(',', ' ').replace('.', ' ').split()
    
    # Filter stop words and short words
    keywords = [w for w in words if w not in stop_words and len(w) > 3]
    
    # Return unique keywords (limited)
    return list(dict.fromkeys(keywords))[:max_keywords]

def build_feature_vector(genres: List[str], keywords: List[str], all_features: List[str]) -> List[float]:
    """
    Build a feature vector from genres and keywords
    Returns a binary vector where 1 = feature present, 0 = absent
    """
    vector = []
    feature_set = set([g.lower() for g in genres] + [k.lower() for k in keywords])
    
    for feature in all_features:
        vector.append(1.0 if feature.lower() in feature_set else 0.0)
    
    return vector

def get_common_features() -> List[str]:
    """
    Get a common feature space for building vectors
    This should ideally be learned from data, but we'll use a predefined set
    """
    return [
        # Genres
        'action', 'adventure', 'comedy', 'drama', 'thriller', 'horror', 'romance',
        'sci-fi', 'fantasy', 'mystery', 'crime', 'documentary', 'animation',
        'musical', 'western', 'war', 'historical', 'biographical', 'sport',
        # Music genres
        'rock', 'pop', 'jazz', 'classical', 'hip-hop', 'edm', 'country', 'blues',
        'metal', 'indie', 'folk', 'r&b', 'soul', 'reggae', 'punk', 'electronic',
        # Book genres
        'fiction', 'non-fiction', 'poetry', 'memoir', 'self-help', 'philosophy',
        'science', 'history', 'biography', 'cookbook', 'travel-guide',
        # Travel types
        'beach', 'mountain', 'city', 'rural', 'adventure', 'relaxation', 'cultural',
        'spiritual', 'nature', 'urban', 'historic', 'modern',
        # Mood/Theme keywords
        'dark', 'light', 'intense', 'calm', 'funny', 'sad', 'inspiring', 'thrilling',
        'romantic', 'violent', 'peaceful', 'energetic', 'slow', 'fast', 'emotional',
        'intellectual', 'entertaining', 'thought-provoking', 'uplifting', 'suspenseful'
    ]
