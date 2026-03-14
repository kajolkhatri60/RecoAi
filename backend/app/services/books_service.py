"""
Google Books API Service
Fetches real book data — no API key required for basic usage
"""
import httpx
import logging
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

BOOKS_BASE_URL = "https://www.googleapis.com/books/v1/volumes"


async def fetch_books_by_genre(genres: List[str], max_results: int = 20) -> List[Dict]:
    """Fetch books by genre/subject from Google Books API"""
    
    # Build subject query from genres
    subject_query = "+OR+".join([f"subject:{g}" for g in genres[:3]])
    query = subject_query if subject_query else "fiction"
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                BOOKS_BASE_URL,
                params={
                    "q": query,
                    "maxResults": min(max_results, 40),
                    "orderBy": "relevance",
                    "printType": "books",
                    "langRestrict": "en"
                }
            )
            response.raise_for_status()
            data = response.json()
        
        books = []
        for item in data.get("items", []):
            processed = process_google_book(item)
            if processed:
                books.append(processed)
        
        logger.info(f"Fetched {len(books)} books from Google Books for genres: {genres}")
        return books
    
    except Exception as e:
        logger.error(f"Google Books API error: {e}")
        return []


async def search_books(query: str, max_results: int = 20) -> List[Dict]:
    """Search books by title/author/keyword"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                BOOKS_BASE_URL,
                params={
                    "q": query,
                    "maxResults": min(max_results, 40),
                    "orderBy": "relevance",
                    "printType": "books"
                }
            )
            response.raise_for_status()
            data = response.json()
        
        return [process_google_book(i) for i in data.get("items", []) if process_google_book(i)]
    
    except Exception as e:
        logger.error(f"Google Books search error: {e}")
        return []


def process_google_book(item: dict) -> Optional[Dict]:
    """Convert Google Books item to our standard format"""
    try:
        info = item.get("volumeInfo", {})
        title = info.get("title", "")
        if not title:
            return None
        
        authors = info.get("authors", ["Unknown Author"])
        author = ", ".join(authors[:2])
        description = info.get("description", "No description available")
        categories = info.get("categories", ["Fiction"])
        genre = categories[0].split("/")[0].strip() if categories else "Fiction"
        rating = info.get("averageRating", 0)
        thumbnail = info.get("imageLinks", {}).get("thumbnail", None)
        preview_link = info.get("previewLink", "")
        isbn_list = info.get("industryIdentifiers", [])
        isbn = next(
            (i.get("identifier") for i in isbn_list if i.get("type") == "ISBN_13"),
            next((i.get("identifier") for i in isbn_list if i.get("type") == "ISBN_10"), "")
        )
        
        title_query = title.replace(" ", "+")
        isbn_query = isbn if isbn else title_query
        
        return {
            "id": item.get("id", ""),
            "title": title,
            "genre": genre,
            "description": description[:200] if description else "No description available",
            "score": round(rating / 5, 2) if rating else 0.75,
            "author": author,
            "isbn": isbn,
            "rating": rating,
            "poster_url": thumbnail.replace("http://", "https://") if thumbnail else None,
            "platform_link": f"https://www.goodreads.com/search?q={isbn_query}",
            "platform_name": "Goodreads",
            "platform_action": "View on Goodreads",
            "platform_color": "#F4F1EA",
            "amazon_link": f"https://www.amazon.in/s?k={isbn_query}",
            "preview_link": preview_link,
            "source": "google_books"
        }
    except Exception as e:
        logger.error(f"Error processing Google Book: {e}")
        return None
