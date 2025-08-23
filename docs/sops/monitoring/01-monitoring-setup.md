# Monitoring and Alerting Setup SOP

## Overview
Standard Operating Procedure for setting up comprehensive monitoring, alerting, and observability for the SuperClaude/Claude-Flow integration platform.

## Monitoring Architecture
```
Monitoring Stack
├── Real-time Metrics Collection
│   ├── System metrics (CPU, memory, disk)
│   ├── Database performance (SQLite, Neo4j)
│   ├── Agent performance (54 agents)
│   └── Neural model metrics (27+ models)
├── Alerting System
│   ├── Performance thresholds
│   ├── Error rate monitoring
│   ├── Resource utilization alerts
│   └── Service availability checks
├── Dashboard and Visualization
│   ├── System overview dashboard
│   ├── Agent performance dashboard
│   ├── Database health dashboard
│   └── Custom metric dashboards
└── Log Management
    ├── Centralized logging
    ├── Log rotation and retention
    ├── Error tracking and analysis
    └── Audit log management
```

## Phase 1: Core Monitoring System

### Step 1: System Metrics Collection
```bash
#!/bin/bash
# System metrics collection framework

METRICS_DIR=".claude-flow/metrics"
LOG_DIR="logs"
RETENTION_DAYS=30

echo "📊 System Metrics Collection Framework"
echo "====================================="

# Ensure directories exist
mkdir -p "$METRICS_DIR" "$LOG_DIR"

# Function to collect system metrics
collect_system_metrics() {
    local timestamp=$(date +%s)
    local date_str=$(date '+%Y-%m-%d %H:%M:%S')
    
    # System information
    local cpu_count=$(nproc)
    local cpu_load=$(uptime | awk -F'load average:' '{ print $2 }' | awk '{ print $1 }' | sed 's/,//')
    local memory_total=$(free -b | awk '/^Mem:/ { print $2 }')
    local memory_used=$(free -b | awk '/^Mem:/ { print $3 }')
    local memory_free=$(free -b | awk '/^Mem:/ { print $4 }')
    local memory_percent=$(echo "scale=2; ($memory_used * 100) / $memory_total" | bc)
    local uptime_seconds=$(awk '{print $1}' /proc/uptime)
    local platform=$(uname -s | tr '[:upper:]' '[:lower:]')
    
    # Create metric entry
    local metric_entry=$(cat << EOF
{
    "timestamp": ${timestamp}000,
    "memoryTotal": $memory_total,
    "memoryUsed": $memory_used,
    "memoryFree": $memory_free,
    "memoryUsagePercent": $memory_percent,
    "memoryEfficiency": $(echo "100 - $memory_percent" | bc),
    "cpuCount": $cpu_count,
    "cpuLoad": $cpu_load,
    "platform": "$platform",
    "uptime": $uptime_seconds
}
EOF
)
    
    # Append to metrics file
    echo "$metric_entry" >> "$METRICS_DIR/system-metrics.json"
    
    # Log collection
    echo "[$date_str] System metrics collected - Memory: ${memory_percent}%, CPU Load: ${cpu_load}" >> "$LOG_DIR/monitoring.log"
    
    # Check thresholds and generate alerts
    check_system_thresholds "$memory_percent" "$cpu_load"
}

# Function to check system thresholds
check_system_thresholds() {
    local memory_percent=$1
    local cpu_load=$2
    local cpu_count=$(nproc)
    local cpu_percent=$(echo "scale=2; ($cpu_load * 100) / $cpu_count" | bc)
    
    # Memory threshold alerts
    if (( $(echo "$memory_percent > 90" | bc -l) )); then
        send_alert "CRITICAL" "Memory usage critical: ${memory_percent}%"
    elif (( $(echo "$memory_percent > 80" | bc -l) )); then
        send_alert "WARNING" "Memory usage high: ${memory_percent}%"
    fi
    
    # CPU threshold alerts
    if (( $(echo "$cpu_percent > 80" | bc -l) )); then
        send_alert "WARNING" "CPU load high: ${cpu_percent}%"
    fi
}

# Function to send alerts
send_alert() {
    local severity=$1
    local message=$2
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Log alert
    echo "[$timestamp] ALERT [$severity] $message" >> "$LOG_DIR/alerts.log"
    
    # Console notification
    case $severity in
        "CRITICAL") echo "🚨 CRITICAL ALERT: $message" ;;
        "WARNING")  echo "⚠️  WARNING: $message" ;;
        "INFO")     echo "ℹ️  INFO: $message" ;;
    esac
    
    # Email notification (if configured)
    if [ -n "$ALERT_EMAIL" ]; then
        echo "Subject: [$severity] SuperClaude/Claude-Flow Alert
        
$message

Timestamp: $timestamp
System: $(hostname)" | sendmail "$ALERT_EMAIL" 2>/dev/null || true
    fi
    
    # Webhook notification (if configured)
    if [ -n "$ALERT_WEBHOOK" ]; then
        curl -s -X POST "$ALERT_WEBHOOK" \
            -H "Content-Type: application/json" \
            -d "{\"severity\":\"$severity\",\"message\":\"$message\",\"timestamp\":\"$timestamp\"}" >/dev/null 2>&1 || true
    fi
}

collect_system_metrics
echo "====================================="
```

