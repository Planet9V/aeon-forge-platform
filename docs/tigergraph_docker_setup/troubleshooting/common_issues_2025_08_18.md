# TigerGraph Docker Troubleshooting Guide

**Created**: 2025-08-18 23:34:07 UTC  
**Updated**: 2025-08-19 15:00:00 UTC  
**Environment**: Windows 10 Docker Desktop Application  
**Last Updated**: 2025-08-19 15:00:00 UTC

## 🚨 Emergency Quick Fixes

### Container Won't Start (Windows Docker Desktop)
```bash
# Check Docker Desktop is running
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" info

# Restart Docker Desktop if needed
# Right-click Docker Desktop -> Restart

# Try starting container
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" start tigergraph_dev_windows

# If still failing, recreate container
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" rm tigergraph_dev_windows
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" run -d --name tigergraph_dev_windows --hostname tigergraph-dev -p 9000:9000 -p 9443:9443 -p 8123:8123 -p 14240:14240 -e TG_USER=tigergraph -e TG_PASSWORD=tigergraph123 -e TG_ADMIN_PASSWORD=admin123 --restart unless-stopped tigergraph/tigergraph:3.9.3
```

### Services Not Responding (Windows Docker Desktop)
```bash
# Wait for full startup (can take 2-3 minutes)
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" logs tigergraph_dev_windows --tail 20

# Check service status
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gadmin status all

# Force restart services (requires valid license)
"/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe" exec tigergraph_dev_windows /home/tigergraph/tigergraph/app/cmd/gadmin restart all
```

### GraphStudio Won't Load
```bash
# Test direct access
curl -I http://localhost:14240

# Check if port is blocked
netstat -ano | findstr :14240

# Alternative access methods
docker exec -it tigergraph_dev gsql              # Command line
http://localhost:8123                            # Admin portal
```

## 🔧 Detailed Troubleshooting

### 1. Port Conflicts

**Problem**: Port already in use errors
```
Error: bind: address already in use
```

**Solution**:
```bash
# Find what's using the port
netstat -ano | findstr :9000
netstat -ano | findstr :14240
netstat -ano | findstr :8123

# Kill the conflicting process
taskkill /PID <PID_NUMBER> /F

# Or use different ports
docker run -d --name tigergraph_dev \
  -p 9001:9000 -p 14241:14240 -p 8124:8123 \
  docker.tigergraph.com/tigergraph:latest
```

### 2. Memory/Resource Issues

**Problem**: Container exits immediately or runs slowly
```
docker: Error response from daemon: Minimum memory limit allowed is 6MB
```

**Solution**:
```bash
# Check available resources
docker system df
docker stats

# Increase Docker Desktop memory
# Docker Desktop -> Settings -> Resources -> Memory -> 8GB+

# Clean up unused resources
docker system prune -a

# Start with resource limits
docker run -d --name tigergraph_dev \
  --memory=8g --cpus=4 \
  -p 9000:9000 -p 14240:14240 -p 8123:8123 \
  docker.tigergraph.com/tigergraph:latest
```

### 3. Authentication Issues

**Problem**: Login fails with correct credentials
```
Authentication failed
Invalid username or password
```

**Solution**:
```bash
# Verify container is fully started
docker exec tigergraph_dev gadmin status

# Check user exists
docker exec tigergraph_dev gsql 'SHOW USER'

# Reset password if needed
docker exec tigergraph_dev gsql 'ALTER PASSWORD tigergraph TO "tigergraph123"'

# Create user if missing
docker exec tigergraph_dev gsql 'CREATE USER tigergraph PASSWORD "tigergraph123"'

# Use environment variables
docker exec -it tigergraph_dev bash
echo $TG_USER
echo $TG_PASSWORD
```

### 4. Network Connectivity

**Problem**: Cannot reach TigerGraph services
```
curl: (7) Failed to connect to localhost port 9000: Connection refused
```

**Solution**:
```bash
# Check container network
docker network ls
docker inspect tigergraph_dev | grep NetworkMode

# Test container internal connectivity
docker exec tigergraph_dev curl localhost:9000/echo

# Check firewall (Windows)
# Windows Defender Firewall -> Allow an app -> Docker Desktop

# Restart networking
docker network prune
docker restart tigergraph_dev
```

### 5. Data Persistence Issues

