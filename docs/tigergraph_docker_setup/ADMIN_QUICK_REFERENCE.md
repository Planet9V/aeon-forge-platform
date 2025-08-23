# 🚀 TigerGraph Administration Quick Reference

**Environment**: Development Setup  
**Last Updated**: 2025-08-19 12:02:15 UTC  
**Status**: Ready for Use

## 📋 Essential Information

### 🔑 **Credentials & Access**
```yaml
PRIMARY CREDENTIALS:
  Username: tigergraph
  Password: tigergraph123
  Admin Password: admin123

ACCESS URLS:
  REST API: http://localhost:9000
  GraphStudio: http://localhost:14240
  Admin/GSQL: http://localhost:8123
  HTTPS API: https://localhost:9443
```

### 💻 **Quick Login Commands**

#### **Web Browser Access**
```bash
# GraphStudio (Visual Interface)
open http://localhost:14240
# Login: tigergraph / tigergraph123

# REST API Test
curl http://localhost:9000/echo
# Expected: {"error":false,"message":"Hello GSQL"}
```

#### **Command Line Access**
```bash
# Enter TigerGraph container
docker exec -it tigergraph_dev bash

# GSQL Interactive Shell
docker exec -it tigergraph_dev gsql
# At GSQL> prompt: LIST GRAPHS

# Direct GSQL command
docker exec -it tigergraph_dev gsql 'SHOW USER'
```

#### **Admin Operations**
```bash
# Check all services status
docker exec -it tigergraph_dev gadmin status all

# Restart specific service
docker exec -it tigergraph_dev gadmin restart gse

# System configuration
docker exec -it tigergraph_dev gadmin config list
```

## ⚙️ **Container Management**

### **Docker Commands**
```bash
# Navigate to TigerGraph directory
cd docs/tigergraph_docker_setup

# Start TigerGraph
docker compose -f configuration/docker_compose_2025_08_18.yml up -d

# Stop TigerGraph
docker compose -f configuration/docker_compose_2025_08_18.yml down

# View logs
docker logs tigergraph_dev -f

# Container health check
docker exec tigergraph_dev curl -f http://localhost:9000/echo
```

### **Service Status Commands**
```bash
# Complete system status
docker exec tigergraph_dev gadmin status all -v

# Quick health check
docker exec tigergraph_dev gadmin status

# Individual service status
docker exec tigergraph_dev gadmin status gse
docker exec tigergraph_dev gadmin status restpp
docker exec tigergraph_dev gadmin status gsql
```

## 📊 **Data Operations**

### **Basic Data Management**
```bash
# Create a simple graph
docker exec -it tigergraph_dev gsql '
USE GLOBAL
CREATE GRAPH MyFirstGraph()
USE GRAPH MyFirstGraph
CREATE VERTEX Person(PRIMARY_ID id STRING, name STRING, age INT)
CREATE EDGE Knows(FROM Person, TO Person, strength FLOAT)
INSTALL GRAPH MyFirstGraph
'

# Insert sample data
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph
INSERT INTO Person VALUES ("p1", "Alice", 30)
INSERT INTO Person VALUES ("p2", "Bob", 25)
INSERT INTO Knows VALUES ("p1", "p2", 0.8)
'

# Query data
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph
SELECT * FROM Person
SELECT * FROM Knows
'
```

### **Data Import/Export**
```bash
# Export data
docker exec tigergraph_dev gadmin backup create my_backup

# List backups
docker exec tigergraph_dev gadmin backup list

# Restore data
docker exec tigergraph_dev gadmin backup restore my_backup
```

## 🔧 **Troubleshooting Quick Fixes**

### **Common Issues**

#### **Container Won't Start**
```bash
# Check Docker status
docker ps -a

# View error logs
docker logs tigergraph_dev

# Restart with fresh start
docker compose -f configuration/docker_compose_2025_08_18.yml down
docker compose -f configuration/docker_compose_2025_08_18.yml up -d
```

#### **Can't Access Web Interface**
```bash
# Verify ports are mapped
docker port tigergraph_dev

# Check if services are running
docker exec tigergraph_dev gadmin status all

# Test from inside container
docker exec tigergraph_dev curl http://localhost:14240
```

