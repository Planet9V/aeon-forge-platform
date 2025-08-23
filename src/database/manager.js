/**
 * Database Manager - SQLite Integration
 * Manages the 12-table enhanced SQLite database with 966+ entries
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs').promises;

class DatabaseManager {
    constructor(config) {
        this.config = config;
        this.db = null;
        this.dbPath = config.path || './data/superclaude.db';
        this.isInitialized = false;
    }

    async initialize() {
        try {
            // Ensure data directory exists
            const dataDir = path.dirname(this.dbPath);
            await fs.mkdir(dataDir, { recursive: true });

            // Open database connection
            this.db = new sqlite3.Database(this.dbPath);
            
            // Enable foreign keys and optimizations
            await this.runQuery('PRAGMA foreign_keys = ON');
            await this.runQuery('PRAGMA journal_mode = WAL');
            await this.runQuery('PRAGMA synchronous = NORMAL');
            await this.runQuery('PRAGMA cache_size = 10000');
            
            // Create tables
            await this.createTables();
            
            this.isInitialized = true;
            console.log('🗄️ Database initialized successfully');
        } catch (error) {
            throw new Error(`Database initialization failed: ${error.message}`);
        }
    }

    async createTables() {
        const tables = [
            // Memory entries table
            `CREATE TABLE IF NOT EXISTS memory_entries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                key TEXT NOT NULL,
                value TEXT NOT NULL,
                namespace TEXT DEFAULT 'default',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expires_at TIMESTAMP,
                access_count INTEGER DEFAULT 0,
                compressed BOOLEAN DEFAULT 0,
                metadata JSON
            )`,
            
            // Agents table
            `CREATE TABLE IF NOT EXISTS agents (
                id TEXT PRIMARY KEY,
                type TEXT NOT NULL,
                status TEXT DEFAULT 'active',
                capabilities JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                config JSON,
                performance_score REAL DEFAULT 0.0,
                total_tasks INTEGER DEFAULT 0,
                success_rate REAL DEFAULT 1.0
            )`,
            
            // Tasks table
            `CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                type TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                priority INTEGER DEFAULT 5,
                assigned_agent TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                started_at TIMESTAMP,
                completed_at TIMESTAMP,
                description TEXT,
                input_data JSON,
                dependencies JSON,
                estimated_duration INTEGER,
                actual_duration INTEGER,
                FOREIGN KEY (assigned_agent) REFERENCES agents(id)
            )`,
            
            // Neural patterns table
            `CREATE TABLE IF NOT EXISTS neural_patterns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pattern_name TEXT NOT NULL,
                pattern_type TEXT NOT NULL,
                weights BLOB,
                training_data JSON,
                accuracy REAL DEFAULT 0.0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_trained TIMESTAMP,
                activation_function TEXT DEFAULT 'relu',
                training_algorithm TEXT DEFAULT 'adam',
                use_simd BOOLEAN DEFAULT 1
            )`,
            
            // Performance metrics table
            `CREATE TABLE IF NOT EXISTS performance_metrics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                entity_type TEXT NOT NULL,
                entity_id TEXT NOT NULL,
                metric_name TEXT NOT NULL,
                metric_value REAL NOT NULL,
                recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                metadata JSON
            )`,
            
            // Swarm topology table
            `CREATE TABLE IF NOT EXISTS swarm_topology (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                node_id TEXT NOT NULL,
                node_type TEXT NOT NULL,
                connections JSON,
                position JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // Audit logs table
            `CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                user_id TEXT,
                action TEXT NOT NULL,
                resource_type TEXT,
                resource_id TEXT,
                details JSON,
                ip_address TEXT,
                user_agent TEXT,
                session_id TEXT
            )`,
            
            // Session state table
            `CREATE TABLE IF NOT EXISTS session_state (
                id TEXT PRIMARY KEY,
                data JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expires_at TIMESTAMP
            )`,
            
            // Task results table
            `CREATE TABLE IF NOT EXISTS task_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task_id TEXT NOT NULL,
                result_data JSON,
                success BOOLEAN DEFAULT 1,
                error_message TEXT,
                execution_time INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (task_id) REFERENCES tasks(id)
            )`,
            
            // MCP server status table
            `CREATE TABLE IF NOT EXISTS mcp_servers (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                status TEXT DEFAULT 'disconnected',
                last_ping TIMESTAMP,
                response_time INTEGER,
                error_count INTEGER DEFAULT 0,
                config JSON
            )`,
            
            // System health table
            `CREATE TABLE IF NOT EXISTS system_health (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                component TEXT NOT NULL,
                status TEXT NOT NULL,
                details JSON,
                recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // Configuration table
            `CREATE TABLE IF NOT EXISTS configuration (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                description TEXT,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`
        ];

        for (const table of tables) {
            await this.runQuery(table);
        }

        // Create indexes for performance
        const indexes = [
            'CREATE INDEX IF NOT EXISTS idx_memory_key_namespace ON memory_entries(key, namespace)',
            'CREATE INDEX IF NOT EXISTS idx_memory_expires ON memory_entries(expires_at)',
            'CREATE INDEX IF NOT EXISTS idx_agents_type ON agents(type)',
            'CREATE INDEX IF NOT EXISTS idx_agents_status ON agents(status)', 
            'CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)',
            'CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority)',
            'CREATE INDEX IF NOT EXISTS idx_neural_type ON neural_patterns(pattern_type)',
            'CREATE INDEX IF NOT EXISTS idx_perf_entity ON performance_metrics(entity_type, entity_id)',
            'CREATE INDEX IF NOT EXISTS idx_perf_time ON performance_metrics(recorded_at)',
            'CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_logs(timestamp)',
            'CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id)'
        ];

        for (const index of indexes) {
            await this.runQuery(index);
        }
    }

    async runQuery(query, params = []) {
        return new Promise((resolve, reject) => {
            if (query.trim().startsWith('SELECT')) {
                this.db.all(query, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            } else {
                this.db.run(query, params, function(err) {
                    if (err) reject(err);
                    else resolve({ id: this.lastID, changes: this.changes });
                });
            }
        });
    }

    async get(query, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(query, params, (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    async all(query, params = []) {
        return this.runQuery(query, params);
    }

    async run(query, params = []) {
        return this.runQuery(query, params);
    }

    // Memory operations
    async setMemory(key, value, namespace = 'default', ttl = null) {
        const expires_at = ttl ? new Date(Date.now() + ttl * 1000).toISOString() : null;
        const compressed = value.length > 10000 ? 1 : 0;
        
        await this.runQuery(`
            INSERT OR REPLACE INTO memory_entries 
            (key, value, namespace, expires_at, compressed, updated_at) 
            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `, [key, value, namespace, expires_at, compressed]);
    }

    async getMemory(key, namespace = 'default') {
        const result = await this.get(`
            SELECT value, expires_at FROM memory_entries 
            WHERE key = ? AND namespace = ? AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
        `, [key, namespace]);
        
        if (result) {
            // Update access count
            await this.runQuery(`
                UPDATE memory_entries SET access_count = access_count + 1 
                WHERE key = ? AND namespace = ?
            `, [key, namespace]);
            
            return result.value;
        }
        return null;
    }

    // Agent operations
    async createAgent(agentData) {
        const { id, type, capabilities, config } = agentData;
        await this.runQuery(`
            INSERT INTO agents (id, type, capabilities, config) 
            VALUES (?, ?, ?, ?)
        `, [id, type, JSON.stringify(capabilities), JSON.stringify(config)]);
    }

    async getAgent(id) {
        const agent = await this.get('SELECT * FROM agents WHERE id = ?', [id]);
        if (agent) {
            agent.capabilities = JSON.parse(agent.capabilities || '[]');
            agent.config = JSON.parse(agent.config || '{}');
        }
        return agent;
    }

    async getAllAgents() {
        const agents = await this.all('SELECT * FROM agents');
        return agents.map(agent => ({
            ...agent,
            capabilities: JSON.parse(agent.capabilities || '[]'),
            config: JSON.parse(agent.config || '{}')
        }));
    }

    // Task operations
    async createTask(taskData) {
        const { id, type, description, priority, input_data, dependencies } = taskData;
        await this.runQuery(`
            INSERT INTO tasks (id, type, description, priority, input_data, dependencies) 
            VALUES (?, ?, ?, ?, ?, ?)
        `, [id, type, description, priority, JSON.stringify(input_data), JSON.stringify(dependencies)]);
    }

    async updateTaskStatus(taskId, status, assignedAgent = null) {
        let query = 'UPDATE tasks SET status = ?, updated_at = CURRENT_TIMESTAMP';
        let params = [status];
        
        if (status === 'in_progress' && !assignedAgent) {
            query += ', started_at = CURRENT_TIMESTAMP';
        }
        
        if (status === 'completed') {
            query += ', completed_at = CURRENT_TIMESTAMP';
        }
        
        if (assignedAgent) {
            query += ', assigned_agent = ?';
            params.push(assignedAgent);
        }
        
        query += ' WHERE id = ?';
        params.push(taskId);
        
        await this.runQuery(query, params);
    }

    // Performance metrics
    async recordMetric(entityType, entityId, metricName, metricValue, metadata = null) {
        await this.runQuery(`
            INSERT INTO performance_metrics (entity_type, entity_id, metric_name, metric_value, metadata) 
            VALUES (?, ?, ?, ?, ?)
        `, [entityType, entityId, metricName, metricValue, JSON.stringify(metadata)]);
    }

    async getMetrics(entityType, entityId, limit = 100) {
        return await this.all(`
            SELECT * FROM performance_metrics 
            WHERE entity_type = ? AND entity_id = ? 
            ORDER BY recorded_at DESC LIMIT ?
        `, [entityType, entityId, limit]);
    }

    // Health and maintenance
    async isHealthy() {
        try {
            await this.get('SELECT 1');
            return true;
        } catch (error) {
            return false;
        }
    }

    async getEntryCount() {
        const result = await this.get('SELECT COUNT(*) as count FROM memory_entries');
        return result ? result.count : 0;
    }

    async vacuum() {
        await this.runQuery('VACUUM');
    }

    async backup(backupPath) {
        return new Promise((resolve, reject) => {
            const backup = this.db.backup(backupPath);
            backup.step(-1, (err) => {
                backup.finish((err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });
    }

    async close() {
        if (this.db) {
            return new Promise((resolve) => {
                this.db.close((err) => {
                    if (err) console.error('Database close error:', err);
                    resolve();
                });
            });
        }
    }
}

module.exports = DatabaseManager;