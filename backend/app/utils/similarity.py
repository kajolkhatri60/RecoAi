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
