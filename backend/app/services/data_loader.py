"""
Kaggle Dataset Loader
Downloads and processes datasets from Kaggle for recommendations
"""
import os
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Dict, List, Optional
import json
import logging

logger = logging.getLogger(__name__)

# Data directory
DATA_DIR = Path(__file__).parent.parent.parent / "data"
RAW_DIR = DATA_DIR / "raw"
PROCESSED_DIR = DATA_DIR / "processed"

# Create directories if they don't exist
RAW_DIR.mkdir(parents=True, exist_ok=True)
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)


def enrich_with_platform_links(item: dict, category: str) -> dict:
    """Add platform deep links to a recommendation item based on category"""
    try:
        if category == "songs":
            track_id = item.get("id", "")
            title = item.get("title", "")
            artist = item.get("artist", item.get("description", ""))
            from urllib.parse import quote
            search_q = quote(f"{artist} {title}")
            if track_id and not track_id.startswith("fallback_"):
                item["platform_link"] = f"https://open.spotify.com/track/{track_id}"
            else:
                item["platform_link"] = f"https://open.spotify.com/search/{search_q}"
            item["spotify_search_url"] = f"https://open.spotify.com/search/{search_q}"
            item["youtube_search_url"] = f"https://www.youtube.com/results?search_query={search_q}"
            item["platform_name"] = "Spotify"
            item["platform_action"] = "Play on Spotify"
            item["platform_color"] = "#1DB954"
        
        elif category == "movies":
            title = item.get("title", "")
            tmdb_id = item.get("id", "")
            netflix_query = title.replace(" ", "+")
            item["platform_link"] = f"https://www.netflix.com/search?q={netflix_query}"
            item["platform_name"] = "Netflix"
            item["platform_action"] = "Search on Netflix"
            item["platform_color"] = "#E50914"
            if tmdb_id:
                item["tmdb_link"] = f"https://www.themoviedb.org/movie/{tmdb_id}"
        
        elif category == "books":
            isbn = item.get("isbn", "")
            title = item.get("title", "")
            if isbn and str(isbn) not in ["nan", "None", ""]:
                item["platform_link"] = f"https://www.goodreads.com/search?q={isbn}"
                item["amazon_link"] = f"https://www.amazon.in/s?k={isbn}"
            else:
                query = title.replace(" ", "+")
                item["platform_link"] = f"https://www.goodreads.com/search?q={query}"
                item["amazon_link"] = f"https://www.amazon.in/s?k={query}"
            item["platform_name"] = "Goodreads"
            item["platform_action"] = "View on Goodreads"
            item["platform_color"] = "#F4F1EA"
    
    except Exception as e:
        logger.error(f"Error enriching item with platform links: {e}")
    
    return item


