@echo off
echo Creating Python Virtual Environment...
python -m venv venv

echo.
echo Activating Virtual Environment...
call venv\Scripts\activate

echo.
echo Installing Dependencies...
pip install -r requirements.txt

echo.
echo Copying Environment File...
copy .env.example .env

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Edit .env file with your MongoDB URI and JWT secret
echo 2. Run: start-backend.bat
echo.
pause