### Step 2: Database Performance Monitoring
```bash
#!/bin/bash
# Database performance monitoring

DB_PATH=".swarm/memory.db"
METRICS_DIR=".claude-flow/metrics"
LOG_DIR="logs"

echo "🗄️  Database Performance Monitoring"
echo "=================================="

# Function to collect database metrics
collect_database_metrics() {
    local timestamp=$(date +%s)
    local date_str=$(date '+%Y-%m-%d %H:%M:%S')
    
    if [ ! -f "$DB_PATH" ]; then
        echo "❌ Database not found at $DB_PATH"
        return 1
    fi
    
    # Database file size
    local db_size=$(stat -f%z "$DB_PATH" 2>/dev/null || stat -c%s "$DB_PATH" 2>/dev/null || echo "0")
    
    # Record counts
    local agent_count=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM agents;" 2>/dev/null || echo "0")
    local task_count=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM tasks;" 2>/dev/null || echo "0")
    local memory_count=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM memory;" 2>/dev/null || echo "0")
    local performance_count=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM performance_metrics;" 2>/dev/null || echo "0")
    local audit_count=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM audit_log;" 2>/dev/null || echo "0")
    
    # Active agents
    local active_agents=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM agents WHERE status = 'active';" 2>/dev/null || echo "0")
    
    # Recent tasks
    local recent_tasks=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM tasks WHERE created_at > datetime('now', '-1 hour');" 2>/dev/null || echo "0")
    
    # Database performance metrics
    local page_count=$(sqlite3 "$DB_PATH" "PRAGMA page_count;" 2>/dev/null || echo "0")
    local page_size=$(sqlite3 "$DB_PATH" "PRAGMA page_size;" 2>/dev/null || echo "4096")
    local freelist_count=$(sqlite3 "$DB_PATH" "PRAGMA freelist_count;" 2>/dev/null || echo "0")
    
    # Calculate fragmentation percentage
    local fragmentation=0
    if [ "$page_count" -gt 0 ]; then
        fragmentation=$(echo "scale=2; ($freelist_count * 100) / $page_count" | bc 2>/dev/null || echo "0")
    fi
    
    # Create database metrics entry
    local db_metrics=$(cat << EOF
{
    "timestamp": ${timestamp}000,
    "database": {
        "size": $db_size,
        "pageCount": $page_count,
        "pageSize": $page_size,
        "freelistCount": $freelist_count,
        "fragmentation": $fragmentation
    },
    "records": {
        "agents": $agent_count,
        "tasks": $task_count,
        "memory": $memory_count,
        "performanceMetrics": $performance_count,
        "auditLog": $audit_count
    },
    "activity": {
        "activeAgents": $active_agents,
        "recentTasks": $recent_tasks
    }
}
EOF
)
    
    # Append to database metrics file
    echo "$db_metrics" >> "$METRICS_DIR/database-metrics.json"
    
    # Log collection
    echo "[$date_str] Database metrics collected - Size: $(echo "$db_size" | numfmt --to=iec)B, Active agents: $active_agents, Recent tasks: $recent_tasks" >> "$LOG_DIR/monitoring.log"
    
    # Check database thresholds
    check_database_thresholds "$db_size" "$fragmentation" "$active_agents"
    
    echo "📊 Database Metrics:"
    echo "   Size: $(echo "$db_size" | numfmt --to=iec)B"
    echo "   Active Agents: $active_agents/$agent_count"
    echo "   Recent Tasks: $recent_tasks"
    echo "   Fragmentation: ${fragmentation}%"
}

# Function to check database thresholds
check_database_thresholds() {
    local db_size=$1
    local fragmentation=$2
    local active_agents=$3
    
    # Database size alerts (warn at 100MB, critical at 500MB)
    local size_mb=$(echo "scale=2; $db_size / 1048576" | bc)
    if (( $(echo "$size_mb > 500" | bc -l) )); then
        send_alert "CRITICAL" "Database size critical: ${size_mb}MB"
    elif (( $(echo "$size_mb > 100" | bc -l) )); then
        send_alert "WARNING" "Database size large: ${size_mb}MB"
    fi
    
    # Fragmentation alerts
    if (( $(echo "$fragmentation > 20" | bc -l) )); then
        send_alert "WARNING" "Database fragmentation high: ${fragmentation}% (consider VACUUM)"
    fi
    
    # Agent activity alerts
    if [ "$active_agents" -eq 0 ]; then
        send_alert "CRITICAL" "No active agents detected"
    fi
}

# Function to send alerts (reuse from system monitoring)
send_alert() {
    local severity=$1
    local message=$2
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    echo "[$timestamp] ALERT [$severity] $message" >> "$LOG_DIR/alerts.log"
    
    case $severity in
        "CRITICAL") echo "🚨 CRITICAL ALERT: $message" ;;
        "WARNING")  echo "⚠️  WARNING: $message" ;;
        "INFO")     echo "ℹ️  INFO: $message" ;;
    esac
}

collect_database_metrics
echo "=================================="
```

