"""
Kaggle Setup Script
Run this to download and process datasets
"""
import os
import sys
from pathlib import Path
from app.services.data_loader import KaggleDataLoader

def setup_kaggle_credentials():
    """Setup Kaggle API credentials"""
    print("=" * 60)
    print("KAGGLE SETUP")
    print("=" * 60)
    
    # Check if kaggle.json exists
    kaggle_dir = Path.home() / ".kaggle"
    kaggle_json = kaggle_dir / "kaggle.json"
    
    if kaggle_json.exists():
        print("✓ Kaggle credentials found!")
        return True
    
    print("\n⚠ Kaggle credentials not found!")
    print("\nTo setup Kaggle API:")
    print("1. Go to https://www.kaggle.com/account")
    print("2. Scroll to 'API' section")
    print("3. Click 'Create New Token'")
    print("4. Download kaggle.json")
    print("5. Place it in:", kaggle_dir)
    
    # Create .kaggle directory
    kaggle_dir.mkdir(exist_ok=True)
    
    print(f"\nCreated directory: {kaggle_dir}")
    print("Please place your kaggle.json file there and run this script again.")
    
    return False

def download_datasets():
    """Download all datasets"""
    loader = KaggleDataLoader()
    
    print("\n" + "=" * 60)
    print("DOWNLOADING DATASETS")
    print("=" * 60)
    
    datasets = ["movies", "music", "books"]
    
    for dataset in datasets:
        print(f"\n📥 Downloading {dataset} dataset...")
        try:
            success = loader.download_dataset(dataset)
            if success:
                print(f"✓ {dataset} downloaded successfully!")
            else:
                print(f"✗ Failed to download {dataset}")
        except Exception as e:
            print(f"✗ Error downloading {dataset}: {e}")

def process_datasets():
    """Process all datasets"""
    loader = KaggleDataLoader()
    
    print("\n" + "=" * 60)
    print("PROCESSING DATASETS")
    print("=" * 60)
    
    print("\n🎬 Processing movies...")
    movies_df = loader.load_movies_data()
    if movies_df is not None:
        print(f"✓ Processed {len(movies_df)} movies")
    
    print("\n🎵 Processing music...")
    music_df = loader.load_music_data()
    if music_df is not None:
        print(f"✓ Processed {len(music_df)} songs")
    
    print("\n📚 Processing books...")
    books_df = loader.load_books_data()
    if books_df is not None:
        print(f"✓ Processed {len(books_df)} books")

def main():
    """Main setup function"""
    print("\n🚀 Starting Kaggle Setup...\n")
    
    # Step 1: Check credentials
    if not setup_kaggle_credentials():
        sys.exit(1)
    
    # Step 2: Download datasets
    print("\nDo you want to download datasets? (y/n): ", end="")
    choice = input().lower()
    
    if choice == 'y':
        download_datasets()
        process_datasets()
    else:
        print("\nSkipping dataset download.")
        print("You can download later by running this script again.")
    
    print("\n" + "=" * 60)
    print("✓ SETUP COMPLETE!")
    print("=" * 60)
    print("\nYour recommendation engine is now ready to use real data!")
    print("Start the backend server: python main.py")

if __name__ == "__main__":
    main()
