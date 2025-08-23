# Troubleshooting Runbooks SOP

## Overview
Comprehensive troubleshooting procedures for common issues in the SuperClaude/Claude-Flow integration platform, organized by category with step-by-step resolution guides.

## Issue Classification System
```
Issue Severity Levels
├── CRITICAL (P0): System down, data loss, security breach
├── HIGH (P1): Major functionality broken, performance severely degraded
├── MEDIUM (P2): Feature partially broken, moderate performance impact
├── LOW (P3): Minor issues, cosmetic problems
└── INFO: Questions, enhancement requests, documentation updates
```

## Phase 1: Installation and Setup Issues

### Issue: Claude-Flow Installation Fails
**Symptoms:**
- `npm install claude-flow@alpha` fails with dependency errors
- Package not found errors
- Permission denied during installation

**Diagnosis Steps:**
```bash
# Check Node.js version
node --version
# Should be v18.0.0 or higher

# Check npm version and configuration
npm --version
npm config list

# Check network connectivity
ping registry.npmjs.org

# Check disk space
df -h

# Check permissions
ls -la node_modules 2>/dev/null || echo "No node_modules directory"
```

**Resolution Steps:**
```bash
# Step 1: Clear npm cache
npm cache clean --force

# Step 2: Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Step 3: Update npm to latest version
npm install -g npm@latest

# Step 4: Install with verbose logging
npm install claude-flow@alpha --verbose

# Step 5: If permission issues, fix npm permissions
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH

# Step 6: Retry installation
npm install claude-flow@alpha
```

**Verification:**
```bash
npx claude-flow --version
# Should output: claude-flow v2.0.0-alpha.91 or later
```

### Issue: MCP Server Registration Fails
**Symptoms:**
- `claude mcp add claude-flow` command fails
- MCP server not appearing in Claude Code
- Connection timeout errors

**Diagnosis Steps:**
```bash
# Check Claude CLI installation
which claude

# Check MCP server list
claude mcp list

# Test direct MCP server startup
npx claude-flow@alpha mcp start

# Check port availability
netstat -tulpn | grep :8080
```

**Resolution Steps:**
```bash
# Step 1: Ensure Claude CLI is updated
# Download latest Claude CLI from official source

# Step 2: Remove existing MCP server entry
claude mcp remove claude-flow

# Step 3: Re-add MCP server with full path
claude mcp add claude-flow "$(which npx)" claude-flow@alpha mcp start

# Step 4: Restart Claude Code application

# Step 5: Verify MCP server registration
claude mcp list | grep claude-flow
```

**Prevention:**
- Keep Claude CLI updated to latest version
- Ensure stable network connection during registration
- Use absolute paths for MCP server commands

### Issue: Database Initialization Fails
**Symptoms:**
- `.swarm/memory.db` not created
- SQLite errors during initialization
- Permission denied on database operations

**Diagnosis Steps:**
```bash
# Check SQLite installation
sqlite3 --version

# Check directory permissions
ls -la .swarm/

# Check disk space
df -h .

# Test SQLite functionality
sqlite3 test.db "CREATE TABLE test (id INTEGER); DROP TABLE test;"
rm test.db
```

**Resolution Steps:**
```bash
# Step 1: Ensure .swarm directory exists with correct permissions
mkdir -p .swarm
chmod 755 .swarm

# Step 2: Initialize database manually
sqlite3 .swarm/memory.db << EOF
-- Create a simple test table
CREATE TABLE IF NOT EXISTS test_init (id INTEGER PRIMARY KEY);
INSERT INTO test_init (id) VALUES (1);
SELECT * FROM test_init;
DROP TABLE test_init;
EOF

# Step 3: Run Claude-Flow database initialization
npx claude-flow db init --database-path .swarm/memory.db --force

# Step 4: Verify database structure
sqlite3 .swarm/memory.db ".tables"
```

**Verification:**
```bash
# Check database file exists and is accessible
ls -la .swarm/memory.db

# Test database connectivity
sqlite3 .swarm/memory.db "PRAGMA integrity_check;"
```

