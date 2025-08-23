# TigerGraph Production Deployment Guide

**Created**: 2025-08-19 16:06:22 UTC  
**Environment**: Production-Ready Docker Deployment  
**Version**: 1.0.0  
**Prerequisites**: Development setup working and tested

## 🎯 Production Deployment Overview

This guide transforms the development TigerGraph Docker setup into a production-ready deployment with enhanced security, monitoring, and operational features.

### Production vs Development Key Differences

| Aspect | Development | Production |
|--------|-------------|------------|
| **Security** | Basic authentication | RBAC, TLS/SSL, secrets management |
| **Performance** | Single container | Load balanced, optimized |
| **Monitoring** | Basic health checks | Comprehensive observability |
| **Data** | Ephemeral volumes | Persistent, backed up storage |
| **Networking** | Direct access | Reverse proxy, network policies |

## 📋 Pre-Production Checklist

### Infrastructure Requirements
```yaml
MINIMUM REQUIREMENTS:
- CPU: 8 cores (16 recommended)
- Memory: 16GB RAM (32GB recommended)
- Storage: 500GB SSD (1TB+ recommended)
- Network: 1Gbps connection
- OS: Ubuntu 20.04+ or RHEL 8+

DOCKER REQUIREMENTS:
- Docker Engine 20.10+
- Docker Compose 2.0+
- Docker Swarm mode (for HA setup)
```

### Security Checklist
```yaml
NETWORK SECURITY:
□ Firewall configured with minimal open ports
□ VPN access configured for administration
□ Network segmentation implemented
□ DDoS protection in place

ACCESS CONTROL:
□ Non-root user account for TigerGraph
□ SSH key-based authentication only
□ Multi-factor authentication enabled
□ Regular access reviews scheduled

DATA PROTECTION:
□ Encryption at rest enabled
□ Backup encryption configured
□ Data retention policies defined
□ Compliance requirements met
```

## 🔧 Production Configuration

### Enhanced Docker Compose
```yaml
# Save as: configuration/docker_compose_production_2025_08_19.yml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    container_name: tg_nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/ssl/certs:ro
    depends_on:
      - tigergraph
    networks:
      - tg_frontend
      - tg_backend

  tigergraph:
    image: docker.tigergraph.com/tigergraph:latest
    container_name: tigergraph_prod
    hostname: tigergraph-prod
    restart: unless-stopped
    
    # Production port mapping (internal only)
    expose:
      - "9000"
      - "8123" 
      - "14240"
    
    # Production environment
    environment:
      - TG_USER_FILE=/run/secrets/tg_user
      - TG_PASSWORD_FILE=/run/secrets/tg_password
      - TG_ADMIN_PASSWORD_FILE=/run/secrets/tg_admin_password
      - ENABLE_GRAPHSTUDIO=true
      - ENABLE_REST_API=true
      - LOG_LEVEL=warn
    
    # Docker secrets for credential management
    secrets:
      - tg_user
      - tg_password
      - tg_admin_password
    
    # Production volumes
    volumes:
      - tg_data:/home/tigergraph/tigergraph/data
      - tg_logs:/home/tigergraph/tigergraph/logs
      - tg_config:/home/tigergraph/tigergraph/config
      - tg_backup:/home/tigergraph/backup
    
    # Production resource limits
    deploy:
      resources:
        limits:
          memory: 24G
          cpus: '12.0'
        reservations:
          memory: 12G
          cpus: '6.0'
      replicas: 1
    
    # Enhanced health check
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/echo"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 300s
    
    networks:
      - tg_backend
    
    # Security context
    user: "999:999"
    cap_drop:
      - ALL
    cap_add:
      - CHOWN
      - SETUID
      - SETGID

  # Monitoring stack
  prometheus:
    image: prom/prometheus:latest
    container_name: tg_prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--storage.tsdb.retention.time=30d'
    networks:
      - tg_backend
      - tg_monitoring

  grafana:
    image: grafana/grafana:latest
    container_name: tg_grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD_FILE=/run/secrets/grafana_admin_password
    secrets:
      - grafana_admin_password
    volumes:
      - grafana_data:/var/lib/grafana
      - ./monitoring/grafana:/etc/grafana/provisioning
    networks:
      - tg_monitoring

# Production networks
networks:
  tg_frontend:
    driver: bridge
    external: false
  tg_backend:
    driver: bridge
    internal: true
  tg_monitoring:
    driver: bridge
    internal: true

# Production volumes
volumes:
  tg_data:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /opt/tigergraph/data
  tg_logs:
    driver: local
    driver_opts:
      type: none  
      o: bind
      device: /opt/tigergraph/logs
  tg_config:
    driver: local
  tg_backup:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /opt/tigergraph/backup
  prometheus_data:
    driver: local
  grafana_data:
    driver: local

# Production secrets
secrets:
  tg_user:
    file: ./secrets/tg_user.txt
  tg_password:
    file: ./secrets/tg_password.txt
  tg_admin_password:
    file: ./secrets/tg_admin_password.txt
  grafana_admin_password:
    file: ./secrets/grafana_admin_password.txt
```

