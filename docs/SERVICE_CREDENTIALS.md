# Fresh Start v4 - Service Credentials & Access Guide

**Last Updated**: August 20, 2025  
**Security Level**: Development Environment  
**All Services**: Windows Docker Compatible

---

## 🔐 **Service Credentials Matrix**

### **Neo4j GraphKer-Ready Database**
- **Container**: `neo4j_graphker_windows`
- **Image**: `neo4j:5.23.0-community`
- **Username**: `neo4j`
- **Password**: `graphker2025!`
- **Browser URL**: http://localhost:7474
- **Bolt URL**: `bolt://localhost:7687`
- **Status**: ✅ GraphKer Ready with APOC plugin
- **Health Check**: `docker exec neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025! "RETURN 1"`

### **TigerGraph Primary Database**
- **Container**: `tigergraph_dev_windows`
- **Image**: `tigergraph/tigergraph:3.9.3`
- **Username**: `tigergraph`
- **Password**: `tigergraph2025!`
- **GraphStudio URL**: http://localhost:14240
- **REST API URL**: http://localhost:9000
- **Status**: 🎯 Primary production target
- **Health Check**: `curl http://localhost:9000/echo`

### **Kroki Visual Documentation**
- **Main Container**: `kroki_superclaude`
- **Image**: `yuzutech/kroki:0.24.0`
- **Authentication**: None required
- **Service URL**: http://localhost:8080
- **Status**: ✅ Enhanced SuperClaude integration
- **Health Check**: `curl http://localhost:8080/health`

---

## 🚀 **Unified Service Management**

### **Start All Services**
```bash
# Navigate to project root
cd /home/jim/1_Fresh_Start_v4

# Start all services with unified compose
docker-compose -f config/docker-compose-unified.yml up -d

# Verify all services are healthy
docker-compose -f config/docker-compose-unified.yml ps
```

### **Service Health Validation**
```bash
# Complete health check script
bash scripts/validate-all-services.sh

# Individual service checks
curl http://localhost:7474      # Neo4j Browser
curl http://localhost:9000/echo # TigerGraph API
curl http://localhost:8080/health # Kroki service
```

### **Stop All Services**
```bash
# Graceful shutdown
docker-compose -f config/docker-compose-unified.yml down

# Force stop if needed
docker-compose -f config/docker-compose-unified.yml down --volumes
```

---

## 🛡️ **GraphKer Implementation Readiness**

### **Neo4j GraphKer Configuration**
✅ **APOC Plugin**: Enabled for data loading procedures  
✅ **Security Settings**: Unrestricted APOC procedures allowed  
✅ **Memory Tuning**: Optimized for GraphKer data processing  
✅ **Import Directory**: Configured for CSV/JSON data loading  
✅ **Health Monitoring**: Automatic service health validation

### **GraphKer Requirements Met**
- **Python Dependencies**: neo4j-driver, pandas, requests
- **Database Access**: Bolt protocol with authentication
- **Data Import**: LOAD CSV and APOC procedures available
- **Query Performance**: Memory-optimized configuration
- **Persistence**: Named volumes for data retention

### **GraphKer Implementation Steps**
1. **Data Preparation**: Load CVE/CWE/CAPEC datasets
2. **Schema Creation**: Create nodes and relationships
3. **Index Optimization**: Performance tuning for queries
4. **Validation**: Verify data integrity and performance
5. **Migration Planning**: Baseline for TigerGraph conversion

---

## 📊 **Service Monitoring Dashboard**

### **Real-Time Status**
```bash
# Service status overview
echo "=== Fresh Start v4 Service Status ==="
echo "Neo4j: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:7474)"
echo "TigerGraph: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:9000/echo)"
echo "Kroki: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/health)"
```

### **Container Resource Usage**
```bash
# Monitor container resources
docker stats --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}" \
  neo4j_graphker_windows tigergraph_dev_windows kroki_superclaude
```

---

## 🔧 **Development Workflow Integration**

### **Project Startup Automation**
The unified services are integrated into the project startup script:

```bash
# Automatic startup (runs on project open)
bash /home/jim/1_Fresh_Start_v4/scripts/startup-initialization.sh
```

### **Enhanced SuperClaude Commands**
With all services running, these enhanced commands are available:
```bash
/sc:document --visual    # Uses Kroki for diagram generation
/sc:analyze --diagram    # Includes visual analysis
/sc:design --render      # Real-time visual design
```

### **Database Development Flow**
1. **Neo4j Development**: Rapid prototyping with GraphKer
2. **Performance Baseline**: Measure Neo4j performance
3. **TigerGraph Migration**: Convert to high-performance platform
4. **Visual Documentation**: Generate diagrams with Kroki

---

## ⚠️ **Security Notes**

### **Development Environment Only**
- Passwords are development-friendly, not production-secure
- Services expose ports on localhost only
- Named volumes provide data persistence without host path exposure
- Health checks prevent service dependency issues

### **Credential Management**
- All passwords documented for development transparency
- Environment variables used for container configuration
- No hardcoded credentials in application code
- Easy credential rotation through environment updates

### **Network Security**
- Isolated Docker network for service communication
- Services only expose necessary ports to host
- Internal service discovery through container names
- No external network access required

---

## 🎯 **Quick Access Summary**

| Service | URL | Credentials | Purpose |
|---------|-----|-------------|---------|
| **Neo4j Browser** | http://localhost:7474 | neo4j/graphker2025! | GraphKer development and baseline |
| **TigerGraph Studio** | http://localhost:14240 | tigergraph/tigergraph2025! | High-performance graph analytics |
| **Kroki Service** | http://localhost:8080 | None | Visual documentation generation |

---

**🚀 All services configured for GraphKer implementation with Windows Docker compatibility and project startup automation.**