class KaggleDataLoader:
    """Load and process Kaggle datasets"""
    
    def __init__(self):
        self.datasets = {
            "movies": "rounakbanik/the-movies-dataset",
            "music": "yamaerenay/spotify-dataset-19212020-600k-tracks",
            "books": "jealousleopard/goodreadsbooks"
        }
    
    def download_dataset(self, category: str) -> bool:
        """Download dataset from Kaggle"""
        try:
            import kaggle
            
            if category not in self.datasets:
                logger.error(f"Unknown category: {category}")
                return False
            
            dataset_name = self.datasets[category]
            download_path = RAW_DIR / category
            download_path.mkdir(exist_ok=True)
            
            logger.info(f"Downloading {dataset_name}...")
            kaggle.api.dataset_download_files(
                dataset_name,
                path=str(download_path),
                unzip=True
            )
            logger.info(f"Downloaded {category} dataset successfully")
            return True
            
        except Exception as e:
            logger.error(f"Error downloading dataset: {e}")
            return False
    
    def load_movies_data(self) -> Optional[pd.DataFrame]:
        """Load and process movies dataset"""
        try:
            movies_path = RAW_DIR / "movies" / "movies_metadata.csv"
            
            if not movies_path.exists():
                logger.warning("Movies dataset not found. Downloading...")
                self.download_dataset("movies")
            
            # Load with error handling for malformed rows
            df = pd.read_csv(movies_path, low_memory=False, on_bad_lines='skip')
            
            # Clean and process
            df = df[['id', 'title', 'overview', 'genres', 'vote_average', 'popularity', 'release_date']]
            df = df.dropna(subset=['title', 'overview'])
            
            # Parse genres JSON
            def parse_genres(genres_str):
                try:
                    genres = json.loads(genres_str.replace("'", '"'))
                    return [g['name'] for g in genres] if genres else []
                except:
                    return []
            
            df['genres'] = df['genres'].apply(parse_genres)
            df['genre'] = df['genres'].apply(lambda x: x[0] if x else 'Unknown')
            
            # Save processed data
            processed_path = PROCESSED_DIR / "movies.parquet"
            df.to_parquet(processed_path, index=False)
            
            logger.info(f"Processed {len(df)} movies")
            return df
            
        except Exception as e:
            logger.error(f"Error loading movies data: {e}")
            return None
    
    def load_music_data(self) -> Optional[pd.DataFrame]:
        """Load and process music dataset"""
        try:
            music_path = RAW_DIR / "music" / "tracks.csv"
            
            if not music_path.exists():
                logger.warning("Music dataset not found. Downloading...")
                self.download_dataset("music")
            
            df = pd.read_csv(music_path, low_memory=False)
            
            # Clean and process
            df = df[['id', 'name', 'artists', 'popularity', 'duration_ms', 'explicit', 'release_date']]
            df = df.dropna(subset=['name', 'artists'])
            df = df.rename(columns={'name': 'title', 'artists': 'artist'})
            
            # Add genre placeholder (Spotify dataset might have genre in different file)
            df['genre'] = 'Pop'  # Default, can be enhanced
            
            # Save processed data
            processed_path = PROCESSED_DIR / "music.parquet"
            df.to_parquet(processed_path, index=False)
            
            logger.info(f"Processed {len(df)} songs")
            return df
            
        except Exception as e:
            logger.error(f"Error loading music data: {e}")
            return None
    
    def load_books_data(self) -> Optional[pd.DataFrame]:
        """Load and process books dataset"""
        try:
            books_path = RAW_DIR / "books" / "books.csv"
            
            if not books_path.exists():
                logger.warning("Books dataset not found. Downloading...")
                self.download_dataset("books")
            
            df = pd.read_csv(books_path, low_memory=False, on_bad_lines='skip')
            
            # Select only columns that exist
            available_cols = ['bookID', 'title', 'authors', 'average_rating', 'isbn', 'language_code']
            cols_to_use = [col for col in available_cols if col in df.columns]
            
            df = df[cols_to_use]
            df = df.dropna(subset=['title', 'authors'])
            df = df.rename(columns={'bookID': 'id', 'authors': 'author', 'average_rating': 'rating'})
            
            # Add genre placeholder
            df['genre'] = 'Fiction'  # Default, can be enhanced
            
            # Save processed data
            processed_path = PROCESSED_DIR / "books.parquet"
            df.to_parquet(processed_path, index=False)
            
            logger.info(f"Processed {len(df)} books")
            return df
            
        except Exception as e:
            logger.error(f"Error loading books data: {e}")
            return None
    
    def get_processed_data(self, category: str) -> Optional[pd.DataFrame]:
        """Get processed data for a category"""
        processed_path = PROCESSED_DIR / f"{category}.parquet"
        
        if processed_path.exists():
            return pd.read_parquet(processed_path)
        
        # Try to load and process
        if category == "movies":
            return self.load_movies_data()
        elif category == "music" or category == "songs":
            return self.load_music_data()
        elif category == "books":
            return self.load_books_data()
        
        return None
    
    def get_sample_data(self, category: str, n: int = 100) -> List[Dict]:
        """Get sample data for recommendations"""
        try:
            df = self.get_processed_data(category)
            
            if df is None or len(df) == 0:
                logger.warning(f"No data available for {category}, using mock data")
                return []
            
            # Sample random items
            sample = df.sample(n=min(n, len(df)))
            
            # Convert to dict format
            items = []
            for _, row in sample.iterrows():
                try:
                    item = {
                        "id": str(row.get('id', '')),
                        "title": str(row.get('title', 'Unknown')),
                        "genre": str(row.get('genre', 'Unknown')),
                        "description": str(row.get('overview', row.get('artist', row.get('author', 'No description')))),
                        "score": float(row.get('vote_average', row.get('popularity', row.get('rating', 0.8)))),
                        "isbn": str(row.get('isbn', '')),
                        "artist": str(row.get('artist', '')),
                        "album": str(row.get('album', '')),
                        "mood_tag": str(row.get('mood_tag', row.get('mood', ''))),
                        "release_date": str(row.get('release_date', '')),
                        "vote_average": float(row.get('vote_average', 0)) if pd.notna(row.get('vote_average', None)) else None,
                        "popularity": float(row.get('popularity', 0)) if pd.notna(row.get('popularity', None)) else None,
                    }
                    item = enrich_with_platform_links(item, category)
                    items.append(item)
                except Exception as e:
                    logger.error(f"Error processing item: {e}")
                    continue
            
            return items
        except Exception as e:
            logger.error(f"Error in get_sample_data for {category}: {e}")
            import traceback
            traceback.print_exc()
            return []


# Global instance
data_loader = KaggleDataLoader()

