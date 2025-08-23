# Prerequisites and System Requirements

## Overview
Standard Operating Procedure for verifying system requirements before SuperClaude/Claude-Flow integration platform installation.

## Minimum System Requirements

### Operating System
- **Supported**: Linux (Ubuntu 20.04+, CentOS 8+), macOS 12+, Windows 11 (with WSL2)
- **Recommended**: Ubuntu 22.04 LTS or macOS 13+
- **Memory**: 16GB RAM minimum, 32GB recommended
- **Storage**: 50GB available space minimum, 100GB recommended (SSD preferred)
- **CPU**: 4 cores minimum, 8 cores recommended

### Software Dependencies

#### Required Core Dependencies
```bash
# Node.js and Package Management
- Node.js: v18.0.0+ (LTS recommended)
- npm: v9.0.0+ or yarn: v1.22.0+
- npx: Latest version

# Development Tools
- Git: v2.34.0+
- Docker: v20.10.0+ (for database containers)
- Docker Compose: v2.0.0+

# Database Systems (Optional - can use Docker)
- Neo4j: v5.15+ Community Edition
- SQLite: v3.36.0+ (usually pre-installed)
```

#### Claude Code Integration
```bash
# Claude Code CLI
- Claude CLI: Latest version
- MCP Server capability enabled
- Authentication configured
```

## Network Requirements

### Ports and Connectivity
```yaml
required_ports:
  # Development Server
  - port: 3000-3010
    protocol: HTTP
    purpose: "Development server and hot reload"
  
  # Neo4j Database
  - port: 7474
    protocol: HTTP
    purpose: "Neo4j Web Interface"
  - port: 7687
    protocol: Bolt
    purpose: "Neo4j Database Connection"
  
  # TigerGraph (Optional)
  - port: 9000
    protocol: HTTP/REST
    purpose: "TigerGraph REST API"
  - port: 14240
    protocol: HTTP
    purpose: "TigerGraph GraphStudio"

  # Claude-Flow Internal
  - port: 8080-8090
    protocol: HTTP
    purpose: "MCP Server Communication"

internet_connectivity:
  - npm.js registry access
  - GitHub.com access
  - Docker Hub access
  - Claude API access (if using external services)
```

## Security Requirements

### Authentication and Access Control
- Git configured with SSH keys or personal access tokens
- Docker daemon accessible to deployment user
- Appropriate file system permissions (directories writable)
- Network access to required endpoints

### Firewall Configuration
```bash
# Allow required ports (adjust for your firewall)
sudo ufw allow 3000:3010/tcp  # Development
sudo ufw allow 7474/tcp       # Neo4j HTTP
sudo ufw allow 7687/tcp       # Neo4j Bolt
sudo ufw allow 9000/tcp       # TigerGraph (optional)
```

## Pre-Installation Validation Script

Create and run the validation script:

