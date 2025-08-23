# Neo4j Docker Setup for Windows 10

## Overview

This document provides comprehensive instructions for setting up Neo4j in a Docker container on Windows 10 with persistent storage, network access, and full integration with the cybersecurity threat intelligence project.

## Quick Start

```bash
# 1. Run the setup script
bash /home/jim/1_Fresh_Start_v4/scripts/neo4j-setup.sh

# 2. Access Neo4j Browser
# Open: http://localhost:7474
# Username: neo4j
# Password: cybersecurity2024!
```

## Connection Details

### 🔗 Primary Connection Information

| Parameter | Value |
|-----------|-------|
| **Web Interface** | `http://localhost:7474` |
| **Bolt URI** | `bolt://localhost:7687` |
| **HTTPS Interface** | `https://localhost:7473` |
| **Username** | `neo4j` |
| **Password** | `cybersecurity2024!` |
| **Container Name** | `neo4j_dev_windows` |

### 🌐 Network Configuration

| Port | Protocol | Purpose |
|------|----------|---------|
| `7474` | HTTP | Neo4j Browser Web Interface |
| `7687` | Bolt | Neo4j Bolt Protocol (Primary) |
| `7473` | HTTPS | Secure Neo4j Browser |

### 📁 Persistent Storage Locations

| Directory | Windows Path | Container Path | Purpose |
|-----------|--------------|----------------|---------|
| **Data** | `C:\neo4j\data` | `/data` | Database files |
| **Logs** | `C:\neo4j\logs` | `/logs` | Application logs |
| **Import** | `C:\neo4j\import` | `/var/lib/neo4j/import` | Data import |
| **Export** | `C:\neo4j\export` | `/var/lib/neo4j/export` | Data export |
| **Plugins** | `C:\neo4j\plugins` | `/plugins` | Extensions |
| **Config** | `C:\neo4j\conf` | `/conf` | Configuration |

## Installation Steps

### 1. Automated Setup

The easiest way to set up Neo4j is using the automated setup script:

```bash
# Navigate to project directory
cd /home/jim/1_Fresh_Start_v4

# Run setup script
bash scripts/neo4j-setup.sh
```

### 2. Manual Setup Using Docker Compose

```bash
# Navigate to Neo4j configuration directory
cd docker/neo4j

# Start Neo4j using Docker Compose
docker-compose up -d

# Check status
docker-compose ps
```

### 3. Manual Docker Command

```bash
# Create persistent directories
mkdir -p /mnt/c/neo4j/{data,logs,import,export,plugins,conf}

# Run Neo4j container
docker run -d \
  --name neo4j_dev_windows \
  --restart unless-stopped \
  -p 7474:7474 -p 7687:7687 -p 7473:7473 \
  -e NEO4J_AUTH=neo4j/cybersecurity2024! \
  -e NEO4J_dbms_memory_heap_max__size=2G \
  -e NEO4J_dbms_memory_pagecache_size=1G \
  -e NEO4J_dbms_default__listen__address=0.0.0.0 \
  -v /mnt/c/neo4j/data:/data \
  -v /mnt/c/neo4j/logs:/logs \
  -v /mnt/c/neo4j/import:/var/lib/neo4j/import \
  -v /mnt/c/neo4j/export:/var/lib/neo4j/export \
  neo4j:5.15-community
```

## Management Commands

### Using Management Script

```bash
# Start Neo4j
bash scripts/neo4j-management.sh start

# Stop Neo4j
bash scripts/neo4j-management.sh stop

# Check status
bash scripts/neo4j-management.sh status

# View logs
bash scripts/neo4j-management.sh logs

# Open Cypher shell
bash scripts/neo4j-management.sh cypher

# Create backup
bash scripts/neo4j-management.sh backup

# Show connection info
bash scripts/neo4j-management.sh info

# Check health
bash scripts/neo4j-management.sh health
```

### Direct Docker Commands

