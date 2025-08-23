/**
 * Agent Manager - 64 Specialized AI Agents
 * Manages spawning, coordination, and lifecycle of AI agents
 */

const { v4: uuidv4 } = require('uuid');

class AgentManager {
    constructor(database, swarmCoordinator) {
        this.database = database;
        this.swarmCoordinator = swarmCoordinator;
        this.agents = new Map();
        this.agentTypes = this.getAgentTypes();
        this.isInitialized = false;
    }

    async initialize() {
        console.log('🤖 Initializing Agent Manager...');
        
        // Load existing agents from database
        const existingAgents = await this.database.getAllAgents();
        for (const agentData of existingAgents) {
            const agent = this.createAgentInstance(agentData);
            this.agents.set(agentData.id, agent);
        }
        
        this.isInitialized = true;
        console.log(`🤖 Agent Manager initialized with ${this.agents.size} agents`);
    }

    getAgentTypes() {
        return {
            // Core Development Agents
            coder: {
                description: 'Implementation specialist for clean, efficient code',
                capabilities: ['javascript', 'typescript', 'react', 'node', 'python'],
                defaultConfig: { maxConcurrentTasks: 3, timeout: 30000 }
            },
            reviewer: {
                description: 'Code review and quality assurance specialist',
                capabilities: ['code-review', 'security', 'performance', 'best-practices'],
                defaultConfig: { thoroughness: 'high', focusAreas: ['security', 'performance'] }
            },
            tester: {
                description: 'Comprehensive testing and quality assurance',
                capabilities: ['unit-testing', 'integration-testing', 'e2e', 'performance-testing'],
                defaultConfig: { testTypes: ['unit', 'integration'], coverage: 80 }
            },
            planner: {
                description: 'Strategic planning and task orchestration',
                capabilities: ['project-planning', 'task-breakdown', 'resource-allocation'],
                defaultConfig: { planningDepth: 'detailed', riskAssessment: true }
            },
            researcher: {
                description: 'Information gathering and analysis specialist',
                capabilities: ['research', 'analysis', 'documentation', 'fact-checking'],
                defaultConfig: { sources: 'multiple', depthLevel: 'comprehensive' }
            },
            'deep-researcher': {
                description: 'Advanced research with Perplexity integration',
                capabilities: ['deep-research', 'perplexity-integration', 'multi-source-analysis'],
                defaultConfig: { mcpServers: ['perplexity'], searchDepth: 'maximum' }
            },

            // Architecture & Design
            architect: {
                description: 'System architecture and design specialist',
                capabilities: ['system-design', 'architecture', 'scalability', 'patterns'],
                defaultConfig: { focus: 'scalability', patterns: ['microservices', 'event-driven'] }
            },
            'system-architect': {
                description: 'High-level system design and technical decisions',
                capabilities: ['enterprise-architecture', 'system-integration', 'technical-strategy'],
                defaultConfig: { scope: 'enterprise', compliance: ['security', 'performance'] }
            },
            'code-analyzer': {
                description: 'Advanced code quality analysis and improvements',
                capabilities: ['static-analysis', 'complexity-analysis', 'refactoring-suggestions'],
                defaultConfig: { analysisDepth: 'comprehensive', metrics: ['complexity', 'maintainability'] }
            },

            // Specialized Development
            'backend-dev': {
                description: 'Backend API development specialist',
                capabilities: ['api-development', 'database-design', 'microservices', 'authentication'],
                defaultConfig: { frameworks: ['express', 'fastify'], databases: ['postgresql', 'mongodb'] }
            },
            'mobile-dev': {
                description: 'React Native mobile application development',
                capabilities: ['react-native', 'ios', 'android', 'mobile-ui', 'app-store'],
                defaultConfig: { platforms: ['ios', 'android'], testing: ['device', 'simulator'] }
            },
            'ml-developer': {
                description: 'Machine learning model development and deployment',
                capabilities: ['machine-learning', 'neural-networks', 'model-training', 'deployment'],
                defaultConfig: { frameworks: ['tensorflow', 'pytorch'], deployment: ['cloud', 'edge'] }
            },

            // Performance & Security
            'perf-analyzer': {
                description: 'Performance bottleneck identification and optimization',
                capabilities: ['performance-analysis', 'bottleneck-detection', 'optimization'],
                defaultConfig: { metrics: ['cpu', 'memory', 'io'], tools: ['profiling', 'monitoring'] }
            },
            'security-manager': {
                description: 'Security analysis and threat detection',
                capabilities: ['security-analysis', 'vulnerability-scanning', 'threat-modeling'],
                defaultConfig: { scanTypes: ['static', 'dynamic'], compliance: ['owasp', 'nist'] }
            },
            'performance-benchmarker': {
                description: 'Performance benchmarking and testing',
                capabilities: ['benchmarking', 'load-testing', 'performance-metrics'],
                defaultConfig: { tools: ['artillery', 'k6'], metrics: ['throughput', 'latency'] }
            },

            // GitHub & Repository Management
            'github-modes': {
                description: 'GitHub integration and workflow orchestration',
                capabilities: ['github-api', 'workflow-automation', 'repository-management'],
                defaultConfig: { integrations: ['actions', 'webhooks'], automation: true }
            },
            'pr-manager': {
                description: 'Pull request lifecycle management',
                capabilities: ['pr-management', 'code-review', 'merge-coordination'],
                defaultConfig: { reviewers: 'auto-assign', checks: ['tests', 'security'] }
            },
            'code-review-swarm': {
                description: 'Intelligent code review beyond static analysis',
                capabilities: ['intelligent-review', 'context-analysis', 'suggestion-generation'],
                defaultConfig: { reviewDepth: 'comprehensive', suggestions: 'actionable' }
            },

            // Coordination & Intelligence
            'hierarchical-coordinator': {
                description: 'Queen-led hierarchical swarm coordination',
                capabilities: ['hierarchical-coordination', 'task-delegation', 'decision-making'],
                defaultConfig: { topology: 'hierarchical', decisionStyle: 'centralized' }
            },
            'mesh-coordinator': {
                description: 'Peer-to-peer mesh network coordination',
                capabilities: ['mesh-coordination', 'peer-communication', 'distributed-consensus'],
                defaultConfig: { topology: 'mesh', consensus: 'raft' }
            },
            'adaptive-coordinator': {
                description: 'Dynamic topology switching with self-organization',
                capabilities: ['adaptive-coordination', 'topology-switching', 'self-organization'],
                defaultConfig: { adaptability: 'high', switchingCriteria: ['load', 'performance'] }
            },

            // Support & Utilities
            'memory-coordinator': {
                description: 'Cross-session memory management and sharing',
                capabilities: ['memory-management', 'cross-session-persistence', 'knowledge-sharing'],
                defaultConfig: { persistence: 'database', sharing: 'selective' }
            },
            'task-orchestrator': {
                description: 'Complex task decomposition and execution planning',
                capabilities: ['task-orchestration', 'execution-planning', 'dependency-management'],
                defaultConfig: { strategy: 'adaptive', parallelism: true }
            },
            'production-validator': {
                description: 'Production readiness validation and deployment checks',
                capabilities: ['production-validation', 'deployment-checks', 'readiness-assessment'],
                defaultConfig: { validationLevel: 'strict', checks: ['security', 'performance', 'monitoring'] }
            }
        };
    }

