@echo off
echo Opening Cortesia Management System...
echo.

REM Start the backend server in a new window
start "Cortesia API Server" cmd /k "cd /d %~dp0 && quick_start.bat"

REM Wait a few seconds for server to start
echo Waiting for server to start...
timeout /t 8 /nobreak >nul

REM Start a simple HTTP server for the frontend
echo Starting frontend server...
cd /d "%~dp0frontend"

REM Try to use Python's built-in server
echo Frontend starting at: http://localhost:8080
start "" "http://localhost:8080"
python -m http.server 8080

echo.
echo Both servers are running:
echo - API Server: http://localhost:8000
echo - Frontend: http://localhost:8080
echo.
pause