```bash
# Start container
docker start neo4j_dev_windows

# Stop container
docker stop neo4j_dev_windows

# View logs
docker logs neo4j_dev_windows

# Open bash shell
docker exec -it neo4j_dev_windows bash

# Open Cypher shell
docker exec -it neo4j_dev_windows cypher-shell -u neo4j -p cybersecurity2024!

# Check container status
docker ps --filter "name=neo4j_dev_windows"
```

## Configuration Details

### Memory Configuration

| Setting | Value | Purpose |
|---------|-------|---------|
| `heap_initial_size` | `512m` | Initial JVM heap |
| `heap_max_size` | `2G` | Maximum JVM heap |
| `pagecache_size` | `1G` | Page cache for performance |

### Security Configuration

| Setting | Value | Purpose |
|---------|-------|---------|
| `NEO4J_AUTH` | `neo4j/cybersecurity2024!` | Authentication |
| `procedures_unrestricted` | `apoc.*,algo.*` | Allowed procedures |
| `listen_address` | `0.0.0.0` | Network binding |

### Network Access

The Neo4j container is configured to accept connections from:
- **Localhost**: `localhost:7474`, `localhost:7687`
- **Local Network**: Any IP in the local subnet
- **Docker Network**: Other containers via `neo4j_network`
- **WSL**: Windows Subsystem for Linux access

## Connection Examples

### Python (py2neo)

```python
from py2neo import Graph

# Connect to Neo4j
graph = Graph("bolt://localhost:7687", auth=("neo4j", "cybersecurity2024!"))

# Test connection
result = graph.run("RETURN 'Hello Neo4j!' as message")
print(result.data())
```

### Python (neo4j driver)

```python
from neo4j import GraphDatabase

# Create driver
driver = GraphDatabase.driver("bolt://localhost:7687", auth=("neo4j", "cybersecurity2024!"))

# Test connection
with driver.session() as session:
    result = session.run("RETURN 'Hello Neo4j!' as message")
    print(result.single()["message"])

driver.close()
```

### JavaScript (neo4j-driver)

```javascript
const neo4j = require('neo4j-driver');

// Create driver
const driver = neo4j.driver(
  'bolt://localhost:7687',
  neo4j.auth.basic('neo4j', 'cybersecurity2024!')
);

// Test connection
const session = driver.session();
session.run('RETURN "Hello Neo4j!" as message')
  .then(result => {
    console.log(result.records[0].get('message'));
  })
  .finally(() => {
    session.close();
    driver.close();
  });
```

### Cypher Shell

```bash
# Access via management script
bash scripts/neo4j-management.sh cypher

# Or directly
docker exec -it neo4j_dev_windows cypher-shell -u neo4j -p cybersecurity2024!

# Example queries
MATCH (n) RETURN count(n);
CREATE (n:Person {name: 'Test'}) RETURN n;
MATCH (n:Person) DELETE n;
```

## Data Import/Export

### Import Data

```bash
# Copy files to import directory
cp data.csv /mnt/c/neo4j/import/

# In Cypher shell
LOAD CSV WITH HEADERS FROM 'file:///data.csv' AS row
CREATE (n:Node {name: row.name, value: row.value})
```

### Export Data

```bash
# Create backup
bash scripts/neo4j-management.sh backup my_backup.dump

# Export specific data
# In Cypher shell with APOC
CALL apoc.export.csv.all("/var/lib/neo4j/export/all_data.csv", {})
```

## Troubleshooting

### Common Issues

#### Container Won't Start
```bash
# Check Docker is running
docker --version

# Check port conflicts
netstat -an | grep 747

# Check logs
docker logs neo4j_dev_windows
```

#### Can't Connect to Database
```bash
# Check container status
docker ps | grep neo4j

# Test network connectivity
curl http://localhost:7474

# Check firewall settings
telnet localhost 7474
```

