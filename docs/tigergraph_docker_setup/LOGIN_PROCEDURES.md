# 🔐 TigerGraph Login & Access Procedures

**Environment**: Development Setup  
**Last Updated**: 2025-08-19 12:03:15 UTC  
**Security Level**: Development (Non-Production)

## 🎯 **Credential Summary**

### **📋 Primary Credentials**
```yaml
DEVELOPMENT CREDENTIALS (DO NOT USE IN PRODUCTION):
  Primary User: tigergraph
  Primary Password: tigergraph123
  Admin Password: admin123
  
DATABASE ACCESS:
  Database: MyFirstGraph (after setup)
  Default Graph: (empty until you create one)
```

### **🌐 Access URLs**
```yaml
WEB INTERFACES:
  GraphStudio (Visual): http://localhost:14240
  REST API Endpoint: http://localhost:9000
  Admin Interface: http://localhost:8123
  HTTPS API: https://localhost:9443 (self-signed cert)

CONNECTION TEST:
  Health Check: curl http://localhost:9000/echo
  Expected Response: {"error":false,"message":"Hello GSQL"}
```

## 🖥️ **Login Method 1: GraphStudio (Recommended for Beginners)**

### **Step-by-Step Web Login**
1. **Open Browser** → Navigate to: `http://localhost:14240`
2. **Login Screen** → Enter credentials:
   - **Username**: `tigergraph`
   - **Password**: `tigergraph123`
3. **Click**: "Sign In"
4. **Success**: You should see the TigerGraph GraphStudio dashboard

### **GraphStudio Features**
```yaml
AVAILABLE SECTIONS:
  - Design Schema: Create vertices and edges visually
  - Map Data to Graph: Load data from files
  - Explore Graph: Query and visualize your data
  - Write Queries: Create custom GSQL queries
  - Solutions: Pre-built graph analytics
```

### **First Time Setup in GraphStudio**
1. **Create New Graph**:
   - Click "Design Schema"
   - Click "Create New Graph"
   - Name: `MyFirstGraph`
   - Click "Create"

2. **Design Your Schema**:
   - Add Vertex Types (e.g., Person, Company)
   - Add Edge Types (e.g., WorksFor, Knows)
   - Set attributes and primary IDs

3. **Install Graph**:
   - Click "Publish Schema"
   - Confirm installation

## 💻 **Login Method 2: Command Line Interface**

### **Direct Container Access**
```bash
# Enter TigerGraph container shell
docker exec -it tigergraph_dev bash

# You should see prompt: tigergraph@tigergraph-dev:~$
```

### **GSQL Interactive Shell**
```bash
# Start GSQL interactive session
docker exec -it tigergraph_dev gsql

# You should see: Welcome to TigerGraph.
#                 GSQL > 

# Test connection
GSQL > SHOW USER
# Expected: Shows current user information

# List available graphs
GSQL > LIST GRAPHS
# Initially empty until you create graphs

# Exit GSQL
GSQL > quit
```

### **Direct GSQL Commands**
```bash
# Run single GSQL command without interactive mode
docker exec -it tigergraph_dev gsql 'SHOW USER'

# Multiple commands in sequence
docker exec -it tigergraph_dev gsql '
USE GLOBAL
LIST GRAPHS
SHOW USER
'
```

## 🔧 **Login Method 3: Administrative Access**

### **System Administration Commands**
```bash
# Check TigerGraph service status
docker exec tigergraph_dev gadmin status all

# Expected output should show services like:
# [   Info] Service 'gse' status: Online
# [   Info] Service 'restpp' status: Online
# [   Info] Service 'gsql' status: Online
```

### **Admin Configuration Access**
```bash
# View system configuration
docker exec tigergraph_dev gadmin config list

# Check specific configuration
docker exec tigergraph_dev gadmin config get System.AppRoot

# View system version
docker exec tigergraph_dev gadmin version
```

### **Log File Access**
```bash
# View recent TigerGraph logs
docker exec tigergraph_dev tail -f /home/tigergraph/tigergraph/logs/GSQL.log

# View Docker container logs
docker logs tigergraph_dev --tail 50 --follow
```

## 🌐 **Login Method 4: REST API Access**

### **Basic API Authentication Test**
```bash
# Test unauthenticated endpoint
curl http://localhost:9000/echo
# Expected: {"error":false,"message":"Hello GSQL"}

# Test system version
curl http://localhost:9000/version
# Expected: TigerGraph version information
```

### **Token-Based Authentication**
```bash
# Request authentication token
curl -X POST http://localhost:9000/requesttoken \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tigergraph",
    "password": "tigergraph123",
    "lifetime": "1000000"
  }'

# Expected response:
# {
#   "code": "REST-0000",
#   "expiration": 1692454800,
#   "message": "Generate token successfully.",
#   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
# }
```

### **Using Authentication Token**
```bash
# Save token to variable (replace with actual token)
TOKEN="your_actual_token_here"

# Use token for authenticated requests
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:9000/restpp/version

# List available graphs
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:9000/gsql/v1/graphs
```

### **Basic Authentication Alternative**
```bash
# Use basic auth for simple requests (development only)
curl --user "tigergraph:tigergraph123" \
  http://localhost:9000/restpp/version

# Get system statistics
curl --user "tigergraph:tigergraph123" \
  "http://localhost:9000/restpp/statistics"
```

