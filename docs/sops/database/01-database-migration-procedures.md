# Database Migration Procedures SOP

## Overview
Standard Operating Procedure for managing database migrations, schema updates, and data integrity in the SuperClaude/Claude-Flow integration platform.

## Database Architecture
```
Database Layer Architecture
├── Primary Database (SQLite)
│   ├── .swarm/memory.db (1MB+ operational data)
│   ├── 12-table schema (agents, tasks, memory, performance)
│   └── Real-time audit logging (640+ entries)
├── Graph Database (Neo4j - Optional)
│   ├── Knowledge graphs and relationships
│   ├── CVE and security data
│   └── Performance analysis networks
└── Backup Systems
    ├── Automated incremental backups
    ├── Cross-session persistence
    └── Recovery point objectives
```

## Phase 1: SQLite Database Management

### Step 1: Current Schema Analysis
```bash
#!/bin/bash
# Analyze current database schema

echo "📊 Analyzing Current Database Schema"
echo "===================================="

DB_PATH=".swarm/memory.db"

# Check if database exists and is accessible
if [ ! -f "$DB_PATH" ]; then
    echo "❌ Database not found at $DB_PATH"
    exit 1
fi

# Display current schema
echo "📋 Current Tables:"
sqlite3 "$DB_PATH" ".tables"

echo -e "\n📊 Table Schemas:"
tables=$(sqlite3 "$DB_PATH" ".tables")
for table in $tables; do
    echo "🔍 Table: $table"
    sqlite3 "$DB_PATH" ".schema $table"
    echo ""
done

# Display record counts
echo "📈 Record Counts:"
for table in $tables; do
    count=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM $table;")
    echo "$table: $count records"
done

# Check database integrity
echo -e "\n🔍 Database Integrity Check:"
if sqlite3 "$DB_PATH" "PRAGMA integrity_check;" | grep -q "ok"; then
    echo "✅ Database integrity: OK"
else
    echo "❌ Database integrity: Issues detected"
fi

echo "===================================="
```

