# Kaggle Integration - Backend

## 🎯 Overview

This backend now includes full Kaggle dataset integration for real recommendation data.

## 📦 New Dependencies

```txt
kaggle==1.6.17          # Kaggle API
pandas==2.2.0           # Data processing
numpy==1.26.4           # Numerical computing
scikit-learn==1.4.0     # ML algorithms
pyarrow==15.0.0         # Fast data storage
```

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Setup Kaggle
```bash
# Get API key from kaggle.com/account
# Place kaggle.json in ~/.kaggle/

# Run setup
python setup_kaggle.py
```

### 3. Test Integration
```bash
python test_kaggle.py
```

## 📁 New Files

```
backend/
├── app/
│   └── services/
│       └── data_loader.py       # Kaggle data loader
├── data/                        # Data storage (auto-created)
│   ├── raw/                     # Downloaded datasets
│   └── processed/               # Optimized data
├── setup_kaggle.py              # Setup script
├── test_kaggle.py               # Test script
└── setup-kaggle.bat             # Windows setup
```

## 🎮 Usage

### In Your Code
```python
from app.services.data_loader import data_loader

# Get sample data
movies = data_loader.get_sample_data("movies", n=100)

# Get full dataset
df = data_loader.get_processed_data("movies")

# Download dataset
data_loader.download_dataset("books")
```

### Recommendation Engine
```python
from app.services.recommendation.engine import generate_recommendations

# Automatically uses real data if available
recommendations = await generate_recommendations(user_id, "movies")
```

## 📊 Available Datasets

| Category | Dataset | Size | Items |
|----------|---------|------|-------|
| Movies | TMDB Movies | ~1GB | 45,000+ |
| Music | Spotify Tracks | ~150MB | 600,000+ |
| Books | Goodreads | ~10MB | 10,000+ |

## 🔧 Configuration

### Environment Variables (Optional)
```env
KAGGLE_USERNAME=your-username
KAGGLE_KEY=your-api-key
```

### Kaggle Credentials
Place `kaggle.json` in:
- Windows: `C:\Users\YourName\.kaggle\`
- Mac/Linux: `~/.kaggle/`

## 🧪 Testing

```bash
# Test data loader
python test_kaggle.py

# Test in Python shell
python
>>> from app.services.data_loader import data_loader
>>> movies = data_loader.get_sample_data("movies", n=5)
>>> print(movies[0]['title'])
```

## 📖 Documentation

- `../KAGGLE_QUICK_START.md` - 5-minute setup
- `../KAGGLE_SETUP.md` - Detailed guide
- `../INSTALL_KAGGLE.md` - Complete installation
- `../KAGGLE_INTEGRATION_SUMMARY.md` - Overview

## 🔍 Troubleshooting

### "kaggle.json not found"
```bash
# Check if file exists
ls ~/.kaggle/kaggle.json  # Mac/Linux
dir %USERPROFILE%\.kaggle\kaggle.json  # Windows
```

### "401 Unauthorized"
- Re-download kaggle.json from kaggle.com/account

### "Dataset not found"
- Accept terms on Kaggle website
- Visit dataset page and click "Download"

### Import errors
```bash
pip install --upgrade -r requirements.txt
```

## 🎯 Features

- ✅ Automatic dataset download
- ✅ Data cleaning & processing
- ✅ Fast parquet storage
- ✅ Automatic fallback to mock data
- ✅ Easy API for data access
- ✅ Integrated with recommendation engine

## 📈 Performance

- Parquet files load 10x faster than CSV
- Processed data cached for instant access
- Sample data for quick testing
- Full datasets for production

## 🚀 Next Steps

1. Run setup: `python setup_kaggle.py`
2. Test integration: `python test_kaggle.py`
3. Start server: `python main.py`
4. Test API: `curl http://localhost:5000/api/recommendations/movies`

---

**Ready to use real data!** 🎉
