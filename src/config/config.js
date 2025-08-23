/**
 * Configuration Management
 */

require('dotenv').config();

module.exports = {
    server: {
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
        env: process.env.NODE_ENV || 'development'
    },
    
    database: {
        path: process.env.DB_PATH || './data/superclaude.db',
        backupPath: process.env.DB_BACKUP_PATH || './backups',
        maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS) || 10
    },

    agents: {
        maxAgents: parseInt(process.env.MAX_AGENTS) || 12,
        timeout: parseInt(process.env.AGENT_TIMEOUT) || 30000,
        swarmTopology: process.env.SWARM_TOPOLOGY || 'mesh'
    },

    neural: {
        enabled: process.env.ENABLE_NEURAL === 'true',
        activationFunctions: parseInt(process.env.NEURAL_ACTIVATION_FUNCTIONS) || 18,
        trainingAlgorithms: parseInt(process.env.NEURAL_TRAINING_ALGORITHMS) || 5,
        enableSIMD: process.env.ENABLE_SIMD === 'true'
    },

    mcp: {
        servers: (process.env.MCP_SERVERS || '').split(',').filter(Boolean),
        timeout: parseInt(process.env.MCP_TIMEOUT) || 10000
    },

    performance: {
        monitoring: process.env.PERFORMANCE_MONITORING === 'true',
        interval: parseInt(process.env.PERFORMANCE_INTERVAL) || 5000,
        memoryLimit: process.env.MEMORY_LIMIT || '500MB',
        cpuLimit: parseInt(process.env.CPU_LIMIT) || 80
    },

    security: {
        enabled: process.env.ENABLE_SECURITY === 'true',
        jwtSecret: process.env.JWT_SECRET,
        sessionSecret: process.env.SESSION_SECRET,
        allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean)
    },

    logging: {
        level: process.env.LOG_LEVEL || 'info',
        file: process.env.LOG_FILE || './logs/superclaude.log',
        auditLog: process.env.ENABLE_AUDIT_LOG === 'true'
    }
};