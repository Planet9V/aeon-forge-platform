# TigerGraph Monitoring & Observability Setup Guide

**Created**: 2025-08-19 16:06:22 UTC  
**Environment**: Comprehensive Monitoring Stack  
**Version**: 1.0.0  
**Stack**: Prometheus + Grafana + AlertManager + ELK

## 🎯 Monitoring Architecture Overview

### Monitoring Stack Components
```yaml
METRICS COLLECTION:
  - Prometheus: Time-series metrics collection
  - Node Exporter: System metrics
  - Docker Exporter: Container metrics
  - Custom TigerGraph Exporter: Database metrics

VISUALIZATION:
  - Grafana: Dashboard and alerting interface
  - Pre-built dashboards for TigerGraph metrics
  - Custom business intelligence dashboards

ALERTING:
  - AlertManager: Alert routing and silencing
  - Multi-channel notifications (Email, Slack, PagerDuty)
  - Escalation policies and on-call rotations

LOG MANAGEMENT:
  - Elasticsearch: Log storage and indexing
  - Logstash: Log processing and transformation
  - Kibana: Log visualization and analysis
  - Filebeat: Log shipping from containers
```

### Monitoring Directory Structure
```bash
monitoring/
├── prometheus/
│   ├── prometheus.yml          # Main configuration
│   ├── rules/
│   │   ├── tigergraph.yml      # TigerGraph alerting rules
│   │   ├── system.yml          # System alerting rules
│   │   └── docker.yml          # Container alerting rules
│   └── targets/
│       └── targets.json        # Dynamic target discovery
├── grafana/
│   ├── provisioning/
│   │   ├── dashboards/         # Dashboard definitions
│   │   └── datasources/        # Data source configurations
│   ├── dashboards/
│   │   ├── tigergraph-overview.json
│   │   ├── system-metrics.json
│   │   └── business-analytics.json
│   └── plugins/                # Additional Grafana plugins
├── alertmanager/
│   ├── alertmanager.yml        # Alert routing configuration
│   └── templates/              # Custom alert templates
├── elk/
│   ├── elasticsearch/
│   │   └── elasticsearch.yml
│   ├── logstash/
│   │   ├── pipeline/
│   │   │   ├── tigergraph.conf
│   │   │   └── system.conf
│   │   └── patterns/
│   └── kibana/
│       └── kibana.yml
└── exporters/
    ├── tigergraph-exporter/    # Custom TigerGraph metrics exporter
    ├── node-exporter/          # System metrics
    └── cadvisor/              # Container metrics
```

## 🔧 Prometheus Configuration

### Main Prometheus Configuration
```yaml
# monitoring/prometheus/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s
  external_labels:
    cluster: 'tigergraph-prod'
    environment: 'production'

rule_files:
  - "rules/*.yml"

scrape_configs:
  # TigerGraph metrics
  - job_name: 'tigergraph'
    static_configs:
      - targets: ['tigergraph:9000']
    metrics_path: '/metrics'
    scrape_interval: 30s
    scrape_timeout: 10s
    params:
      format: ['prometheus']

  # TigerGraph custom exporter
  - job_name: 'tigergraph-exporter'
    static_configs:
      - targets: ['tigergraph-exporter:8080']
    scrape_interval: 30s

  # System metrics
  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']
    
  # Container metrics
  - job_name: 'cadvisor'
    static_configs:
      - targets: ['cadvisor:8080']
    
  # Application metrics
  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx:9113']

  # Self-monitoring
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

alerting:
  alertmanagers:
    - static_configs:
        - targets: ['alertmanager:9093']

# Remote write for long-term storage (optional)
remote_write:
  - url: "https://your-metrics-storage/api/v1/write"
    basic_auth:
      username: "metrics_user"
      password: "metrics_password"
```