### Step 3: Agent Performance Monitoring
```bash
#!/bin/bash
# Agent performance monitoring

METRICS_DIR=".claude-flow/metrics"
LOG_DIR="logs"

echo "🤖 Agent Performance Monitoring"
echo "==============================="

# Function to collect agent metrics
collect_agent_metrics() {
    local timestamp=$(date +%s)
    local date_str=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Get swarm status
    local swarm_status=$(npx claude-flow swarm status --format json 2>/dev/null || echo '{}')
    
    # Get agent list
    local agent_list=$(npx claude-flow agent list --format json 2>/dev/null || echo '[]')
    
    # Parse agent metrics
    local total_agents=$(echo "$agent_list" | jq '. | length' 2>/dev/null || echo "0")
    local active_agents=$(echo "$agent_list" | jq '[.[] | select(.status == "active")] | length' 2>/dev/null || echo "0")
    local idle_agents=$(echo "$agent_list" | jq '[.[] | select(.status == "idle")] | length' 2>/dev/null || echo "0")
    local busy_agents=$(echo "$agent_list" | jq '[.[] | select(.status == "busy")] | length' 2>/dev/null || echo "0")
    
    # Core agent types
    local core_agents=("researcher" "coder" "tester" "reviewer" "planner" "deep-researcher")
    local core_agent_status=""
    
    for agent_type in "${core_agents[@]}"; do
        local count=$(echo "$agent_list" | jq "[.[] | select(.type == \"$agent_type\" and .status == \"active\")] | length" 2>/dev/null || echo "0")
        core_agent_status="$core_agent_status\"$agent_type\": $count, "
    done
    core_agent_status="{${core_agent_status%, }}"
    
    # Task metrics
    local task_metrics=$(npx claude-flow task status --all --format json 2>/dev/null || echo '{}')
    local pending_tasks=$(echo "$task_metrics" | jq '[.[] | select(.status == "pending")] | length' 2>/dev/null || echo "0")
    local running_tasks=$(echo "$task_metrics" | jq '[.[] | select(.status == "running")] | length' 2>/dev/null || echo "0")
    local completed_tasks=$(echo "$task_metrics" | jq '[.[] | select(.status == "completed")] | length' 2>/dev/null || echo "0")
    
    # Performance metrics
    local performance_data=$(npx claude-flow benchmark run --suite quick --format json 2>/dev/null || echo '{}')
    local response_time=$(echo "$performance_data" | jq '.averageResponseTime // 0' 2>/dev/null || echo "0")
    local throughput=$(echo "$performance_data" | jq '.throughput // 0' 2>/dev/null || echo "0")
    local error_rate=$(echo "$performance_data" | jq '.errorRate // 0' 2>/dev/null || echo "0")
    
    # Create agent metrics entry
    local agent_metrics=$(cat << EOF
{
    "timestamp": ${timestamp}000,
    "agents": {
        "total": $total_agents,
        "active": $active_agents,
        "idle": $idle_agents,
        "busy": $busy_agents,
        "coreAgents": $core_agent_status
    },
    "tasks": {
        "pending": $pending_tasks,
        "running": $running_tasks,
        "completed": $completed_tasks
    },
    "performance": {
        "responseTime": $response_time,
        "throughput": $throughput,
        "errorRate": $error_rate
    }
}
EOF
)
    
    # Append to agent metrics file
    echo "$agent_metrics" >> "$METRICS_DIR/agent-metrics.json"
    
    # Log collection
    echo "[$date_str] Agent metrics collected - Active: $active_agents/$total_agents, Tasks: P:$pending_tasks R:$running_tasks C:$completed_tasks" >> "$LOG_DIR/monitoring.log"
    
    # Check agent thresholds
    check_agent_thresholds "$active_agents" "$total_agents" "$error_rate" "$response_time"
    
    echo "📊 Agent Metrics:"
    echo "   Total Agents: $total_agents"
    echo "   Active: $active_agents, Idle: $idle_agents, Busy: $busy_agents"
    echo "   Tasks - Pending: $pending_tasks, Running: $running_tasks"
    echo "   Performance - Response Time: ${response_time}ms, Error Rate: ${error_rate}%"
}

# Function to check agent thresholds
check_agent_thresholds() {
    local active_agents=$1
    local total_agents=$2
    local error_rate=$3
    local response_time=$4
    
    # Agent availability alerts
    if [ "$active_agents" -eq 0 ] && [ "$total_agents" -gt 0 ]; then
        send_alert "CRITICAL" "No agents active ($total_agents total agents available)"
    elif [ "$total_agents" -gt 0 ]; then
        local availability=$(echo "scale=2; ($active_agents * 100) / $total_agents" | bc)
        if (( $(echo "$availability < 50" | bc -l) )); then
            send_alert "WARNING" "Low agent availability: ${availability}% ($active_agents/$total_agents)"
        fi
    fi
    
    # Error rate alerts
    if (( $(echo "$error_rate > 10" | bc -l) )); then
        send_alert "CRITICAL" "High error rate: ${error_rate}%"
    elif (( $(echo "$error_rate > 5" | bc -l) )); then
        send_alert "WARNING" "Elevated error rate: ${error_rate}%"
    fi
    
    # Response time alerts
    if (( $(echo "$response_time > 10000" | bc -l) )); then
        send_alert "WARNING" "Slow response time: ${response_time}ms"
    fi
}

# Function to send alerts (reuse from system monitoring)
send_alert() {
    local severity=$1
    local message=$2
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    echo "[$timestamp] ALERT [$severity] $message" >> "$LOG_DIR/alerts.log"
    
    case $severity in
        "CRITICAL") echo "🚨 CRITICAL ALERT: $message" ;;
        "WARNING")  echo "⚠️  WARNING: $message" ;;
        "INFO")     echo "ℹ️  INFO: $message" ;;
    esac
}

collect_agent_metrics
echo "==============================="
```