### Step 2: Schema Migration Framework
```sql
-- File: migrations/001_baseline_schema.sql
-- Baseline schema creation for new installations

CREATE TABLE IF NOT EXISTS schema_migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    version TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    checksum TEXT NOT NULL
);

-- Core agent management
CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'inactive',
    capabilities TEXT, -- JSON array
    resources TEXT,    -- JSON object
    configuration TEXT, -- JSON object
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_heartbeat DATETIME
);

-- Task orchestration and management
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    priority TEXT NOT NULL DEFAULT 'medium',
    assigned_agent_id TEXT,
    created_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    result TEXT, -- JSON object
    metadata TEXT, -- JSON object
    FOREIGN KEY (assigned_agent_id) REFERENCES agents(id)
);

-- Cross-session memory and context
CREATE TABLE IF NOT EXISTS memory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL, -- JSON or text data
    namespace TEXT DEFAULT 'default',
    ttl INTEGER, -- Time-to-live in seconds
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME
);

-- Performance and system metrics
CREATE TABLE IF NOT EXISTS performance_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    metric_type TEXT NOT NULL,
    agent_id TEXT,
    value REAL NOT NULL,
    unit TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    metadata TEXT, -- JSON object
    FOREIGN KEY (agent_id) REFERENCES agents(id)
);

-- Neural model training and inference
CREATE TABLE IF NOT EXISTS neural_models (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL,
    version TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'inactive',
    accuracy REAL,
    training_data_size INTEGER,
    model_data BLOB,
    metadata TEXT, -- JSON object
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_trained DATETIME
);

-- Audit logging for compliance and debugging
CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details TEXT, -- JSON object
    user_id TEXT,
    session_id TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    ip_address TEXT,
    user_agent TEXT
);

-- Swarm coordination and communication
CREATE TABLE IF NOT EXISTS swarm_coordination (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    swarm_id TEXT NOT NULL,
    topology TEXT NOT NULL,
    coordinator_agent_id TEXT,
    member_agents TEXT, -- JSON array of agent IDs
    status TEXT NOT NULL DEFAULT 'initializing',
    configuration TEXT, -- JSON object
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_sync DATETIME,
    FOREIGN KEY (coordinator_agent_id) REFERENCES agents(id)
);

-- Session management and persistence
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    metadata TEXT -- JSON object
);

-- Configuration management and versioning
CREATE TABLE IF NOT EXISTS configurations (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    version TEXT NOT NULL,
    data TEXT NOT NULL, -- JSON configuration
    is_active BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT
);

-- Error tracking and incident management
CREATE TABLE IF NOT EXISTS errors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    error_code TEXT,
    message TEXT NOT NULL,
    stack_trace TEXT,
    agent_id TEXT,
    task_id TEXT,
    severity TEXT NOT NULL DEFAULT 'medium',
    resolved BOOLEAN DEFAULT FALSE,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    metadata TEXT, -- JSON object
    FOREIGN KEY (agent_id) REFERENCES agents(id),
    FOREIGN KEY (task_id) REFERENCES tasks(id)
);

-- Communication logs between agents
CREATE TABLE IF NOT EXISTS communications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_agent_id TEXT NOT NULL,
    to_agent_id TEXT NOT NULL,
    message_type TEXT NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'sent',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    response_to INTEGER, -- Reference to another communication
    metadata TEXT, -- JSON object
    FOREIGN KEY (from_agent_id) REFERENCES agents(id),
    FOREIGN KEY (to_agent_id) REFERENCES agents(id),
    FOREIGN KEY (response_to) REFERENCES communications(id)
);

-- File and resource tracking
CREATE TABLE IF NOT EXISTS resources (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- file, url, data, etc.
    path TEXT,
    size INTEGER,
    checksum TEXT,
    agent_id TEXT,
    task_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    metadata TEXT, -- JSON object
    FOREIGN KEY (agent_id) REFERENCES agents(id),
    FOREIGN KEY (task_id) REFERENCES tasks(id)
);

-- Insert baseline migration record
INSERT OR IGNORE INTO schema_migrations (version, description, checksum)
VALUES ('001', 'Baseline schema with 12 core tables', 'baseline_v001');

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agents_status ON agents(status);
CREATE INDEX IF NOT EXISTS idx_agents_type ON agents(type);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
CREATE INDEX IF NOT EXISTS idx_memory_key ON memory(key);
CREATE INDEX IF NOT EXISTS idx_memory_namespace ON memory(namespace);
CREATE INDEX IF NOT EXISTS idx_performance_timestamp ON performance_metrics(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_log(action);
```

### Step 3: Migration Execution Framework
```bash
#!/bin/bash
# Database migration execution framework

MIGRATIONS_DIR="migrations"
DB_PATH=".swarm/memory.db"

echo "🔄 Database Migration Framework"
echo "==============================="

# Ensure migrations directory exists
mkdir -p "$MIGRATIONS_DIR"

# Function to calculate file checksum
calculate_checksum() {
    local file=$1
    sha256sum "$file" | awk '{print $1}'
}

# Function to get applied migrations
get_applied_migrations() {
    sqlite3 "$DB_PATH" "SELECT version FROM schema_migrations ORDER BY version;" 2>/dev/null || echo ""
}

# Function to apply migration
apply_migration() {
    local migration_file=$1
    local version=$(basename "$migration_file" .sql)
    local description=$(head -n 5 "$migration_file" | grep "description:" | cut -d':' -f2 | xargs)
    local checksum=$(calculate_checksum "$migration_file")
    
    echo "📦 Applying migration: $version"
    echo "Description: $description"
    
    # Create backup before migration
    cp "$DB_PATH" "${DB_PATH}.backup.$(date +%Y%m%d_%H%M%S)"
    
    # Apply migration
    if sqlite3 "$DB_PATH" < "$migration_file"; then
        # Record successful migration
        sqlite3 "$DB_PATH" "INSERT INTO schema_migrations (version, description, checksum) VALUES ('$version', '$description', '$checksum');"
        echo "✅ Migration $version applied successfully"
        return 0
    else
        echo "❌ Migration $version failed"
        # Restore backup
        if [ -f "${DB_PATH}.backup.$(date +%Y%m%d_%H%M%S)" ]; then
            cp "${DB_PATH}.backup.$(date +%Y%m%d_%H%M%S)" "$DB_PATH"
            echo "🔄 Database restored from backup"
        fi
        return 1
    fi
}

# Get list of migration files
migration_files=$(ls "$MIGRATIONS_DIR"/*.sql 2>/dev/null | sort)
applied_migrations=$(get_applied_migrations)

if [ -z "$migration_files" ]; then
    echo "ℹ️  No migration files found in $MIGRATIONS_DIR"
    exit 0
fi

echo "📋 Available migrations:"
for file in $migration_files; do
    version=$(basename "$file" .sql)
    if echo "$applied_migrations" | grep -q "^$version$"; then
        echo "✅ $version (applied)"
    else
        echo "⏳ $version (pending)"
    fi
done

# Apply pending migrations
echo -e "\n🔄 Applying pending migrations:"
for file in $migration_files; do
    version=$(basename "$file" .sql)
    if ! echo "$applied_migrations" | grep -q "^$version$"; then
        if apply_migration "$file"; then
            echo ""
        else
            echo "❌ Migration process stopped due to failure"
            exit 1
        fi
    fi
done

echo "✅ All migrations applied successfully"
echo "==============================="
```

