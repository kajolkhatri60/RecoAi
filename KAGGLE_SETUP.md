# Kaggle Dataset Integration Guide

This guide will help you integrate real datasets from Kaggle into your recommendation engine.

## 🎯 What's Included

Your project now supports real data from Kaggle for:
- **Movies** - The Movies Dataset (45,000+ movies)
- **Music** - Spotify Dataset (600K+ tracks)
- **Books** - Goodreads Books (10,000+ books)

## 📋 Prerequisites

1. **Kaggle Account** - Sign up at [kaggle.com](https://www.kaggle.com)
2. **Python 3.8+** - Already installed
3. **Virtual Environment** - Already set up

## 🚀 Quick Setup (5 minutes)

### Step 1: Get Kaggle API Credentials

1. Go to [kaggle.com/account](https://www.kaggle.com/account)
2. Scroll down to **API** section
3. Click **"Create New Token"**
4. Download `kaggle.json` file

### Step 2: Install Kaggle Credentials

**Windows:**
```bash
# Create .kaggle directory in your home folder
mkdir %USERPROFILE%\.kaggle

# Copy kaggle.json to .kaggle folder
copy Downloads\kaggle.json %USERPROFILE%\.kaggle\

# Set permissions (optional but recommended)
icacls %USERPROFILE%\.kaggle\kaggle.json /inheritance:r /grant:r "%USERNAME%:R"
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

### Step 3: Install Dependencies

```bash
cd backend

# Activate virtual environment
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install new packages
pip install -r requirements.txt
```

### Step 4: Download & Process Datasets

```bash
# Run the setup script
python setup_kaggle.py
```

This will:
- ✓ Verify your Kaggle credentials
- ✓ Download datasets (movies, music, books)
- ✓ Process and clean the data
- ✓ Save processed data for fast access

**Note:** First download may take 5-10 minutes depending on your internet speed.

## 📁 Data Structure

After setup, your data will be organized as:

```
backend/
├── data/
│   ├── raw/              # Original Kaggle datasets
│   │   ├── movies/
│   │   ├── music/
│   │   └── books/
│   └── processed/        # Cleaned & optimized data
│       ├── movies.parquet
│       ├── music.parquet
│       └── books.parquet
```

## 🎮 Usage

The recommendation engine automatically uses real data when available:

```python
# In your code, it just works!
recommendations = await generate_recommendations(user_id, "movies")
# Returns real movie data from Kaggle
```

**Fallback:** If datasets aren't downloaded, the system automatically uses mock data.

## 🔧 Manual Dataset Management

### Download specific dataset:
```python
from app.services.data_loader import data_loader

# Download only movies
data_loader.download_dataset("movies")

# Download only music
data_loader.download_dataset("music")

# Download only books
data_loader.download_dataset("books")
```

### Get sample data:
```python
# Get 100 random movies
movies = data_loader.get_sample_data("movies", n=100)

# Get 50 random songs
songs = data_loader.get_sample_data("songs", n=50)
```

## 📊 Available Datasets

### 1. Movies Dataset
- **Source:** The Movies Dataset by Rounak Banik
- **Size:** ~45,000 movies
- **Fields:** title, overview, genres, ratings, popularity
- **Kaggle:** [rounakbanik/the-movies-dataset](https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset)

### 2. Music Dataset
- **Source:** Spotify Dataset 1921-2020
- **Size:** 600K+ tracks
- **Fields:** name, artists, popularity, duration
- **Kaggle:** [yamaerenay/spotify-dataset-19212020-600k-tracks](https://www.kaggle.com/datasets/yamaerenay/spotify-dataset-19212020-600k-tracks)

### 3. Books Dataset
- **Source:** Goodreads Books
- **Size:** 10,000+ books
- **Fields:** title, authors, ratings, ISBN
- **Kaggle:** [jealousleopard/goodreadsbooks](https://www.kaggle.com/datasets/jealousleopard/goodreadsbooks)

## 🔍 Troubleshooting

### "401 Unauthorized" Error
- Your kaggle.json credentials are invalid
- Re-download from kaggle.com/account

### "403 Forbidden" Error
- Accept dataset terms on Kaggle website
- Visit the dataset page and click "Download"

### "Dataset not found" Error
- Check your internet connection
- Verify dataset name is correct

### Import Error
```bash
# Reinstall dependencies
pip install --upgrade kaggle pandas numpy scikit-learn
```

## 🎯 Next Steps

1. ✅ Setup complete? Start your backend:
   ```bash
   python main.py
   ```

2. 🧪 Test the API:
   ```bash
   # Get movie recommendations
   curl http://localhost:5000/api/recommendations/movies
   ```

3. 🚀 Enhance recommendations:
   - Add more sophisticated ML algorithms
   - Implement collaborative filtering
   - Add content-based filtering
   - Use similarity metrics

## 📚 Additional Resources

- [Kaggle API Documentation](https://github.com/Kaggle/kaggle-api)
- [Pandas Documentation](https://pandas.pydata.org/docs/)
- [Scikit-learn Guide](https://scikit-learn.org/stable/)

## 💡 Tips

- **Storage:** Datasets take ~500MB-1GB of space
- **Performance:** Processed parquet files load 10x faster than CSV
- **Updates:** Re-run `setup_kaggle.py` to refresh datasets
- **Custom Datasets:** Add your own in `data_loader.py`

---

Need help? Check the logs or open an issue!