**Problem**: Data lost after container restart
```
Graphs not found after restart
Data disappeared
```

**Solution**:
```bash
# Check volume mounting
docker inspect tigergraph_dev | grep Mounts

# Recreate with proper volumes
docker rm tigergraph_dev
docker run -d --name tigergraph_dev \
  -v tigergraph_data:/home/tigergraph/tigergraph/data \
  -p 9000:9000 -p 14240:14240 -p 8123:8123 \
  docker.tigergraph.com/tigergraph:latest

# Backup data manually
docker exec tigergraph_dev gadmin backup create emergency_backup
```

### 6. Performance Issues

**Problem**: Slow queries or timeouts
```
Query timeout
Slow response times
High memory usage
```

**Solution**:
```bash
# Check resource usage
docker stats tigergraph_dev

# Increase container resources
docker update --memory=12g --cpus=6 tigergraph_dev

# Check TigerGraph status
docker exec tigergraph_dev gadmin status -v

# Optimize queries
docker exec -it tigergraph_dev gsql
# Use EXPLAIN before queries to check execution plan
```

## 🔍 Diagnostic Commands

### Container Health Check
```bash
# Full diagnostic
docker ps | grep tigergraph
docker stats tigergraph_dev --no-stream
docker logs tigergraph_dev | tail -50
docker exec tigergraph_dev gadmin status -v
```

### Service Verification
```bash
# Test all endpoints
curl http://localhost:9000/echo && echo "✅ REST API"
curl http://localhost:8123/api/ping && echo "✅ Admin API"
curl -I http://localhost:14240 | head -1 && echo "✅ GraphStudio"
docker exec tigergraph_dev gsql 'ls' && echo "✅ GSQL"
```

### Performance Check
```bash
# Resource usage
docker exec tigergraph_dev df -h
docker exec tigergraph_dev free -h
docker exec tigergraph_dev top -n 1

# TigerGraph specific
docker exec tigergraph_dev gadmin system-info
docker exec tigergraph_dev gadmin license
```

## 🛡️ Recovery Procedures

### Complete Reset
```bash
# Stop and remove container
docker stop tigergraph_dev
docker rm tigergraph_dev

# Remove volumes (WARNING: Deletes all data)
docker volume rm tigergraph_data tigergraph_logs

# Start fresh
cd /home/jim/1_Fresh_Start_v4/docs/tigergraph_docker_setup
docker-compose -f configuration/docker_compose_2025_08_18.yml up -d
```

### Data Recovery
```bash
# List available backups
docker exec tigergraph_dev gadmin backup list

# Restore from backup
docker exec tigergraph_dev gadmin backup restore <backup_name>

# Export data before major changes
docker exec tigergraph_dev gsql 'EXPORT GRAPH MyGraph TO "/tmp/graph_export.gsql"'
```

### Service Recovery
```bash
# Restart all services
docker exec tigergraph_dev gadmin restart all

# Restart specific service
docker exec tigergraph_dev gadmin restart restpp
docker exec tigergraph_dev gadmin restart gse
docker exec tigergraph_dev gadmin restart graphstudio
```

## 📞 Getting Help

### Log Analysis
```bash
# Container logs
docker logs tigergraph_dev > tg_container.log

# TigerGraph logs
docker exec tigergraph_dev tar -czf /tmp/tg_logs.tar.gz /home/tigergraph/tigergraph/logs
docker cp tigergraph_dev:/tmp/tg_logs.tar.gz ./

# System info
docker exec tigergraph_dev gadmin system-info > system_info.txt
```

### Community Resources
- **TigerGraph Community**: https://community.tigergraph.com/
- **Documentation**: https://docs.tigergraph.com/
- **Docker Hub**: https://hub.docker.com/r/tigergraph/tigergraph
- **GitHub Issues**: https://github.com/tigergraph/ecosys

### Emergency Contacts
```
Environment: Development (Windows 10 Docker)
Container: tigergraph_dev
Version: Latest from docker.tigergraph.com/tigergraph:latest
Config: /home/jim/1_Fresh_Start_v4/docs/tigergraph_docker_setup/
```

---
**📋 Save This Guide**: Keep this reference handy for quick troubleshooting  
**🔄 Regular Updates**: This guide is maintained with latest solutions  
**⚠️ Development Environment**: Solutions optimized for development use