#!/bin/bash

echo "========================================="
echo "  Cortesia Vehicle Management System"
echo "  One-Click Docker Deployment"
echo "========================================="
echo

echo "[1/4] Stopping existing containers..."
docker compose down 2>/dev/null

echo "[2/4] Pulling latest images..."
docker compose pull

echo "[3/4] Building and starting services..."
docker compose up --build -d

echo "[4/4] Checking service health..."
sleep 10
docker compose ps

echo
echo "========================================="
echo "  Deployment Complete!"
echo "========================================="
echo "  Frontend: http://localhost"
echo "  API:      http://localhost/api"
echo "  API Docs: http://localhost/api/docs"
echo "========================================="
echo

read -p "Press Enter to view logs..."
docker compose logs --tail=50