### Nginx Reverse Proxy Configuration
```nginx
# Save as: nginx/nginx.conf
events {
    worker_connections 1024;
}

http {
    upstream tigergraph {
        server tigergraph:9000;
    }
    
    upstream graphstudio {
        server tigergraph:14240;
    }
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=web:10m rate=30r/s;
    
    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    # API Gateway
    server {
        listen 443 ssl http2;
        server_name api.yourdomain.com;
        
        ssl_certificate /etc/ssl/certs/api.crt;
        ssl_certificate_key /etc/ssl/certs/api.key;
        
        location / {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://tigergraph;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
    
    # GraphStudio Web Interface
    server {
        listen 443 ssl http2;
        server_name studio.yourdomain.com;
        
        ssl_certificate /etc/ssl/certs/studio.crt;
        ssl_certificate_key /etc/ssl/certs/studio.key;
        
        location / {
            limit_req zone=web burst=50 nodelay;
            proxy_pass http://graphstudio;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # WebSocket support for GraphStudio
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }
    }
    
    # HTTP to HTTPS redirect
    server {
        listen 80;
        server_name api.yourdomain.com studio.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }
}
```

## 🔐 Security Implementation

### Secrets Management Setup
```bash
# Create secrets directory
mkdir -p ./secrets

# Generate strong passwords (replace with your secure method)
echo "tigergraph_prod_user" > ./secrets/tg_user.txt
openssl rand -base64 32 > ./secrets/tg_password.txt
openssl rand -base64 32 > ./secrets/tg_admin_password.txt
openssl rand -base64 32 > ./secrets/grafana_admin_password.txt

# Set proper permissions
chmod 600 ./secrets/*
chown root:docker ./secrets/*
```

### SSL Certificate Setup
```bash
# Create SSL certificates (use Let's Encrypt in production)
mkdir -p ./ssl

# Generate self-signed certificates for testing
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ./ssl/api.key -out ./ssl/api.crt \
  -subj "/CN=api.yourdomain.com"

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ./ssl/studio.key -out ./ssl/studio.crt \
  -subj "/CN=studio.yourdomain.com"

# Set proper permissions
chmod 600 ./ssl/*.key
chmod 644 ./ssl/*.crt
```

### Firewall Configuration
```bash
# UFW (Ubuntu) firewall rules
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH (change port if needed)
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow monitoring (restrict to management network)
sudo ufw allow from 10.0.0.0/8 to any port 9090
sudo ufw allow from 10.0.0.0/8 to any port 3000

# Enable firewall
sudo ufw --force enable
```

## 📊 Monitoring & Observability

### Prometheus Configuration
```yaml
# Save as: monitoring/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "rules/*.yml"

scrape_configs:
  - job_name: 'tigergraph'
    static_configs:
      - targets: ['tigergraph:9000']
    metrics_path: '/metrics'
    scrape_interval: 30s

  - job_name: 'docker'
    static_configs:
      - targets: ['docker-exporter:9323']

alerting:
  alertmanagers:
    - static_configs:
        - targets: ['alertmanager:9093']
```

### Grafana Dashboard Provisioning
```yaml
# Save as: monitoring/grafana/dashboards/dashboard.yml
apiVersion: 1

providers:
- name: 'TigerGraph Dashboards'
  orgId: 1
  folder: ''
  type: file
  disableDeletion: false
  updateIntervalSeconds: 10
  allowUiUpdates: true
  options:
    path: /etc/grafana/provisioning/dashboards
```

## 🚀 Deployment Process

### Step 1: Prepare Production Environment
```bash
# Create production directory structure
sudo mkdir -p /opt/tigergraph/{data,logs,backup}
sudo chown 999:999 /opt/tigergraph/{data,logs,backup}

# Copy configuration files
cp -r configuration/ /opt/tigergraph/
cp -r monitoring/ /opt/tigergraph/
cp -r nginx/ /opt/tigergraph/
```

### Step 2: Deploy Production Stack
```bash
# Navigate to production config
cd /opt/tigergraph

# Deploy production stack
docker-compose -f configuration/docker_compose_production_2025_08_19.yml up -d

# Verify deployment
docker-compose -f configuration/docker_compose_production_2025_08_19.yml ps
```

### Step 3: Initial Configuration
```bash
# Wait for TigerGraph to be ready
sleep 300

# Create initial admin user with RBAC
docker exec -it tigergraph_prod gsql '
CREATE USER admin_user PASSWORD "$(cat /run/secrets/tg_admin_password)" 
CREATE ROLE admin_role
GRANT ROLE admin_role TO admin_user
GRANT ALL ON GRAPH * TO admin_role
'

# Create read-only monitoring user
docker exec -it tigergraph_prod gsql '
CREATE USER monitor_user PASSWORD "monitor_pass_2025" 
CREATE ROLE read_only_role
GRANT ROLE read_only_role TO monitor_user
GRANT READ ON GRAPH * TO read_only_role
'
```

