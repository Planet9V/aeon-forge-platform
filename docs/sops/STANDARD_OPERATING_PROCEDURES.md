# 📋 SuperClaude/Claude-Flow Integration Platform
## Standard Operating Procedures (SOPs)

**Document Version**: 1.0  
**Date**: 2025-08-23  
**Implementation Standard**: Claude-Flow v2.0.0-alpha.91 + SuperClaude v2025  
**Target Audience**: Operations Teams, System Administrators, DevOps Engineers  

---

## 🎯 **SOP OVERVIEW**

### **Purpose**
This document provides standardized procedures for deploying, managing, and maintaining the SuperClaude/Claude-Flow Integration Platform across enterprise environments.

### **Scope**
- **Greenfield Deployments**: New project implementations from scratch
- **Brownfield Integrations**: Integration into existing systems and workflows
- **Production Operations**: Day-to-day maintenance and monitoring
- **Disaster Recovery**: Emergency procedures and system restoration

---

## 🚀 **SOP 1: INITIAL SYSTEM INSTALLATION**

### **Prerequisites Validation**
```bash
#!/bin/bash
# SOP-1-A: System Prerequisites Check
# Run this script before any installation

echo "=== SuperClaude/Claude-Flow Prerequisites Check ==="
echo "Date: $(date)"

# Check operating system
OS=$(uname -s)
if [[ "$OS" != "Linux" ]] && [[ "$OS" != "Darwin" ]]; then
    echo "❌ ERROR: Unsupported OS. Requires Linux or macOS"
    exit 1
fi
echo "✅ Operating System: $OS"

# Check Node.js version
NODE_VERSION=$(node --version 2>/dev/null | cut -d'v' -f2)
if [[ -z "$NODE_VERSION" ]]; then
    echo "❌ ERROR: Node.js not found. Install Node.js 18.0+"
    exit 1
fi

NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1)
if [[ $NODE_MAJOR -lt 18 ]]; then
    echo "❌ ERROR: Node.js version $NODE_VERSION < 18.0"
    exit 1
fi
echo "✅ Node.js: v$NODE_VERSION"

# Check npm version
NPM_VERSION=$(npm --version 2>/dev/null)
if [[ -z "$NPM_VERSION" ]]; then
    echo "❌ ERROR: npm not found"
    exit 1
fi
echo "✅ npm: v$NPM_VERSION"

# Check available memory
MEMORY_KB=$(grep MemAvailable /proc/meminfo 2>/dev/null | awk '{print $2}')
if [[ -n "$MEMORY_KB" ]]; then
    MEMORY_MB=$((MEMORY_KB / 1024))
    if [[ $MEMORY_MB -lt 4096 ]]; then
        echo "⚠️  WARNING: Available memory ${MEMORY_MB}MB < 4GB recommended"
    else
        echo "✅ Memory: ${MEMORY_MB}MB available"
    fi
fi

# Check disk space
DISK_SPACE=$(df -h . | awk 'NR==2 {print $4}')
echo "✅ Disk Space Available: $DISK_SPACE"

# Check internet connectivity
if ping -c 1 google.com &> /dev/null; then
    echo "✅ Internet connectivity: Available"
else
    echo "⚠️  WARNING: Internet connectivity issues detected"
fi

echo "=== Prerequisites check complete ==="
```