### TigerGraph Alerting Rules
```yaml
# monitoring/prometheus/rules/tigergraph.yml
groups:
- name: tigergraph.rules
  interval: 30s
  rules:
  
  # Service availability
  - alert: TigerGraphDown
    expr: up{job="tigergraph"} == 0
    for: 2m
    labels:
      severity: critical
      service: tigergraph
    annotations:
      summary: "TigerGraph instance is down"
      description: "TigerGraph has been down for more than 2 minutes"
      runbook_url: "https://wiki.company.com/runbooks/tigergraph-down"

  # High CPU usage
  - alert: TigerGraphHighCPU
    expr: rate(container_cpu_usage_seconds_total{name="tigergraph_prod"}[5m]) * 100 > 80
    for: 5m
    labels:
      severity: warning
      service: tigergraph
    annotations:
      summary: "TigerGraph high CPU usage"
      description: "TigerGraph CPU usage is above 80% for 5 minutes"

  # High memory usage  
  - alert: TigerGraphHighMemory
    expr: (container_memory_usage_bytes{name="tigergraph_prod"} / container_spec_memory_limit_bytes{name="tigergraph_prod"}) * 100 > 85
    for: 10m
    labels:
      severity: warning
      service: tigergraph
    annotations:
      summary: "TigerGraph high memory usage"
      description: "TigerGraph memory usage is above 85% for 10 minutes"

  # Disk space
  - alert: TigerGraphLowDiskSpace
    expr: (node_filesystem_avail_bytes{mountpoint="/opt/tigergraph"} / node_filesystem_size_bytes{mountpoint="/opt/tigergraph"}) * 100 < 15
    for: 5m
    labels:
      severity: critical
      service: tigergraph
    annotations:
      summary: "TigerGraph low disk space"
      description: "TigerGraph disk space is below 15%"

  # Query performance
  - alert: TigerGraphSlowQueries
    expr: tigergraph_query_duration_seconds{quantile="0.95"} > 30
    for: 5m
    labels:
      severity: warning
      service: tigergraph
    annotations:
      summary: "TigerGraph slow queries detected"
      description: "95th percentile query duration is above 30 seconds"

  # Connection issues
  - alert: TigerGraphHighConnections
    expr: tigergraph_active_connections > 1000
    for: 10m
    labels:
      severity: warning
      service: tigergraph
    annotations:
      summary: "TigerGraph high connection count"
      description: "Active connections exceed 1000 for 10 minutes"

  # Graph loading issues
  - alert: TigerGraphLoadingErrors
    expr: increase(tigergraph_loading_errors_total[10m]) > 50
    for: 0m
    labels:
      severity: warning
      service: tigergraph
    annotations:
      summary: "TigerGraph data loading errors"
      description: "More than 50 loading errors in the last 10 minutes"

  # Backup failures
  - alert: TigerGraphBackupFailed
    expr: tigergraph_last_backup_success == 0
    for: 0m
    labels:
      severity: critical
      service: tigergraph
    annotations:
      summary: "TigerGraph backup failed"
      description: "Last TigerGraph backup was not successful"
```

### System Monitoring Rules
```yaml
# monitoring/prometheus/rules/system.yml
groups:
- name: system.rules
  rules:
  
  - alert: HighSystemLoad
    expr: node_load1 > 0.8 * count(count(node_cpu_seconds_total) by (cpu))
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "High system load"
      description: "System load is high for 5 minutes"

  - alert: DiskSpaceLow
    expr: (node_filesystem_avail_bytes / node_filesystem_size_bytes) * 100 < 10
    for: 5m
    labels:
      severity: critical
    annotations:
      summary: "Disk space critically low"
      description: "Disk space is below 10%"

  - alert: HighMemoryUsage
    expr: (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100 > 90
    for: 10m
    labels:
      severity: warning
    annotations:
      summary: "High memory usage"
      description: "Memory usage is above 90%"
```

## 📊 Grafana Dashboard Configuration