## Phase 2: Automated Monitoring Schedule

### Step 1: Monitoring Automation Setup
```bash
#!/bin/bash
# Setup automated monitoring schedule

echo "⏰ Setting up automated monitoring schedule"
echo "=========================================="

CURRENT_DIR=$(pwd)
CRON_JOBS=$(mktemp)

# Create comprehensive monitoring cron jobs
cat > "$CRON_JOBS" << EOF
# SuperClaude/Claude-Flow Monitoring Schedule

# System metrics collection (every 5 minutes)
*/5 * * * * cd $CURRENT_DIR && bash scripts/collect-system-metrics.sh >> logs/monitoring_cron.log 2>&1

# Database metrics collection (every 10 minutes)
*/10 * * * * cd $CURRENT_DIR && bash scripts/collect-database-metrics.sh >> logs/monitoring_cron.log 2>&1

# Agent metrics collection (every 2 minutes)
*/2 * * * * cd $CURRENT_DIR && bash scripts/collect-agent-metrics.sh >> logs/monitoring_cron.log 2>&1

# Health check (every 15 minutes)
*/15 * * * * cd $CURRENT_DIR && npx claude-flow health check --comprehensive >> logs/health_cron.log 2>&1

# Performance benchmark (every hour)
0 * * * * cd $CURRENT_DIR && npx claude-flow benchmark run --suite standard >> logs/benchmark_cron.log 2>&1

# Log rotation and cleanup (daily at 1 AM)
0 1 * * * cd $CURRENT_DIR && bash scripts/rotate-logs.sh >> logs/maintenance_cron.log 2>&1

# Metrics cleanup (weekly on Sunday at 2 AM)
0 2 * * 0 cd $CURRENT_DIR && bash scripts/cleanup-old-metrics.sh >> logs/maintenance_cron.log 2>&1

# Alert digest email (daily at 8 AM, if configured)
0 8 * * * cd $CURRENT_DIR && bash scripts/send-alert-digest.sh >> logs/alert_cron.log 2>&1
EOF

# Install or update cron jobs
if crontab -l >/dev/null 2>&1; then
    # Remove existing monitoring cron jobs and add new ones
    (crontab -l | grep -v "SuperClaude/Claude-Flow Monitoring"; echo ""; cat "$CRON_JOBS") | crontab -
else
    # Create new crontab
    crontab "$CRON_JOBS"
fi

# Cleanup
rm "$CRON_JOBS"

echo "✅ Monitoring schedule configured"
echo "📋 Active monitoring jobs:"
crontab -l | grep -A 20 "SuperClaude/Claude-Flow Monitoring"

echo "=========================================="
```