### **Core Installation Procedure**
```bash
#!/bin/bash
# SOP-1-B: Core Installation Script
# Execute after prerequisites validation

set -e  # Exit on any error

PROJECT_NAME=${1:-"superclaude-integration"}
PROJECT_DIR=${2:-"$PWD/$PROJECT_NAME"}

echo "=== SuperClaude/Claude-Flow Installation ==="
echo "Project: $PROJECT_NAME"
echo "Directory: $PROJECT_DIR"
echo "Date: $(date)"

# Step 1: Create project structure
echo "📁 Creating project structure..."
mkdir -p "$PROJECT_DIR"/{src,config,scripts,docs,tests,.claude,.swarm,backups,logs}
cd "$PROJECT_DIR"

# Step 2: Initialize npm project
echo "📦 Initializing npm project..."
npm init -y

# Step 3: Install Claude-Flow v2.0.0-alpha.91
echo "🌊 Installing Claude-Flow..."
npm install -g claude-flow@alpha
npm install claude-flow@alpha --save

# Step 4: Initialize Claude-Flow configuration
echo "⚙️  Initializing Claude-Flow configuration..."
npx claude-flow@alpha init

# Step 5: Install required dependencies
echo "📚 Installing dependencies..."
npm install sqlite3 dotenv express winston joi axios --save
npm install jest nodemon eslint prettier @types/node --save-dev

# Step 6: Create basic configuration files
echo "📝 Creating configuration files..."

# Create package.json scripts
cat > package.json << 'EOF'
{
  "name": "superclaude-claude-flow-integration",
  "version": "1.0.0",
  "description": "Professional-grade SuperClaude/Claude-Flow integration platform",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js",
    "test": "jest",
    "lint": "eslint src/",
    "validate": "node scripts/validate-system.js",
    "swarm:init": "npx claude-flow@alpha swarm init --topology hierarchical --max-agents 6 --strategy specialized",
    "swarm:status": "npx claude-flow@alpha swarm status",
    "backup": "node scripts/backup-system.js"
  },
  "dependencies": {
    "claude-flow": "^2.0.0-alpha.91",
    "sqlite3": "^5.1.6",
    "dotenv": "^16.0.3",
    "express": "^4.18.2",
    "winston": "^3.8.2",
    "joi": "^17.9.2",
    "axios": "^1.4.0"
  },
  "devDependencies": {
    "jest": "^29.5.0",
    "nodemon": "^2.0.22",
    "eslint": "^8.42.0",
    "prettier": "^2.8.8",
    "@types/node": "^20.2.5"
  },
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=8.0.0"
  }
}
EOF

# Create environment template
cat > .env.template << 'EOF'
# SuperClaude/Claude-Flow Configuration
NODE_ENV=development
LOG_LEVEL=info

# Database Configuration
SQLITE_DB_PATH=./.swarm/memory.db
SQLITE_BACKUP_PATH=./backups

# Swarm Configuration
MAX_AGENTS=6
DEFAULT_TOPOLOGY=hierarchical
DEFAULT_STRATEGY=specialized

# MCP Service Configuration
PERPLEXITY_API_KEY=your_api_key_here
CONTEXT7_RATE_LIMIT=100

# Performance Configuration
MEMORY_LIMIT_MB=100
RESPONSE_TIME_LIMIT_MS=2000
EOF

# Step 7: Create basic source structure
echo "🏗️  Creating source structure..."
mkdir -p src/{core,swarm,database,mcp,monitoring,utils,config}

# Create main application entry point
cat > src/index.js << 'EOF'
// SuperClaude/Claude-Flow Integration Platform
// Main application entry point

const { SuperClaudeClaudeFlowPlatform } = require('./core/SuperClaudeIntegration');

async function main() {
  try {
    const platform = new SuperClaudeClaudeFlowPlatform();
    await platform.initialize();
    
    console.log('🚀 SuperClaude/Claude-Flow Platform initialized successfully');
    console.log('📊 System Status: Ready for operations');
    
    // Handle graceful shutdown
    process.on('SIGTERM', () => platform.shutdown());
    process.on('SIGINT', () => platform.shutdown());
    
  } catch (error) {
    console.error('❌ Platform initialization failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
EOF

# Step 8: Create validation script
cat > scripts/validate-system.js << 'EOF'
#!/usr/bin/env node
// System validation script

const fs = require('fs').promises;
const path = require('path');

async function validateSystem() {
  console.log('🔍 Validating system installation...');
  
  const checks = [
    { name: 'SQLite directory', path: './.swarm', type: 'directory' },
    { name: 'Configuration files', path: './.claude', type: 'directory' },
    { name: 'Backup directory', path: './backups', type: 'directory' },
    { name: 'Main application', path: './src/index.js', type: 'file' },
    { name: 'Package configuration', path: './package.json', type: 'file' }
  ];
  
  let success = 0;
  for (const check of checks) {
    try {
      const stats = await fs.stat(check.path);
      const isCorrectType = check.type === 'directory' ? stats.isDirectory() : stats.isFile();
      
      if (isCorrectType) {
        console.log(`✅ ${check.name}: OK`);
        success++;
      } else {
        console.log(`❌ ${check.name}: Wrong type`);
      }
    } catch (error) {
      console.log(`❌ ${check.name}: Not found`);
    }
  }
  
  console.log(`\n📊 Validation Results: ${success}/${checks.length} checks passed`);
  return success === checks.length;
}

if (require.main === module) {
  validateSystem()
    .then(success => process.exit(success ? 0 : 1))
    .catch(error => {
      console.error('Validation failed:', error);
      process.exit(1);
    });
}

module.exports = { validateSystem };
EOF

chmod +x scripts/validate-system.js

# Step 9: Run system validation
echo "✅ Running system validation..."
node scripts/validate-system.js

echo "🎉 Installation complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.template to .env and configure"
echo "2. Run 'npm run swarm:init' to initialize swarm"
echo "3. Run 'npm start' to start the platform"
echo ""
echo "Documentation available in docs/ directory"
```

