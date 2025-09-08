@echo off
echo 🧪 Testing Contract Images Volume Setup...
echo ==========================================

REM Test 1: Check if containers are running
echo 📦 Checking if containers are running...
docker compose ps | findstr "cortesia-api" >nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ API container not running
    echo Run 'docker compose up -d' first
    exit /b 1
)
echo ✅ API container is running

REM Test 2: Test directory creation inside container
echo 📁 Testing directory creation in volume...
docker compose exec api mkdir -p /var/contract_images/test_contract_123
if %ERRORLEVEL% EQU 0 (
    echo ✅ Directory creation successful
) else (
    echo ❌ Directory creation failed
    exit /b 1
)

REM Test 3: Test file creation
echo 📄 Testing file creation in volume...
docker compose exec api sh -c "echo 'Test contract image' > /var/contract_images/test_contract_123/test_image.txt"
if %ERRORLEVEL% EQU 0 (
    echo ✅ File creation successful
) else (
    echo ❌ File creation failed
    exit /b 1
)

REM Test 4: Test file reading
echo 👁️ Testing file reading from volume...
docker compose exec api cat /var/contract_images/test_contract_123/test_image.txt
if %ERRORLEVEL% EQU 0 (
    echo ✅ File reading successful
) else (
    echo ❌ File reading failed
    exit /b 1
)

REM Test 5: Test permissions
echo 🔒 Testing file permissions...
docker compose exec api ls -la /var/contract_images/test_contract_123/
if %ERRORLEVEL% EQU 0 (
    echo ✅ Permission check successful
) else (
    echo ❌ Permission check failed
    exit /b 1
)

REM Cleanup
echo 🧹 Cleaning up test files...
docker compose exec api rm -rf /var/contract_images/test_contract_123

echo.
echo 🎉 All tests passed! Contract images volume is ready!
echo ==========================================
echo Volume Details:
docker volume inspect cortesia_contract_images
echo.
