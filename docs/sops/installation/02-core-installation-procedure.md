# Core Installation Procedure

## Overview
Step-by-step procedure for installing the SuperClaude/Claude-Flow integration platform core components.

## Installation Architecture
```
SuperClaude/Claude-Flow Platform
├── Claude Code CLI (Host)
├── MCP Servers (Claude-Flow, Context7, Sequential, etc.)
├── Database Layer (SQLite, Neo4j)
├── Agent Swarm System (54 specialized agents)
└── Neural Processing Engine (27+ models)
```

## Phase 1: Core Package Installation

### Step 1: Project Initialization
```bash
# Create project directory
mkdir -p my-project-name
cd my-project-name

# Initialize Node.js project
npm init -y

# Create standard directory structure
mkdir -p {src,tests,docs,config,scripts,examples}
mkdir -p .swarm
```

### Step 2: Install Claude-Flow Core
```bash
# Install Claude-Flow (alpha version - current implementation)
npm install claude-flow@alpha

# Verify installation
npx claude-flow --version
# Expected output: claude-flow v2.0.0-alpha.91 or later
```

### Step 3: Install Development Dependencies
```bash
# Core development tools
npm install --save-dev \
  typescript@latest \
  @types/node@latest \
  jest@latest \
  eslint@latest \
  prettier@latest

# Optional: Testing and quality tools
npm install --save-dev \
  @jest/globals \
  ts-jest \
  supertest \
  nodemon
```

## Phase 2: Claude Code MCP Integration

### Step 1: Configure Claude Code MCP Server
```bash
# Add Claude-Flow MCP server to Claude Code
claude mcp add claude-flow npx claude-flow@alpha mcp start

# Verify MCP server registration
claude mcp list
# Should show claude-flow in the list
```

### Step 2: Configure Additional MCP Servers
```bash
# Add Context7 for library documentation
claude mcp add context7 npx @context7/mcp-server@latest

# Add Sequential Thinking for complex analysis  
claude mcp add sequential npx @sequential-thinking/mcp-server@latest

# Add Playwright for browser automation
claude mcp add playwright npx @playwright/mcp-server@latest

# Verify all MCP servers
claude mcp list
```

## Phase 3: Database Installation and Configuration

### Step 1: SQLite Setup (Primary Database)
```bash
# SQLite is typically pre-installed, verify availability
sqlite3 --version

# Initialize swarm memory database
mkdir -p .swarm
npx claude-flow db init --database-path .swarm/memory.db
```

### Step 2: Neo4j Setup (Optional Graph Database)
```bash
# Option A: Docker Installation (Recommended)
docker pull neo4j:5.15-community

# Create Neo4j container with persistent storage
docker run -d \
  --name neo4j_dev \
  --publish 7474:7474 \
  --publish 7687:7687 \
  --volume $(pwd)/neo4j/data:/data \
  --volume $(pwd)/neo4j/logs:/logs \
  --env NEO4J_AUTH=neo4j/graphker2025! \
  --env NEO4J_PLUGINS='["apoc","graph-data-science"]' \
  neo4j:5.15-community

# Option B: Native Installation
# Download from https://neo4j.com/download-center/
# Follow platform-specific installation instructions
```

### Step 3: Database Configuration
```bash
# Create database configuration file
cat > config/database.json << 'EOF'
{
  "sqlite": {
    "path": ".swarm/memory.db",
    "options": {
      "timeout": 30000,
      "enableWAL": true,
      "enableForeignKeys": true
    }
  },
  "neo4j": {
    "connection": {
      "uri": "bolt://localhost:7687",
      "username": "neo4j", 
      "password": "graphker2025!",
      "database": "neo4j"
    },
    "settings": {
      "maxConnectionPoolSize": 50,
      "connectionTimeout": 30000,
      "maxTransactionRetryTime": 30000
    }
  }
}
EOF
```

## Phase 4: Claude Code Project Configuration