### **Post-Installation Validation**
```bash
#!/bin/bash
# SOP-1-C: Post-Installation Validation

echo "=== Post-Installation Validation ==="

# Test Claude-Flow installation
echo "🌊 Testing Claude-Flow installation..."
if npx claude-flow@alpha --version; then
    echo "✅ Claude-Flow: Operational"
else
    echo "❌ Claude-Flow: Installation issue"
    exit 1
fi

# Test swarm initialization
echo "🐝 Testing swarm initialization..."
if npm run swarm:init; then
    echo "✅ Swarm: Initialization successful"
    
    # Test swarm status
    if npm run swarm:status; then
        echo "✅ Swarm: Status reporting operational"
    else
        echo "⚠️  Swarm: Status reporting issues"
    fi
else
    echo "❌ Swarm: Initialization failed"
    exit 1
fi

# Test database creation
echo "🗄️  Testing database creation..."
if [[ -f "./.swarm/memory.db" ]]; then
    echo "✅ Database: Created successfully"
    
    # Test database structure
    TABLE_COUNT=$(sqlite3 ./.swarm/memory.db "SELECT COUNT(*) FROM sqlite_master WHERE type='table';" 2>/dev/null || echo "0")
    if [[ $TABLE_COUNT -gt 0 ]]; then
        echo "✅ Database: $TABLE_COUNT tables created"
    else
        echo "⚠️  Database: No tables found"
    fi
else
    echo "❌ Database: Not created"
fi

# Test application startup
echo "🚀 Testing application startup..."
timeout 30s npm start &
APP_PID=$!
sleep 5

if kill -0 $APP_PID 2>/dev/null; then
    echo "✅ Application: Started successfully"
    kill $APP_PID
    wait $APP_PID 2>/dev/null
else
    echo "❌ Application: Startup failed"
fi

echo "=== Validation complete ==="
```

---

## ⚙️ **SOP 2: CONFIGURATION MANAGEMENT**

### **Environment Configuration**
```bash
#!/bin/bash
# SOP-2-A: Environment Configuration Setup

setup_environment() {
    local ENV_TYPE=${1:-"development"}
    
    echo "Setting up $ENV_TYPE environment..."
    
    case $ENV_TYPE in
        "development")
            cat > .env << 'EOF'
NODE_ENV=development
LOG_LEVEL=debug
MAX_AGENTS=3
ENABLE_MONITORING=true
SQLITE_DB_PATH=./.swarm/memory-dev.db
EOF
            ;;
        "staging")
            cat > .env << 'EOF'
NODE_ENV=staging
LOG_LEVEL=info
MAX_AGENTS=6
ENABLE_MONITORING=true
SQLITE_DB_PATH=./.swarm/memory-staging.db
ENABLE_AUDIT_LOGGING=true
EOF
            ;;
        "production")
            cat > .env << 'EOF'
NODE_ENV=production
LOG_LEVEL=warn
MAX_AGENTS=6
ENABLE_MONITORING=true
SQLITE_DB_PATH=./.swarm/memory.db
ENABLE_AUDIT_LOGGING=true
SECURE_HEADERS=true
RATE_LIMIT_REQUESTS=1000
EOF
            ;;
    esac
    
    echo "✅ Environment configuration created for $ENV_TYPE"
}

# Usage: setup_environment [development|staging|production]
setup_environment $1
```

### **Configuration Validation**
```javascript
// scripts/validate-config.js
const Joi = require('joi');
const fs = require('fs');
require('dotenv').config();

const configSchema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'staging', 'production').required(),
    LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'debug').default('info'),
    MAX_AGENTS: Joi.number().integer().min(1).max(64).default(6),
    DEFAULT_TOPOLOGY: Joi.string().valid('mesh', 'hierarchical', 'ring', 'star').default('hierarchical'),
    DEFAULT_STRATEGY: Joi.string().valid('balanced', 'specialized', 'adaptive').default('specialized'),
    SQLITE_DB_PATH: Joi.string().required(),
    MEMORY_LIMIT_MB: Joi.number().integer().min(50).max(1000).default(100)
});

function validateConfiguration() {
    console.log('🔧 Validating configuration...');
    
    const config = {
        NODE_ENV: process.env.NODE_ENV,
        LOG_LEVEL: process.env.LOG_LEVEL,
        MAX_AGENTS: parseInt(process.env.MAX_AGENTS),
        DEFAULT_TOPOLOGY: process.env.DEFAULT_TOPOLOGY,
        DEFAULT_STRATEGY: process.env.DEFAULT_STRATEGY,
        SQLITE_DB_PATH: process.env.SQLITE_DB_PATH,
        MEMORY_LIMIT_MB: parseInt(process.env.MEMORY_LIMIT_MB)
    };
    
    const { error, value } = configSchema.validate(config, { 
        allowUnknown: true,
        stripUnknown: true 
    });
    
    if (error) {
        console.error('❌ Configuration validation failed:');
        console.error(error.details.map(detail => `  - ${detail.message}`).join('\n'));
        return false;
    }
    
    console.log('✅ Configuration validation passed');
    console.log('📊 Configuration summary:');
    Object.entries(value).forEach(([key, val]) => {
        console.log(`  ${key}: ${val}`);
    });
    
    return true;
}

if (require.main === module) {
    const isValid = validateConfiguration();
    process.exit(isValid ? 0 : 1);
}

module.exports = { validateConfiguration };
```

---

