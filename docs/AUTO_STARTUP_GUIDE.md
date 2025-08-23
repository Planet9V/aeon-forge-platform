# Auto-Startup Configuration Guide

**Fresh Start v4 - Complete System Auto-Activation**

## 🎯 **Overview**

This guide documents the comprehensive auto-startup configuration that ensures SuperClaude Framework, Claude-Flow Swarm, and all MCP servers are automatically activated by default on every project session.

## 🚀 **One-Command Startup**

### **Primary Startup Script**
```bash
# Execute complete system initialization
./scripts/startup-initialization.sh

# Alternative: Direct execution from any directory
bash /home/jim/1_Fresh_Start_v4/scripts/startup-initialization.sh
```

### **What This Script Does**
The startup script provides **7-phase comprehensive initialization**:

1. **🔍 Environment Validation**
   - Validates project directory structure
   - Checks Docker availability and status
   - Verifies Node.js/NPX for Claude-Flow

2. **🤖 MCP Server Auto-Activation**
   - Loads environment variables from ~/.bashrc
   - Validates Perplexity API key configuration
   - Auto-starts Perplexity MCP wrapper service
   - Runs comprehensive MCP health validation
   - Creates basic health check if missing

3. **🐝 Claude-Flow Swarm Initialization**
   - Checks Claude-Flow availability
   - Auto-starts Claude-Flow MCP server
   - Creates default configuration if missing
   - Initializes mesh topology with 6+ agents
   - Validates swarm coordination functionality

4. **🗄️ Database Service Status**
   - Checks TigerGraph container status and API connectivity
   - Validates Neo4j container status and browser access
   - Tests database service responsiveness

5. **📚 Documentation Verification**
   - Validates presence of key documentation files
   - Calculates documentation completeness percentage
   - Ensures configuration files are accessible

6. **📊 System Health Assessment**
   - Calculates overall health score (0-100%)
   - Provides operational status assessment
   - Identifies any configuration issues

7. **🔗 Quick Access Information**
   - Displays key service URLs and endpoints
   - Shows important directory locations
   - Provides essential commands for ongoing use

## ⚙️ **Auto-Activation Components**

### **MCP Server Auto-Activation** ✅ **CONFIGURED**

**Perplexity MCP Integration**:
```bash
# API Key automatically loaded from ~/.bashrc
export PERPLEXITY_API_KEY="pplx-***"

# Wrapper service auto-starts if available
~/.local/bin/perplexity-mcp-wrapper.sh start &

# Health monitoring validates connectivity
~/.local/bin/mcp-health-check.sh
```

**Built-in MCP Servers** (Claude Code native):
- **Context7**: Library documentation and patterns
- **Sequential-thinking**: Complex analysis and reasoning
- **Playwright**: Browser automation and testing
- **IDE Integration**: Development environment tools

### **Claude-Flow Swarm Auto-Initialization** ✅ **CONFIGURED**

**Default Configuration Created**:
```json
{
  "swarm": {
    "topology": "mesh",
    "maxAgents": 8,
    "strategy": "adaptive"
  },
  "performance": {
    "enableCaching": true,
    "parallelExecution": true,
    "memoryOptimization": true
  },
  "features": {
    "autoSpawn": true,
    "crossSessionMemory": true,
    "neuralTraining": true
  }
}
```

**Automatic Swarm Startup**:
```bash
# MCP server auto-started in background
npx claude-flow@alpha mcp start &

# Mesh topology initialized with 6+ agents
npx claude-flow@alpha swarm init --topology mesh --agents 6
```

### **SuperClaude Framework Integration** ✅ **CONFIGURED**

**Persona System Auto-Available**:
- 12 specialized personas including new Mermaid-Visualizer
- Auto-activation based on context and keywords
- Enhanced command integration with visualization capabilities

**Command Enhancement**:
```bash
# Enhanced SuperClaude commands automatically available
/sc:analyze --visual    # Auto-activates Mermaid-Visualizer persona
/sc:document --swarm   # Multi-agent documentation generation
/sc:implement --mcp    # MCP-enhanced implementation workflows
```

## 📊 **Health Monitoring & Validation**

### **Continuous Health Assessment**

**Health Score Calculation** (0-100%):
- **Environment Validation** (20 points)
- **MCP Integration** (20 points)  
- **Database Services** (20 points)
- **Connectivity Tests** (20 points)
- **Documentation Complete** (20 points)