## Phase 2: Neo4j Database Management

### Step 1: Neo4j Schema and Constraints
```cypher
// File: neo4j-migrations/001_baseline_schema.cypher
// Neo4j baseline schema for graph database

// Create constraints for unique identifiers
CREATE CONSTRAINT cve_id_unique IF NOT EXISTS FOR (cve:CVE) REQUIRE cve.id IS UNIQUE;
CREATE CONSTRAINT agent_id_unique IF NOT EXISTS FOR (agent:Agent) REQUIRE agent.id IS UNIQUE;
CREATE CONSTRAINT vulnerability_id_unique IF NOT EXISTS FOR (vuln:Vulnerability) REQUIRE vuln.id IS UNIQUE;

// Create indexes for performance
CREATE INDEX agent_status_idx IF NOT EXISTS FOR (agent:Agent) ON (agent.status);
CREATE INDEX cve_severity_idx IF NOT EXISTS FOR (cve:CVE) ON (cve.severity);
CREATE INDEX vulnerability_type_idx IF NOT EXISTS FOR (vuln:Vulnerability) ON (vuln.type);

// Create node labels and basic structure
// Agents and their capabilities
(:Agent {id, name, type, status, capabilities: [], created_at, updated_at})

// CVE and security data
(:CVE {id, description, severity, score, published_date, modified_date})
(:Vulnerability {id, type, description, impact, mitigation})

// Relationships for knowledge graphs
// Agent relationships
(:Agent)-[:COORDINATES_WITH]->(:Agent)
(:Agent)-[:SPECIALIZES_IN]->(:Capability)
(:Agent)-[:ANALYZES]->(:CVE)

// Security relationships
(:CVE)-[:AFFECTS]->(:Component)
(:CVE)-[:HAS_VULNERABILITY]->(:Vulnerability)
(:Vulnerability)-[:REQUIRES_MITIGATION]->(:Solution)
```

### Step 2: Neo4j Migration Framework
```bash
#!/bin/bash
# Neo4j migration framework

NEO4J_URI="bolt://localhost:7687"
NEO4J_USER="neo4j"
NEO4J_PASSWORD="graphker2025!"
MIGRATIONS_DIR="neo4j-migrations"

echo "🔄 Neo4j Migration Framework"
echo "==========================="

# Function to execute Cypher query
execute_cypher() {
    local query_file=$1
    echo "📦 Executing: $(basename "$query_file")"
    
    if docker exec neo4j_dev cypher-shell -u "$NEO4J_USER" -p "$NEO4J_PASSWORD" < "$query_file"; then
        echo "✅ Successfully executed $(basename "$query_file")"
        return 0
    else
        echo "❌ Failed to execute $(basename "$query_file")"
        return 1
    fi
}

# Check Neo4j connectivity
echo "🔌 Testing Neo4j connectivity..."
if docker exec neo4j_dev cypher-shell -u "$NEO4J_USER" -p "$NEO4J_PASSWORD" "RETURN 'connected' as status;"; then
    echo "✅ Neo4j connection successful"
else
    echo "❌ Neo4j connection failed"
    exit 1
fi

# Apply migration files
migration_files=$(ls "$MIGRATIONS_DIR"/*.cypher 2>/dev/null | sort)

if [ -z "$migration_files" ]; then
    echo "ℹ️  No migration files found in $MIGRATIONS_DIR"
    exit 0
fi

echo -e "\n🔄 Applying Neo4j migrations:"
for file in $migration_files; do
    if execute_cypher "$file"; then
        echo ""
    else
        echo "❌ Migration process stopped due to failure"
        exit 1
    fi
done

echo "✅ All Neo4j migrations applied successfully"
echo "========================="
```

