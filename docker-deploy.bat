@echo off
echo ========================================
echo    CORTESIA DOCKER DEPLOYMENT
echo ========================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not installed or not running
    echo Please install Docker Desktop and try again
    pause
    exit /b 1
)

echo Docker is available ✓
echo.

REM Check if docker-compose is available
docker compose version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker Compose is not available
    echo Please ensure Docker Desktop is properly installed
    pause
    exit /b 1
)

echo Docker Compose is available ✓
echo.

REM Stop any existing containers
echo Stopping existing containers...
docker compose down 2>nul

REM Build and start the services
echo Building and starting services...
echo This may take a few minutes on first run...
echo.

docker compose up --build -d

if errorlevel 1 (
    echo.
    echo ERROR: Failed to start services
    echo Check the error messages above
    pause
    exit /b 1
)

echo.
echo ========================================
echo    DEPLOYMENT SUCCESSFUL!
echo ========================================
echo.
echo Your Cortesia system is now running:
echo.
echo  🌐 Frontend:  http://localhost
echo  🔧 API:       http://localhost/api
echo  📊 API Docs:  http://localhost/api/docs
echo  🗄️  Database: localhost:5432
echo.
echo To stop the system: docker compose down
echo To view logs:       docker compose logs -f
echo.
echo Opening frontend in browser...
start "" "http://localhost"

pause
