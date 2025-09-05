@echo off
echo Quick Install - Cortesia System
echo ================================
echo.

cd /d "%~dp0app"

echo Installing Python dependencies globally...
pip install --upgrade fastapi uvicorn[standard] sqlalchemy==2.0.32 psycopg[binary] python-dotenv pydantic

REM Check if .env file exists
if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env
    echo.
    echo EDIT REQUIRED: Please update .env with your database URL
    echo Example: DATABASE_URL=postgresql://user:password@localhost:5432/dbname
    echo.
    notepad .env
    echo.
    echo Press any key after saving your database configuration...
    pause
)

echo.
echo Starting server...
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