## Phase 2: Agent and Swarm Issues

### Issue: No Agents Spawning
**Symptoms:**
- `npx claude-flow agent spawn` fails
- Swarm status shows 0 agents
- Agent commands timeout

**Diagnosis Steps:**
```bash
# Check swarm status
npx claude-flow swarm status

# Check system resources
free -h
ps aux | grep -i claude

# Check database connectivity
sqlite3 .swarm/memory.db "SELECT COUNT(*) FROM agents;"

# Check log files
tail -n 50 logs/monitoring.log
```

**Resolution Steps:**
```bash
# Step 1: Reset swarm completely
npx claude-flow swarm destroy --force

# Step 2: Clear any stale processes
pkill -f "claude-flow" || true

# Step 3: Reinitialize swarm with debug mode
npx claude-flow swarm init --topology mesh --max-agents 6 --debug

# Step 4: Spawn agents one by one with verbose output
npx claude-flow agent spawn researcher --verbose
npx claude-flow agent spawn coder --verbose

# Step 5: Check agent status after each spawn
npx claude-flow agent list
```

**Common Causes:**
- Insufficient system resources (memory < 4GB)
- Database lock issues
- Port conflicts
- Corrupted swarm state

**Escalation:** If agents still don't spawn after following steps, collect logs and system information for further analysis.

### Issue: Agents Become Unresponsive
**Symptoms:**
- Agent status shows as "active" but doesn't respond to tasks
- Task orchestration hangs indefinitely
- High CPU or memory usage by agent processes

**Diagnosis Steps:**
```bash
# Check agent status in detail
npx claude-flow agent list --verbose

# Check system resources
top -p $(pgrep -f "claude-flow")

# Check database locks
sqlite3 .swarm/memory.db "PRAGMA busy_timeout=1000; SELECT name FROM agents WHERE status='busy';"

# Check recent task history
npx claude-flow task status --recent
```

**Resolution Steps:**
```bash
# Step 1: Identify problematic agents
npx claude-flow agent metrics --all | jq '.[] | select(.responseTime > 10000)'

# Step 2: Gracefully restart unresponsive agents
for agent in $(npx claude-flow agent list --filter unresponsive --format names); do
    echo "Restarting agent: $agent"
    npx claude-flow agent restart --name "$agent" --graceful
done

# Step 3: If graceful restart fails, force restart
npx claude-flow agent restart --name problematic-agent --force

# Step 4: Clear any stuck tasks
npx claude-flow task cleanup --status stuck

# Step 5: Monitor recovery
watch -n 5 'npx claude-flow agent list'
```

**Prevention:**
- Regular agent health monitoring (automated via cron)
- Resource usage alerts
- Automatic agent restart policies

### Issue: Task Orchestration Failures
**Symptoms:**
- Tasks remain in "pending" status indefinitely
- Task orchestration returns errors
- Agent assignment failures

**Diagnosis Steps:**
```bash
# Check task queue status
npx claude-flow task status --all

# Check agent availability
npx claude-flow agent list --filter available

# Check database task records
sqlite3 .swarm/memory.db "SELECT id, status, assigned_agent_id, created_at FROM tasks ORDER BY created_at DESC LIMIT 10;"

# Check orchestration logs
grep -i "orchestrat" logs/*.log | tail -20
```

**Resolution Steps:**
```bash
# Step 1: Clear stuck tasks
npx claude-flow task cleanup --status pending --older-than 30m

# Step 2: Restart task orchestration service
npx claude-flow orchestration restart

# Step 3: Ensure adequate agent capacity
current_agents=$(npx claude-flow agent list --format json | jq '. | length')
if [ "$current_agents" -lt 3 ]; then
    npx claude-flow swarm scale --target-agents 6
fi

# Step 4: Test task orchestration with simple task
npx claude-flow task orchestrate "test task" --timeout 60

# Step 5: Monitor task progression
npx claude-flow task monitor --live
```

## Phase 3: Database Issues

### Issue: Database Corruption
**Symptoms:**
- SQLite integrity check fails
- Database queries return errors
- Application crashes on database access