### Data Source Configuration
```yaml
# monitoring/grafana/provisioning/datasources/prometheus.yml
apiVersion: 1

datasources:
- name: Prometheus
  type: prometheus
  access: proxy
  url: http://prometheus:9090
  isDefault: true
  editable: true
  
- name: Elasticsearch
  type: elasticsearch
  access: proxy
  url: http://elasticsearch:9200
  database: "tigergraph-logs-*"
  interval: Daily
  timeField: "@timestamp"
  
- name: TigerGraph
  type: postgres
  url: tigergraph:5432
  database: tigergraph
  user: monitoring_user
  password: monitoring_password
  sslmode: require
```

### Dashboard Provisioning
```yaml
# monitoring/grafana/provisioning/dashboards/dashboards.yml
apiVersion: 1

providers:
- name: 'TigerGraph Dashboards'
  orgId: 1
  folder: 'TigerGraph'
  type: file
  disableDeletion: false
  updateIntervalSeconds: 300
  allowUiUpdates: true
  options:
    path: /etc/grafana/provisioning/dashboards

- name: 'System Dashboards'
  orgId: 1
  folder: 'System'
  type: file
  disableDeletion: false
  updateIntervalSeconds: 300
  options:
    path: /etc/grafana/provisioning/dashboards/system
```

### TigerGraph Overview Dashboard
```json
{
  "dashboard": {
    "title": "TigerGraph Overview",
    "tags": ["tigergraph", "overview"],
    "time": {
      "from": "now-6h",
      "to": "now"
    },
    "panels": [
      {
        "title": "TigerGraph Status",
        "type": "stat",
        "targets": [
          {
            "expr": "up{job=\"tigergraph\"}",
            "legendFormat": "Status"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "color": {
              "mode": "thresholds"
            },
            "thresholds": {
              "steps": [
                {"color": "red", "value": 0},
                {"color": "green", "value": 1}
              ]
            }
          }
        }
      },
      {
        "title": "Query Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "tigergraph_query_duration_seconds",
            "legendFormat": "{{quantile}} percentile"
          }
        ]
      },
      {
        "title": "Active Connections",
        "type": "graph", 
        "targets": [
          {
            "expr": "tigergraph_active_connections",
            "legendFormat": "Connections"
          }
        ]
      },
      {
        "title": "Memory Usage",
        "type": "graph",
        "targets": [
          {
            "expr": "(container_memory_usage_bytes{name=\"tigergraph_prod\"} / container_spec_memory_limit_bytes{name=\"tigergraph_prod\"}) * 100",
            "legendFormat": "Memory %"
          }
        ]
      },
      {
        "title": "CPU Usage",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(container_cpu_usage_seconds_total{name=\"tigergraph_prod\"}[5m]) * 100",
            "legendFormat": "CPU %"
          }
        ]
      },
      {
        "title": "Disk I/O",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(node_disk_read_bytes_total[5m])",
            "legendFormat": "Read"
          },
          {
            "expr": "rate(node_disk_written_bytes_total[5m])",
            "legendFormat": "Write"
          }
        ]
      }
    ]
  }
}
```

## 🚨 AlertManager Configuration

