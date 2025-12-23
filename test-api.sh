#!/bin/bash

# Quick test script for Board Service

echo "🧪 Testing Board Service..."
echo ""

# Test 1: Health Check
echo "1️⃣  Health Check"
curl -s http://localhost:3001/api/v1/health | python3 -m json.tool
echo -e "\n"

# Test 2: Create a Board
echo "2️⃣  Create Board"
BOARD_RESPONSE=$(curl -s -X POST http://localhost:3001/api/v1/boards \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Project", "description": "Testing board creation", "isPublic": false}')
echo "$BOARD_RESPONSE" | python3 -m json.tool
BOARD_ID=$(echo "$BOARD_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])" 2>/dev/null)
echo -e "\n"

if [ -n "$BOARD_ID" ]; then
  # Test 3: Get Board by ID
  echo "3️⃣  Get Board by ID"
  curl -s "http://localhost:3001/api/v1/boards/$BOARD_ID" | python3 -m json.tool
  echo -e "\n"

  # Test 4: Create Column
  echo "4️⃣  Create Column (To Do)"
  curl -s -X POST "http://localhost:3001/api/v1/boards/$BOARD_ID/columns" \
    -H "Content-Type: application/json" \
    -d '{"name": "To Do", "position": 0, "color": "#FF6B6B"}' | python3 -m json.tool
  echo -e "\n"

  # Test 5: Get All Boards
  echo "5️⃣  Get All Boards"
  curl -s http://localhost:3001/api/v1/boards | python3 -m json.tool
  echo -e "\n"
fi

echo "✅ Tests complete!"