**Diagnosis Steps:**
```bash
# Check database integrity
sqlite3 .swarm/memory.db "PRAGMA integrity_check;"

# Check database file
file .swarm/memory.db

# Check database size and permissions
ls -lh .swarm/memory.db

# Check available disk space
df -h .
```

**Resolution Steps:**
```bash
# Step 1: Create backup of current database
cp .swarm/memory.db .swarm/memory.db.corrupt.$(date +%s)

# Step 2: Attempt repair using SQLite recovery
sqlite3 .swarm/memory.db ".recover" > recovered_data.sql

# Step 3: Create new database and restore data
mv .swarm/memory.db .swarm/memory.db.old
sqlite3 .swarm/memory.db < recovered_data.sql

# Step 4: If repair fails, restore from latest backup
if [ -f "backups/daily/daily_backup_$(date +%Y%m%d)*.tar.gz" ]; then
    bash scripts/disaster-recovery.sh latest
else
    echo "No recent backup found. Reinitializing database..."
    bash scripts/startup-initialization.sh
fi

# Step 5: Verify database integrity
sqlite3 .swarm/memory.db "PRAGMA integrity_check;"
```

**Prevention:**
- Regular database backups (automated)
- Database integrity checks in monitoring
- WAL mode for better corruption resistance

### Issue: High Database Growth
**Symptoms:**
- Database file size growing rapidly (>100MB)
- Slow database queries
- High disk usage alerts

**Diagnosis Steps:**
```bash
# Check database size
ls -lh .swarm/memory.db

# Check table sizes
sqlite3 .swarm/memory.db << EOF
SELECT name, COUNT(*) as records 
FROM sqlite_master sm 
JOIN (
  SELECT 'agents' as name, COUNT(*) as cnt FROM agents UNION
  SELECT 'tasks', COUNT(*) FROM tasks UNION
  SELECT 'memory', COUNT(*) FROM memory UNION
  SELECT 'performance_metrics', COUNT(*) FROM performance_metrics UNION
  SELECT 'audit_log', COUNT(*) FROM audit_log UNION
  SELECT 'communications', COUNT(*) FROM communications
) t ON sm.name = t.name 
WHERE sm.type = 'table';
EOF

# Check for old records
sqlite3 .swarm/memory.db "SELECT COUNT(*) FROM audit_log WHERE timestamp < datetime('now', '-30 days');"
```

**Resolution Steps:**
```bash
# Step 1: Create backup before cleanup
bash scripts/backup-system.sh emergency

# Step 2: Clean old audit records
sqlite3 .swarm/memory.db "DELETE FROM audit_log WHERE timestamp < datetime('now', '-30 days');"

# Step 3: Clean old performance metrics
sqlite3 .swarm/memory.db "DELETE FROM performance_metrics WHERE timestamp < datetime('now', '-7 days');"

# Step 4: Clean completed tasks older than 30 days
sqlite3 .swarm/memory.db "DELETE FROM tasks WHERE status = 'completed' AND completed_at < datetime('now', '-30 days');"

# Step 5: Clean expired memory entries
sqlite3 .swarm/memory.db "DELETE FROM memory WHERE expires_at IS NOT NULL AND expires_at < datetime('now');"

# Step 6: Vacuum database to reclaim space
sqlite3 .swarm/memory.db "VACUUM;"

# Step 7: Check size reduction
ls -lh .swarm/memory.db
```

**Automation:**
Add to cron jobs:
```bash
# Database cleanup (weekly on Sunday at 3 AM)
0 3 * * 0 cd $CURRENT_DIR && bash scripts/database-cleanup.sh >> logs/maintenance_cron.log 2>&1
```

## Phase 4: Performance Issues

### Issue: Slow Response Times
**Symptoms:**
- API calls taking >5 seconds
- Agent response times >10 seconds
- UI freezing or slow loading

