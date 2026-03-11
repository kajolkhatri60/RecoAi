@echo off
echo Installing Firebase dependencies...
echo.

call venv\Scripts\activate

echo Installing google-auth...
pip install google-auth==2.35.0

echo.
echo ✅ Installation complete!
echo.
echo Next steps:
echo 1. Follow FIREBASE_SETUP.md to get your credentials
echo 2. Run: python main.py
echo.
pause
