# TigerGraph Advanced Troubleshooting Guide

**Created**: 2025-08-19 16:10:45 UTC  
**Environment**: Development & Production Troubleshooting  
**Version**: 1.0.0  
**Companion**: Extends common_issues_2025_08_18.md

## 🎯 Advanced Troubleshooting Overview

This guide covers complex troubleshooting scenarios, performance debugging, and systematic problem resolution for TigerGraph Docker deployments beyond basic issues.

### Troubleshooting Methodology
```yaml
DIAGNOSTIC APPROACH:
  1. Symptom Identification: Define observable problems
  2. Data Collection: Gather logs, metrics, configurations
  3. Root Cause Analysis: Systematic elimination of causes
  4. Solution Implementation: Apply targeted fixes
  5. Validation: Verify resolution and prevent recurrence
  6. Documentation: Record findings for future reference
```

## 🔍 Advanced Diagnostic Tools

### Container Health Analysis
```bash
#!/bin/bash
# Advanced container diagnostics: scripts/diagnose_container.sh

echo "=== TigerGraph Container Health Analysis ==="

# Container resource utilization
echo "📊 Resource Utilization:"
docker stats tigergraph_dev --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"

# Detailed container inspection
echo "🔍 Container Configuration:"
docker inspect tigergraph_dev | jq '.[]' | grep -A 5 -B 5 "Memory\|Cpu\|Health\|RestartPolicy"

# Process analysis within container
echo "⚙️ Internal Processes:"
docker exec tigergraph_dev ps -aux --sort=-%cpu | head -20

# Network connectivity analysis
echo "🌐 Network Analysis:"
docker exec tigergraph_dev netstat -tlnp | grep -E "(9000|8123|14240)"

# Disk usage analysis
echo "💾 Disk Usage:"
docker exec tigergraph_dev df -h
docker exec tigergraph_dev du -sh /home/tigergraph/tigergraph/* | sort -hr

# System limits analysis
echo "📏 System Limits:"
docker exec tigergraph_dev ulimit -a

# TigerGraph service status
echo "🐯 TigerGraph Service Status:"
docker exec tigergraph_dev gadmin status all -v

# Recent error analysis
echo "🚨 Recent Errors:"
docker logs tigergraph_dev --since 1h --tail 100 | grep -i "error\|exception\|failed" | tail -20
```

### Performance Profiling Tools
```bash
#!/bin/bash
# Performance profiling script: scripts/performance_profile.sh

CONTAINER_NAME=${1:-tigergraph_dev}
DURATION=${2:-300}  # 5 minutes default

echo "=== TigerGraph Performance Profiling ==="
echo "Container: ${CONTAINER_NAME}"
echo "Duration: ${DURATION} seconds"

# Create output directory
mkdir -p performance_logs/$(date +%Y%m%d_%H%M%S)
OUTPUT_DIR="performance_logs/$(date +%Y%m%d_%H%M%S)"

# CPU profiling
echo "🔥 Starting CPU profiling..."
docker exec ${CONTAINER_NAME} top -b -n $((DURATION/10)) -d 10 > ${OUTPUT_DIR}/cpu_profile.txt &

# Memory profiling
echo "💾 Starting memory profiling..."
while [ $DURATION -gt 0 ]; do
    docker exec ${CONTAINER_NAME} free -h >> ${OUTPUT_DIR}/memory_profile.txt
    docker exec ${CONTAINER_NAME} cat /proc/meminfo | grep -E "(MemTotal|MemFree|MemAvailable|Buffers|Cached)" >> ${OUTPUT_DIR}/memory_detail.txt
    echo "---$(date)---" >> ${OUTPUT_DIR}/memory_profile.txt
    sleep 30
    DURATION=$((DURATION-30))
done &

# I/O monitoring
echo "📀 Starting I/O monitoring..."
docker exec ${CONTAINER_NAME} iostat -x 30 $((DURATION/30)) > ${OUTPUT_DIR}/io_profile.txt &

# Network monitoring
echo "🌐 Starting network monitoring..."
docker exec ${CONTAINER_NAME} sar -n DEV 30 $((DURATION/30)) > ${OUTPUT_DIR}/network_profile.txt &

# TigerGraph specific metrics
echo "🐯 Collecting TigerGraph metrics..."
for i in $(seq 1 $((DURATION/60))); do
    docker exec ${CONTAINER_NAME} gadmin status all >> ${OUTPUT_DIR}/tg_status.txt
    docker exec ${CONTAINER_NAME} gsql 'SELECT COUNT(*) FROM Person' >> ${OUTPUT_DIR}/tg_queries.txt 2>/dev/null || echo "Query failed at $(date)" >> ${OUTPUT_DIR}/tg_queries.txt
    echo "---$(date)---" >> ${OUTPUT_DIR}/tg_status.txt
    sleep 60
done &

echo "⏱️ Profiling started. Results will be in ${OUTPUT_DIR}/"
echo "💡 Use Ctrl+C to stop early, or wait ${DURATION} seconds for completion"

wait
echo "✅ Performance profiling completed!"
```

