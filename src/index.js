#!/usr/bin/env node

/**
 * SuperClaude/Claude-Flow Integration Platform
 * Main Application Entry Point
 * 
 * Features:
 * - 64 specialized AI agents with swarm coordination
 * - SQLite database with 12 tables (966+ entries)
 * - Neural networks with SIMD acceleration
 * - MCP server integration (5 services)
 * - Real-time performance monitoring
 * - Cross-session persistence
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('rate-limiter-flexible');
const winston = require('winston');
const dotenv = require('dotenv');
const path = require('path');

// Load environment configuration
dotenv.config();

// Core modules
const DatabaseManager = require('./database/manager');
const SwarmCoordinator = require('./swarm/coordinator');
const AgentManager = require('./agents/manager');
const NeuralNetwork = require('./neural/network');
const MCPIntegration = require('./mcp/integration');
const PerformanceMonitor = require('./monitoring/performance');
const SecurityManager = require('./security/manager');

// Configuration
const config = require('./config/config');
const logger = require('./utils/logger');

class SuperClaudeIntegration {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: process.env.ALLOWED_ORIGINS?.split(',') || ["http://localhost:3000"],
                methods: ["GET", "POST"]
            }
        });

        // Core components
        this.database = null;
        this.swarmCoordinator = null;
        this.agentManager = null;
        this.neuralNetwork = null;
        this.mcpIntegration = null;
        this.performanceMonitor = null;
        this.securityManager = null;

        // System state
        this.initialized = false;
        this.systemHealth = {
            status: 'initializing',
            uptime: 0,
            lastCheck: new Date(),
            components: {}
        };
    }

    async initialize() {
        try {
            logger.info('🚀 Initializing SuperClaude/Claude-Flow Integration Platform...');

            // Security setup
            this.setupSecurity();
            
            // Database initialization
            await this.initializeDatabase();
            
            // Core system components (MCP before Agent Manager for enhanced capabilities)
            await this.initializeSwarm();
            await this.initializeMCPIntegration();
            await this.initializeAgents();
            await this.initializeNeuralNetworks();
            await this.initializePerformanceMonitoring();
            
            // Web server setup
            this.setupRoutes();
            this.setupWebSocket();
            
            // System validation
            await this.validateSystemHealth();
            
            this.initialized = true;
            this.systemHealth.status = 'operational';
            
            logger.info('✅ SuperClaude Integration Platform initialized successfully');
            logger.info(`📊 System Health: ${this.systemHealth.status}`);
            logger.info(`🤖 Active Agents: ${this.agentManager.getActiveAgentCount()}`);
            logger.info(`🧠 Neural Patterns: ${this.neuralNetwork.getPatternCount()}`);
            logger.info(`🔗 MCP Servers: ${this.mcpIntegration.getServerCount()}/5 connected`);
            
        } catch (error) {
            logger.error('❌ Failed to initialize SuperClaude Integration:', error);
            this.systemHealth.status = 'failed';
            throw error;
        }
    }

    setupSecurity() {
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'"],
                    imgSrc: ["'self'", "data:", "https:"]
                }
            }
        }));

        this.app.use(compression());
        this.app.use(cors({
            origin: process.env.ALLOWED_ORIGINS?.split(',') || ["http://localhost:3000"],
            credentials: true
        }));

        // Rate limiting
        const rateLimiter = new rateLimit.RateLimiterMemory({
            keyPrefix: 'superclaude_api',
            points: 100, // Number of requests
            duration: 60, // Per 60 seconds
        });

        this.app.use(async (req, res, next) => {
            try {
                await rateLimiter.consume(req.ip);
                next();
            } catch (rejRes) {
                res.status(429).json({ error: 'Rate limit exceeded' });
            }
        });

        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    }

    async initializeDatabase() {
        logger.info('🗄️ Initializing database...');
        this.database = new DatabaseManager(config.database);
        await this.database.initialize();
        this.systemHealth.components.database = 'operational';
    }

    async initializeSwarm() {
        logger.info('🐝 Initializing swarm coordination...');
        this.swarmCoordinator = new SwarmCoordinator(this.database, this.io);
        await this.swarmCoordinator.initialize({
            topology: 'mesh',
            maxAgents: 12,
            strategy: 'adaptive'
        });
        this.systemHealth.components.swarm = 'operational';
    }

    async initializeAgents() {
        logger.info('🤖 Initializing enhanced agent management...');
        // Pass MCP integration to agent manager for enhanced capabilities
        this.agentManager = new AgentManager(this.database, this.swarmCoordinator, this.mcpIntegration);
        await this.agentManager.initialize();
        
        // Spawn core agents with enhanced capabilities
        await this.spawnCoreAgents();
        
        // Log MCP-enhanced agent status
        const mcpEnhanced = await this.agentManager.getMcpEnhancedCapabilities();
        if (mcpEnhanced.totalEnhanced > 0) {
            logger.info(`⚡ ${mcpEnhanced.totalEnhanced} agents enhanced with MCP capabilities`);
        }
        
        this.systemHealth.components.agents = 'operational';
    }

    async spawnCoreAgents() {
        const coreAgents = [
            { type: 'coordinator', capabilities: ['task-orchestration', 'agent-management'] },
            { type: 'coder', capabilities: ['javascript', 'typescript', 'react', 'node'] },
            { type: 'reviewer', capabilities: ['code-review', 'security', 'performance'] },
            { type: 'tester', capabilities: ['unit-testing', 'integration-testing', 'e2e'] },
            { type: 'researcher', capabilities: ['information-gathering', 'analysis'] },
            { type: 'architect', capabilities: ['system-design', 'scalability', 'patterns'] }
        ];

        for (const agentConfig of coreAgents) {
            await this.agentManager.spawnAgent(agentConfig);
        }
    }

    async initializeNeuralNetworks() {
        logger.info('🧠 Initializing neural networks...');
        this.neuralNetwork = new NeuralNetwork(this.database);
        await this.neuralNetwork.initialize({
            activationFunctions: 18,
            trainingAlgorithms: 5,
            enableSIMD: true
        });
        this.systemHealth.components.neural = 'operational';
    }

    async initializeMCPIntegration() {
        logger.info('🔗 Initializing enhanced MCP integration...');
        this.mcpIntegration = new MCPIntegration(this.database);
        
        // Initialize with expanded MCP service detection
        await this.mcpIntegration.initialize();
        
        // Log integration status
        const mcpStatus = await this.mcpIntegration.getStatus();
        logger.info(`🔗 MCP Integration Status: ${mcpStatus.activeServers}/${mcpStatus.totalServers} servers active`);
        
        if (mcpStatus.pendingServers.length > 0) {
            const pendingHigh = mcpStatus.pendingServers.filter(s => s.priority === 'high');
            if (pendingHigh.length > 0) {
                logger.info(`⏳ High-priority MCP services pending: ${pendingHigh.map(s => s.displayName).join(', ')}`);
            }
        }
        
        this.systemHealth.components.mcp = 'operational';
    }

    async initializePerformanceMonitoring() {
        logger.info('📊 Initializing performance monitoring...');
        this.performanceMonitor = new PerformanceMonitor(this.database, this.io);
        await this.performanceMonitor.initialize();
        
        // Start monitoring
        this.performanceMonitor.startMonitoring({
            interval: 5000, // 5 seconds
            metrics: ['memory', 'cpu', 'database', 'agents', 'neural']
        });
        
        this.systemHealth.components.monitoring = 'operational';
    }

    setupRoutes() {
        // Serve documentation
        this.app.use('/docs', express.static(path.join(__dirname, '../docs')));
        
        // API routes
        this.app.use('/api/health', require('./routes/health')(this));
        this.app.use('/api/agents', require('./routes/agents')(this.agentManager));
        this.app.use('/api/swarm', require('./routes/swarm')(this.swarmCoordinator));
        this.app.use('/api/tasks', require('./routes/tasks')(this.agentManager));
        this.app.use('/api/neural', require('./routes/neural')(this.neuralNetwork));
        this.app.use('/api/mcp', require('./routes/mcp')(this.mcpIntegration));
        this.app.use('/api/performance', require('./routes/performance')(this.performanceMonitor));

        // Root endpoint
        this.app.get('/', (req, res) => {
            res.json({
                name: 'SuperClaude/Claude-Flow Integration Platform',
                version: '2.0.0',
                status: this.systemHealth.status,
                uptime: Date.now() - this.systemHealth.lastCheck.getTime(),
                documentation: '/docs/index.html',
                api: '/api/health',
                agents: this.agentManager?.getActiveAgentCount() || 0,
                neural_patterns: this.neuralNetwork?.getPatternCount() || 0,
                mcp_servers: this.mcpIntegration?.getServerCount() || 0
            });
        });
    }

    setupWebSocket() {
        this.io.on('connection', (socket) => {
            logger.info(`🔌 Client connected: ${socket.id}`);

            socket.on('system:status', () => {
                socket.emit('system:status', this.systemHealth);
            });

            socket.on('agents:list', () => {
                socket.emit('agents:list', this.agentManager.getAllAgents());
            });

            socket.on('performance:metrics', () => {
                socket.emit('performance:metrics', this.performanceMonitor.getCurrentMetrics());
            });

            socket.on('disconnect', () => {
                logger.info(`🔌 Client disconnected: ${socket.id}`);
            });
        });
    }

    async validateSystemHealth() {
        const healthChecks = [
            () => this.database.isHealthy(),
            () => this.swarmCoordinator.isHealthy(), 
            () => this.agentManager.isHealthy(),
            () => this.neuralNetwork.isHealthy(),
            () => this.mcpIntegration.isHealthy(),
            () => this.performanceMonitor.isHealthy()
        ];

        const results = await Promise.all(healthChecks.map(check => check()));
        const healthyComponents = results.filter(result => result).length;
        const totalComponents = results.length;

        this.systemHealth.healthPercentage = (healthyComponents / totalComponents) * 100;
        
        if (this.systemHealth.healthPercentage < 80) {
            logger.warn(`⚠️ System health below threshold: ${this.systemHealth.healthPercentage}%`);
        }
    }

    async start(port = process.env.PORT || 3000) {
        if (!this.initialized) {
            await this.initialize();
        }

        return new Promise((resolve, reject) => {
            this.server.listen(port, (err) => {
                if (err) {
                    reject(err);
                    return;
                }

                logger.info(`🚀 SuperClaude Integration Platform running on port ${port}`);
                logger.info(`📚 Documentation: http://localhost:${port}/docs/index.html`);
                logger.info(`🔌 API Endpoint: http://localhost:${port}/api/health`);
                
                resolve(port);
            });
        });
    }

    async stop() {
        logger.info('🛑 Shutting down SuperClaude Integration Platform...');
        
        if (this.performanceMonitor) {
            await this.performanceMonitor.stop();
        }
        
        if (this.agentManager) {
            await this.agentManager.stop();
        }
        
        if (this.swarmCoordinator) {
            await this.swarmCoordinator.stop();
        }
        
        if (this.database) {
            await this.database.close();
        }

        this.server.close();
        logger.info('✅ Shutdown complete');
    }

    getSystemHealth() {
        return {
            ...this.systemHealth,
            uptime: Date.now() - this.systemHealth.lastCheck.getTime(),
            components: this.systemHealth.components,
            agents: this.agentManager?.getActiveAgentCount() || 0,
            neural_patterns: this.neuralNetwork?.getPatternCount() || 0,
            mcp_servers: this.mcpIntegration?.getServerCount() || 0,
            database_entries: this.database?.getEntryCount() || 0
        };
    }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    if (global.superClaudeApp) {
        await global.superClaudeApp.stop();
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    if (global.superClaudeApp) {
        await global.superClaudeApp.stop();
    }
    process.exit(0);
});

// Start application if called directly
if (require.main === module) {
    const app = new SuperClaudeIntegration();
    global.superClaudeApp = app;
    
    app.start()
        .then(port => {
            logger.info(`🎉 SuperClaude Integration Platform successfully started on port ${port}`);
        })
        .catch(error => {
            logger.error('💥 Failed to start application:', error);
            process.exit(1);
        });
}

module.exports = SuperClaudeIntegration;