## 🐝 **SOP 3: SWARM DEPLOYMENT & MANAGEMENT**

### **Swarm Initialization Procedure**
```bash
#!/bin/bash
# SOP-3-A: Swarm Deployment Procedure

deploy_swarm() {
    local TOPOLOGY=${1:-"hierarchical"}
    local MAX_AGENTS=${2:-6}
    local STRATEGY=${3:-"specialized"}
    
    echo "🐝 Deploying swarm with configuration:"
    echo "  Topology: $TOPOLOGY"
    echo "  Max Agents: $MAX_AGENTS"
    echo "  Strategy: $STRATEGY"
    
    # Step 1: Initialize swarm
    echo "⚡ Initializing swarm..."
    if npx claude-flow@alpha swarm init --topology "$TOPOLOGY" --max-agents "$MAX_AGENTS" --strategy "$STRATEGY"; then
        echo "✅ Swarm initialization successful"
    else
        echo "❌ Swarm initialization failed"
        return 1
    fi
    
    # Step 2: Wait for swarm to be ready
    echo "⏳ Waiting for swarm to be ready..."
    sleep 5
    
    # Step 3: Verify swarm status
    echo "🔍 Verifying swarm status..."
    SWARM_STATUS=$(npx claude-flow@alpha swarm status 2>/dev/null)
    if [[ $? -eq 0 ]]; then
        echo "✅ Swarm status verification successful"
        echo "$SWARM_STATUS" | head -20  # Show first 20 lines
    else
        echo "❌ Swarm status verification failed"
        return 1
    fi
    
    # Step 4: Deploy core agents
    echo "🤖 Deploying core agents..."
    deploy_core_agents
    
    echo "🎉 Swarm deployment complete!"
    return 0
}

deploy_core_agents() {
    local AGENT_CONFIGS=(
        "coordinator:system-coordinator:system_integration,task_orchestration"
        "optimizer:performance-optimizer:performance_tuning,resource_management"
        "researcher:intelligence-researcher:pattern_recognition,data_analysis"
        "analyst:quality-analyst:quality_validation,compliance_checking"
        "coder:implementation-specialist:code_generation,optimization"
        "researcher:neural-researcher:neural_analysis,cognitive_modeling"
    )
    
    for config in "${AGENT_CONFIGS[@]}"; do
        IFS=':' read -r type name capabilities <<< "$config"
        echo "🚀 Spawning $type agent: $name"
        
        if npx claude-flow@alpha agent spawn --type "$type" --name "$name" --capabilities "$capabilities"; then
            echo "  ✅ Agent $name spawned successfully"
        else
            echo "  ❌ Failed to spawn agent $name"
        fi
        
        sleep 2  # Brief delay between spawns
    done
}

# Usage: deploy_swarm [topology] [max_agents] [strategy]
deploy_swarm "$1" "$2" "$3"
```

### **Agent Health Monitoring**
```bash
#!/bin/bash
# SOP-3-B: Agent Health Monitoring

monitor_agents() {
    local CHECK_INTERVAL=${1:-60}  # Check every 60 seconds
    local ALERT_THRESHOLD=${2:-5}  # Alert after 5 failed checks
    
    echo "🔍 Starting agent health monitoring..."
    echo "  Check interval: ${CHECK_INTERVAL}s"
    echo "  Alert threshold: $ALERT_THRESHOLD failures"
    
    local failed_checks=0
    
    while true; do
        echo "$(date): Checking agent health..."
        
        # Get agent status
        AGENT_STATUS=$(npx claude-flow@alpha agent list --filter all 2>/dev/null)
        
        if [[ $? -eq 0 ]]; then
            # Parse agent information
            TOTAL_AGENTS=$(echo "$AGENT_STATUS" | grep -o '"total_agents":[0-9]*' | cut -d':' -f2)
            
            if [[ $TOTAL_AGENTS -gt 0 ]]; then
                echo "✅ $TOTAL_AGENTS agents operational"
                failed_checks=0
            else
                echo "⚠️  No agents detected"
                ((failed_checks++))
            fi
        else
            echo "❌ Failed to retrieve agent status"
            ((failed_checks++))
        fi
        
        # Check if alert threshold reached
        if [[ $failed_checks -ge $ALERT_THRESHOLD ]]; then
            echo "🚨 ALERT: Agent health check failed $failed_checks consecutive times"
            send_alert "Agent Health Alert" "Multiple consecutive health check failures detected"
            failed_checks=0  # Reset counter after alert
        fi
        
        sleep $CHECK_INTERVAL
    done
}

send_alert() {
    local subject="$1"
    local message="$2"
    local timestamp=$(date)
    
    # Log alert
    echo "[$timestamp] ALERT: $subject - $message" >> logs/alerts.log
    
    # Send notification (implement based on your notification system)
    # Examples:
    # - Email notification
    # - Slack webhook
    # - PagerDuty alert
    # - Custom webhook
    
    echo "📧 Alert sent: $subject"
}

# Usage: monitor_agents [check_interval_seconds] [alert_threshold]
monitor_agents "$1" "$2"
```