# ── Fallback music dataset (used when Kaggle CSV is missing/empty) ──────────
FALLBACK_MUSIC = [
    {"title":"Tum Hi Ho","artist":"Arijit Singh","album":"Aashiqui 2","genre":"bollywood","mood_tag":"slow"},
    {"title":"Kesariya","artist":"Arijit Singh","album":"Brahmastra","genre":"bollywood","mood_tag":"inspired"},
    {"title":"Raataan Lambiyan","artist":"Jubin Nautiyal","album":"Shershaah","genre":"bollywood","mood_tag":"chill"},
    {"title":"Hawayein","artist":"Arijit Singh","album":"Jab Harry Met Sejal","genre":"bollywood","mood_tag":"chill"},
    {"title":"Channa Mereya","artist":"Arijit Singh","album":"Ae Dil Hai Mushkil","genre":"bollywood","mood_tag":"slow"},
    {"title":"Pal","artist":"Arijit Singh","album":"October","genre":"bollywood","mood_tag":"slow"},
    {"title":"Phir Le Aya Dil","artist":"Arijit Singh","album":"Barfi!","genre":"bollywood","mood_tag":"slow"},
    {"title":"Galliyan","artist":"Ankit Tiwari","album":"Ek Villain","genre":"bollywood","mood_tag":"slow"},
    {"title":"Tera Ban Jaunga","artist":"Akhil Sachdeva","album":"Kabir Singh","genre":"bollywood","mood_tag":"slow"},
    {"title":"Dil Diyan Gallan","artist":"Atif Aslam","album":"Tiger Zinda Hai","genre":"bollywood","mood_tag":"chill"},
    {"title":"Tere Sang Yaara","artist":"Atif Aslam","album":"Rustom","genre":"bollywood","mood_tag":"inspired"},
    {"title":"Jeene Laga Hoon","artist":"Atif Aslam","album":"Ramaiya Vastavaiya","genre":"bollywood","mood_tag":"inspired"},
    {"title":"Bulleya","artist":"Ali Zafar","album":"Ae Dil Hai Mushkil","genre":"bollywood","mood_tag":"inspired"},
    {"title":"Pehla Nasha","artist":"Udit Narayan","album":"Jo Jeeta Wohi Sikandar","genre":"bollywood","mood_tag":"inspired"},
    {"title":"Tujh Mein Rab Dikhta Hai","artist":"Roop Kumar Rathod","album":"Rab Ne Bana Di Jodi","genre":"bollywood","mood_tag":"inspired"},
    {"title":"Tum Se Hi","artist":"Mohit Chauhan","album":"Jab We Met","genre":"bollywood","mood_tag":"chill"},
    {"title":"Mann Mera","artist":"Gajendra Verma","album":"Single","genre":"indie","mood_tag":"slow"},
    {"title":"Ek Villain Title Track","artist":"Ankit Tiwari","album":"Ek Villain","genre":"bollywood","mood_tag":"hype"},
    {"title":"Jai Ho","artist":"A.R. Rahman","album":"Slumdog Millionaire","genre":"bollywood","mood_tag":"hype"},
    {"title":"Chaiyya Chaiyya","artist":"Sukhwinder Singh","album":"Dil Se","genre":"bollywood","mood_tag":"hype"},
    {"title":"Lagaan Title Track","artist":"A.R. Rahman","album":"Lagaan","genre":"bollywood","mood_tag":"inspired"},
    {"title":"Blinding Lights","artist":"The Weeknd","album":"After Hours","genre":"pop","mood_tag":"hype"},
    {"title":"Save Your Tears","artist":"The Weeknd","album":"After Hours","genre":"pop","mood_tag":"slow"},
    {"title":"Levitating","artist":"Dua Lipa","album":"Future Nostalgia","genre":"pop","mood_tag":"hype"},
    {"title":"Shape of You","artist":"Ed Sheeran","album":"÷","genre":"pop","mood_tag":"chill"},
    {"title":"As It Was","artist":"Harry Styles","album":"Harry's House","genre":"pop","mood_tag":"inspired"},
    {"title":"Watermelon Sugar","artist":"Harry Styles","album":"Fine Line","genre":"pop","mood_tag":"hype"},
    {"title":"Anti-Hero","artist":"Taylor Swift","album":"Midnights","genre":"pop","mood_tag":"chill"},
    {"title":"All Too Well","artist":"Taylor Swift","album":"Red (Taylor's Version)","genre":"pop","mood_tag":"slow"},
    {"title":"Flowers","artist":"Miley Cyrus","album":"Endless Summer Vacation","genre":"pop","mood_tag":"inspired"},
    {"title":"Peaches","artist":"Justin Bieber","album":"Justice","genre":"pop","mood_tag":"chill"},
    {"title":"Ghost","artist":"Justin Bieber","album":"Justice","genre":"pop","mood_tag":"slow"},
    {"title":"Stay","artist":"The Kid LAROI","album":"F*CK LOVE 3","genre":"pop","mood_tag":"slow"},
    {"title":"drivers license","artist":"Olivia Rodrigo","album":"SOUR","genre":"pop","mood_tag":"slow"},
    {"title":"good 4 u","artist":"Olivia Rodrigo","album":"SOUR","genre":"pop","mood_tag":"hype"},
    {"title":"Sunflower","artist":"Post Malone","album":"Spider-Man: Into the Spider-Verse","genre":"pop","mood_tag":"chill"},
    {"title":"Heat Waves","artist":"Glass Animals","album":"Dreamland","genre":"indie","mood_tag":"chill"},
    {"title":"Bad Guy","artist":"Billie Eilish","album":"When We All Fall Asleep","genre":"pop","mood_tag":"chill"},
    {"title":"Happier","artist":"Marshmello ft. Bastille","album":"Joytime III","genre":"electronic","mood_tag":"inspired"},
    {"title":"Señorita","artist":"Shawn Mendes & Camila Cabello","album":"Single","genre":"pop","mood_tag":"chill"},
    {"title":"Dynamite","artist":"BTS","album":"BE","genre":"kpop","mood_tag":"hype"},
    {"title":"Calm Down","artist":"Rema & Selena Gomez","album":"Rave & Roses","genre":"afrobeats","mood_tag":"chill"},
    {"title":"Unholy","artist":"Sam Smith ft. Kim Petras","album":"Gloria","genre":"pop","mood_tag":"hype"},
    {"title":"Industry Baby","artist":"Lil Nas X ft. Jack Harlow","album":"Montero","genre":"hiphop","mood_tag":"hype"},
    {"title":"Montero","artist":"Lil Nas X","album":"Montero","genre":"hiphop","mood_tag":"hype"},
    {"title":"Believer","artist":"Imagine Dragons","album":"Evolve","genre":"rock","mood_tag":"hype"},
    {"title":"Lonely","artist":"Justin Bieber & benny blanco","album":"Single","genre":"pop","mood_tag":"slow"},
    {"title":"Shakira BZRP Music Session","artist":"Bizarrap & Shakira","album":"Single","genre":"pop","mood_tag":"hype"},
    {"title":"Arijit Medley","artist":"Arijit Singh","album":"Best Of","genre":"bollywood","mood_tag":"chill"},
    {"title":"Tere Bina","artist":"A.R. Rahman","album":"Guru","genre":"bollywood","mood_tag":"slow"},
]