### Alert Routing Configuration
```yaml
# monitoring/alertmanager/alertmanager.yml
global:
  smtp_smarthost: 'mail.company.com:587'
  smtp_from: 'alerts@company.com'
  smtp_auth_username: 'alerts@company.com'
  smtp_auth_password: 'alert_password'

route:
  group_by: ['alertname', 'cluster', 'service']
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 12h
  receiver: 'web.hook'
  
  routes:
  # Critical alerts go to on-call immediately
  - match:
      severity: critical
    receiver: 'critical-alerts'
    group_wait: 10s
    repeat_interval: 1h
    
  # TigerGraph alerts go to database team
  - match:
      service: tigergraph
    receiver: 'tigergraph-team'
    group_interval: 10m
    
  # System alerts go to infrastructure team
  - match_re:
      alertname: ^(HighSystemLoad|DiskSpaceLow|HighMemoryUsage)$
    receiver: 'infrastructure-team'

receivers:
- name: 'web.hook'
  webhook_configs:
  - url: 'http://webhook-service:5000/webhook'

- name: 'critical-alerts'
  email_configs:
  - to: 'oncall@company.com'
    subject: 'CRITICAL: {{range .Alerts}}{{.Annotations.summary}}{{end}}'
    body: |
      {{ range .Alerts }}
      Alert: {{ .Annotations.summary }}
      Description: {{ .Annotations.description }}
      Severity: {{ .Labels.severity }}
      Time: {{ .StartsAt }}
      {{ end }}
  
  pagerduty_configs:
  - service_key: 'your-pagerduty-service-key'
    description: '{{range .Alerts}}{{.Annotations.summary}}{{end}}'

- name: 'tigergraph-team'
  email_configs:
  - to: 'database-team@company.com'
    subject: 'TigerGraph Alert: {{range .Alerts}}{{.Annotations.summary}}{{end}}'
  
  slack_configs:
  - api_url: 'https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK'
    channel: '#tigergraph-alerts'
    title: 'TigerGraph Alert'
    text: '{{range .Alerts}}{{.Annotations.summary}}: {{.Annotations.description}}{{end}}'

- name: 'infrastructure-team'
  email_configs:
  - to: 'infrastructure@company.com'
    subject: 'Infrastructure Alert: {{range .Alerts}}{{.Annotations.summary}}{{end}}'

inhibit_rules:
- source_match:
    severity: 'critical'
  target_match:
    severity: 'warning'
  equal: ['alertname', 'cluster', 'service']
```

## 📊 Custom TigerGraph Metrics Exporter