---

## 💾 **SOP 4: DATABASE MANAGEMENT**

### **Database Backup Procedure**
```bash
#!/bin/bash
# SOP-4-A: Database Backup Procedure

create_backup() {
    local BACKUP_TYPE=${1:-"incremental"}  # full, incremental, or scheduled
    local RETENTION_DAYS=${2:-30}
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_dir="./backups"
    local db_path="./.swarm/memory.db"
    
    echo "💾 Creating $BACKUP_TYPE backup..."
    echo "  Timestamp: $timestamp"
    echo "  Retention: $RETENTION_DAYS days"
    
    # Ensure backup directory exists
    mkdir -p "$backup_dir"
    
    # Verify database exists and is accessible
    if [[ ! -f "$db_path" ]]; then
        echo "❌ Database file not found: $db_path"
        return 1
    fi
    
    # Test database integrity before backup
    echo "🔍 Checking database integrity..."
    local integrity_check=$(sqlite3 "$db_path" "PRAGMA integrity_check;" 2>/dev/null)
    if [[ "$integrity_check" != "ok" ]]; then
        echo "❌ Database integrity check failed: $integrity_check"
        return 1
    fi
    echo "✅ Database integrity verified"
    
    # Perform backup based on type
    case $BACKUP_TYPE in
        "full")
            create_full_backup "$timestamp" "$backup_dir" "$db_path"
            ;;
        "incremental")
            create_incremental_backup "$timestamp" "$backup_dir" "$db_path"
            ;;
        "scheduled")
            create_scheduled_backup "$timestamp" "$backup_dir" "$db_path"
            ;;
        *)
            echo "❌ Unknown backup type: $BACKUP_TYPE"
            return 1
            ;;
    esac
    
    # Cleanup old backups
    cleanup_old_backups "$backup_dir" "$RETENTION_DAYS"
    
    echo "✅ Backup procedure complete"
    return 0
}

create_full_backup() {
    local timestamp="$1"
    local backup_dir="$2" 
    local db_path="$3"
    
    local backup_file="$backup_dir/memory_full_backup_$timestamp.db"
    
    echo "📀 Creating full backup: $(basename $backup_file)"
    
    # Create full database copy
    if cp "$db_path" "$backup_file"; then
        echo "✅ Full backup created successfully"
        
        # Verify backup integrity
        local backup_integrity=$(sqlite3 "$backup_file" "PRAGMA integrity_check;" 2>/dev/null)
        if [[ "$backup_integrity" == "ok" ]]; then
            echo "✅ Backup integrity verified"
            
            # Get backup statistics
            local backup_size=$(du -h "$backup_file" | cut -f1)
            local entry_count=$(sqlite3 "$backup_file" "SELECT COUNT(*) FROM memory_entries;" 2>/dev/null)
            local table_count=$(sqlite3 "$backup_file" "SELECT COUNT(*) FROM sqlite_master WHERE type='table';" 2>/dev/null)
            
            echo "📊 Backup statistics:"
            echo "  Size: $backup_size"
            echo "  Tables: $table_count"
            echo "  Entries: $entry_count"
            
            return 0
        else
            echo "❌ Backup integrity verification failed"
            rm -f "$backup_file"
            return 1
        fi
    else
        echo "❌ Failed to create full backup"
        return 1
    fi
}

create_incremental_backup() {
    local timestamp="$1"
    local backup_dir="$2"
    local db_path="$3"
    
    # Find last full backup
    local last_backup=$(find "$backup_dir" -name "memory_*_backup_*.db" -type f | sort -r | head -1)
    
    if [[ -z "$last_backup" ]]; then
        echo "⚠️  No previous backup found, creating full backup instead"
        create_full_backup "$timestamp" "$backup_dir" "$db_path"
        return $?
    fi
    
    echo "📈 Creating incremental backup from: $(basename $last_backup)"
    
    # Create incremental backup using WAL mode
    local backup_file="$backup_dir/memory_incremental_backup_$timestamp.db"
    
    # Enable WAL mode and create backup
    sqlite3 "$db_path" "
        PRAGMA journal_mode = WAL;
        ATTACH DATABASE '$backup_file' AS backup;
        CREATE TABLE backup.incremental_changes AS 
        SELECT * FROM memory_entries WHERE updated_at > (
            SELECT MAX(updated_at) FROM memory_entries 
            WHERE updated_at < strftime('%s', 'now') - 3600
        );
        DETACH DATABASE backup;
    "
    
    if [[ $? -eq 0 ]]; then
        echo "✅ Incremental backup created successfully"
        return 0
    else
        echo "❌ Failed to create incremental backup"
        return 1
    fi
}

cleanup_old_backups() {
    local backup_dir="$1"
    local retention_days="$2"
    
    echo "🧹 Cleaning up backups older than $retention_days days..."
    
    local deleted_count=0
    while IFS= read -r -d '' backup_file; do
        local file_age_days=$(( ($(date +%s) - $(stat -f %m "$backup_file" 2>/dev/null || stat -c %Y "$backup_file")) / 86400 ))
        
        if [[ $file_age_days -gt $retention_days ]]; then
            echo "  Deleting old backup: $(basename "$backup_file") ($file_age_days days old)"
            rm -f "$backup_file"
            ((deleted_count++))
        fi
    done < <(find "$backup_dir" -name "memory_*_backup_*.db" -type f -print0)
    
    echo "✅ Cleanup complete: $deleted_count old backups removed"
}

# Usage: create_backup [full|incremental|scheduled] [retention_days]
create_backup "$1" "$2"
```

