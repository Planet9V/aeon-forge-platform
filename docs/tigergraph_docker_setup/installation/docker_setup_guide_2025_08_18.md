# TigerGraph Docker Setup Guide - Windows 10 Development Environment

**Created**: 2025-08-18 23:34:07 UTC  
**Updated**: 2025-08-19 15:00:00 UTC  
**Author**: SuperClaude Documentation System  
**Version**: 1.1.0  
**Environment**: Windows 10 Docker Desktop Application  
**Purpose**: Development Environment Setup

## 📋 Prerequisites

### System Requirements
- Windows 10 Pro/Enterprise (for Docker Desktop)
- Docker Desktop for Windows installed and running
- At least 8GB RAM available for TigerGraph container
- 20GB free disk space
- Administrative privileges

### Required Software
```bash
# Verify Docker is installed and running
docker --version
docker-compose --version
```

## 🚀 Quick Setup (5-Minute Install)

### Step 1: Navigate to Setup Directory
```bash
cd docs/tigergraph_docker_setup
```

### Step 2: Load Environment Variables
```bash
# Source the .env file
source .env

# Verify variables loaded
echo $TIGERGRAPH_HOST
echo $TIGERGRAPH_HTTP_PORT
```

### Step 3: Create Docker Network
```bash
docker network create tigergraph_network
```

### Step 4: Pull TigerGraph Image (Windows Docker Desktop)
```bash
# Use Windows Docker Desktop executable
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" pull tigergraph/tigergraph:3.9.3
```

### Step 5: Run TigerGraph Container (Windows Docker Desktop)
```bash
# Deploy to Windows Docker Desktop Application
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" run -d \
  --name tigergraph_dev_windows \
  --hostname tigergraph-dev \
  -p 9000:9000 \
  -p 9443:9443 \
  -p 8123:8123 \
  -p 14240:14240 \
  -e TG_USER=tigergraph \
  -e TG_PASSWORD=tigergraph123 \
  -e TG_ADMIN_PASSWORD=admin123 \
  -e ENABLE_GRAPHSTUDIO=true \
  -e ENABLE_REST_API=true \
  --restart unless-stopped \
  tigergraph/tigergraph:3.9.3
```

## 🔐 Access Information

### Web Interfaces
| Service | URL | Username | Password |
|---------|-----|----------|----------|
| **GraphStudio** | http://localhost:14240 | tigergraph | tigergraph123 |
| **Admin Portal** | http://localhost:8123 | tigergraph | admin123 |
| **REST API** | http://localhost:9000/restpp | tigergraph | tigergraph123 |

### Command Line Access
```bash
# GSQL Shell Access (Windows Docker Desktop)
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec -it tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gsql

# Container Shell Access
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec -it tigergraph_dev_windows bash

# Check service status
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gadmin status all
```

## 🛠️ Configuration Details

### Container Configuration
- **Name**: tigergraph_dev_windows
- **Host**: Windows 10 Docker Desktop Application
- **Network**: Default bridge network
- **Restart Policy**: unless-stopped
- **Access**: Windows localhost ports

### Port Mappings
```
9000  -> HTTP API
9443  -> HTTPS API
8123  -> Admin/GSQL
14240 -> GraphStudio
```

### Default Credentials (Development Only)
- **Username**: tigergraph
- **Password**: tigergraph123
- **Admin Password**: admin123
- **API Token**: dev_api_token_2025_08_18

## 📊 Verification Steps

### 1. Container Health Check (Windows Docker Desktop)
```bash
# Check container status
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" ps | grep tigergraph_dev_windows

# Check container logs
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" logs tigergraph_dev_windows

# Check container resources
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" stats tigergraph_dev_windows
```

### 2. Service Availability
```bash
# Test HTTP API
curl http://localhost:9000/echo

# Test Admin Portal
curl http://localhost:8123/api/ping

# Test GraphStudio
curl http://localhost:14240
```

### 3. Database Connection (Windows Docker Desktop)
```bash
# Connect to GSQL (requires valid license)
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec -it tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gsql -u tigergraph -p tigergraph123

# Check service status instead
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gadmin status all
```

## 🔧 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Find process using port
netstat -ano | findstr :9000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

**Container Won't Start**
```bash
# Check Docker daemon
docker info

# Check available resources
docker system df

# Restart Docker Desktop
# Right-click Docker Desktop -> Restart
```

**Memory Issues**
```bash
# Increase Docker memory in Settings
# Docker Desktop -> Settings -> Resources -> Memory -> 8GB+
```

## 📁 File Structure
```
/home/jim/1_Fresh_Start_v4/docs/tigergraph_docker_setup/
├── .env                          # Environment variables & secrets
├── installation/
│   └── docker_setup_guide_2025_08_18.md
├── configuration/
├── reference/
└── troubleshooting/
```

## 🔄 Next Steps

1. **Access GraphStudio**: http://localhost:14240
2. **Create Your First Graph**: Follow GraphStudio tutorial
3. **Load Sample Data**: Use built-in examples
4. **Explore GSQL**: Connect via command line
5. **Test REST API**: Use provided endpoints

## 📞 Quick Reference Card

**Container Management (Windows Docker Desktop)**
```bash
# Start container
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" start tigergraph_dev_windows

# Stop container
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" stop tigergraph_dev_windows

# Restart container
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" restart tigergraph_dev_windows

# Remove container
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" rm tigergraph_dev_windows
```

**Data Management (Windows Docker Desktop)**
```bash
# Check system status
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gadmin status all

# Create backup (requires valid license)
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gadmin backup create backup_$(date +%Y%m%d)

# List backups
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gadmin backup list
```

---
**Created by**: SuperClaude Documentation System  
**Last Updated**: 2025-08-18 23:34:07 UTC  
**Environment**: Development Only - NOT for Production Use