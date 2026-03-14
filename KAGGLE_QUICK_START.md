# 🚀 Kaggle Integration - Quick Start

Get real data from Kaggle in 5 minutes!

## ⚡ Super Quick Setup

### 1. Get Kaggle API Key (2 minutes)
1. Go to https://www.kaggle.com/account
2. Click "Create New Token" under API section
3. Download `kaggle.json`

### 2. Install Credentials (1 minute)

**Windows (PowerShell):**
```powershell
# Create directory
mkdir $env:USERPROFILE\.kaggle

# Copy file (adjust path to your Downloads)
copy $env:USERPROFILE\Downloads\kaggle.json $env:USERPROFILE\.kaggle\
```

**Windows (Command Prompt):**
```cmd
mkdir %USERPROFILE%\.kaggle
copy %USERPROFILE%\Downloads\kaggle.json %USERPROFILE%\.kaggle\
```

### 3. Run Setup (2 minutes)

```bash
cd backend
setup-kaggle.bat
```

That's it! 🎉

## 🎯 What You Get

- **45,000+ Movies** from TMDB
- **600,000+ Songs** from Spotify
- **10,000+ Books** from Goodreads

## ✅ Verify It Works

Start your backend:
```bash
cd backend
start-backend.bat
```

Test the API:
```bash
curl http://localhost:5000/api/recommendations/movies
```

You should see real movie data instead of mock data!

## 🔧 Troubleshooting

**"kaggle.json not found"**
- Make sure you placed it in `C:\Users\YourName\.kaggle\`

**"401 Unauthorized"**
- Re-download kaggle.json from kaggle.com/account

**"Dataset not found"**
- Accept terms on Kaggle website first
- Visit the dataset page and click "Download"

## 📖 Full Documentation

See [KAGGLE_SETUP.md](KAGGLE_SETUP.md) for detailed guide.

---

**Pro Tip:** Datasets are cached locally, so they only download once!