**Diagnosis Steps:**
```bash
# Check system resources
top -n 1
free -h
iostat 1 3

# Check database performance
time sqlite3 .swarm/memory.db "SELECT COUNT(*) FROM agents;"

# Check network latency
ping -c 5 localhost

# Check Claude-Flow performance
npx claude-flow benchmark run --suite performance
```

**Resolution Steps:**
```bash
# Step 1: Identify bottlenecks
npx claude-flow bottleneck analyze

# Step 2: Optimize database
sqlite3 .swarm/memory.db << EOF
PRAGMA optimize;
REINDEX;
ANALYZE;
EOF

# Step 3: Restart services to clear memory leaks
npx claude-flow swarm restart --graceful

# Step 4: Scale up resources if needed
npx claude-flow swarm scale --target-agents 8

# Step 5: Enable caching if not already enabled
npx claude-flow config set caching.enabled true
```

### Issue: High Memory Usage
**Symptoms:**
- System memory usage >90%
- Out of memory errors
- Process kills by OOM killer

**Diagnosis Steps:**
```bash
# Check memory usage by process
ps aux --sort=-%mem | head -10

# Check memory usage by Claude-Flow components
pmap -d $(pgrep -f "claude-flow") | tail -1

# Check for memory leaks
valgrind --tool=massif --detailed-freq=1 npx claude-flow agent spawn test-agent &
sleep 30
kill $!
```

**Resolution Steps:**
```bash
# Step 1: Clear caches
npx claude-flow cache clear --all

# Step 2: Reduce agent count temporarily
npx claude-flow swarm scale --target-agents 3

# Step 3: Restart agents to free memory
npx claude-flow agent restart --all --graceful

# Step 4: Configure memory limits
npx claude-flow config set memory.maxHeap 2048M
npx claude-flow config set memory.maxAgentMemory 512M

# Step 5: Enable memory monitoring
npx claude-flow monitor memory --alert-threshold 85%
```

## Phase 5: Network and Security Issues

### Issue: Network Connectivity Problems
**Symptoms:**
- Cannot connect to Neo4j database
- MCP server connection failures
- API timeouts

**Diagnosis Steps:**
```bash
# Test local connections
netstat -tulpn | grep -E ":(7474|7687|3000|8080)"

# Test database connectivity
docker exec neo4j_dev cypher-shell -u neo4j -p graphker2025! "RETURN 1"

# Check firewall status
sudo ufw status
sudo iptables -L -n

# Test network connectivity
ping -c 3 localhost
telnet localhost 7687
```

**Resolution Steps:**
```bash
# Step 1: Restart network services
sudo systemctl restart networking

# Step 2: Check and restart Docker containers
docker ps -a
docker restart neo4j_dev

# Step 3: Verify firewall rules
sudo ufw allow 7474/tcp
sudo ufw allow 7687/tcp
sudo ufw reload

# Step 4: Test connections
bash scripts/validate-environment.sh

# Step 5: Restart Claude-Flow services
npx claude-flow swarm restart
```

### Issue: Authentication Failures
**Symptoms:**
- API key validation fails
- Session timeouts
- Permission denied errors

**Diagnosis Steps:**
```bash
# Check API key configuration
bash scripts/api-key-manager.sh list

# Test API key validation
bash scripts/api-key-manager.sh validate YOUR_API_KEY

# Check session status
ls -la config/security/sessions/

# Check log files for auth errors
grep -i "auth\|permission\|denied" logs/security.log
```

**Resolution Steps:**
```bash
# Step 1: Generate new API key if needed
bash scripts/api-key-manager.sh generate "new-api-key" admin

# Step 2: Clear expired sessions
find config/security/sessions/ -name "*.json" -mtime +1 -delete

# Step 3: Restart authentication service
bash scripts/session-management.sh setup-roles

# Step 4: Test authentication
bash scripts/session-management.sh create-session test-user YOUR_API_KEY
```

## Emergency Procedures

### System Recovery Procedure
**When to Use:** Complete system failure, multiple critical components down