## 📱 **Login Method 5: Application Integration**

### **Python Client Example**
```python
import requests
import json

class TigerGraphClient:
    def __init__(self):
        self.base_url = "http://localhost:9000"
        self.username = "tigergraph"
        self.password = "tigergraph123"
        self.token = None
        
    def login(self):
        """Get authentication token"""
        response = requests.post(
            f"{self.base_url}/requesttoken",
            json={
                "username": self.username,
                "password": self.password,
                "lifetime": "3600"
            }
        )
        if response.status_code == 200:
            self.token = response.json()["token"]
            return True
        return False
        
    def test_connection(self):
        """Test basic connectivity"""
        response = requests.get(f"{self.base_url}/echo")
        return response.status_code == 200

# Usage
client = TigerGraphClient()
if client.test_connection():
    print("✅ Connected to TigerGraph")
    if client.login():
        print("✅ Authentication successful")
    else:
        print("❌ Authentication failed")
else:
    print("❌ Connection failed")
```

### **JavaScript/Node.js Example**
```javascript
const axios = require('axios');

class TigerGraphClient {
    constructor() {
        this.baseURL = 'http://localhost:9000';
        this.username = 'tigergraph';
        this.password = 'tigergraph123';
        this.token = null;
    }
    
    async login() {
        try {
            const response = await axios.post(`${this.baseURL}/requesttoken`, {
                username: this.username,
                password: this.password,
                lifetime: '3600'
            });
            
            this.token = response.data.token;
            return true;
        } catch (error) {
            console.error('Login failed:', error.message);
            return false;
        }
    }
    
    async testConnection() {
        try {
            const response = await axios.get(`${this.baseURL}/echo`);
            return response.status === 200;
        } catch (error) {
            return false;
        }
    }
}

// Usage
const client = new TigerGraphClient();
client.testConnection().then(connected => {
    if (connected) {
        console.log('✅ Connected to TigerGraph');
        return client.login();
    } else {
        console.log('❌ Connection failed');
    }
}).then(loggedIn => {
    if (loggedIn) {
        console.log('✅ Authentication successful');
    } else {
        console.log('❌ Authentication failed');
    }
});
```

## ⚠️ **Troubleshooting Login Issues**

### **Problem: Cannot Access Web Interface**
```bash
# Check if container is running
docker ps | grep tigergraph_dev

# Check if ports are mapped correctly
docker port tigergraph_dev

# Verify TigerGraph services are running
docker exec tigergraph_dev gadmin status all

# Test port connectivity
curl -I http://localhost:14240
curl -I http://localhost:9000/echo
```

### **Problem: Authentication Fails**
```bash
# Reset user password
docker exec -it tigergraph_dev gsql '
ALTER PASSWORD tigergraph "tigergraph123"
'

# Verify user exists
docker exec -it tigergraph_dev gsql 'SHOW USER'

# Check if authentication is enabled
docker exec tigergraph_dev gadmin config get GSQL.BasicConfig.Authenticate
```

### **Problem: GSQL Commands Don't Work**
```bash
# Check GSQL service status
docker exec tigergraph_dev gadmin status gsql

# Restart GSQL service if needed
docker exec tigergraph_dev gadmin restart gsql

# View GSQL logs for errors
docker exec tigergraph_dev tail -f /home/tigergraph/tigergraph/logs/GSQL.log
```

### **Problem: REST API Returns Errors**
```bash
# Check REST service status
docker exec tigergraph_dev gadmin status restpp

# Test basic connectivity
curl -v http://localhost:9000/echo

# Check for firewall issues
netstat -tuln | grep -E ":900[0-9]|:8123|:14240"
```

## 🔒 **Security Notes for Development**

### **Important Security Reminders**
```yaml
⚠️  DEVELOPMENT ONLY:
- These credentials are for development use only
- Never use these passwords in production
- Change all default passwords before production deployment
- Use proper authentication and authorization in production

🔐 PRODUCTION REQUIREMENTS:
- Strong passwords (12+ characters)
- Multi-factor authentication where possible
- Regular password rotation
- Network security and firewalls
- SSL/TLS encryption for all connections
```

### **Quick Security Test**
```bash
# Verify you're in development environment
docker exec tigergraph_dev hostname
# Should show: tigergraph-dev (not production hostname)

# Check container network
docker network ls | grep tigergraph
# Should show: tigergraph_network (development network)
```

---

## 📞 **Quick Help Reference**

**Can't Login?**
1. Verify container is running: `docker ps | grep tigergraph_dev`
2. Check services: `docker exec tigergraph_dev gadmin status all`
3. Test connectivity: `curl http://localhost:9000/echo`
4. View logs: `docker logs tigergraph_dev --tail 50`

**Need Different Access?**
- **Visual Interface**: GraphStudio (http://localhost:14240)
- **Command Line**: `docker exec -it tigergraph_dev gsql`
- **API Access**: REST endpoints (http://localhost:9000)
- **Admin Tasks**: `docker exec tigergraph_dev gadmin`

---
*Login Procedures Guide - TigerGraph Docker Development Environment*  
*Generated: 2025-08-19 12:03:15 UTC*