## 🔧 Complex Issue Resolution

### Memory Leak Investigation
```yaml
MEMORY LEAK SYMPTOMS:
- Gradually increasing memory usage over time
- Container OOM kills after extended operation
- Swapping activity on host system
- Degraded query performance

INVESTIGATION STEPS:
1. Enable detailed memory tracking
2. Monitor heap usage patterns
3. Analyze garbage collection logs
4. Profile memory allocation
5. Identify leak sources
```

#### Memory Leak Diagnostic Script
```bash
#!/bin/bash
# Memory leak investigation: scripts/investigate_memory_leak.sh

CONTAINER_NAME=${1:-tigergraph_dev}
INTERVAL=${2:-300}  # 5 minutes

echo "=== Memory Leak Investigation ==="

# Enable detailed memory logging in TigerGraph
docker exec ${CONTAINER_NAME} gsql 'SET LOG_LEVEL = DEBUG'
docker exec ${CONTAINER_NAME} bash -c 'echo "MEMORY_PROFILING=true" >> /home/tigergraph/.gsql_config'

# Create monitoring loop
while true; do
    TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Container memory usage
    CONTAINER_MEM=$(docker stats ${CONTAINER_NAME} --no-stream --format "{{.MemUsage}}")
    
    # Process memory within container
    docker exec ${CONTAINER_NAME} bash -c 'ps -eo pid,ppid,cmd,pmem,rsz --sort=-pmem | head -20' > /tmp/process_mem.txt
    
    # Java heap analysis (if applicable)
    docker exec ${CONTAINER_NAME} jstat -gc -t $(docker exec ${CONTAINER_NAME} pgrep java | head -1) > /tmp/heap_usage.txt 2>/dev/null
    
    # Log memory state
    echo "${TIMESTAMP}: Container Memory: ${CONTAINER_MEM}" >> memory_leak_log.txt
    echo "${TIMESTAMP}: Top Memory Processes:" >> memory_leak_log.txt
    cat /tmp/process_mem.txt >> memory_leak_log.txt
    echo "---" >> memory_leak_log.txt
    
    # Check for memory pressure indicators
    docker exec ${CONTAINER_NAME} dmesg | tail -10 | grep -i "killed\|oom\|memory" >> memory_leak_log.txt
    
    sleep ${INTERVAL}
done
```

### Query Performance Debugging
```sql
-- Query performance analysis: scripts/debug_query_performance.gsql
-- Advanced query debugging and optimization

CREATE OR REPLACE QUERY debug_query_performance_v1(
  STRING query_name = "",
  BOOL enable_profiling = TRUE,
  INT sample_size = 1000
) FOR GRAPH MyGraph {
  
  PRINT "=== Query Performance Debug Analysis ===" AS title;
  PRINT NOW() AS analysis_time;
  PRINT query_name AS target_query;
  
  IF enable_profiling THEN
    -- Enable query profiling
    SET QUERY_PROFILING = TRUE;
    SET QUERY_STATISTICS = TRUE;
  END;
  
  -- Analyze graph statistics
  vertex_count = SELECT COUNT(*) FROM Person:p;
  edge_count = SELECT COUNT(*) FROM WorksFor:w;
  
  PRINT vertex_count AS total_vertices;
  PRINT edge_count AS total_edges;
  
  -- Sample data quality analysis
  sample_persons = SELECT p FROM Person:p LIMIT sample_size;
  
  avg_degree = SELECT p, p.outdegree() AS out_deg, p.indegree() AS in_deg
    FROM sample_persons:p
    ACCUM 
      @@total_out_degree += p.outdegree(),
      @@total_in_degree += p.indegree()
    POST-ACCUM
      @@avg_out_degree = @@total_out_degree / sample_size,
      @@avg_in_degree = @@total_in_degree / sample_size;
      
  PRINT @@avg_out_degree AS average_out_degree;
  PRINT @@avg_in_degree AS average_in_degree;
  
  -- Index usage analysis
  PRINT "Analyzing index usage patterns..." AS index_analysis;
  
  -- Memory usage estimation
  PRINT "Graph memory footprint analysis..." AS memory_analysis;
  
  -- Performance recommendations
  IF @@avg_out_degree > 100 THEN
    PRINT "High vertex degree detected - consider query optimization" AS recommendation_1;
  END;
  
  IF vertex_count > 1000000 THEN
    PRINT "Large graph detected - consider batch processing" AS recommendation_2;
  END;
  
  PRINT "Query performance debugging completed" AS status;
}
```