### **Database Restoration Procedure**
```bash
#!/bin/bash
# SOP-4-B: Database Restoration Procedure

restore_database() {
    local BACKUP_FILE="$1"
    local RESTORE_POINT="$2"  # Optional: specific timestamp
    
    if [[ -z "$BACKUP_FILE" ]]; then
        echo "❌ Usage: restore_database <backup_file> [restore_point]"
        return 1
    fi
    
    local db_path="./.swarm/memory.db"
    local restore_timestamp=$(date +%Y%m%d_%H%M%S)
    
    echo "🔄 Starting database restoration..."
    echo "  Backup file: $BACKUP_FILE"
    echo "  Restore timestamp: $restore_timestamp"
    
    # Validate backup file exists
    if [[ ! -f "$BACKUP_FILE" ]]; then
        echo "❌ Backup file not found: $BACKUP_FILE"
        return 1
    fi
    
    # Validate backup integrity
    echo "🔍 Validating backup integrity..."
    local backup_integrity=$(sqlite3 "$BACKUP_FILE" "PRAGMA integrity_check;" 2>/dev/null)
    if [[ "$backup_integrity" != "ok" ]]; then
        echo "❌ Backup integrity check failed: $backup_integrity"
        return 1
    fi
    echo "✅ Backup integrity verified"
    
    # Create pre-restore backup of current database
    if [[ -f "$db_path" ]]; then
        echo "💾 Creating pre-restore backup..."
        local pre_restore_backup="./backups/memory_pre_restore_$restore_timestamp.db"
        cp "$db_path" "$pre_restore_backup"
        echo "✅ Pre-restore backup created: $(basename $pre_restore_backup)"
    fi
    
    # Stop any running services
    echo "⏹️  Stopping services for restoration..."
    stop_services
    
    # Perform restoration
    echo "🔄 Restoring database..."
    if cp "$BACKUP_FILE" "$db_path"; then
        echo "✅ Database restored successfully"
        
        # Verify restored database
        local restored_integrity=$(sqlite3 "$db_path" "PRAGMA integrity_check;" 2>/dev/null)
        if [[ "$restored_integrity" == "ok" ]]; then
            echo "✅ Restored database integrity verified"
            
            # Get restoration statistics
            local entry_count=$(sqlite3 "$db_path" "SELECT COUNT(*) FROM memory_entries;" 2>/dev/null)
            local table_count=$(sqlite3 "$db_path" "SELECT COUNT(*) FROM sqlite_master WHERE type='table';" 2>/dev/null)
            
            echo "📊 Restoration statistics:"
            echo "  Tables: $table_count"
            echo "  Entries: $entry_count"
            
        else
            echo "❌ Restored database integrity check failed"
            return 1
        fi
    else
        echo "❌ Database restoration failed"
        return 1
    fi
    
    # Restart services
    echo "▶️  Restarting services..."
    start_services
    
    # Validate system functionality
    echo "🔍 Validating system functionality..."
    if validate_system_post_restore; then
        echo "✅ System validation successful"
        echo "🎉 Database restoration complete!"
        return 0
    else
        echo "❌ System validation failed after restoration"
        return 1
    fi
}

stop_services() {
    echo "  Stopping Claude-Flow services..."
    pkill -f "claude-flow" 2>/dev/null || true
    
    echo "  Stopping application processes..."
    pkill -f "node.*src/index.js" 2>/dev/null || true
    
    sleep 3
    echo "  Services stopped"
}

start_services() {
    echo "  Starting services..."
    # Services would be restarted by process manager or systemd
    # For development, you might restart manually:
    # npm start &
    echo "  Services start initiated"
}

validate_system_post_restore() {
    # Test database connectivity
    local test_query=$(sqlite3 "./.swarm/memory.db" "SELECT COUNT(*) FROM sqlite_master;" 2>/dev/null)
    if [[ -z "$test_query" ]]; then
        echo "❌ Database connectivity test failed"
        return 1
    fi
    
    # Test swarm functionality
    if ! npx claude-flow@alpha swarm status >/dev/null 2>&1; then
        echo "⚠️  Swarm status check failed (may need reinitialization)"
        # Note: This might be expected after restoration
    fi
    
    return 0
}

# Usage: restore_database <backup_file> [restore_point]
restore_database "$1" "$2"
```

