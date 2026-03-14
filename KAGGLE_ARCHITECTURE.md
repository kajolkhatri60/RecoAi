# Kaggle Integration Architecture

## 🏗️ System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     User Request                             │
│              GET /api/recommendations/movies                 │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Recommendation Engine                           │
│         (backend/app/services/recommendation/engine.py)      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  Data Loader                                 │
│         (backend/app/services/data_loader.py)                │
│                                                              │
│  ┌──────────────────────────────────────────────┐          │
│  │  1. Check if processed data exists           │          │
│  │  2. If yes → Load from parquet file          │          │
│  │  3. If no → Load raw data & process          │          │
│  │  4. If no raw data → Download from Kaggle    │          │
│  │  5. If download fails → Use mock data        │          │
│  └──────────────────────────────────────────────┘          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  Data Storage                                │
│                                                              │
│  backend/data/                                               │
│  ├── raw/              (Original Kaggle datasets)            │
│  │   ├── movies/       (~1GB)                               │
│  │   ├── music/        (~150MB)                             │
│  │   └── books/        (~10MB)                              │
│  └── processed/        (Optimized parquet files)            │
│      ├── movies.parquet (~100MB)                            │
│      ├── music.parquet  (~50MB)                             │
│      └── books.parquet  (~5MB)                              │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow

### 1. Initial Setup Flow

```
User runs setup_kaggle.py
         │
         ▼
Check Kaggle credentials (~/.kaggle/kaggle.json)
         │
         ├─ Not found → Show setup instructions
         │
         └─ Found → Continue
                    │
                    ▼
         Download datasets from Kaggle
                    │
         ┌──────────┼──────────┐
         │          │          │
         ▼          ▼          ▼
     Movies     Music      Books
         │          │          │
         └──────────┼──────────┘
                    │
                    ▼
         Process & Clean Data
                    │
         ┌──────────┼──────────┐
         │          │          │
         ▼          ▼          ▼
    Parse JSON  Extract   Normalize
    Clean NaN   Fields    Ratings
    Filter      Rename    Add IDs
         │          │          │
         └──────────┼──────────┘
                    │
                    ▼
         Save as Parquet Files
                    │
                    ▼
              ✅ Ready to Use!
```

### 2. Runtime Data Access Flow

```
API Request for Recommendations
         │
         ▼
generate_recommendations(user_id, category)
         │
         ▼
collaborative_filtering()
         │
         ▼
data_loader.get_sample_data(category, n=50)
         │
         ▼
Check: Does processed/{category}.parquet exist?
         │
         ├─ YES → Load parquet file (FAST! ~100ms)
         │         │
         │         ▼
         │    Sample N random items
         │         │
         │         └─→ Return data
         │
         └─ NO → Check: Does raw data exist?
                  │
                  ├─ YES → Process raw data
                  │         │
                  │         ▼
                  │    Save as parquet
                  │         │
                  │         └─→ Return data
                  │
                  └─ NO → Use mock data (fallback)
                           │
                           └─→ Return mock data
```

## 📊 Data Processing Pipeline

### Movies Dataset Processing

```
Raw CSV (movies_metadata.csv)
         │
         ▼
Load with pandas (handle malformed rows)
         │
         ▼
Select columns: id, title, overview, genres, 
                vote_average, popularity, release_date
         │
         ▼
Drop rows with missing title/overview
         │
         ▼
Parse genres JSON → Extract genre names
         │
         ▼
Add primary genre field
         │
         ▼
Save as Parquet (compressed, columnar format)
         │
         ▼
✅ Optimized data ready!
```

### Music Dataset Processing

```
Raw CSV (tracks.csv)
         │
         ▼
Load with pandas
         │
         ▼
Select columns: id, name, artists, popularity,
                duration_ms, explicit, release_date
         │
         ▼
Drop rows with missing name/artists
         │
         ▼
Rename: name → title, artists → artist
         │
         ▼
Add default genre (can be enhanced)
         │
         ▼
Save as Parquet
         │
         ▼
✅ Ready!
```

### Books Dataset Processing

```
Raw CSV (books.csv)
         │
         ▼
Load with pandas (handle malformed rows)
         │
         ▼
Select columns: bookID, title, authors, 
                average_rating, isbn, language_code, num_pages
         │
         ▼
Drop rows with missing title/authors
         │
         ▼
Rename: bookID → id, authors → author, 
        average_rating → rating
         │
         ▼
Add default genre
         │
         ▼
Save as Parquet
         │
         ▼
✅ Ready!
```