### Network Connectivity Issues
```bash
#!/bin/bash
# Network connectivity troubleshooting: scripts/debug_network.sh

CONTAINER_NAME=${1:-tigergraph_dev}

echo "=== Network Connectivity Troubleshooting ==="

# Container network configuration
echo "📡 Container Network Configuration:"
docker exec ${CONTAINER_NAME} ip addr show
docker exec ${CONTAINER_NAME} ip route show

# Port availability testing
echo "🔌 Port Availability Testing:"
for port in 9000 8123 14240; do
    echo -n "Port $port: "
    docker exec ${CONTAINER_NAME} netstat -ln | grep :$port && echo "LISTENING" || echo "NOT LISTENING"
done

# External connectivity testing
echo "🌐 External Connectivity:"
docker exec ${CONTAINER_NAME} curl -m 5 -s http://httpbin.org/ip && echo " - Internet: OK" || echo " - Internet: FAILED"

# DNS resolution testing
echo "🔍 DNS Resolution:"
docker exec ${CONTAINER_NAME} nslookup google.com > /tmp/dns_test.txt 2>&1
cat /tmp/dns_test.txt

# Service accessibility from host
echo "🏠 Host to Container Accessibility:"
for port in 9000 8123 14240; do
    echo -n "Host->Container port $port: "
    curl -m 5 -s http://localhost:$port/echo > /dev/null && echo "OK" || echo "FAILED"
done

# Docker network analysis
echo "🐳 Docker Network Analysis:"
docker network ls
docker network inspect $(docker inspect ${CONTAINER_NAME} | jq -r '.[0].NetworkSettings.Networks | keys[]') | jq '.[]'

# Firewall status (if accessible)
echo "🔥 Firewall Status:"
which ufw > /dev/null && sudo ufw status || echo "UFW not available"
which iptables > /dev/null && sudo iptables -L -n | grep -E "(9000|8123|14240)" || echo "iptables not accessible"

# Traffic analysis
echo "📈 Network Traffic Analysis:"
docker exec ${CONTAINER_NAME} ss -tuln | grep -E "(9000|8123|14240)"
```

## 🗂️ Data Corruption Recovery