#### **Authentication Issues**
```bash
# Reset user password
docker exec -it tigergraph_dev gsql '
ALTER PASSWORD tigergraph "tigergraph123"
'

# Create new user
docker exec -it tigergraph_dev gsql '
CREATE USER newuser PASSWORD "newpass123"
'
```

#### **Performance Issues**
```bash
# Check container resources
docker stats tigergraph_dev --no-stream

# View system logs
docker exec tigergraph_dev tail -f /home/tigergraph/tigergraph/logs/GSQL.log

# Restart specific services
docker exec tigergraph_dev gadmin restart gse restpp
```

## 📈 **Monitoring & Maintenance**

### **Health Monitoring**
```bash
# Container health
docker exec tigergraph_dev curl -s http://localhost:9000/echo | jq .

# System resources
docker exec tigergraph_dev free -h
docker exec tigergraph_dev df -h

# Service performance
docker exec tigergraph_dev gadmin status all --json
```

### **Log Management**
```bash
# View recent logs
docker logs tigergraph_dev --tail 50

# Follow logs in real-time
docker logs tigergraph_dev -f

# TigerGraph specific logs
docker exec tigergraph_dev tail -f /home/tigergraph/tigergraph/logs/*.log
```

### **Backup Operations**
```bash
# Daily backup
docker exec tigergraph_dev gadmin backup create "daily_$(date +%Y%m%d)"

# Backup to host filesystem
docker exec tigergraph_dev tar -czf /home/tigergraph/backups/config_backup.tar.gz \
  -C /home/tigergraph/tigergraph config

# List all backups
docker exec tigergraph_dev ls -la /home/tigergraph/tigergraph/backup/
```

## 🌐 **API Access Examples**

### **REST API Testing**
```bash
# Basic connectivity
curl http://localhost:9000/echo

# Get TigerGraph version
curl http://localhost:9000/version

# List graphs (may require authentication)
curl -u tigergraph:tigergraph123 http://localhost:9000/gsql/v1/graphs

# Get vertex count
curl -u tigergraph:tigergraph123 \
  "http://localhost:9000/restpp/builtins/MyFirstGraph/stat_vertex_number"
```

### **Authentication Token**
```bash
# Request token
curl -X POST http://localhost:9000/requesttoken \
  -H "Content-Type: application/json" \
  -d '{"username": "tigergraph", "password": "tigergraph123"}'

# Use token for authenticated requests
TOKEN="your_token_here"
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:9000/restpp/version
```

## 🆘 **Emergency Procedures**

### **Complete System Reset**
```bash
# WARNING: This will delete all data
docker compose -f configuration/docker_compose_2025_08_18.yml down
docker volume rm tigergraph_data tigergraph_logs tigergraph_config
docker compose -f configuration/docker_compose_2025_08_18.yml up -d
```

### **Recovery Mode**
```bash
# Safe restart
docker exec tigergraph_dev gadmin stop all
docker exec tigergraph_dev gadmin start all

# Configuration recovery
docker exec tigergraph_dev gadmin config init
docker exec tigergraph_dev gadmin config apply
```

### **Support Information Collection**
```bash
# Gather system information
echo "=== CONTAINER STATUS ===" > support_info.txt
docker ps -a >> support_info.txt
echo "=== CONTAINER LOGS ===" >> support_info.txt
docker logs tigergraph_dev --tail 100 >> support_info.txt
echo "=== TIGERGRAPH STATUS ===" >> support_info.txt
docker exec tigergraph_dev gadmin status all >> support_info.txt
```

---

## 📞 **Quick Help**

**Need More Info?**
- 📖 **Complete Setup Guide**: `installation/docker_setup_guide_2025_08_18.md`
- 🔧 **Troubleshooting**: `troubleshooting/common_issues_2025_08_18.md`
- 📊 **API Documentation**: `api/rest_api_guide_2025_08_19.md`
- 🚀 **Production Guide**: `production/production_deployment_guide_2025_08_19.md`

**Emergency Access**:
- Container Console: `docker exec -it tigergraph_dev bash`
- GSQL Direct: `docker exec -it tigergraph_dev gsql`
- Service Status: `docker exec tigergraph_dev gadmin status all`

---
*Quick Reference Guide - TigerGraph Docker Development Environment*  
*Generated: 2025-08-19 12:02:15 UTC*