**Steps:**
```bash
# 1. Assess damage
bash scripts/system-health-check.sh --comprehensive

# 2. Stop all services
pkill -f "claude-flow"
docker stop neo4j_dev

# 3. Restore from backup
bash scripts/disaster-recovery.sh latest

# 4. Restart services
docker start neo4j_dev
bash scripts/startup-initialization.sh

# 5. Verify system functionality
bash scripts/validate-all-services.sh
```

### Data Recovery Procedure
**When to Use:** Database corruption, data loss

**Steps:**
```bash
# 1. Stop all database access
npx claude-flow swarm stop

# 2. Create backup of current state
cp .swarm/memory.db .swarm/memory.db.emergency.$(date +%s)

# 3. Restore from latest backup
bash scripts/disaster-recovery.sh full /path/to/latest/backup.tar.gz

# 4. Verify data integrity
sqlite3 .swarm/memory.db "PRAGMA integrity_check;"

# 5. Restart services
bash scripts/startup-initialization.sh
```

## Preventive Measures

### Automated Health Checks
```bash
#!/bin/bash
# Add to cron jobs - health check every 15 minutes
*/15 * * * * cd $PROJECT_DIR && bash scripts/health-check.sh --auto-fix
```

### Resource Monitoring
```bash
#!/bin/bash
# Memory usage alert
if [ $(free | grep Mem | awk '{print ($3/$2) * 100.0}' | cut -d'.' -f1) -gt 85 ]; then
    echo "High memory usage detected" | mail -s "Memory Alert" admin@example.com
    npx claude-flow agent scale-down --by 1
fi
```

### Backup Verification
```bash
#!/bin/bash
# Daily backup verification
if ! bash scripts/verify-backups.sh latest; then
    echo "Backup verification failed" | mail -s "Backup Alert" admin@example.com
fi
```

## Escalation Matrix

### Level 1 - Self-Service (0-2 hours)
- Follow runbook procedures
- Check documentation
- Review log files
- Attempt standard fixes

### Level 2 - Team Lead (2-4 hours)
- Complex troubleshooting
- System architecture issues
- Performance optimization
- Cross-component problems

### Level 3 - Expert Support (4+ hours)
- Deep system issues
- Data recovery
- Security incidents
- Critical bugs

### Emergency Contacts
- **System Administrator:** Available 24/7
- **Database Administrator:** Business hours
- **Security Team:** 24/7 for security incidents
- **Vendor Support:** Business hours

## Troubleshooting Checklist

### Before Starting Troubleshooting
- [ ] Document current system state
- [ ] Create backup if possible
- [ ] Identify affected components
- [ ] Determine business impact
- [ ] Set realistic timeline

### During Troubleshooting
- [ ] Follow runbook procedures step by step
- [ ] Document all changes made
- [ ] Test each fix individually
- [ ] Monitor system impact
- [ ] Escalate if timeline exceeded

### After Resolution
- [ ] Verify complete system functionality
- [ ] Update documentation
- [ ] Implement preventive measures
- [ ] Conduct post-incident review
- [ ] Share lessons learned

## Common Log File Locations
```
logs/monitoring.log          - System monitoring events
logs/security.log           - Security events and alerts
logs/backup.log             - Backup operations
logs/alerts.log             - Alert notifications
.claude-flow/metrics/       - Performance metrics
/var/log/syslog             - System messages
docker logs neo4j_dev       - Neo4j database logs
```

## Useful Commands Quick Reference
```bash
# System Status
npx claude-flow health check --comprehensive
npx claude-flow swarm status --verbose
bash scripts/validate-all-services.sh

# Performance Analysis
npx claude-flow benchmark run --suite standard
npx claude-flow bottleneck analyze
top -p $(pgrep -f "claude-flow")

# Database Operations
sqlite3 .swarm/memory.db "PRAGMA integrity_check;"
sqlite3 .swarm/memory.db ".tables"
bash scripts/database-cleanup.sh

# Backup and Recovery
bash scripts/backup-system.sh emergency
bash scripts/disaster-recovery.sh latest
bash scripts/verify-backups.sh recent

# Security Operations
bash scripts/api-key-manager.sh list
bash scripts/security-audit.sh audit
tail -f logs/security.log
```