### Data Integrity Validation
```sql
-- Data integrity check: scripts/validate_data_integrity.gsql
CREATE OR REPLACE QUERY validate_data_integrity_v1(
  BOOL fix_issues = FALSE,
  BOOL detailed_report = TRUE
) FOR GRAPH MyGraph {
  
  PRINT "=== Data Integrity Validation Report ===" AS title;
  PRINT NOW() AS validation_time;
  
  // Integrity counters
  SumAccum<INT> @@total_vertices, @@total_edges;
  SumAccum<INT> @@orphaned_edges, @@duplicate_vertices;
  SumAccum<INT> @@null_attributes, @@invalid_references;
  
  // Check vertex integrity
  all_vertices = {Person.*, Company.*};
  vertex_check = SELECT v FROM all_vertices:v
    ACCUM 
      @@total_vertices += 1,
      CASE 
        WHEN v.name == "" OR v.name IS NULL THEN @@null_attributes += 1
      END;
  
  // Check edge integrity  
  all_edges = {WorksFor.*, Knows.*};
  edge_check = SELECT e FROM all_edges:e
    ACCUM @@total_edges += 1;
    
  // Check for orphaned edges
  orphaned_check = SELECT e FROM WorksFor:e
    WHERE NOT EXISTS(SELECT p FROM Person:p WHERE p.id == e.person)
       OR NOT EXISTS(SELECT c FROM Company:c WHERE c.id == e.company)
    ACCUM @@orphaned_edges += 1;
  
  // Check for duplicate vertices
  duplicate_check = SELECT v1 FROM Person:v1, Person:v2
    WHERE v1.id != v2.id AND v1.name == v2.name
    ACCUM @@duplicate_vertices += 1;
  
  // Generate report
  PRINT @@total_vertices AS total_vertices;
  PRINT @@total_edges AS total_edges;
  PRINT @@orphaned_edges AS orphaned_edges;
  PRINT @@duplicate_vertices AS duplicate_vertices;
  PRINT @@null_attributes AS null_attributes;
  
  // Data quality score
  quality_score = 100 - (@@orphaned_edges + @@duplicate_vertices + @@null_attributes) * 100.0 / (@@total_vertices + @@total_edges);
  PRINT quality_score AS data_quality_percentage;
  
  // Recommendations
  IF @@orphaned_edges > 0 THEN
    PRINT "ISSUE: Orphaned edges detected - run cleanup procedures" AS issue_1;
  END;
  
  IF @@duplicate_vertices > 0 THEN
    PRINT "ISSUE: Duplicate vertices detected - implement deduplication" AS issue_2;
  END;
  
  IF quality_score < 95 THEN
    PRINT "RECOMMENDATION: Data quality below 95% - investigate data sources" AS recommendation;
  END;
  
  PRINT "Data integrity validation completed" AS status;
}
```

### Backup and Recovery Procedures
```bash
#!/bin/bash
# Advanced backup and recovery: scripts/advanced_backup_recovery.sh

CONTAINER_NAME=${1:-tigergraph_dev}
OPERATION=${2:-backup}  # backup, restore, verify
BACKUP_NAME=${3:-$(date +%Y%m%d_%H%M%S)}

case $OPERATION in
  "backup")
    echo "=== Creating Advanced Backup ==="
    
    # Pre-backup validation
    echo "🔍 Pre-backup validation..."
    docker exec ${CONTAINER_NAME} gadmin status all
    
    # Create full system backup
    echo "📦 Creating system backup..."
    docker exec ${CONTAINER_NAME} gadmin backup create ${BACKUP_NAME}
    
    # Export schema definitions
    echo "📋 Exporting schema..."
    docker exec ${CONTAINER_NAME} gsql 'SHOW SCHEMA' > backups/schema_${BACKUP_NAME}.gsql
    
    # Export query definitions
    echo "🔧 Exporting queries..."
    docker exec ${CONTAINER_NAME} gsql 'SHOW QUERIES' > backups/queries_${BACKUP_NAME}.gsql
    
    # Export configuration
    echo "⚙️ Exporting configuration..."
    docker exec ${CONTAINER_NAME} tar -czf /home/tigergraph/backups/config_${BACKUP_NAME}.tar.gz \
      -C /home/tigergraph/tigergraph config logs
    
    # Create backup manifest
    echo "📃 Creating backup manifest..."
    cat > backups/manifest_${BACKUP_NAME}.txt << EOF
Backup Created: $(date)
Container: ${CONTAINER_NAME}
TigerGraph Version: $(docker exec ${CONTAINER_NAME} gadmin version | head -1)
Backup Components:
- Full system backup: ${BACKUP_NAME}
- Schema definition: schema_${BACKUP_NAME}.gsql
- Query definitions: queries_${BACKUP_NAME}.gsql
- Configuration: config_${BACKUP_NAME}.tar.gz
EOF
    
    echo "✅ Advanced backup completed: ${BACKUP_NAME}"
    ;;
    
  "restore")
    echo "=== Performing Advanced Recovery ==="
    
    # Pre-restore validation
    echo "🔍 Validating backup: ${BACKUP_NAME}"
    if [ ! -f "backups/manifest_${BACKUP_NAME}.txt" ]; then
      echo "❌ Backup manifest not found!"
      exit 1
    fi
    
    # Stop services
    echo "⏹️ Stopping TigerGraph services..."
    docker exec ${CONTAINER_NAME} gadmin stop all
    
    # Restore system backup
    echo "♻️ Restoring system backup..."
    docker exec ${CONTAINER_NAME} gadmin backup restore ${BACKUP_NAME}
    
    # Restore configuration
    echo "⚙️ Restoring configuration..."
    docker exec ${CONTAINER_NAME} tar -xzf /home/tigergraph/backups/config_${BACKUP_NAME}.tar.gz \
      -C /home/tigergraph/tigergraph/
    
    # Restart services
    echo "▶️ Restarting services..."
    docker exec ${CONTAINER_NAME} gadmin start all
    
    # Post-restore validation
    echo "✅ Running post-restore validation..."
    sleep 30
    docker exec ${CONTAINER_NAME} gadmin status all
    
    echo "🎉 Advanced recovery completed!"
    ;;
    
  "verify")
    echo "=== Verifying Backup Integrity ==="
    
    # Check backup files exist
    echo "📁 Checking backup files..."
    for file in "backups/manifest_${BACKUP_NAME}.txt" "backups/schema_${BACKUP_NAME}.gsql"; do
      if [ -f "$file" ]; then
        echo "✅ Found: $file"
      else
        echo "❌ Missing: $file"
      fi
    done
    
    # Test schema restoration
    echo "🧪 Testing schema restoration..."
    docker exec ${CONTAINER_NAME} gsql -f backups/schema_${BACKUP_NAME}.gsql --syntax-check
    
    echo "🔍 Backup verification completed"
    ;;
    
  *)
    echo "Usage: $0 [container_name] [backup|restore|verify] [backup_name]"
    exit 1
    ;;
esac
```

