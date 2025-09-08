#!/bin/bash

# Docker Volume Test Script for Contract Images
# This script tests if the contract images volume is properly mounted and accessible

echo "🧪 Testing Contract Images Volume Setup..."
echo "=========================================="

# Test 1: Check if volume exists
echo "📁 Checking if contract_images volume exists..."
if docker volume ls | grep -q "contract_images"; then
    echo "✅ contract_images volume found"
else
    echo "❌ contract_images volume not found"
    echo "Run 'docker compose up' first to create the volume"
    exit 1
fi

# Test 2: Test directory creation inside container
echo "📝 Testing directory creation in volume..."
docker compose exec api mkdir -p /var/contract_images/test_contract_123
if [ $? -eq 0 ]; then
    echo "✅ Directory creation successful"
else
    echo "❌ Directory creation failed"
    exit 1
fi

# Test 3: Test file creation
echo "📄 Testing file creation in volume..."
docker compose exec api sh -c 'echo "Test contract image" > /var/contract_images/test_contract_123/test_image.txt'
if [ $? -eq 0 ]; then
    echo "✅ File creation successful"
else
    echo "❌ File creation failed"
    exit 1
fi

# Test 4: Test file reading
echo "👁️ Testing file reading from volume..."
TEST_CONTENT=$(docker compose exec api cat /var/contract_images/test_contract_123/test_image.txt)
if [[ "$TEST_CONTENT" == *"Test contract image"* ]]; then
    echo "✅ File reading successful"
else
    echo "❌ File reading failed"
    exit 1
fi

# Test 5: Test permissions
echo "🔒 Testing file permissions..."
docker compose exec api ls -la /var/contract_images/test_contract_123/
if [ $? -eq 0 ]; then
    echo "✅ Permission check successful"
else
    echo "❌ Permission check failed"
    exit 1
fi

# Cleanup
echo "🧹 Cleaning up test files..."
docker compose exec api rm -rf /var/contract_images/test_contract_123

echo ""
echo "🎉 All tests passed! Contract images volume is ready!"
echo "=========================================="
echo "Volume Details:"
docker volume inspect cortesia_contract_images | head -20
