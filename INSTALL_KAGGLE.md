# Complete Kaggle Installation Guide

## 📦 What's Been Added

Your project now includes:

1. ✅ **Kaggle API Integration** - Download datasets automatically
2. ✅ **Data Loader Service** - Process and clean datasets
3. ✅ **Updated Recommendation Engine** - Uses real data
4. ✅ **Setup Scripts** - Automated installation
5. ✅ **Test Scripts** - Verify everything works

## 🎯 Installation Steps

### Step 1: Install Python Dependencies

```bash
cd backend

# Activate virtual environment
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install new packages
pip install -r requirements.txt
```

**New packages installed:**
- `kaggle` - Kaggle API client
- `pandas` - Data manipulation
- `numpy` - Numerical computing
- `scikit-learn` - Machine learning
- `pyarrow` - Fast data storage

### Step 2: Get Kaggle API Credentials

1. **Create Kaggle Account** (if you don't have one)
   - Go to https://www.kaggle.com
   - Sign up for free

2. **Generate API Token**
   - Go to https://www.kaggle.com/account
   - Scroll to "API" section
   - Click "Create New Token"
   - This downloads `kaggle.json`

3. **Install Credentials**

   **Windows:**
   ```cmd
   # Create .kaggle directory
   mkdir %USERPROFILE%\.kaggle
   
   # Copy kaggle.json (adjust Downloads path if needed)
   copy %USERPROFILE%\Downloads\kaggle.json %USERPROFILE%\.kaggle\
   ```

   **Mac/Linux:**
   ```bash
   # Create .kaggle directory
   mkdir -p ~/.kaggle
   
   # Copy kaggle.json
   cp ~/Downloads/kaggle.json ~/.kaggle/
   
   # Set permissions
   chmod 600 ~/.kaggle/kaggle.json
   ```

### Step 3: Download Datasets

**Option A: Automated (Recommended)**
```bash
cd backend
python setup_kaggle.py
```

This will:
- Verify your credentials
- Download all datasets
- Process and clean data
- Save optimized files

**Option B: Manual**
```bash
cd backend
setup-kaggle.bat  # Windows
# ./setup-kaggle.sh  # Mac/Linux (if created)
```

**Option C: Individual Datasets**
```python
# In Python shell
from app.services.data_loader import data_loader

# Download specific dataset
data_loader.download_dataset("movies")
data_loader.download_dataset("music")
data_loader.download_dataset("books")
```

### Step 4: Verify Installation

```bash
cd backend
python test_kaggle.py
```

You should see:
```
✓ Got 5 items
Sample: The Shawshank Redemption
✓ Got 5 recommendations
Top recommendation: Inception
```

## 📊 Datasets Overview

### Movies Dataset
- **Name:** The Movies Dataset
- **Size:** ~45,000 movies
- **Download:** ~1GB
- **Processed:** ~100MB
- **Fields:** title, overview, genres, ratings, popularity, release_date

### Music Dataset
- **Name:** Spotify Dataset 1921-2020
- **Size:** 600,000+ tracks
- **Download:** ~150MB
- **Processed:** ~50MB
- **Fields:** name, artists, popularity, duration, release_date

### Books Dataset
- **Name:** Goodreads Books
- **Size:** 10,000+ books
- **Download:** ~10MB
- **Processed:** ~5MB
- **Fields:** title, authors, ratings, ISBN, pages, language

## 🔧 Configuration

### Environment Variables (Optional)

Add to `backend/.env`:
```env
KAGGLE_USERNAME=your-username
KAGGLE_KEY=your-api-key
```

**Note:** Not required if you have `~/.kaggle/kaggle.json`

### Data Storage

Data is stored in:
```
backend/
├── data/
│   ├── raw/              # Original downloads
│   │   ├── movies/
│   │   ├── music/
│   │   └── books/
│   └── processed/        # Optimized files
│       ├── movies.parquet
│       ├── music.parquet
│       └── books.parquet
```

**Storage Requirements:**
- Raw data: ~1.2GB
- Processed data: ~150MB
- Total: ~1.4GB

## 🚀 Usage

### In Your Code

The recommendation engine automatically uses real data:

```python
from app.services.recommendation.engine import generate_recommendations

# Get movie recommendations
recommendations = await generate_recommendations(user_id, "movies")

# Get music recommendations
recommendations = await generate_recommendations(user_id, "songs")

# Get book recommendations
recommendations = await generate_recommendations(user_id, "books")
```

### Direct Data Access

```python
from app.services.data_loader import data_loader

# Get 100 random movies
movies = data_loader.get_sample_data("movies", n=100)

# Get processed DataFrame
import pandas as pd
df = data_loader.get_processed_data("movies")
print(f"Total movies: {len(df)}")
```

## 🔍 Troubleshooting

### Issue: "kaggle.json not found"

**Solution:**
```bash
# Verify file exists
# Windows:
dir %USERPROFILE%\.kaggle\kaggle.json

# Mac/Linux:
ls -la ~/.kaggle/kaggle.json
```

If not found, re-download from kaggle.com/account

### Issue: "401 Unauthorized"

**Causes:**
- Invalid API credentials
- Expired token

**Solution:**
1. Go to kaggle.com/account
2. Delete old token
3. Create new token
4. Replace kaggle.json

### Issue: "403 Forbidden"

**Cause:** Dataset terms not accepted

**Solution:**
1. Visit dataset page on Kaggle
2. Click "Download" button (accepts terms)
3. Try download again

### Issue: "Dataset not found"

**Solution:**
```bash
# Check internet connection
ping kaggle.com

# Verify dataset name
python -c "from app.services.data_loader import data_loader; print(data_loader.datasets)"
```

### Issue: "Memory Error"

**Cause:** Large dataset processing

**Solution:**
```python
# Process in chunks
df = pd.read_csv('large_file.csv', chunksize=10000)
for chunk in df:
    process(chunk)
```

### Issue: Import errors

**Solution:**
```bash
# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Or specific package
pip install --upgrade kaggle pandas numpy
```

## 📈 Performance Tips

1. **Use Processed Data**
   - Parquet files load 10x faster than CSV
   - Already cleaned and optimized

2. **Cache Results**
   - Processed data is cached automatically
   - No need to re-download

3. **Sample Data**
   - Use `n` parameter to limit results
   - Faster for testing

4. **Update Periodically**
   - Re-run setup every few months
   - Gets latest dataset versions

## 🎓 Advanced Usage

### Add Custom Dataset

Edit `backend/app/services/data_loader.py`:

```python
class KaggleDataLoader:
    def __init__(self):
        self.datasets = {
            "movies": "rounakbanik/the-movies-dataset",
            "music": "yamaerenay/spotify-dataset-19212020-600k-tracks",
            "books": "jealousleopard/goodreadsbooks",
            "custom": "username/dataset-name"  # Add here
        }
    
    def load_custom_data(self):
        # Add processing logic
        pass
```

### Use Different Datasets

Popular alternatives:
- Movies: `tmdb/tmdb-movie-metadata`
- Music: `rodolfofigueroa/spotify-12m-songs`
- Books: `zygmunt/goodbooks-10k`

### Export Data

```python
# Export to CSV
df = data_loader.get_processed_data("movies")
df.to_csv("movies_export.csv", index=False)

# Export to JSON
df.to_json("movies_export.json", orient="records")
```

## 📚 Resources

- [Kaggle API Docs](https://github.com/Kaggle/kaggle-api)
- [Pandas Guide](https://pandas.pydata.org/docs/user_guide/index.html)
- [Dataset Search](https://www.kaggle.com/datasets)

## ✅ Checklist

- [ ] Python dependencies installed
- [ ] Kaggle account created
- [ ] API token downloaded
- [ ] kaggle.json placed in ~/.kaggle/
- [ ] Datasets downloaded
- [ ] Test script passed
- [ ] Backend server running
- [ ] Real data showing in API

## 🎉 Success!

If all steps completed, you now have:
- ✅ Real movie data (45K+ movies)
- ✅ Real music data (600K+ songs)
- ✅ Real book data (10K+ books)
- ✅ Automated data pipeline
- ✅ Fast, optimized storage

Your recommendation engine is now powered by real data! 🚀

---

**Next Steps:**
1. Start backend: `python main.py`
2. Test API: `curl http://localhost:5000/api/recommendations/movies`
3. Build amazing features!

Need help? Check [KAGGLE_SETUP.md](KAGGLE_SETUP.md) for more details.