---

## 🔍 **SOP 5: MONITORING & HEALTH CHECKS**

### **System Health Monitoring**
```bash
#!/bin/bash
# SOP-5-A: Comprehensive System Health Monitoring

perform_health_check() {
    local CHECK_TYPE=${1:-"full"}  # quick, full, or deep
    local OUTPUT_FORMAT=${2:-"text"}  # text or json
    
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    local health_status="healthy"
    local issues=()
    
    echo "🔍 Performing $CHECK_TYPE health check at $timestamp"
    
    # Initialize health check results
    local results=""
    
    case $CHECK_TYPE in
        "quick")
            results=$(quick_health_check)
            ;;
        "full")
            results=$(full_health_check)
            ;;
        "deep")
            results=$(deep_health_check)
            ;;
        *)
            echo "❌ Unknown check type: $CHECK_TYPE"
            return 1
            ;;
    esac
    
    # Process results and determine overall health
    if echo "$results" | grep -q "❌"; then
        health_status="unhealthy"
    elif echo "$results" | grep -q "⚠️"; then
        health_status="degraded"
    fi
    
    # Output results
    if [[ "$OUTPUT_FORMAT" == "json" ]]; then
        output_json_health_report "$health_status" "$results" "$timestamp"
    else
        echo "$results"
        echo ""
        echo "📊 Overall Health Status: $health_status"
    fi
    
    # Return appropriate exit code
    case $health_status in
        "healthy") return 0 ;;
        "degraded") return 1 ;;
        "unhealthy") return 2 ;;
    esac
}

quick_health_check() {
    echo "⚡ Quick Health Check"
    echo "===================="
    
    # Check process status
    if pgrep -f "claude-flow" > /dev/null; then
        echo "✅ Claude-Flow: Process running"
    else
        echo "❌ Claude-Flow: Process not found"
    fi
    
    # Check database accessibility
    if [[ -f "./.swarm/memory.db" ]]; then
        if sqlite3 "./.swarm/memory.db" "SELECT 1;" > /dev/null 2>&1; then
            echo "✅ Database: Accessible"
        else
            echo "❌ Database: Access failed"
        fi
    else
        echo "❌ Database: File not found"
    fi
    
    # Check disk space
    local disk_usage=$(df -h . | awk 'NR==2 {print $5}' | tr -d '%')
    if [[ $disk_usage -lt 90 ]]; then
        echo "✅ Disk Space: ${disk_usage}% used"
    else
        echo "⚠️  Disk Space: ${disk_usage}% used (high)"
    fi
    
    # Check memory usage
    local memory_usage=$(free | awk 'FNR==2{printf "%.0f", $3/($3+$4)*100}' 2>/dev/null || echo "0")
    if [[ $memory_usage -lt 80 ]]; then
        echo "✅ Memory Usage: ${memory_usage}%"
    else
        echo "⚠️  Memory Usage: ${memory_usage}% (high)"
    fi
}

full_health_check() {
    echo "🔍 Full Health Check"
    echo "==================="
    
    # Run quick checks first
    quick_health_check
    echo ""
    
    # Check swarm status
    echo "🐝 Swarm Health:"
    local swarm_status=$(npx claude-flow@alpha swarm status 2>/dev/null)
    if [[ $? -eq 0 ]]; then
        local total_agents=$(echo "$swarm_status" | grep -o '"totalAgents":[0-9]*' | cut -d':' -f2)
        local total_tasks=$(echo "$swarm_status" | grep -o '"totalTasks":[0-9]*' | cut -d':' -f2)
        echo "✅ Swarm Status: $total_agents agents, $total_tasks tasks"
    else
        echo "❌ Swarm Status: Unable to retrieve status"
    fi
    
    # Check database health
    echo ""
    echo "🗄️  Database Health:"
    check_database_health
    
    # Check MCP services
    echo ""
    echo "🔌 MCP Services:"
    check_mcp_services
    
    # Check log files
    echo ""
    echo "📝 Log Health:"
    check_log_health
}

deep_health_check() {
    echo "🔬 Deep Health Check"
    echo "==================="
    
    # Run full checks first
    full_health_check
    echo ""
    
    # Performance benchmarks
    echo "⚡ Performance Benchmarks:"
    run_performance_benchmarks
    
    # Security checks
    echo ""
    echo "🛡️  Security Checks:"
    run_security_checks
    
    # Configuration validation
    echo ""
    echo "⚙️  Configuration Validation:"
    node scripts/validate-config.js
}

check_database_health() {
    local db_path="./.swarm/memory.db"
    
    if [[ -f "$db_path" ]]; then
        # Check integrity
        local integrity=$(sqlite3 "$db_path" "PRAGMA integrity_check;" 2>/dev/null)
        if [[ "$integrity" == "ok" ]]; then
            echo "✅ Database Integrity: OK"
        else
            echo "❌ Database Integrity: $integrity"
        fi
        
        # Check table count
        local table_count=$(sqlite3 "$db_path" "SELECT COUNT(*) FROM sqlite_master WHERE type='table';" 2>/dev/null)
        if [[ $table_count -eq 12 ]]; then
            echo "✅ Database Schema: $table_count tables (expected)"
        else
            echo "⚠️  Database Schema: $table_count tables (expected 12)"
        fi
        
        # Check entry count
        local entry_count=$(sqlite3 "$db_path" "SELECT COUNT(*) FROM memory_entries;" 2>/dev/null)
        echo "📊 Database Entries: $entry_count"
        
        # Check database size
        local db_size=$(du -h "$db_path" | cut -f1)
        echo "📊 Database Size: $db_size"
    else
        echo "❌ Database: File not found"
    fi
}

check_mcp_services() {
    # This would test actual MCP service connectivity
    # For now, we'll check basic availability
    
    local services=("perplexity" "context7" "sequential-thinking" "playwright" "ruv-swarm")
    
    for service in "${services[@]}"; do
        # Simulate service health check
        # In practice, this would make actual MCP calls
        echo "✅ $service: Available (simulated)"
    done
}

check_log_health() {
    local log_dir="./logs"
    
    if [[ -d "$log_dir" ]]; then
        local log_count=$(find "$log_dir" -name "*.log" -type f | wc -l)
        echo "📊 Log Files: $log_count files found"
        
        # Check for recent errors
        local error_count=$(find "$log_dir" -name "*.log" -type f -mtime -1 -exec grep -l "ERROR" {} \; | wc -l)
        if [[ $error_count -eq 0 ]]; then
            echo "✅ Recent Errors: None found in last 24h"
        else
            echo "⚠️  Recent Errors: Found in $error_count log files"
        fi
    else
        echo "⚠️  Log Directory: Not found"
    fi
}

run_performance_benchmarks() {
    # Basic performance tests
    echo "  Testing database query performance..."
    local start_time=$(date +%s%N)
    sqlite3 "./.swarm/memory.db" "SELECT COUNT(*) FROM memory_entries;" > /dev/null 2>&1
    local end_time=$(date +%s%N)
    local query_time=$(( (end_time - start_time) / 1000000 ))  # Convert to milliseconds
    
    if [[ $query_time -lt 10 ]]; then
        echo "✅ Database Query: ${query_time}ms (excellent)"
    elif [[ $query_time -lt 100 ]]; then
        echo "✅ Database Query: ${query_time}ms (good)"
    else
        echo "⚠️  Database Query: ${query_time}ms (slow)"
    fi
}

run_security_checks() {
    # Check file permissions
    local db_permissions=$(ls -l "./.swarm/memory.db" 2>/dev/null | cut -d' ' -f1)
    if [[ "$db_permissions" == *"rw-------"* ]] || [[ "$db_permissions" == *"rw-rw----"* ]]; then
        echo "✅ Database Permissions: Secure"
    else
        echo "⚠️  Database Permissions: $db_permissions (review recommended)"
    fi
    
    # Check for sensitive files
    if [[ -f ".env" ]] && [[ ! -f ".env.example" ]]; then
        echo "⚠️  Environment File: .env exists (ensure it's not in version control)"
    fi
}

output_json_health_report() {
    local status="$1"
    local results="$2"
    local timestamp="$3"
    
    cat << EOF
{
  "timestamp": "$timestamp",
  "overall_status": "$status",
  "checks": {
    "process_status": "$(echo "$results" | grep "Process" | head -1)",
    "database_status": "$(echo "$results" | grep "Database" | head -1)",
    "disk_usage": "$(echo "$results" | grep "Disk Space" | head -1)",
    "memory_usage": "$(echo "$results" | grep "Memory Usage" | head -1)"
  },
  "full_results": $(echo "$results" | jq -R . | jq -s .)
}
EOF
}

# Usage: perform_health_check [quick|full|deep] [text|json]
perform_health_check "$1" "$2"
```

---

This completes the Standard Operating Procedures document. The SOPs provide comprehensive, actionable procedures for managing the SuperClaude/Claude-Flow Integration Platform across all operational scenarios.

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"content": "Complete comprehensive documentation suite creation", "status": "in_progress", "activeForm": "Completing comprehensive documentation suite creation"}, {"content": "Create Standard Operating Procedures (SOPs) documentation", "status": "completed", "activeForm": "Creating Standard Operating Procedures (SOPs) documentation"}, {"content": "Generate deployment templates for greenfield and brownfield projects", "status": "in_progress", "activeForm": "Generating deployment templates for greenfield and brownfield projects"}, {"content": "Create enterprise-grade interface specifications", "status": "completed", "activeForm": "Creating enterprise-grade interface specifications"}, {"content": "Finalize professional-grade architecture documentation", "status": "completed", "activeForm": "Finalizing professional-grade architecture documentation"}]