def get_music_fallback(mood_filter: str = None, search_q: str = None, search_type: str = "artist") -> List[Dict]:
    """Return fallback music dataset with optional mood/search filtering"""
    import random
    items = list(FALLBACK_MUSIC)

    if mood_filter and mood_filter in ("hype", "chill", "slow", "inspired"):
        items = [i for i in items if i.get("mood_tag") == mood_filter]

    if search_q:
        q = search_q.lower()
        if search_type == "artist":
            items = [i for i in FALLBACK_MUSIC if q in i.get("artist", "").lower()]
        elif search_type == "song":
            items = [i for i in FALLBACK_MUSIC if q in i.get("title", "").lower()]
        elif search_type == "album":
            items = [i for i in FALLBACK_MUSIC if q in i.get("album", "").lower()]
        elif search_type == "mood":
            items = [i for i in FALLBACK_MUSIC if q in i.get("mood_tag", "").lower()]
        else:
            items = [i for i in FALLBACK_MUSIC if
                     q in i.get("title", "").lower() or
                     q in i.get("artist", "").lower() or
                     q in i.get("album", "").lower()]

    result = []
    for i, track in enumerate(items):
        artist = track.get("artist", "")
        title = track.get("title", "")
        genre = track.get("genre", "pop")
        from urllib.parse import quote
        search_q = quote(f"{artist} {title}")
        # Vary scores by genre + index so no two cards show the same %
        if genre == "bollywood":
            base = 0.72
        elif genre in ("pop", "rock", "hiphop"):
            base = 0.67
        elif genre in ("indie", "electronic", "afrobeats", "kpop"):
            base = 0.60
        else:
            base = 0.63
        score = round(min(base + (i % 7) * 0.03, 0.95), 2)
        result.append({
            "id": f"fallback_{i}",
            "title": title,
            "artist": artist,
            "album": track.get("album", ""),
            "genre": genre,
            "mood_tag": track.get("mood_tag", "chill"),
            "score": score,
            "poster_url": None,
            "spotify_search_url": f"https://open.spotify.com/search/{search_q}",
            "youtube_search_url": f"https://www.youtube.com/results?search_query={search_q}",
            "platform_link": f"https://open.spotify.com/search/{search_q}",
            "platform_name": "Spotify",
        })
    return result