## Phase 3: Data Migration and Transformation

### Step 1: Data Export and Import Utilities
```bash
#!/bin/bash
# Data migration utilities

echo "📦 Data Migration Utilities"
echo "=========================="

DB_PATH=".swarm/memory.db"
EXPORT_DIR="data-exports"
mkdir -p "$EXPORT_DIR"

# Export all table data to JSON
export_to_json() {
    echo "📤 Exporting database to JSON..."
    timestamp=$(date +%Y%m%d_%H%M%S)
    
    # Get all tables
    tables=$(sqlite3 "$DB_PATH" ".tables")
    
    for table in $tables; do
        echo "Exporting $table..."
        sqlite3 "$DB_PATH" -json "SELECT * FROM $table;" > "$EXPORT_DIR/${table}_${timestamp}.json"
        
        if [ $? -eq 0 ]; then
            echo "✅ $table exported successfully"
        else
            echo "❌ Failed to export $table"
        fi
    done
    
    # Create export metadata
    cat > "$EXPORT_DIR/export_metadata_${timestamp}.json" << EOF
{
    "export_timestamp": "$timestamp",
    "database_path": "$DB_PATH",
    "tables_exported": [$(echo "$tables" | tr ' ' '\n' | sed 's/.*/"&"/' | paste -sd, -)],
    "export_format": "json",
    "version": "v2.0.0-alpha.91"
}
EOF
    
    echo "📋 Export completed: $EXPORT_DIR/export_metadata_${timestamp}.json"
}

# Import data from JSON backup
import_from_json() {
    local import_timestamp=$1
    
    if [ -z "$import_timestamp" ]; then
        echo "❌ Import timestamp required"
        echo "Usage: import_from_json <timestamp>"
        return 1
    fi
    
    echo "📥 Importing data from timestamp: $import_timestamp"
    
    # Verify export metadata exists
    if [ ! -f "$EXPORT_DIR/export_metadata_${import_timestamp}.json" ]; then
        echo "❌ Export metadata not found for timestamp: $import_timestamp"
        return 1
    fi
    
    # Create backup of current database
    cp "$DB_PATH" "${DB_PATH}.backup.$(date +%Y%m%d_%H%M%S)"
    
    # Import data for each table
    metadata_file="$EXPORT_DIR/export_metadata_${import_timestamp}.json"
    tables=$(jq -r '.tables_exported[]' "$metadata_file")
    
    for table in $tables; do
        export_file="$EXPORT_DIR/${table}_${import_timestamp}.json"
        
        if [ -f "$export_file" ]; then
            echo "Importing $table..."
            
            # Clear existing data
            sqlite3 "$DB_PATH" "DELETE FROM $table;"
            
            # Import from JSON (this would need a more sophisticated JSON-to-SQL converter)
            # For now, showing the concept
            echo "⚠️  JSON import requires custom converter for $table"
        else
            echo "❌ Export file not found: $export_file"
        fi
    done
}

# Data validation and integrity checks
validate_data() {
    echo "🔍 Validating data integrity..."
    
    # Check for orphaned references
    echo "Checking foreign key constraints..."
    
    # Tasks with invalid agent references
    orphaned_tasks=$(sqlite3 "$DB_PATH" "
        SELECT COUNT(*) 
        FROM tasks t 
        LEFT JOIN agents a ON t.assigned_agent_id = a.id 
        WHERE t.assigned_agent_id IS NOT NULL AND a.id IS NULL;
    ")
    
    if [ "$orphaned_tasks" -gt 0 ]; then
        echo "⚠️  Found $orphaned_tasks tasks with invalid agent references"
    else
        echo "✅ Task-agent references are valid"
    fi
    
    # Performance metrics with invalid agent references
    orphaned_metrics=$(sqlite3 "$DB_PATH" "
        SELECT COUNT(*) 
        FROM performance_metrics pm 
        LEFT JOIN agents a ON pm.agent_id = a.id 
        WHERE pm.agent_id IS NOT NULL AND a.id IS NULL;
    ")
    
    if [ "$orphaned_metrics" -gt 0 ]; then
        echo "⚠️  Found $orphaned_metrics performance metrics with invalid agent references"
    else
        echo "✅ Performance metric-agent references are valid"
    fi
    
    # Check for expired memory entries
    expired_memory=$(sqlite3 "$DB_PATH" "
        SELECT COUNT(*) 
        FROM memory 
        WHERE expires_at IS NOT NULL AND expires_at < datetime('now');
    ")
    
    if [ "$expired_memory" -gt 0 ]; then
        echo "🧹 Found $expired_memory expired memory entries (cleanup recommended)"
    else
        echo "✅ No expired memory entries found"
    fi
    
    echo "🔍 Data validation completed"
}

# Command processing
case "$1" in
    export)
        export_to_json
        ;;
    import)
        import_from_json "$2"
        ;;
    validate)
        validate_data
        ;;
    *)
        echo "Usage: $0 {export|import <timestamp>|validate}"
        exit 1
        ;;
esac
```