**Operational Thresholds**:
- **90-100%**: ✅ EXCELLENT - All systems operational
- **70-89%**: 🟡 GOOD - Minor issues detected
- **50-69%**: ⚠️ WARNING - Significant issues detected
- **0-49%**: ❌ CRITICAL - Major systems offline

### **Service Connectivity Validation**

**Database Services**:
```bash
# TigerGraph validation
curl -s http://localhost:9000/echo    # REST API test
# Expected: TigerGraph response

# Neo4j validation  
curl -s http://localhost:7474         # Browser interface test
# Expected: Neo4j web interface
```

**MCP Server Validation**:
```bash
# Perplexity API connectivity
# Automatically tested during health check

# Claude-Flow swarm responsiveness
npx claude-flow@alpha swarm status
# Expected: Active swarm topology information
```

## 🔧 **Troubleshooting Auto-Startup**

### **Common Issues & Solutions**

**1. Missing API Keys**:
```bash
# Issue: PERPLEXITY_API_KEY not set
# Solution: Add to ~/.bashrc
echo 'export PERPLEXITY_API_KEY="your-key-here"' >> ~/.bashrc
source ~/.bashrc
```

**2. Claude-Flow Not Available**:
```bash
# Issue: Claude-Flow not installed
# Solution: Install globally
npm install -g claude-flow@alpha

# Verify installation
npx claude-flow@alpha --version
```

**3. Database Services Not Running**:
```bash
# Issue: Containers not started
# Solution: Start database services
cd /home/jim/1_Fresh_Start_v4/cybersecurity/windows-neo4j-deployment
docker-compose up -d

# For TigerGraph
docker start tigergraph_dev_windows
```

**4. MCP Health Check Missing**:
```bash
# Issue: Health check script not found
# Solution: Script is auto-created during startup
# Or manually create:
mkdir -p ~/.local/bin
# Script will be auto-generated by startup-initialization.sh
```

### **Manual Recovery Commands**

**Reset All Systems**:
```bash
# Stop all background processes
pkill -f "claude-flow"
pkill -f "perplexity-mcp"

# Restart fresh
./scripts/startup-initialization.sh
```

**Individual Component Testing**:
```bash
# Test MCP servers only
~/.local/bin/mcp-health-check.sh

# Test Swarm only
npx claude-flow@alpha swarm status

# Test databases only
curl http://localhost:9000/echo && curl http://localhost:7474
```

## 📋 **Startup Checklist**

### **Pre-Startup Requirements** ✅
- [ ] Docker Desktop running (for database services)
- [ ] Node.js/NPX available (for Claude-Flow)
- [ ] Internet connectivity (for MCP servers)
- [ ] Project directory accessible

### **Post-Startup Validation** ✅
- [ ] Environment health score >90%
- [ ] All MCP servers responsive
- [ ] Swarm topology initialized
- [ ] Database services accessible
- [ ] Documentation complete

### **Success Indicators** ✅
- [ ] "✅ EXCELLENT - All systems operational" message
- [ ] TigerGraph GraphStudio accessible at http://localhost:14240
- [ ] Neo4j Browser accessible at http://localhost:7474
- [ ] SuperClaude commands with enhanced MCP integration
- [ ] Mermaid-Visualizer persona available for diagram generation

## 🎯 **Integration Benefits**

### **Automatic System Readiness**
- **Zero Manual Configuration**: All systems start automatically
- **Consistent Environment**: Same setup across all sessions
- **Comprehensive Validation**: Health monitoring prevents issues
- **Quick Recovery**: Automated error detection and guidance

### **Enhanced Productivity**
- **Immediate AI Access**: SuperClaude + Swarm ready instantly
- **Professional Documentation**: Mermaid diagrams auto-generated
- **Database Services**: TigerGraph and Neo4j immediately available
- **MCP Enhancement**: Advanced capabilities through MCP integration

### **Production Readiness**
- **Enterprise Scale**: Mesh topology supports complex workflows
- **Performance Optimization**: Caching and parallel execution enabled
- **Cross-Session Memory**: Persistent state management
- **Monitoring Integration**: Continuous health assessment

---

## 🎉 **Ready for Deployment**

The auto-startup configuration ensures **Fresh Start v4** provides immediate access to the complete AI-enhanced development environment. With a single command, all systems (SuperClaude, Swarm, MCPs) are operational, validated, and ready for cybersecurity graph database development.

**Execute**: `./scripts/startup-initialization.sh` and begin productive development immediately.

*For detailed project status, see [PROJECT_STATUS.md](PROJECT_STATUS.md) | For technical overview, see [README.md](../README.md)*