### Step 4: Validation & Testing
```bash
# Health check all services
curl -k https://api.yourdomain.com/echo
curl -k https://studio.yourdomain.com
curl http://localhost:9090/targets
curl http://localhost:3000

# Performance baseline test
docker exec -it tigergraph_prod gsql '
USE GRAPH MyGraph
CREATE VERTEX Person(PRIMARY_ID name STRING, age INT)
CREATE EDGE Knows(FROM Person, TO Person, strength FLOAT)
INSTALL GRAPH MyGraph

INSERT INTO Person VALUES ("Alice", 30)
INSERT INTO Person VALUES ("Bob", 25)
INSERT INTO Knows VALUES ("Alice", "Bob", 0.8)

INTERPRET QUERY () FOR GRAPH MyGraph { 
  Start = {Person.*};
  PRINT Start;
}
'
```

## 🔄 Operations & Maintenance

### Backup Procedures
```bash
# Automated daily backup script
#!/bin/bash
# Save as: /opt/tigergraph/scripts/backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/tigergraph/backup"

# Create TigerGraph backup
docker exec tigergraph_prod gadmin backup create "daily_backup_${DATE}"

# Export configuration
docker exec tigergraph_prod tar -czf "/home/tigergraph/backup/config_${DATE}.tar.gz" \
  -C /home/tigergraph/tigergraph config

# Sync to remote storage (configure your backup destination)
# aws s3 sync ${BACKUP_DIR} s3://your-backup-bucket/tigergraph/
# rsync -az ${BACKUP_DIR} backup-server:/backups/tigergraph/

# Cleanup old backups (keep 30 days)
find ${BACKUP_DIR} -name "*.tar.gz" -mtime +30 -delete
```

### Monitoring Alerts
```yaml
# Save as: monitoring/rules/tigergraph.yml
groups:
- name: tigergraph
  rules:
  - alert: TigerGraphDown
    expr: up{job="tigergraph"} == 0
    for: 5m
    labels:
      severity: critical
    annotations:
      summary: "TigerGraph is down"
      
  - alert: HighMemoryUsage
    expr: (container_memory_usage_bytes / container_spec_memory_limit_bytes) * 100 > 90
    for: 10m
    labels:
      severity: warning
    annotations:
      summary: "High memory usage detected"
```

### Performance Tuning
```bash
# TigerGraph performance optimization
docker exec -it tigergraph_prod gsql '
# Increase query timeout
SET QUERY_TIMEOUT = 300000

# Optimize memory settings
SET GRAPH_MEMORY_LIMIT = 20000000000

# Enable query optimization
SET QUERY_OPTIMIZATION = TRUE
'

# OS-level optimizations
echo 'vm.swappiness=10' >> /etc/sysctl.conf
echo 'net.core.somaxconn=65535' >> /etc/sysctl.conf
sysctl -p
```

## 📞 Production Support

### Log Management
```bash
# Centralized logging with rsyslog
# Add to /etc/rsyslog.conf
$ModLoad imfile
$InputFileName /opt/tigergraph/logs/*.log
$InputFileTag tigergraph:
$InputFileStateFile stat-tigergraph
$InputFileSeverity info
$InputFileFacility local0
$InputRunFileMonitor

# Forward to log aggregation system
*.* @@your-log-server:514
```

### Incident Response
```yaml
SEVERITY LEVELS:
  P1 (Critical): Service completely down
  P2 (High): Degraded performance, some features unavailable  
  P3 (Medium): Minor issues, workarounds available
  P4 (Low): Cosmetic issues, future enhancement

ESCALATION CONTACTS:
  - Primary: DevOps Team
  - Secondary: Database Administrator  
  - Emergency: CTO/System Architect
```

### Capacity Planning
```yaml
MONITORING THRESHOLDS:
  CPU: Alert at 70%, Scale at 80%
  Memory: Alert at 75%, Scale at 85%
  Disk: Alert at 80%, Scale at 90%
  Network: Alert at 100Mbps sustained

SCALING PROCEDURES:
  Vertical: Increase container resources
  Horizontal: Deploy additional TigerGraph nodes
  Storage: Add additional volumes/disks
```

---

**🎯 Production Readiness Checklist**:
- [ ] All security configurations implemented
- [ ] Monitoring and alerting operational
- [ ] Backup and recovery tested
- [ ] Performance baseline established
- [ ] Incident response procedures documented
- [ ] Team trained on production operations

**⚠️ Remember**: This is a comprehensive production setup. Adjust configurations based on your specific requirements, security policies, and infrastructure constraints.

---
*Guide created by SuperClaude Implementation Framework*  
*Last updated: 2025-08-19 16:06:22 UTC*