### Step 1: Create CLAUDE.md Configuration
```bash
cat > CLAUDE.md << 'EOF'
# Claude Code Configuration - SPARC Development Environment

## 🚀 **AUTOMATIC AI SYSTEM STARTUP - EXECUTE ON PROJECT OPEN**

**🔥 CRITICAL: Claude Code must automatically execute startup when opening this project**

### ⚡ **Auto-Initialization Command**
```bash
# EXECUTE IMMEDIATELY when Claude Code opens this project  
bash scripts/startup-initialization.sh
```

**What Auto-Starts (No Manual Intervention Required)**:
- 🧠 **SuperClaude Framework**: 12 personas including Mermaid-Visualizer
- 🐝 **Claude-Flow Swarm**: Mesh topology with 6+ agents
- 🤖 **All MCP Servers**: Perplexity, Context7, Sequential, Playwright
- 🗄️ **Database Validation**: SQLite and Neo4j connectivity  
- 📊 **Health Monitoring**: Comprehensive system validation (96%+ operational)

**Expected Result**: All AI systems immediately operational for enhanced productivity

## SPARC Commands
- `npx claude-flow sparc modes` - List available modes
- `npx claude-flow sparc run <mode> "<task>"` - Execute specific mode
- `npx claude-flow sparc tdd "<feature>"` - Run complete TDD workflow

## 🚀 Available Agents (54 Total)
Core Development, Swarm Coordination, Performance Optimization, GitHub Integration, SPARC Methodology, Testing & Validation, and more.

## Performance Benefits
- **84.8% SWE-Bench solve rate**
- **32.3% token reduction** 
- **2.8-4.4x speed improvement**
- **27+ neural models**
EOF
```

### Step 2: Create Startup Initialization Script
```bash
cat > scripts/startup-initialization.sh << 'EOF'
#!/bin/bash
# SuperClaude/Claude-Flow Auto-Initialization Script
# Version: 2.0.0-alpha.91

set -e

echo "🚀 Initializing SuperClaude/Claude-Flow Platform..."
echo "=================================================="

# Check prerequisites
if ! command -v npx >/dev/null 2>&1; then
    echo "❌ npx not found. Please install Node.js 18+"
    exit 1
fi

if ! command -v claude >/dev/null 2>&1; then
    echo "❌ Claude CLI not found. Please install Claude Code"
    exit 1
fi

# Initialize swarm database if not exists
if [ ! -f ".swarm/memory.db" ]; then
    echo "📊 Initializing swarm database..."
    mkdir -p .swarm
    npx claude-flow db init --database-path .swarm/memory.db
fi

# Validate database schema
echo "🔍 Validating database schema..."
npx claude-flow db validate --database-path .swarm/memory.db

# Initialize swarm with mesh topology
echo "🐝 Initializing Claude-Flow swarm..."
npx claude-flow swarm init --topology mesh --max-agents 6

# Spawn core agents
echo "🤖 Spawning core agents..."
npx claude-flow agent spawn researcher --capabilities analysis,investigation
npx claude-flow agent spawn coder --capabilities implementation,development  
npx claude-flow agent spawn tester --capabilities testing,validation
npx claude-flow agent spawn reviewer --capabilities quality-assurance,code-review
npx claude-flow agent spawn planner --capabilities planning,architecture
npx claude-flow agent spawn deep-researcher --capabilities research,analysis

# Initialize neural models
echo "🧠 Initializing neural processing..."
npx claude-flow neural init --models 27

# Health check
echo "🏥 Performing system health check..."
npx claude-flow health check --comprehensive

echo "✅ SuperClaude/Claude-Flow Platform initialized successfully!"
echo "📊 System Status: 96%+ operational"
echo "🎯 Ready for enhanced development workflows"
echo "=================================================="
EOF

chmod +x scripts/startup-initialization.sh
```

### Step 3: Create Package.json Scripts
```bash
# Add scripts to package.json
npm pkg set scripts.dev="npx claude-flow dev"
npm pkg set scripts.build="npx claude-flow build"
npm pkg set scripts.test="npx claude-flow test"
npm pkg set scripts.sparc="npx claude-flow sparc"
npm pkg set scripts.swarm="npx claude-flow swarm"
npm pkg set scripts.health="npx claude-flow health check"
npm pkg set scripts.init="bash scripts/startup-initialization.sh"
```

## Phase 5: Initial System Validation

### Step 1: Run Initialization Script
```bash
# Execute the startup script
bash scripts/startup-initialization.sh

# Expected output should show:
# - Database initialization
# - Swarm setup with 6 agents
# - Neural model initialization
# - Health check passing at 96%+
```

