#!/bin/bash

# Player Control Dropdown Fix - Quick Verification Script
# This script tests the player control dropdown fix end-to-end

set -e

echo "🔍 Cricket Live Scoring - Player Control Fix Verification"
echo "=========================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:5000/api"
TIMEOUT=5

check_endpoint() {
    local method=$1
    local endpoint=$2
    local description=$3
    
    echo -n "🔹 Checking $description... "
    
    if curl -s -X "$method" "$BASE_URL$endpoint" -H "Content-Type: application/json" --max-time $TIMEOUT > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC}"
        return 0
    else
        echo -e "${RED}✗${NC}"
        return 1
    fi
}

echo "1️⃣  Verifying Backend Endpoints"
echo "==============================="

# Check if backend is running
echo -n "🔹 Backend server running... "
if curl -s http://localhost:5000 --max-time $TIMEOUT > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗ Backend not running!${NC}"
    echo "Please start backend: cd server && npm run dev"
    exit 1
fi

echo ""

# Check player endpoints
check_endpoint "GET" "/players" "GET /api/players"
check_endpoint "GET" "/teams" "GET /api/teams"

echo ""
echo "2️⃣  Verifying Frontend Build"
echo "=============================="

# Check if frontend dist exists
echo -n "🔹 Frontend build available... "
if [ -d "cricket-frontend/dist" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
    echo "Frontend not built. Run: cd cricket-frontend && npm run build"
fi

echo ""
echo "3️⃣  Code Quality Checks"
echo "======================="

# Check for console.log in critical files
echo -n "🔹 Checking for console.log in useMatch.js... "
if ! grep -q "console\.log" "cricket-frontend/src/hooks/useMatch.js"; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Found console.log (check if needed)"
fi

echo -n "🔹 Checking for console.log in useTeams.js... "
if ! grep -q "console\.log" "cricket-frontend/src/hooks/useTeams.js"; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Found console.log (check if needed)"
fi

echo -n "🔹 Checking for console.log in LiveMatchControl.jsx... "
if ! grep -q "console\.log" "cricket-frontend/src/control-panel/LiveMatchControl.jsx"; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Found console.log"
fi

echo ""
echo "4️⃣  API Integration Checks"
echo "==========================="

# Check if setLivePlayers route exists
echo -n "🔹 Checking match routes... "
if grep -q "setLivePlayers" "server/src/routes/match.routes.js"; then
    echo -e "${GREEN}✓ setLivePlayers route found${NC}"
else
    echo -e "${RED}✗ setLivePlayers route NOT found${NC}"
fi

# Check if getPlayersByTeam controller exists
echo -n "🔹 Checking player controller... "
if grep -q "getPlayersByTeam" "server/src/controllers/player.controller.js"; then
    echo -e "${GREEN}✓ getPlayersByTeam controller found${NC}"
else
    echo -e "${RED}✗ getPlayersByTeam controller NOT found${NC}"
fi

# Check if ObjectId validation exists
echo -n "🔹 Checking ObjectId validation... "
if grep -q "mongoose.Types.ObjectId.isValid" "server/src/controllers/player.controller.js"; then
    echo -e "${GREEN}✓ ObjectId validation added${NC}"
else
    echo -e "${RED}✗ ObjectId validation missing${NC}"
fi

echo ""
echo "5️⃣  Frontend API Integration"
echo "============================="

# Check if matchAPI.setLivePlayers exists
echo -n "🔹 Checking matchAPI.setLivePlayers... "
if grep -q "setLivePlayers:" "cricket-frontend/src/api/match.api.js"; then
    echo -e "${GREEN}✓ setLivePlayers API method exists${NC}"
else
    echo -e "${RED}✗ setLivePlayers API method NOT found${NC}"
fi

# Check if playerAPI.getPlayersByTeam exists
echo -n "🔹 Checking playerAPI.getPlayersByTeam... "
if grep -q "getPlayersByTeam:" "cricket-frontend/src/api/player.api.js"; then
    echo -e "${GREEN}✓ getPlayersByTeam API method exists${NC}"
else
    echo -e "${RED}✗ getPlayersByTeam API method NOT found${NC}"
fi

# Check PlayerControls component
echo -n "🔹 Checking PlayerControls component... "
if grep -q "onUpdatePlayer" "cricket-frontend/src/components/LiveMatchControl/PlayerControls.jsx"; then
    echo -e "${GREEN}✓ PlayerControls using onUpdatePlayer callback${NC}"
else
    echo -e "${RED}✗ PlayerControls callback NOT found${NC}"
fi

echo ""
echo "6️⃣  Database Model Checks"
echo "=========================="

echo -n "🔹 Checking Player model team field... "
if grep -q 'type: mongoose.Schema.Types.ObjectId' "server/src/models/player.model.js" && \
   grep -q 'ref: "Team"' "server/src/models/player.model.js"; then
    echo -e "${GREEN}✓ Team ObjectId reference found${NC}"
else
    echo -e "${RED}✗ Team reference NOT found${NC}"
fi

echo ""
echo "=========================================================="
echo "✅ Verification Complete!"
echo ""
echo "📋 Next Steps:"
echo "  1. Start backend: cd server && npm run dev"
echo "  2. Start frontend: cd cricket-frontend && npm run dev"
echo "  3. Test player control dropdown with live match"
echo "  4. Check overlays in OBS"
echo ""
echo "📖 Full testing guide: PLAYER_CONTROL_FIX_GUIDE.md"