### Python Exporter Implementation
```python
#!/usr/bin/env python3
# monitoring/exporters/tigergraph-exporter/exporter.py

import time
import requests
import json
from prometheus_client import start_http_server, Gauge, Counter, Histogram
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Prometheus metrics
TIGERGRAPH_UP = Gauge('tigergraph_up', 'TigerGraph service availability')
QUERY_DURATION = Histogram('tigergraph_query_duration_seconds', 'Query execution time', ['query_name'])
ACTIVE_CONNECTIONS = Gauge('tigergraph_active_connections', 'Number of active connections')
VERTEX_COUNT = Gauge('tigergraph_vertex_count', 'Total vertex count', ['vertex_type'])
EDGE_COUNT = Gauge('tigergraph_edge_count', 'Total edge count', ['edge_type'])
QUERY_COUNT = Counter('tigergraph_queries_total', 'Total queries executed', ['status'])
LOADING_ERRORS = Counter('tigergraph_loading_errors_total', 'Data loading errors')
BACKUP_SUCCESS = Gauge('tigergraph_last_backup_success', 'Last backup success status')

class TigerGraphExporter:
    def __init__(self, tigergraph_host='localhost', tigergraph_port=9000, username='tigergraph', password='tigergraph123'):
        self.base_url = f"http://{tigergraph_host}:{tigergraph_port}"
        self.username = username
        self.password = password
        self.token = None
        
    def get_auth_token(self):
        """Get authentication token from TigerGraph"""
        try:
            response = requests.post(
                f"{self.base_url}/requesttoken",
                json={"username": self.username, "password": self.password},
                timeout=10
            )
            if response.status_code == 200:
                self.token = response.json().get('token')
                return True
        except Exception as e:
            logger.error(f"Failed to get auth token: {e}")
        return False
    
    def make_request(self, endpoint, params=None):
        """Make authenticated request to TigerGraph"""
        headers = {}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
            
        try:
            response = requests.get(
                f"{self.base_url}{endpoint}",
                headers=headers,
                params=params,
                timeout=30
            )
            if response.status_code == 401:  # Token expired
                if self.get_auth_token():
                    headers['Authorization'] = f'Bearer {self.token}'
                    response = requests.get(
                        f"{self.base_url}{endpoint}",
                        headers=headers,
                        params=params,
                        timeout=30
                    )
            
            if response.status_code == 200:
                return response.json()
        except Exception as e:
            logger.error(f"Request failed for {endpoint}: {e}")
        
        return None
    
    def collect_service_status(self):
        """Check if TigerGraph service is up"""
        try:
            response = requests.get(f"{self.base_url}/echo", timeout=10)
            TIGERGRAPH_UP.set(1 if response.status_code == 200 else 0)
        except:
            TIGERGRAPH_UP.set(0)
    
    def collect_graph_stats(self):
        """Collect graph statistics"""
        # Get vertex counts by type
        vertex_stats = self.make_request('/restpp/builtins/stat_vertex_number')
        if vertex_stats:
            for vertex_type, count in vertex_stats.get('results', {}).items():
                VERTEX_COUNT.labels(vertex_type=vertex_type).set(count)
        
        # Get edge counts by type
        edge_stats = self.make_request('/restpp/builtins/stat_edge_number')
        if edge_stats:
            for edge_type, count in edge_stats.get('results', {}).items():
                EDGE_COUNT.labels(edge_type=edge_type).set(count)
    
    def collect_query_metrics(self):
        """Collect query performance metrics"""
        # This would typically query TigerGraph's internal metrics
        # Implementation depends on TigerGraph version and available APIs
        query_stats = self.make_request('/gsql/v1/queries/stats')
        if query_stats:
            for query in query_stats.get('queries', []):
                query_name = query.get('name', 'unknown')
                duration = query.get('avg_duration_ms', 0) / 1000
                QUERY_DURATION.labels(query_name=query_name).observe(duration)
    
    def collect_connection_metrics(self):
        """Collect connection statistics"""
        conn_stats = self.make_request('/statistics/connection')
        if conn_stats:
            active_count = conn_stats.get('active_connections', 0)
            ACTIVE_CONNECTIONS.set(active_count)
    
    def collect_backup_status(self):
        """Check backup status"""
        backup_stats = self.make_request('/admin/backup/status')
        if backup_stats:
            last_backup_success = 1 if backup_stats.get('last_backup_status') == 'SUCCESS' else 0
            BACKUP_SUCCESS.set(last_backup_success)
    
    def collect_all_metrics(self):
        """Collect all metrics"""
        logger.info("Collecting TigerGraph metrics...")
        
        # Authenticate first
        if not self.token:
            self.get_auth_token()
        
        # Collect all metric types
        self.collect_service_status()
        self.collect_graph_stats()
        self.collect_query_metrics()
        self.collect_connection_metrics()
        self.collect_backup_status()
        
        logger.info("Metrics collection completed")

def main():
    """Main exporter function"""
    exporter = TigerGraphExporter()
    
    # Start Prometheus metrics server
    start_http_server(8080)
    logger.info("TigerGraph exporter started on port 8080")
    
    # Collect metrics every 30 seconds
    while True:
        try:
            exporter.collect_all_metrics()
            time.sleep(30)
        except KeyboardInterrupt:
            logger.info("Exporter stopped")
            break
        except Exception as e:
            logger.error(f"Error in main loop: {e}")
            time.sleep(30)

if __name__ == '__main__':
    main()
```

### Exporter Dockerfile
```dockerfile
# monitoring/exporters/tigergraph-exporter/Dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY exporter.py .

EXPOSE 8080

CMD ["python", "exporter.py"]
```

### Requirements File
```txt
# monitoring/exporters/tigergraph-exporter/requirements.txt
prometheus-client==0.14.1
requests==2.28.1
```

## 📚 Log Management with ELK Stack

### Elasticsearch Configuration
```yaml
# monitoring/elk/elasticsearch/elasticsearch.yml
cluster.name: "tigergraph-logging"
node.name: "elasticsearch-01"
path.data: /usr/share/elasticsearch/data
path.logs: /usr/share/elasticsearch/logs

network.host: 0.0.0.0
http.port: 9200

discovery.type: single-node

# Index settings for log retention
cluster.routing.allocation.disk.watermark.low: 85%
cluster.routing.allocation.disk.watermark.high: 90%
cluster.routing.allocation.disk.watermark.flood_stage: 95%

# Security settings
xpack.security.enabled: true
xpack.security.authc.anonymous.roles: monitoring
```