## Phase 4: Performance Optimization

### Step 1: Database Performance Tuning
```sql
-- File: optimizations/performance_tuning.sql
-- Performance optimization for SQLite database

-- Enable Write-Ahead Logging (WAL) mode for better concurrency
PRAGMA journal_mode = WAL;

-- Optimize cache size (set to 64MB)
PRAGMA cache_size = 16384;

-- Enable foreign key constraints
PRAGMA foreign_keys = ON;

-- Set synchronous mode to NORMAL (balance between safety and performance)
PRAGMA synchronous = NORMAL;

-- Optimize temp store to memory
PRAGMA temp_store = MEMORY;

-- Set page size to 4KB (optimal for most systems)
PRAGMA page_size = 4096;

-- Enable query planner optimizations
PRAGMA optimize;

-- Additional performance indexes
CREATE INDEX IF NOT EXISTS idx_tasks_agent_status ON tasks(assigned_agent_id, status);
CREATE INDEX IF NOT EXISTS idx_memory_expires_at ON memory(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_performance_agent_timestamp ON performance_metrics(agent_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_session_timestamp ON audit_log(session_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_communications_from_to ON communications(from_agent_id, to_agent_id);
CREATE INDEX IF NOT EXISTS idx_resources_type_agent ON resources(type, agent_id);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_tasks_status_priority_created ON tasks(status, priority, created_at);
CREATE INDEX IF NOT EXISTS idx_agents_type_status_updated ON agents(type, status, updated_at);
```

