# TigerGraph Connection Reference - Quick Access Guide

**Created**: 2025-08-18 23:34:07 UTC  
**Environment**: Windows 10 Docker Development  
**Container**: tigergraph_dev  
**Last Verified**: 2025-08-18 23:34:07 UTC

## 🔗 Essential Connection Information

### Core Access Points
```
GraphStudio Web UI:    http://localhost:14240
Admin Portal:          http://localhost:8123  
REST API Endpoint:     http://localhost:9000/restpp
HTTPS API:             https://localhost:9443/restpp
GSQL Command Port:     localhost:8123
```

### Default Credentials (Development Environment)
```
Username:              tigergraph
Password:              tigergraph123
Admin Password:        admin123
API Token:             dev_api_token_2025_08_18
```

## 🖥️ Connection Methods

### 1. Web Browser Access
```
GraphStudio (Primary):  http://localhost:14240
- Username: tigergraph
- Password: tigergraph123

Admin Portal:           http://localhost:8123
- Username: tigergraph  
- Password: admin123
```

### 2. Command Line Access
```bash
# Direct GSQL Shell
docker exec -it tigergraph_dev gsql

# GSQL with Authentication
docker exec -it tigergraph_dev gsql -u tigergraph -p tigergraph123

# Container Shell Access
docker exec -it tigergraph_dev bash

# Interactive Session
docker exec -it tigergraph_dev /bin/bash
```

### 3. REST API Access
```bash
# Basic API Test
curl http://localhost:9000/echo

# Get Version Info
curl http://localhost:9000/version

# Authentication Test
curl -X POST http://localhost:9000/requesttoken \
  -d '{"username":"tigergraph","password":"tigergraph123"}'

# Query Example
curl -X GET "http://localhost:9000/restpp/graph/development_graph/vertices/Person"
```

### 4. Programming Language Connections

#### Python Connection
```python
import pyTigerGraph as tg

# Create connection
conn = tg.TigerGraphConnection(
    host="localhost",
    graphname="development_graph",
    username="tigergraph",
    password="tigergraph123",
    restppPort="9000",
    gsPort="8123"
)

# Get token
token = conn.getToken()
print(f"Connection token: {token}")
```

#### JavaScript/Node.js Connection
```javascript
const axios = require('axios');

const tigergraphConfig = {
    host: 'localhost',
    port: 9000,
    username: 'tigergraph',
    password: 'tigergraph123',
    graph: 'development_graph'
};

// REST API call example
async function connectTigerGraph() {
    const response = await axios.get(
        `http://${tigergraphConfig.host}:${tigergraphConfig.port}/echo`
    );
    console.log('TigerGraph connection:', response.data);
}
```

## 🛠️ Administrative Access

### Container Management
```bash
# Check container status
docker ps | grep tigergraph_dev

# View container logs
docker logs tigergraph_dev

# Monitor real-time logs
docker logs -f tigergraph_dev

# Container resource usage
docker stats tigergraph_dev
```

### Database Administration
```bash
# Admin commands via GSQL
docker exec -it tigergraph_dev gsql

# Check service status
docker exec tigergraph_dev gadmin status

# Restart services
docker exec tigergraph_dev gadmin restart all

# Create backup
docker exec tigergraph_dev gadmin backup create dev_backup_$(date +%Y%m%d)
```

## 🔐 Security & Credentials

### Environment Variables (from .env)
```bash
TIGERGRAPH_HOST=localhost
TIGERGRAPH_HTTP_PORT=9000
TIGERGRAPH_USERNAME=tigergraph
TIGERGRAPH_PASSWORD=tigergraph123
TIGERGRAPH_ADMIN_PASSWORD=admin123
TIGERGRAPH_API_TOKEN=dev_api_token_2025_08_18
```

### Token Authentication
```bash
# Request new token
curl -X POST http://localhost:9000/requesttoken \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tigergraph",
    "password": "tigergraph123",
    "lifetime": "1000000"
  }'

# Use token in requests
curl -X GET "http://localhost:9000/restpp/graph/MyGraph/vertices/Person" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📊 Health Checks & Monitoring

### System Health
```bash
# Ping TigerGraph services
curl http://localhost:9000/echo
curl http://localhost:8123/api/ping

# Check GraphStudio availability
curl -I http://localhost:14240

# Service status
docker exec tigergraph_dev gadmin status -v
```

### Performance Monitoring
```bash
# Container resource usage
docker stats tigergraph_dev --no-stream

# Disk usage
docker exec tigergraph_dev df -h

# Memory usage
docker exec tigergraph_dev free -h

# Process monitoring
docker exec tigergraph_dev top
```

## 🔧 Common Connection Issues

### Port Conflicts
```bash
# Check if ports are available
netstat -ano | findstr :9000
netstat -ano | findstr :14240
netstat -ano | findstr :8123

# Kill conflicting processes
taskkill /PID <PID_NUMBER> /F
```

### Service Not Ready
```bash
# Wait for services to start
docker exec tigergraph_dev gadmin status

# Force restart if needed
docker restart tigergraph_dev

# Check startup logs
docker logs tigergraph_dev | tail -50
```

### Authentication Issues
```bash
# Reset password (if needed)
docker exec tigergraph_dev gsql 'ALTER PASSWORD tigergraph TO "tigergraph123"'

# Verify credentials
docker exec tigergraph_dev gsql -u tigergraph -p tigergraph123 'ls'
```

## 📱 Quick Test Commands

### Verify Installation
```bash
# Test all connections
curl http://localhost:9000/echo && echo "✅ REST API OK"
curl http://localhost:8123/api/ping && echo "✅ Admin API OK"  
curl -I http://localhost:14240 | head -1 && echo "✅ GraphStudio OK"
docker exec tigergraph_dev gsql 'ls' && echo "✅ GSQL OK"
```

### Create Test Graph
```bash
# Create and use test graph
docker exec -it tigergraph_dev gsql '
CREATE GRAPH test_graph();
USE GRAPH test_graph;
CREATE VERTEX Person(PRIMARY_ID name STRING, age INT);
CREATE EDGE Knows(FROM Person, TO Person);
INSTALL GRAPH test_graph;
'
```

## 📞 Emergency Access

### If GraphStudio Won't Load
```
Direct GSQL Access: docker exec -it tigergraph_dev gsql
Admin Portal: http://localhost:8123
Container Shell: docker exec -it tigergraph_dev bash
```

### If Container Won't Start
```bash
# Check Docker status
docker info

# Restart Docker Desktop
# Windows: Right-click Docker Desktop tray icon -> Restart

# Check system resources
docker system df
docker system prune
```

---
**📋 Save This Reference**: Bookmark this file for quick access to all TigerGraph connection details  
**🔄 Auto-Updated**: This reference is automatically maintained with current credentials  
**⚠️ Development Only**: These credentials are for development use only - NOT for production