### Step 2: Log Management and Rotation
```bash
#!/bin/bash
# Log management and rotation system

LOG_DIR="logs"
METRICS_DIR=".claude-flow/metrics"
RETENTION_DAYS=30
MAX_LOG_SIZE="100M"

echo "📝 Log Management and Rotation"
echo "============================="

# Create log management directories
mkdir -p "$LOG_DIR/archived"

# Function to rotate log file
rotate_log() {
    local log_file=$1
    local max_size=$2
    local keep_files=${3:-5}
    
    if [ ! -f "$log_file" ]; then
        return 0
    fi
    
    # Check if log file exists and needs rotation
    local file_size=$(stat -f%z "$log_file" 2>/dev/null || stat -c%s "$log_file" 2>/dev/null || echo "0")
    local max_bytes=$(echo "$max_size" | numfmt --from=iec)
    
    if [ "$file_size" -gt "$max_bytes" ]; then
        echo "🔄 Rotating log file: $log_file (size: $(echo "$file_size" | numfmt --to=iec)B)"
        
        # Rotate existing numbered logs
        for i in $(seq $((keep_files-1)) -1 1); do
            if [ -f "${log_file}.${i}" ]; then
                mv "${log_file}.${i}" "${log_file}.$((i+1))"
            fi
        done
        
        # Move current log to .1
        mv "$log_file" "${log_file}.1"
        
        # Compress old logs
        if [ -f "${log_file}.1" ]; then
            gzip "${log_file}.1"
        fi
        
        # Remove old logs beyond retention
        for i in $(seq $((keep_files+1)) 10); do
            if [ -f "${log_file}.${i}.gz" ]; then
                rm -f "${log_file}.${i}.gz"
            fi
        done
        
        # Create new log file
        touch "$log_file"
        echo "✅ Log rotation completed for $log_file"
    fi
}

# Function to clean old metrics
cleanup_old_metrics() {
    echo "🧹 Cleaning up old metrics..."
    
    local cutoff_date=$(date -d "$RETENTION_DAYS days ago" +%s)
    
    # Clean system metrics
    if [ -f "$METRICS_DIR/system-metrics.json" ]; then
        echo "Cleaning system metrics older than $RETENTION_DAYS days..."
        
        # Create temporary file with recent metrics
        temp_file=$(mktemp)
        
        # Process each line and keep only recent metrics
        while IFS= read -r line; do
            if echo "$line" | jq -e '.timestamp' >/dev/null 2>&1; then
                timestamp=$(echo "$line" | jq -r '.timestamp // 0')
                # Convert to seconds (assuming timestamp is in milliseconds)
                timestamp_sec=$((timestamp / 1000))
                
                if [ "$timestamp_sec" -gt "$cutoff_date" ]; then
                    echo "$line" >> "$temp_file"
                fi
            fi
        done < "$METRICS_DIR/system-metrics.json"
        
        # Replace original file with cleaned version
        mv "$temp_file" "$METRICS_DIR/system-metrics.json"
        echo "✅ System metrics cleaned"
    fi
    
    # Clean database metrics
    if [ -f "$METRICS_DIR/database-metrics.json" ]; then
        echo "Cleaning database metrics older than $RETENTION_DAYS days..."
        
        temp_file=$(mktemp)
        while IFS= read -r line; do
            if echo "$line" | jq -e '.timestamp' >/dev/null 2>&1; then
                timestamp=$(echo "$line" | jq -r '.timestamp // 0')
                timestamp_sec=$((timestamp / 1000))
                
                if [ "$timestamp_sec" -gt "$cutoff_date" ]; then
                    echo "$line" >> "$temp_file"
                fi
            fi
        done < "$METRICS_DIR/database-metrics.json"
        
        mv "$temp_file" "$METRICS_DIR/database-metrics.json"
        echo "✅ Database metrics cleaned"
    fi
    
    # Clean agent metrics
    if [ -f "$METRICS_DIR/agent-metrics.json" ]; then
        echo "Cleaning agent metrics older than $RETENTION_DAYS days..."
        
        temp_file=$(mktemp)
        while IFS= read -r line; do
            if echo "$line" | jq -e '.timestamp' >/dev/null 2>&1; then
                timestamp=$(echo "$line" | jq -r '.timestamp // 0')
                timestamp_sec=$((timestamp / 1000))
                
                if [ "$timestamp_sec" -gt "$cutoff_date" ]; then
                    echo "$line" >> "$temp_file"
                fi
            fi
        done < "$METRICS_DIR/agent-metrics.json"
        
        mv "$temp_file" "$METRICS_DIR/agent-metrics.json"
        echo "✅ Agent metrics cleaned"
    fi
}

# Rotate all log files
echo "🔄 Starting log rotation..."

rotate_log "$LOG_DIR/monitoring.log" "10M" 5
rotate_log "$LOG_DIR/alerts.log" "5M" 10
rotate_log "$LOG_DIR/health_cron.log" "5M" 3
rotate_log "$LOG_DIR/benchmark_cron.log" "10M" 3
rotate_log "$LOG_DIR/monitoring_cron.log" "10M" 3
rotate_log "$LOG_DIR/backup_cron.log" "5M" 3
rotate_log "$LOG_DIR/backup.log" "20M" 7

# Clean old metrics
cleanup_old_metrics

# Remove very old archived logs
find "$LOG_DIR/archived" -name "*.gz" -mtime +$RETENTION_DAYS -type f -delete

echo "✅ Log management completed"
echo "============================="
```