### Step 2: Automated Performance Monitoring
```bash
#!/bin/bash
# Database performance monitoring

DB_PATH=".swarm/memory.db"
PERF_LOG="logs/database_performance.log"
mkdir -p logs

echo "📊 Database Performance Monitoring"
echo "=================================="

# Function to log performance metrics
log_performance() {
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$timestamp] $1" >> "$PERF_LOG"
}

# Check database size and growth
db_size=$(stat -f%z "$DB_PATH" 2>/dev/null || stat -c%s "$DB_PATH" 2>/dev/null || echo "unknown")
log_performance "Database size: $db_size bytes"
echo "💾 Database size: $(echo "$db_size" | numfmt --to=iec)B"

# Analyze query performance
echo "🔍 Query performance analysis..."

# Check for slow queries (using EXPLAIN QUERY PLAN)
slow_queries=(
    "SELECT * FROM tasks WHERE status = 'pending' ORDER BY created_at"
    "SELECT COUNT(*) FROM performance_metrics GROUP BY agent_id"
    "SELECT * FROM memory WHERE expires_at > datetime('now')"
    "SELECT a.*, COUNT(t.id) as task_count FROM agents a LEFT JOIN tasks t ON a.id = t.assigned_agent_id GROUP BY a.id"
)

for query in "${slow_queries[@]}"; do
    echo "Analyzing: $query"
    explain_output=$(sqlite3 "$DB_PATH" "EXPLAIN QUERY PLAN $query")
    echo "$explain_output"
    log_performance "Query plan for '$query': $explain_output"
    echo ""
done

# Check database statistics
echo "📈 Database statistics:"
stats=$(sqlite3 "$DB_PATH" "
SELECT 
    'Total pages: ' || (SELECT COUNT(*) FROM pragma_page_count()) ||
    ', Page size: ' || (SELECT * FROM pragma_page_size()) ||
    ', Cache size: ' || (SELECT * FROM pragma_cache_size())
")
echo "$stats"
log_performance "Database stats: $stats"

# Check index usage
echo -e "\n🔎 Index usage analysis:"
sqlite3 "$DB_PATH" "
SELECT name, tbl_name 
FROM sqlite_master 
WHERE type = 'index' AND sql IS NOT NULL
ORDER BY tbl_name, name
"

# Fragmentation analysis
echo -e "\n📊 Database fragmentation:"
fragmentation=$(sqlite3 "$DB_PATH" "PRAGMA freelist_count;")
echo "Free pages: $fragmentation"
log_performance "Fragmentation - free pages: $fragmentation"

if [ "$fragmentation" -gt 1000 ]; then
    echo "⚠️  High fragmentation detected. Consider running VACUUM."
    log_performance "WARNING: High fragmentation - $fragmentation free pages"
fi

echo "=================================="
```

## Database Migration Checklist

### Schema Management
- [ ] Current schema analyzed and documented
- [ ] Migration framework implemented and tested
- [ ] Baseline migration (001) created and applied
- [ ] Performance optimizations applied
- [ ] Foreign key constraints enabled

### Data Integrity
- [ ] Data validation scripts created and executed
- [ ] Backup procedures integrated with migrations
- [ ] Export/import utilities implemented and tested
- [ ] Orphaned record cleanup procedures established

### Neo4j Integration
- [ ] Neo4j schema constraints and indexes created
- [ ] Graph migration framework implemented
- [ ] CVE and security data structures established
- [ ] Agent relationship modeling completed

### Performance Optimization
- [ ] SQLite performance tuning applied (WAL, cache, etc.)
- [ ] Query optimization indexes created
- [ ] Performance monitoring scripts deployed
- [ ] Fragmentation monitoring established

### Monitoring and Maintenance
- [ ] Database performance logging active
- [ ] Slow query identification automated
- [ ] Growth trend monitoring implemented
- [ ] Maintenance schedules established

## Troubleshooting Migration Issues

### Schema Migration Failures
```bash
# Check migration status
sqlite3 .swarm/memory.db "SELECT * FROM schema_migrations ORDER BY version;"

# Rollback failed migration
cp .swarm/memory.db.backup.[timestamp] .swarm/memory.db

# Re-run specific migration
bash scripts/migrate-database.sh --file migrations/002_specific_migration.sql
```

### Performance Issues
```bash
# Analyze slow queries
sqlite3 .swarm/memory.db "EXPLAIN QUERY PLAN SELECT * FROM slow_table WHERE condition;"

# Rebuild indexes
sqlite3 .swarm/memory.db "REINDEX;"

# Vacuum database to reduce fragmentation
sqlite3 .swarm/memory.db "VACUUM;"
```

### Data Corruption Issues
```bash
# Check database integrity
sqlite3 .swarm/memory.db "PRAGMA integrity_check;"

# Recover from backup
cp .swarm/memory_original.db .swarm/memory.db

# Repair corrupt database (if possible)
sqlite3 .swarm/memory.db ".recover" > recovered_data.sql
```

## Next Steps
1. **Backup Procedures**: Implement [Backup and Recovery SOPs](../backup/01-backup-procedures.md)
2. **Monitoring Setup**: Configure [Monitoring and Alerting](../monitoring/01-monitoring-setup.md)
3. **Security Hardening**: Apply [Security Configuration Guidelines](../security/01-security-baseline.md)
4. **Production Deployment**: Use [Deployment Templates](../templates/greenfield-deployment.md)