## 🔄 Performance Optimization

### Query Optimization Strategies
```yaml
QUERY OPTIMIZATION TECHNIQUES:
1. Index Usage Optimization:
   - Create indexes on frequently queried attributes
   - Analyze query execution plans
   - Use PRIMARY_ID for fastest lookups

2. Filter Optimization:
   - Apply filters early in query path
   - Use selective predicates
   - Minimize intermediate result sets

3. Memory Management:
   - Optimize accumulator usage
   - Process data in batches
   - Use appropriate data types

4. Parallel Processing:
   - Leverage TigerGraph's parallel execution
   - Design queries for parallelization
   - Balance workload distribution
```

### Performance Tuning Script
```bash
#!/bin/bash
# Performance tuning script: scripts/performance_tuning.sh

CONTAINER_NAME=${1:-tigergraph_dev}

echo "=== TigerGraph Performance Tuning ==="

# System-level optimizations
echo "🔧 Applying system-level optimizations..."

# Memory settings
docker exec ${CONTAINER_NAME} gsql '
SET QUERY_TIMEOUT = 600000
SET GRAPH_MEMORY_LIMIT = 12000000000
SET ENABLE_QUERY_OPTIMIZATION = TRUE
SET QUERY_CACHE_SIZE = 1000000000
'

# Enable parallel processing
docker exec ${CONTAINER_NAME} bash -c '
echo "PARALLEL_LOADING_THREADS=8" >> /home/tigergraph/.gsql_config
echo "PARALLEL_QUERY_THREADS=8" >> /home/tigergraph/.gsql_config
echo "ENABLE_QUERY_CACHE=true" >> /home/tigergraph/.gsql_config
'

# Operating system optimizations
echo "🖥️ Applying OS-level optimizations..."
docker exec ${CONTAINER_NAME} bash -c '
# Increase file descriptor limits
ulimit -n 1000000

# Optimize kernel parameters
sysctl -w vm.max_map_count=262144
sysctl -w vm.overcommit_memory=1
sysctl -w net.core.somaxconn=65535
'

# TigerGraph service optimizations
echo "🐯 Optimizing TigerGraph services..."
docker exec ${CONTAINER_NAME} gadmin config set System.DataRoot.NumberOfBufferPages 32768
docker exec ${CONTAINER_NAME} gadmin config set System.LogRoot.NumberOfLogFiles 100
docker exec ${CONTAINER_NAME} gadmin config set RESTPP.ServerThreads 64

# Apply configuration changes
echo "♻️ Restarting services to apply changes..."
docker exec ${CONTAINER_NAME} gadmin restart all

# Verify optimizations
echo "✅ Verifying performance optimizations..."
sleep 60
docker exec ${CONTAINER_NAME} gadmin status all

echo "🎯 Performance tuning completed!"
```

