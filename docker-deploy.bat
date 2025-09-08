@echo off
echo =========================================
echo   Cortesia Vehicle Management System
echo   One-Click Docker Deployment
echo =========================================
echo.

echo [1/4] Stopping existing containers...
docker compose down 2>nul

echo [2/4] Pulling latest images...
docker compose pull

echo [3/4] Building and starting services...
docker compose up --build -d

echo [4/4] Checking service health...
timeout /t 10 /nobreak >nul
docker compose ps

echo.
echo =========================================
echo   Deployment Complete!
echo =========================================
echo   Frontend: http://localhost
echo   API:      http://localhost/api
echo   API Docs: http://localhost/api/docs
echo =========================================
echo.
echo Press any key to view logs...
pause >nul
docker compose logs --tail=50