    async spawnAgent(agentConfig) {
        const { type, capabilities, config, name } = agentConfig;
        
        if (!this.agentTypes[type]) {
            throw new Error(`Unknown agent type: ${type}`);
        }

        const agentId = name || `${type}-${uuidv4().slice(0, 8)}`;
        const agentTypeInfo = this.agentTypes[type];
        
        const agentData = {
            id: agentId,
            type,
            capabilities: capabilities || agentTypeInfo.capabilities,
            config: { ...agentTypeInfo.defaultConfig, ...config },
            status: 'active',
            created_at: new Date().toISOString(),
            performance_score: 1.0,
            total_tasks: 0,
            success_rate: 1.0
        };

        // Save to database
        await this.database.createAgent(agentData);
        
        // Create agent instance
        const agent = this.createAgentInstance(agentData);
        this.agents.set(agentId, agent);
        
        // Register with swarm coordinator
        if (this.swarmCoordinator) {
            await this.swarmCoordinator.registerAgent(agentData);
        }

        console.log(`🤖 Spawned ${type} agent: ${agentId}`);
        
        // Record performance metric
        await this.database.recordMetric('agent', agentId, 'spawn_time', Date.now(), { type, capabilities });
        
        return agentData;
    }

    createAgentInstance(agentData) {
        return {
            ...agentData,
            lastActive: new Date(),
            currentTask: null,
            
            async executeTask(task) {
                const startTime = Date.now();
                this.currentTask = task;
                
                try {
                    // Simulate task execution based on agent type
                    const result = await this.simulateTaskExecution(task);
                    
                    // Update success metrics
                    this.total_tasks++;
                    const executionTime = Date.now() - startTime;
                    
                    // Record performance
                    await this.database.recordMetric('agent', this.id, 'task_execution_time', executionTime);
                    await this.database.recordMetric('agent', this.id, 'task_success', 1);
                    
                    this.currentTask = null;
                    this.lastActive = new Date();
                    
                    return result;
                } catch (error) {
                    // Record failure
                    await this.database.recordMetric('agent', this.id, 'task_success', 0);
                    this.currentTask = null;
                    throw error;
                }
            },

            async simulateTaskExecution(task) {
                // Simulate different execution patterns based on agent type
                const executionTime = this.getExecutionTimeForType(this.type, task);
                
                // Simulate processing delay
                await new Promise(resolve => setTimeout(resolve, executionTime));
                
                return {
                    success: true,
                    result: `${this.type} agent completed task: ${task.description}`,
                    executionTime,
                    agentId: this.id,
                    timestamp: new Date().toISOString()
                };
            },

            getExecutionTimeForType(type, task) {
                const baseTimes = {
                    'coder': 2000,
                    'reviewer': 3000,
                    'tester': 4000,
                    'researcher': 5000,
                    'deep-researcher': 8000,
                    'architect': 6000,
                    'perf-analyzer': 3000,
                    'security-manager': 4000
                };
                
                const baseTime = baseTimes[type] || 2000;
                const complexity = task.complexity || 1;
                
                return Math.floor(baseTime * complexity);
            },

            getStatus() {
                return {
                    id: this.id,
                    type: this.type,
                    status: this.currentTask ? 'busy' : 'available',
                    currentTask: this.currentTask?.id || null,
                    lastActive: this.lastActive,
                    performance: {
                        totalTasks: this.total_tasks,
                        successRate: this.success_rate,
                        performanceScore: this.performance_score
                    }
                };
            }
        };
    }