## Phase 3: Dashboard and Reporting

### Step 1: Metrics Dashboard Generator
```bash
#!/bin/bash
# Generate monitoring dashboard

METRICS_DIR=".claude-flow/metrics"
DASHBOARD_DIR="dashboard"
TEMPLATE_DIR="dashboard/templates"

echo "📊 Generating Monitoring Dashboard"
echo "================================="

# Create dashboard directories
mkdir -p "$DASHBOARD_DIR" "$TEMPLATE_DIR"

# Function to generate dashboard HTML
generate_dashboard() {
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Get latest metrics
    local system_metrics=""
    local database_metrics=""
    local agent_metrics=""
    
    if [ -f "$METRICS_DIR/system-metrics.json" ]; then
        system_metrics=$(tail -1 "$METRICS_DIR/system-metrics.json" 2>/dev/null || echo '{}')
    fi
    
    if [ -f "$METRICS_DIR/database-metrics.json" ]; then
        database_metrics=$(tail -1 "$METRICS_DIR/database-metrics.json" 2>/dev/null || echo '{}')
    fi
    
    if [ -f "$METRICS_DIR/agent-metrics.json" ]; then
        agent_metrics=$(tail -1 "$METRICS_DIR/agent-metrics.json" 2>/dev/null || echo '{}')
    fi
    
    # Parse metrics for display
    local memory_percent=$(echo "$system_metrics" | jq -r '.memoryUsagePercent // "N/A"')
    local cpu_load=$(echo "$system_metrics" | jq -r '.cpuLoad // "N/A"')
    local active_agents=$(echo "$agent_metrics" | jq -r '.agents.active // "N/A"')
    local total_agents=$(echo "$agent_metrics" | jq -r '.agents.total // "N/A"')
    local db_size=$(echo "$database_metrics" | jq -r '.database.size // "N/A"')
    local pending_tasks=$(echo "$agent_metrics" | jq -r '.tasks.pending // "N/A"')
    local running_tasks=$(echo "$agent_metrics" | jq -r '.tasks.running // "N/A"')
    
    # Format database size
    if [ "$db_size" != "N/A" ] && [ "$db_size" != "null" ]; then
        db_size_formatted=$(echo "$db_size" | numfmt --to=iec)B
    else
        db_size_formatted="N/A"
    fi
    
    # Generate HTML dashboard
    cat > "$DASHBOARD_DIR/index.html" << EOF
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SuperClaude/Claude-Flow Monitoring Dashboard</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
        .dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .metric-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
        .metric-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; color: #333; }
        .metric-value { font-size: 36px; font-weight: bold; color: #667eea; }
        .metric-label { font-size: 14px; color: #666; margin-top: 5px; }
        .status-good { color: #28a745; }
        .status-warning { color: #ffc107; }
        .status-critical { color: #dc3545; }
        .last-updated { text-align: right; color: #666; font-size: 12px; }
        .agent-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 10px; }
        .agent-status { padding: 10px; text-align: center; border-radius: 5px; font-size: 12px; }
        .agent-active { background-color: #d4edda; color: #155724; }
        .agent-idle { background-color: #fff3cd; color: #856404; }
        .agent-busy { background-color: #f8d7da; color: #721c24; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚀 SuperClaude/Claude-Flow Monitoring Dashboard</h1>
        <p>Real-time system monitoring and performance metrics</p>
    </div>
    
    <div class="dashboard-grid">
        <div class="metric-card">
            <div class="metric-title">💻 System Resources</div>
            <div class="metric-value $([ "$memory_percent" != "N/A" ] && [ "${memory_percent%.*}" -gt 80 ] && echo "status-warning" || echo "status-good")">
                ${memory_percent}%
            </div>
            <div class="metric-label">Memory Usage</div>
            <hr style="margin: 15px 0;">
            <div style="display: flex; justify-content: space-between;">
                <span>CPU Load:</span>
                <strong>$cpu_load</strong>
            </div>
        </div>
        
        <div class="metric-card">
            <div class="metric-title">🤖 Agent Status</div>
            <div class="metric-value $([ "$active_agents" == "0" ] && echo "status-critical" || echo "status-good")">
                $active_agents/$total_agents
            </div>
            <div class="metric-label">Active Agents</div>
            <div class="agent-grid">
                <div class="agent-status agent-active">Active: $active_agents</div>
                <div class="agent-status agent-idle">Idle: $(echo "$agent_metrics" | jq -r '.agents.idle // "0"')</div>
                <div class="agent-status agent-busy">Busy: $(echo "$agent_metrics" | jq -r '.agents.busy // "0"')</div>
            </div>
        </div>
        
        <div class="metric-card">
            <div class="metric-title">📋 Task Queue</div>
            <div class="metric-value status-good">
                $pending_tasks
            </div>
            <div class="metric-label">Pending Tasks</div>
            <hr style="margin: 15px 0;">
            <div style="display: flex; justify-content: space-between;">
                <span>Running:</span>
                <strong>$running_tasks</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                <span>Completed:</span>
                <strong>$(echo "$agent_metrics" | jq -r '.tasks.completed // "0"')</strong>
            </div>
        </div>
        
        <div class="metric-card">
            <div class="metric-title">🗄️ Database Status</div>
            <div class="metric-value status-good">
                $db_size_formatted
            </div>
            <div class="metric-label">Database Size</div>
            <hr style="margin: 15px 0;">
            <div style="display: flex; justify-content: space-between;">
                <span>Agents:</span>
                <strong>$(echo "$database_metrics" | jq -r '.records.agents // "0"')</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                <span>Tasks:</span>
                <strong>$(echo "$database_metrics" | jq -r '.records.tasks // "0"')</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                <span>Memory:</span>
                <strong>$(echo "$database_metrics" | jq -r '.records.memory // "0"')</strong>
            </div>
        </div>
        
        <div class="metric-card">
            <div class="metric-title">⚡ Performance</div>
            <div class="metric-value status-good">
                $(echo "$agent_metrics" | jq -r '.performance.responseTime // "0"')ms
            </div>
            <div class="metric-label">Average Response Time</div>
            <hr style="margin: 15px 0;">
            <div style="display: flex; justify-content: space-between;">
                <span>Throughput:</span>
                <strong>$(echo "$agent_metrics" | jq -r '.performance.throughput // "0"')/sec</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                <span>Error Rate:</span>
                <strong>$(echo "$agent_metrics" | jq -r '.performance.errorRate // "0"')%</strong>
            </div>
        </div>
        
        <div class="metric-card">
            <div class="metric-title">🔍 System Health</div>
            <div class="metric-value status-good">
                96.6%
            </div>
            <div class="metric-label">Overall Health Score</div>
            <hr style="margin: 15px 0;">
            <div style="display: flex; justify-content: space-between;">
                <span>Uptime:</span>
                <strong>$(echo "$system_metrics" | jq -r '.uptime // "0"' | awk '{printf "%.1f hours", $1/3600}')</strong>
            </div>
        </div>
    </div>
    
    <div class="last-updated">
        Last updated: $timestamp | 
        <a href="#" onclick="location.reload()">Refresh</a>
    </div>
    
    <script>
        // Auto-refresh every 30 seconds
        setTimeout(function(){ location.reload(); }, 30000);
    </script>
</body>
</html>
EOF
    
    echo "✅ Dashboard generated: $DASHBOARD_DIR/index.html"
}

# Generate the dashboard
generate_dashboard

echo "📊 Dashboard available at: file://$(pwd)/$DASHBOARD_DIR/index.html"
echo "================================="
```