## 🎯 Component Responsibilities

### KaggleDataLoader Class

```python
class KaggleDataLoader:
    
    datasets = {
        "movies": "rounakbanik/the-movies-dataset",
        "music": "yamaerenay/spotify-dataset-19212020-600k-tracks",
        "books": "jealousleopard/goodreadsbooks"
    }
    
    Methods:
    ├── download_dataset(category)
    │   └── Downloads from Kaggle API
    │
    ├── load_movies_data()
    │   └── Process movies CSV → parquet
    │
    ├── load_music_data()
    │   └── Process music CSV → parquet
    │
    ├── load_books_data()
    │   └── Process books CSV → parquet
    │
    ├── get_processed_data(category)
    │   └── Load parquet file or process raw
    │
    └── get_sample_data(category, n)
        └── Return N random items
```

### Recommendation Engine Integration

```python
async def collaborative_filtering():
    # Try to get real data
    real_data = data_loader.get_sample_data(category, n=50)
    
    if real_data:
        items = real_data  # Use Kaggle data
    else:
        items = mock_data  # Fallback
    
    # Calculate scores
    recommendations = []
    for item in items:
        score = calculate_score(item, preferences, feedback)
        recommendations.append({**item, "score": score})
    
    return sorted(recommendations, key=lambda x: x["score"])
```

## 🚀 Performance Characteristics

### Data Loading Speed

| Method | Time | Use Case |
|--------|------|----------|
| Parquet file | ~100ms | Production (cached) |
| CSV processing | ~5-10s | First time only |
| Kaggle download | ~2-5min | Setup only |
| Mock data | <1ms | Fallback |

### Storage Efficiency

| Format | Size | Load Time |
|--------|------|-----------|
| CSV (raw) | 1GB | 10s |
| Parquet (processed) | 100MB | 100ms |
| Compression ratio | 10:1 | 100x faster |

## 🔐 Security & Configuration

### Kaggle Credentials

```
~/.kaggle/kaggle.json
{
  "username": "your-username",
  "key": "your-api-key"
}

Permissions: 600 (read-only by user)
Location: User home directory
Never committed to Git
```

### Environment Variables (Optional)

```env
KAGGLE_USERNAME=your-username
KAGGLE_KEY=your-api-key
```

## 🎨 Data Schema

### Unified Item Schema

```python
{
    "id": str,           # Unique identifier
    "title": str,        # Item name
    "genre": str,        # Primary genre/category
    "description": str,  # Overview/details
    "score": float       # Recommendation score (0-1)
}
```

### Category-Specific Fields

**Movies:**
```python
{
    "id": "550",
    "title": "Fight Club",
    "genre": "Drama",
    "description": "An insomniac office worker...",
    "vote_average": 8.4,
    "popularity": 63.869,
    "release_date": "1999-10-15"
}
```

**Music:**
```python
{
    "id": "7qiZfU4dY1lWllzX7mPBI",
    "title": "Shape of You",
    "artist": "Ed Sheeran",
    "genre": "Pop",
    "popularity": 93,
    "duration_ms": 233713
}
```

**Books:**
```python
{
    "id": "1",
    "title": "Harry Potter and the Half-Blood Prince",
    "author": "J.K. Rowling",
    "genre": "Fantasy",
    "rating": 4.57,
    "isbn": "0439785960"
}
```

## 🔄 Update & Maintenance

### Refreshing Datasets

```bash
# Delete old data
rm -rf backend/data/

# Re-download
python setup_kaggle.py
```

### Adding New Datasets

1. Add to `datasets` dict in `data_loader.py`
2. Create `load_[category]_data()` method
3. Update `get_processed_data()` to handle new category
4. Run setup script

## 📈 Scalability

### Current Capacity
- Movies: 45,000 items
- Music: 600,000 items
- Books: 10,000 items
- Total: 655,000+ items

### Future Enhancements
- Add more datasets
- Implement caching layer
- Add database integration
- Use vector embeddings
- Implement real-time updates

## 🎯 Benefits

### Development
- ✅ Real data for testing
- ✅ Fast iteration
- ✅ Easy debugging

### Production
- ✅ Scalable pipeline
- ✅ Fast data access
- ✅ Automatic fallback

### Users
- ✅ Real recommendations
- ✅ Better quality
- ✅ More variety

---

**Architecture designed for performance, scalability, and ease of use!** 🚀