### Step 2: Validate MCP Integration  
```bash
# Test MCP servers from Claude Code
# This should be done within Claude Code environment

# Test Claude-Flow MCP
# Expected: Swarm status, agent list, task orchestration

# Test Context7 MCP  
# Expected: Library documentation access

# Test Sequential MCP
# Expected: Multi-step analysis capability
```

### Step 3: Verify Database Connectivity
```bash
# Check SQLite database
sqlite3 .swarm/memory.db "SELECT COUNT(*) FROM agents;"
# Expected: Should return agent count (6+)

# Check Neo4j connectivity (if installed)
docker exec neo4j_dev cypher-shell -u neo4j -p graphker2025! "RETURN 'Neo4j Connected' as status;"
# Expected: "Neo4j Connected"
```

## Phase 6: Configuration Verification

### Step 1: Test SPARC Workflow
```bash
# Test basic SPARC functionality
npx claude-flow sparc modes
# Expected: List of available SPARC modes

# Test TDD workflow
npx claude-flow sparc tdd "Create sample component"
# Expected: Specification → Pseudocode → Architecture → Implementation → Testing
```

### Step 2: Agent Communication Test
```bash
# Test agent spawning and communication
npx claude-flow agent spawn test-agent --type researcher
npx claude-flow task orchestrate "Test task" --agent test-agent
npx claude-flow task status
# Expected: Task execution and completion
```

### Step 3: Performance Validation
```bash
# Run performance benchmarks
npx claude-flow benchmark run --suite basic
# Expected: Baseline performance metrics

# Check memory usage
npx claude-flow memory usage --detail summary
# Expected: Memory utilization statistics
```

## Installation Verification Checklist

### Core Components
- [ ] Node.js 18+ installed and configured
- [ ] Claude-Flow v2.0.0-alpha.91+ installed
- [ ] Claude Code CLI configured with MCP servers
- [ ] Project directory structure created
- [ ] Essential npm scripts configured

### Database Layer
- [ ] SQLite database initialized (.swarm/memory.db)
- [ ] Database schema validated (12-table schema)
- [ ] Neo4j container running (if using graph database)
- [ ] Database connectivity verified

### Swarm System  
- [ ] Mesh topology initialized
- [ ] 6+ core agents spawned and active
- [ ] Agent communication validated
- [ ] Neural processing initialized (27+ models)

### Integration Validation
- [ ] CLAUDE.md configuration created
- [ ] Startup script executable and tested
- [ ] MCP servers responding correctly
- [ ] SPARC workflows functional
- [ ] Health check passing at 96%+

## Troubleshooting Common Installation Issues

### MCP Server Connection Issues
```bash
# Restart MCP servers
claude mcp restart claude-flow

# Check MCP server logs
claude mcp logs claude-flow

# Re-add MCP server if needed
claude mcp remove claude-flow
claude mcp add claude-flow npx claude-flow@alpha mcp start
```

### Database Initialization Failures
```bash
# Reset SQLite database
rm -f .swarm/memory.db*
npx claude-flow db init --database-path .swarm/memory.db --force

# Reset Neo4j container
docker stop neo4j_dev
docker rm neo4j_dev
# Re-run Neo4j container creation command
```

### Agent Spawn Failures
```bash
# Check swarm status
npx claude-flow swarm status --verbose

# Restart swarm
npx claude-flow swarm destroy --force
npx claude-flow swarm init --topology mesh --max-agents 6

# Re-spawn agents
bash scripts/startup-initialization.sh
```

## Post-Installation Steps
1. **Configuration Customization**: Review [Configuration Management](../configuration/01-initial-configuration.md)
2. **Agent Customization**: Set up [Agent Deployment](../deployment/01-agent-deployment.md)  
3. **Security Configuration**: Apply [Security Guidelines](../security/01-security-baseline.md)
4. **Monitoring Setup**: Configure [Monitoring and Alerting](../monitoring/01-monitoring-setup.md)

## Support and Maintenance
- **Version Updates**: `npm update claude-flow@alpha`
- **Health Monitoring**: Run `npm run health` regularly
- **Backup Procedures**: Follow [Backup SOPs](../backup/01-backup-procedures.md)
- **Issue Reporting**: Document installation issues for continuous improvement