### Logstash Pipeline Configuration
```ruby
# monitoring/elk/logstash/pipeline/tigergraph.conf
input {
  beats {
    port => 5044
  }
  
  # Direct file input for TigerGraph logs
  file {
    path => "/var/log/tigergraph/*.log"
    type => "tigergraph"
    start_position => "beginning"
  }
}

filter {
  if [type] == "tigergraph" {
    grok {
      match => { 
        "message" => "%{TIMESTAMP_ISO8601:timestamp} \[%{WORD:log_level}\] %{DATA:component}: %{GREEDYDATA:log_message}" 
      }
    }
    
    date {
      match => [ "timestamp", "yyyy-MM-dd HH:mm:ss,SSS" ]
    }
    
    if [component] == "RESTPP" {
      grok {
        match => { 
          "log_message" => "Query %{WORD:query_name} executed in %{NUMBER:query_duration:float}ms" 
        }
      }
    }
    
    if [log_level] == "ERROR" {
      mutate {
        add_tag => [ "error" ]
      }
    }
  }
  
  # Docker container logs
  if [container][name] {
    mutate {
      add_field => { "service" => "%{[container][name]}" }
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "tigergraph-logs-%{+YYYY.MM.dd}"
    
    # Authentication if enabled
    user => "logstash_internal"
    password => "logstash_password"
  }
  
  # Debug output
  stdout { 
    codec => rubydebug 
  }
}
```

### Filebeat Configuration
```yaml
# monitoring/elk/filebeat/filebeat.yml
filebeat.inputs:
- type: log
  enabled: true
  paths:
    - /var/log/tigergraph/*.log
  fields:
    service: tigergraph
  fields_under_root: true
  multiline.pattern: '^\d{4}-\d{2}-\d{2}'
  multiline.negate: true
  multiline.match: after

- type: docker
  containers.ids:
  - "*"
  processors:
  - add_docker_metadata: ~

output.logstash:
  hosts: ["logstash:5044"]

processors:
- add_host_metadata:
    when.not.contains.tags: forwarded
```

## 🚀 Complete Monitoring Stack Deployment

### Enhanced Docker Compose with Monitoring
```yaml
# monitoring/docker-compose.monitoring.yml
version: '3.8'

services:
  # Existing TigerGraph service
  tigergraph:
    image: docker.tigergraph.com/tigergraph:latest
    container_name: tigergraph_prod
    volumes:
      - tg_logs:/home/tigergraph/tigergraph/logs
    logging:
      driver: "json-file"
      options:
        max-size: "100m"
        max-file: "5"
    networks:
      - monitoring

  # Prometheus
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus:/etc/prometheus
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--storage.tsdb.retention.time=30d'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--web.enable-lifecycle'
    networks:
      - monitoring

  # Grafana
  grafana:
    image: grafana/grafana:latest
    container_name: grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin123
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana:/etc/grafana/provisioning
    networks:
      - monitoring

  # AlertManager
  alertmanager:
    image: prom/alertmanager:latest
    container_name: alertmanager
    ports:
      - "9093:9093"
    volumes:
      - ./alertmanager:/etc/alertmanager
    command:
      - '--config.file=/etc/alertmanager/alertmanager.yml'
      - '--storage.path=/alertmanager'
      - '--web.external-url=http://localhost:9093'
    networks:
      - monitoring

  # Node Exporter
  node-exporter:
    image: prom/node-exporter:latest
    container_name: node-exporter
    ports:
      - "9100:9100"
    volumes:
      - /proc:/host/proc:ro
      - /sys:/host/sys:ro
      - /:/rootfs:ro
    command:
      - '--path.procfs=/host/proc'
      - '--path.sysfs=/host/sys'
      - '--collector.filesystem.mount-points-exclude=^/(sys|proc|dev|host|etc)($$|/)'
    networks:
      - monitoring

  # cAdvisor
  cadvisor:
    image: gcr.io/cadvisor/cadvisor:latest
    container_name: cadvisor
    ports:
      - "8080:8080"
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:rw
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    networks:
      - monitoring

  # Custom TigerGraph Exporter
  tigergraph-exporter:
    build: ./exporters/tigergraph-exporter
    container_name: tigergraph-exporter
    ports:
      - "8081:8080"
    environment:
      - TIGERGRAPH_HOST=tigergraph
      - TIGERGRAPH_PORT=9000
      - TIGERGRAPH_USERNAME=tigergraph
      - TIGERGRAPH_PASSWORD=tigergraph123
    depends_on:
      - tigergraph
    networks:
      - monitoring

  # Elasticsearch
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:7.15.0
    container_name: elasticsearch
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms1g -Xmx1g"
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
      - ./elk/elasticsearch:/usr/share/elasticsearch/config
    networks:
      - monitoring

  # Logstash
  logstash:
    image: docker.elastic.co/logstash/logstash:7.15.0
    container_name: logstash
    ports:
      - "5044:5044"
    volumes:
      - ./elk/logstash/pipeline:/usr/share/logstash/pipeline
      - tg_logs:/var/log/tigergraph:ro
    depends_on:
      - elasticsearch
    networks:
      - monitoring

  # Kibana
  kibana:
    image: docker.elastic.co/kibana/kibana:7.15.0
    container_name: kibana
    ports:
      - "5601:5601"
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    depends_on:
      - elasticsearch
    networks:
      - monitoring

networks:
  monitoring:
    driver: bridge

volumes:
  prometheus_data:
  grafana_data:
  elasticsearch_data:
  tg_logs:
```