#### Permission Issues
```bash
# Fix directory permissions
chmod -R 755 /mnt/c/neo4j/

# Check container user
docker exec neo4j_dev_windows id
```

#### Memory Issues
```bash
# Check available memory
free -h

# Reduce memory settings in docker-compose.yml
NEO4J_dbms_memory_heap_max__size: 1G
```

### Health Checks

```bash
# Container health
bash scripts/neo4j-management.sh health

# Manual health check
curl -f http://localhost:7474 || echo "Health check failed"

# Database connectivity
docker exec neo4j_dev_windows cypher-shell -u neo4j -p cybersecurity2024! "RETURN 1"
```

## Security Considerations

### Production Security

For production use, consider:

1. **Change Default Password**:
   ```bash
   # Update password in docker-compose.yml
   NEO4J_AUTH: neo4j/your_secure_password_here
   ```

2. **Enable HTTPS**:
   ```bash
   # Generate SSL certificates
   # Update configuration for HTTPS-only access
   ```

3. **Network Security**:
   ```bash
   # Restrict network access
   # Use specific network interfaces
   NEO4J_dbms_connector_bolt_listen__address: 127.0.0.1:7687
   ```

4. **Firewall Configuration**:
   ```bash
   # Windows Firewall rules
   # Allow only necessary ports
   # Restrict source IPs
   ```

### Current Security Settings

- Authentication enabled with custom password
- All interfaces bound (development mode)
- APOC procedures enabled (development convenience)
- No SSL/TLS certificates (HTTP only)

## Integration with Project

### Cybersecurity Use Cases

This Neo4j setup is optimized for:

- **Threat Intelligence Graph**: Relationships between threats, actors, techniques
- **Network Analysis**: Device connections, traffic patterns, vulnerabilities
- **Incident Response**: Timeline reconstruction, root cause analysis
- **Risk Assessment**: Asset relationships, impact analysis
- **Compliance Mapping**: Controls, requirements, implementations

### Sample Queries for Cybersecurity

```cypher
// Create threat actor
CREATE (ta:ThreatActor {name: 'APT1', origin: 'China', active: true})

// Create attack technique
CREATE (at:AttackTechnique {id: 'T1566', name: 'Phishing', tactic: 'Initial Access'})

// Create relationship
MATCH (ta:ThreatActor {name: 'APT1'}), (at:AttackTechnique {id: 'T1566'})
CREATE (ta)-[:USES]->(at)

// Query threat landscape
MATCH (ta:ThreatActor)-[:USES]->(at:AttackTechnique)
RETURN ta.name, collect(at.name) as techniques
```

## Maintenance

### Regular Tasks

```bash
# Weekly backup
bash scripts/neo4j-management.sh backup weekly_backup_$(date +%Y%m%d).dump

# Check logs for errors
bash scripts/neo4j-management.sh logs --tail 100 | grep ERROR

# Monitor resource usage
bash scripts/neo4j-management.sh health

# Update Neo4j version
docker pull neo4j:5.15-community
docker-compose down
docker-compose up -d
```

### Performance Optimization

```bash
# Monitor query performance
# In Cypher shell
:queries

# Check memory usage
# In Cypher shell
CALL dbms.queryJmx("java.lang:type=Memory")

# Database statistics
CALL db.stats.retrieve("GRAPH COUNTS")
```

## Support and Resources

### Documentation Links

- [Neo4j Documentation](https://neo4j.com/docs/)
- [Docker Hub - Neo4j](https://hub.docker.com/_/neo4j)
- [Cypher Query Language](https://neo4j.com/docs/cypher-manual/current/)
- [APOC Library](https://neo4j.com/labs/apoc/)

### Project Integration

For integration with the cybersecurity project:
- See `src/database/neo4j/` for connection utilities
- Check `examples/neo4j/` for sample queries
- Review `tests/neo4j/` for testing patterns

---

**Note**: This setup is configured for development use. For production deployment, implement additional security measures, monitoring, and backup strategies.