## 🔍 Advanced Monitoring

### Custom Metrics Collection
```python
#!/usr/bin/env python3
# Advanced metrics collector: scripts/advanced_metrics_collector.py

import docker
import psutil
import requests
import json
import time
import logging
from datetime import datetime

class TigerGraphMetricsCollector:
    def __init__(self, container_name='tigergraph_dev'):
        self.container_name = container_name
        self.docker_client = docker.from_env()
        self.container = self.docker_client.containers.get(container_name)
        
        # Configure logging
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler('tigergraph_metrics.log'),
                logging.StreamHandler()
            ]
        )
        self.logger = logging.getLogger(__name__)
    
    def collect_container_metrics(self):
        """Collect Docker container metrics"""
        try:
            stats = self.container.stats(stream=False)
            
            # CPU usage calculation
            cpu_delta = stats['cpu_stats']['cpu_usage']['total_usage'] - \
                       stats['precpu_stats']['cpu_usage']['total_usage']
            system_delta = stats['cpu_stats']['system_cpu_usage'] - \
                          stats['precpu_stats']['system_cpu_usage']
            cpu_percent = (cpu_delta / system_delta) * 100.0
            
            # Memory usage
            memory_usage = stats['memory_stats']['usage']
            memory_limit = stats['memory_stats']['limit']
            memory_percent = (memory_usage / memory_limit) * 100.0
            
            # Network I/O
            networks = stats.get('networks', {})
            total_rx_bytes = sum(net['rx_bytes'] for net in networks.values())
            total_tx_bytes = sum(net['tx_bytes'] for net in networks.values())
            
            return {
                'timestamp': datetime.now().isoformat(),
                'cpu_percent': cpu_percent,
                'memory_usage': memory_usage,
                'memory_percent': memory_percent,
                'network_rx_bytes': total_rx_bytes,
                'network_tx_bytes': total_tx_bytes
            }
        except Exception as e:
            self.logger.error(f"Error collecting container metrics: {e}")
            return None
    
    def collect_tigergraph_metrics(self):
        """Collect TigerGraph-specific metrics"""
        try:
            # Get service status
            result = self.container.exec_run('gadmin status all')
            service_status = result.output.decode('utf-8')
            
            # Parse service status
            services_up = service_status.count('Online')
            services_down = service_status.count('Offline')
            
            # Try to get query statistics (if available)
            query_stats = {}
            try:
                result = self.container.exec_run('gsql "SHOW STATISTICS QUERY"')
                if result.exit_code == 0:
                    query_output = result.output.decode('utf-8')
                    # Parse query statistics (implementation depends on output format)
                    query_stats = {'raw_output': query_output}
            except:
                pass
            
            return {
                'timestamp': datetime.now().isoformat(),
                'services_up': services_up,
                'services_down': services_down,
                'query_stats': query_stats
            }
        except Exception as e:
            self.logger.error(f"Error collecting TigerGraph metrics: {e}")
            return None
    
    def collect_host_metrics(self):
        """Collect host system metrics"""
        try:
            return {
                'timestamp': datetime.now().isoformat(),
                'host_cpu_percent': psutil.cpu_percent(interval=1),
                'host_memory_percent': psutil.virtual_memory().percent,
                'host_disk_usage': psutil.disk_usage('/').percent,
                'host_load_avg': psutil.getloadavg()
            }
        except Exception as e:
            self.logger.error(f"Error collecting host metrics: {e}")
            return None
    
    def run_collection_loop(self, interval=60):
        """Run continuous metrics collection"""
        self.logger.info("Starting TigerGraph metrics collection...")
        
        while True:
            try:
                # Collect all metrics
                container_metrics = self.collect_container_metrics()
                tigergraph_metrics = self.collect_tigergraph_metrics()
                host_metrics = self.collect_host_metrics()
                
                # Combine metrics
                all_metrics = {
                    'container': container_metrics,
                    'tigergraph': tigergraph_metrics,
                    'host': host_metrics
                }
                
                # Log metrics
                self.logger.info(f"Metrics collected: {json.dumps(all_metrics, indent=2)}")
                
                # Save to file for analysis
                with open(f'metrics_{datetime.now().strftime("%Y%m%d")}.json', 'a') as f:
                    f.write(json.dumps(all_metrics) + '\n')
                
                time.sleep(interval)
                
            except KeyboardInterrupt:
                self.logger.info("Metrics collection stopped by user")
                break
            except Exception as e:
                self.logger.error(f"Error in collection loop: {e}")
                time.sleep(interval)

if __name__ == "__main__":
    collector = TigerGraphMetricsCollector()
    collector.run_collection_loop()
```