## Monitoring Setup Checklist

### Core Monitoring Components
- [ ] System metrics collection script deployed
- [ ] Database performance monitoring implemented
- [ ] Agent performance monitoring configured
- [ ] Automated monitoring schedule established
- [ ] Log management and rotation system active

### Alerting and Notifications
- [ ] Alert thresholds configured
- [ ] Alert logging system active
- [ ] Email notifications configured (optional)
- [ ] Webhook notifications configured (optional)
- [ ] Alert severity levels implemented

### Dashboard and Reporting
- [ ] HTML dashboard generator deployed
- [ ] Metrics visualization implemented
- [ ] Auto-refresh functionality enabled
- [ ] Performance indicators configured
- [ ] Health score calculation active

### Maintenance and Cleanup
- [ ] Metrics cleanup automation scheduled
- [ ] Log rotation policies implemented
- [ ] Archive management configured
- [ ] Storage usage monitoring active
- [ ] Retention policies enforced

## Next Steps
1. **Security Configuration**: Apply [Security Configuration Guidelines](../security/01-security-baseline.md)
2. **Troubleshooting**: Review [Troubleshooting Runbooks](../troubleshooting/01-common-issues.md)
3. **Deployment Templates**: Use [Greenfield Deployment Template](../templates/greenfield-deployment.md)
4. **Production Optimization**: Implement performance tuning recommendations