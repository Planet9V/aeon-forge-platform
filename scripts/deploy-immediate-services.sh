#!/bin/bash

# AEON-FORGE Immediate MCP Services Deployment Script
# Deploys services that don't require API keys

set -e

echo "🔥 AEON-FORGE MCP Immediate Services Deployment"
echo "=============================================="
echo "Timestamp: $(date)"
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[0;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}ℹ️  Deploying services that don't require API keys...${NC}"
echo ""

# Navigate to project directory
cd "$(dirname "$0")/.."

echo -e "${BLUE}📍 Current directory: $(pwd)${NC}"
echo ""

# Deploy Mark it Down (if not already running)
echo -e "${YELLOW}🚀 Deploying Mark it Down MCP service...${NC}"
if docker ps | grep -q "aeon-forge-markitdown"; then
    echo -e "${GREEN}✅ Mark it Down already running${NC}"
else
    docker compose -f docker/docker-compose.mcp.yml up -d markitdown-mcp
    echo -e "${GREEN}✅ Mark it Down deployed${NC}"
fi
echo ""

# Deploy Image Sorcery (if not already running)
echo -e "${YELLOW}🚀 Deploying Image Sorcery MCP service...${NC}"
if docker ps | grep -q "aeon-forge-imagesorcery"; then
    echo -e "${GREEN}✅ Image Sorcery already running${NC}"
else
    docker compose -f docker/docker-compose.mcp.yml up -d imagesorcery-mcp
    echo -e "${GREEN}✅ Image Sorcery deployed${NC}"
fi
echo ""

# Wait for services to start
echo -e "${BLUE}⏳ Waiting for services to start up...${NC}"
sleep 10

# Test deployed services
echo -e "${BLUE}🧪 Testing deployed services...${NC}"
echo ""

# Test Mark it Down
echo -e "${YELLOW}Testing Mark it Down...${NC}"
if bash scripts/test-individual-mcp.sh test markitdown > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Mark it Down is operational${NC}"
else
    echo -e "${RED}❌ Mark it Down test failed${NC}"
fi

# Test Image Sorcery
echo -e "${YELLOW}Testing Image Sorcery...${NC}"
if bash scripts/test-individual-mcp.sh test imagesorcery > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Image Sorcery is operational${NC}"
else
    echo -e "${RED}❌ Image Sorcery test failed${NC}"
fi

echo ""
echo -e "${GREEN}🎉 Immediate services deployment complete!${NC}"
echo ""

# Show container status
echo -e "${BLUE}📊 Container Status:${NC}"
docker ps --filter name=aeon-forge --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo ""
echo -e "${BLUE}📋 Services Now Available:${NC}"
echo -e "  • Mark it Down:   http://localhost:3002 (Document conversion)"
echo -e "  • Image Sorcery:  http://localhost:3003 (Computer vision & image processing)"

echo ""
echo -e "${YELLOW}⚠️  Services Awaiting API Keys:${NC}"
echo -e "  • Codacity:      Requires CODACY_API_TOKEN"
echo -e "  • Hugging Face:  Requires HUGGINGFACE_API_TOKEN"  
echo -e "  • Firecrawl:     Requires FIRECRAWL_API_KEY"
echo -e "  • DeepWiki:      Requires DEEPWIKI_API_KEY"
echo -e "  • Notion:        Requires NOTION_API_KEY + NOTION_DATABASE_ID"

echo ""
echo -e "${BLUE}📖 Next Steps:${NC}"
echo -e "  1. Get API keys using: docs/MCP_API_KEY_SETUP_GUIDE.md"
echo -e "  2. Set environment variables or create .env file"
echo -e "  3. Deploy remaining services with API keys"
echo -e "  4. Run comprehensive tests: node scripts/test-mcp-servers.js"

echo ""
echo -e "${GREEN}🔥 AEON-FORGE MCP deployment ready for expansion! 🚀${NC}"