```bash
#!/bin/bash
# File: scripts/validate-prerequisites.sh

echo "🔍 SuperClaude/Claude-Flow Prerequisites Validation"
echo "=================================================="

# Function to check command availability
check_command() {
    if command -v "$1" >/dev/null 2>&1; then
        echo "✅ $1 is installed"
        if [ "$2" ]; then
            version=$($1 $2 2>/dev/null | head -1)
            echo "   Version: $version"
        fi
    else
        echo "❌ $1 is not installed or not in PATH"
        return 1
    fi
}

# Function to check port availability
check_port() {
    if netstat -tuln 2>/dev/null | grep -q ":$1 "; then
        echo "⚠️  Port $1 is already in use"
        return 1
    else
        echo "✅ Port $1 is available"
        return 0
    fi
}

# System checks
echo -e "\n📋 System Information"
echo "OS: $(uname -s) $(uname -r)"
echo "Architecture: $(uname -m)"

# Memory check
total_mem=$(free -h 2>/dev/null | grep '^Mem:' | awk '{print $2}' || echo "Unable to determine")
echo "Total Memory: $total_mem"

# Disk space check
available_space=$(df -h . | tail -1 | awk '{print $4}')
echo "Available Disk Space: $available_space"

echo -e "\n🛠️  Required Commands"
check_command "node" "--version"
check_command "npm" "--version"
check_command "npx" "--version"
check_command "git" "--version"
check_command "docker" "--version"
check_command "docker-compose" "--version"

echo -e "\n🔌 Port Availability"
ports=(3000 7474 7687 9000)
for port in "${ports[@]}"; do
    check_port "$port"
done

echo -e "\n🌐 Network Connectivity"
if ping -c 1 google.com >/dev/null 2>&1; then
    echo "✅ Internet connectivity: Available"
else
    echo "❌ Internet connectivity: Not available"
fi

if curl -s https://registry.npmjs.org/ >/dev/null 2>&1; then
    echo "✅ NPM Registry: Accessible"
else
    echo "❌ NPM Registry: Not accessible"
fi

echo -e "\n📁 Directory Permissions"
if [ -w "." ]; then
    echo "✅ Current directory: Writable"
else
    echo "❌ Current directory: Not writable"
fi

# Docker daemon check
if docker info >/dev/null 2>&1; then
    echo "✅ Docker daemon: Running"
else
    echo "❌ Docker daemon: Not running or not accessible"
fi

echo -e "\n🎯 Prerequisites Summary"
echo "Run this script to validate your environment before installation."
echo "Address any ❌ items before proceeding with the installation."
echo "=================================================="
```

## Environment Setup

### Development Environment Variables
Create a `.env.template` file with required environment variables:

```bash
# File: .env.template

# Claude Code Configuration
CLAUDE_API_KEY=your_claude_api_key_here
CLAUDE_MODEL=claude-3-sonnet-20240229

# Database Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=graphker2025!

# Optional: TigerGraph Configuration
TIGERGRAPH_HOST=localhost
TIGERGRAPH_REST_PORT=9000
TIGERGRAPH_USERNAME=tigergraph
TIGERGRAPH_PASSWORD=tigergraph

# Development Settings
NODE_ENV=development
LOG_LEVEL=info
DEBUG_MODE=true

# Claude-Flow Configuration
CLAUDE_FLOW_VERSION=v2.0.0-alpha.91
MCP_TIMEOUT=30000
AGENT_MAX_COUNT=6
NEURAL_MODELS_ENABLED=true
```

## Installation Checklist

### Pre-Installation Verification
- [ ] System meets minimum requirements
- [ ] All required ports are available
- [ ] Network connectivity verified
- [ ] Required commands installed
- [ ] Docker daemon running
- [ ] Appropriate permissions configured
- [ ] Environment variables prepared

### Security Checklist
- [ ] Firewall rules configured
- [ ] SSH keys or tokens configured
- [ ] Default passwords changed
- [ ] File permissions verified
- [ ] Network access controls in place

## Troubleshooting Common Issues

### Node.js Version Issues
```bash
# Install Node Version Manager (nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Install and use required Node.js version
nvm install 18
nvm use 18
nvm alias default 18
```

### Docker Permission Issues
```bash
# Add user to docker group (requires logout/login)
sudo usermod -aG docker $USER

# Alternative: Use sudo with docker commands
# Note: This is less secure for production
```

### Port Conflicts
```bash
# Find process using a port
sudo netstat -tulpn | grep :7474
sudo lsof -i :7474

# Kill process if safe to do so
sudo kill -9 <PID>
```

## Next Steps
Once prerequisites are validated:
1. Proceed to [Core Installation Procedure](./02-core-installation-procedure.md)
2. Review [Configuration Management](../configuration/01-initial-configuration.md)
3. Set up [Database Systems](../database/01-database-installation.md)

## Support and Documentation
- **Issues**: Document any prerequisite validation failures
- **Updates**: Keep this checklist updated as requirements change
- **Environment**: Maintain environment-specific variations of requirements