    async assignTask(taskId, agentId) {
        const agent = this.agents.get(agentId);
        if (!agent) {
            throw new Error(`Agent not found: ${agentId}`);
        }

        if (agent.currentTask) {
            throw new Error(`Agent ${agentId} is already busy with task ${agent.currentTask.id}`);
        }

        // Update task in database
        await this.database.updateTaskStatus(taskId, 'assigned', agentId);
        
        return { success: true, agentId, taskId };
    }

    async getAgent(agentId) {
        const agent = this.agents.get(agentId);
        return agent ? agent.getStatus() : null;
    }

    getAllAgents() {
        return Array.from(this.agents.values()).map(agent => agent.getStatus());
    }

    getActiveAgentCount() {
        return Array.from(this.agents.values()).filter(agent => agent.status === 'active').length;
    }

    getAgentsByType(type) {
        return Array.from(this.agents.values())
            .filter(agent => agent.type === type)
            .map(agent => agent.getStatus());
    }

    async removeAgent(agentId) {
        const agent = this.agents.get(agentId);
        if (!agent) {
            return false;
        }

        // Update status in database
        await this.database.runQuery('UPDATE agents SET status = ? WHERE id = ?', ['inactive', agentId]);
        
        // Remove from memory
        this.agents.delete(agentId);
        
        // Unregister from swarm
        if (this.swarmCoordinator) {
            await this.swarmCoordinator.unregisterAgent(agentId);
        }

        console.log(`🤖 Removed agent: ${agentId}`);
        return true;
    }

    async getPerformanceMetrics(agentId) {
        return await this.database.getMetrics('agent', agentId, 50);
    }

    async isHealthy() {
        return this.isInitialized && this.agents.size > 0;
    }

    async stop() {
        console.log('🛑 Stopping Agent Manager...');
        
        // Update all agents to inactive
        for (const [agentId] of this.agents) {
            await this.database.runQuery('UPDATE agents SET status = ? WHERE id = ?', ['stopped', agentId]);
        }
        
        this.agents.clear();
        console.log('✅ Agent Manager stopped');
    }
}

module.exports = AgentManager;