### Monitoring Stack Deployment Script
```bash
#!/bin/bash
# scripts/deploy_monitoring.sh

echo "Deploying TigerGraph monitoring stack..."

# 1. Create monitoring directory structure
mkdir -p monitoring/{prometheus/rules,grafana/dashboards,alertmanager,elk/{elasticsearch,logstash,kibana}}

# 2. Set proper permissions
sudo chown -R 472:472 monitoring/grafana/
sudo chown -R 1000:1000 monitoring/elasticsearch/

# 3. Deploy monitoring stack
docker-compose -f monitoring/docker-compose.monitoring.yml up -d

# 4. Wait for services to be ready
echo "Waiting for services to start..."
sleep 60

# 5. Configure Grafana dashboards
curl -X POST http://admin:admin123@localhost:3000/api/dashboards/db \
  -H "Content-Type: application/json" \
  -d @monitoring/grafana/dashboards/tigergraph-overview.json

# 6. Create Elasticsearch index template
curl -X PUT "localhost:9200/_template/tigergraph-logs" \
  -H "Content-Type: application/json" \
  -d @monitoring/elk/elasticsearch/index-template.json

# 7. Test all endpoints
echo "Testing monitoring endpoints..."
curl -s http://localhost:9090/api/v1/query?query=up | jq .
curl -s http://localhost:3000/api/health
curl -s http://localhost:9200/_cluster/health
curl -s http://localhost:5601/api/status

echo "Monitoring stack deployment completed!"
echo "Access URLs:"
echo "  - Prometheus: http://localhost:9090"
echo "  - Grafana: http://localhost:3000 (admin/admin123)"
echo "  - AlertManager: http://localhost:9093"
echo "  - Kibana: http://localhost:5601"
echo "  - Elasticsearch: http://localhost:9200"
```

---

**🎯 Monitoring Stack Summary**:
- ✅ Prometheus metrics collection with custom TigerGraph exporter
- ✅ Grafana dashboards with TigerGraph-specific visualizations
- ✅ AlertManager with multi-channel notification routing
- ✅ ELK stack for comprehensive log management
- ✅ System and container monitoring with node-exporter and cAdvisor
- ✅ Production-ready alerting rules and escalation policies

**📈 Next Steps**:
1. Deploy monitoring stack: `./scripts/deploy_monitoring.sh`
2. Configure alert notification channels
3. Set up custom dashboards for business metrics
4. Implement log-based alerting rules
5. Configure long-term metrics storage

---
*Guide created by SuperClaude Implementation Framework*  
*Last updated: 2025-08-19 16:06:22 UTC*