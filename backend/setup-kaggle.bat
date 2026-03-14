@echo off
echo ========================================
echo Kaggle Dataset Setup
echo ========================================
echo.

REM Activate virtual environment
if exist venv\Scripts\activate.bat (
    call venv\Scripts\activate.bat
    echo Virtual environment activated
) else (
    echo ERROR: Virtual environment not found!
    echo Please run setup.bat first
    pause
    exit /b 1
)

echo.
echo Installing Kaggle dependencies...
pip install kaggle pandas numpy scikit-learn pyarrow

echo.
echo ========================================
echo Running Kaggle setup script...
echo ========================================
python setup_kaggle.py

echo.
echo ========================================
echo Setup Complete!
echo ========================================
pause