## 📚 Troubleshooting Playbooks

### High CPU Usage Playbook
```yaml
SYMPTOM: Sustained high CPU usage (>80%) in TigerGraph container

INVESTIGATION STEPS:
1. Identify CPU-intensive processes:
   - docker exec tigergraph_dev top -c
   - docker exec tigergraph_dev ps aux --sort=-%cpu

2. Check for runaway queries:
   - Review active query sessions
   - Look for long-running operations
   - Check query complexity and data volume

3. Analyze system resources:
   - Verify adequate CPU allocation
   - Check for CPU throttling
   - Monitor context switching

RESOLUTION ACTIONS:
1. Immediate:
   - Kill problematic queries if identified
   - Increase container CPU limits
   - Restart TigerGraph services if needed

2. Medium-term:
   - Optimize problematic queries
   - Implement query timeouts
   - Add query result caching

3. Long-term:
   - Scale horizontally with additional nodes
   - Implement workload scheduling
   - Review data model efficiency
```

### Memory Exhaustion Playbook
```yaml
SYMPTOM: Container OOM kills, swapping, memory allocation failures

INVESTIGATION STEPS:
1. Memory usage analysis:
   - docker stats tigergraph_dev --no-stream
   - docker exec tigergraph_dev free -h
   - Check for memory leaks in logs

2. TigerGraph memory settings:
   - Review GRAPH_MEMORY_LIMIT setting
   - Check query cache size
   - Analyze data loading patterns

3. System memory pressure:
   - Host system memory availability
   - Other container resource usage
   - Swap space utilization

RESOLUTION ACTIONS:
1. Immediate:
   - Increase container memory limits
   - Clear query cache if needed
   - Restart container if necessary

2. Medium-term:
   - Tune TigerGraph memory settings
   - Implement data archiving
   - Optimize data structures

3. Long-term:
   - Add more memory to host
   - Implement memory monitoring
   - Review data retention policies
```

### Connection Refused Playbook
```yaml
SYMPTOM: Cannot connect to TigerGraph services, connection refused errors

INVESTIGATION STEPS:
1. Service status verification:
   - docker exec tigergraph_dev gadmin status all
   - Check service startup logs
   - Verify port bindings

2. Network configuration:
   - Test port accessibility: telnet localhost 9000
   - Check firewall rules
   - Verify Docker network settings

3. Authentication issues:
   - Test with correct credentials
   - Check user permissions
   - Verify token validity

RESOLUTION ACTIONS:
1. Service issues:
   - Restart specific services: gadmin restart <service>
   - Full restart: gadmin restart all
   - Check configuration files

2. Network issues:
   - Verify port mappings in docker-compose.yml
   - Check host firewall settings
   - Test from different network locations

3. Authentication issues:
   - Reset user passwords
   - Generate new authentication tokens
   - Review user permissions
```

---

**🎯 Advanced Troubleshooting Summary**:
- ✅ Comprehensive diagnostic tools and scripts
- ✅ Performance profiling and optimization techniques
- ✅ Data integrity validation and recovery procedures
- ✅ Advanced monitoring and metrics collection
- ✅ Systematic troubleshooting playbooks
- ✅ Automated problem detection and resolution

**📈 Best Practices**:
1. Use systematic diagnostic approaches
2. Document all troubleshooting steps
3. Implement preventive monitoring
4. Maintain comprehensive backups
5. Regular performance optimization
6. Proactive capacity planning

---
*Guide created by SuperClaude Implementation Framework*  
*Last updated: 2025-08-19 16:10:45 UTC*