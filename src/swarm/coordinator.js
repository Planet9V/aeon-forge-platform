/**
 * Swarm Coordinator - Multi-agent coordination and topology management
 */

class SwarmCoordinator {
    constructor(database, socketIO) {
        this.database = database;
        this.io = socketIO;
        this.topology = null;
        this.agents = new Map();
        this.connections = new Map();
        this.isInitialized = false;
    }

    async initialize(config) {
        this.config = config;
        this.topology = config.topology || 'mesh';
        
        console.log(`🐝 Initializing swarm with ${this.topology} topology`);
        
        await this.setupTopology();
        this.isInitialized = true;
    }

    async setupTopology() {
        const topologyData = {
            type: this.topology,
            maxAgents: this.config.maxAgents,
            strategy: this.config.strategy,
            created_at: new Date().toISOString()
        };
        
        await this.database.runQuery(`
            INSERT INTO swarm_topology (node_id, node_type, connections, position) 
            VALUES (?, ?, ?, ?)
        `, ['coordinator', 'master', JSON.stringify([]), JSON.stringify({ x: 0, y: 0 })]);
    }

    async registerAgent(agentData) {
        this.agents.set(agentData.id, {
            ...agentData,
            connections: [],
            position: this.calculatePosition(agentData.id)
        });
        
        await this.updateTopology();
        this.broadcastTopologyUpdate();
    }

    async unregisterAgent(agentId) {
        this.agents.delete(agentId);
        await this.updateTopology();
        this.broadcastTopologyUpdate();
    }

    calculatePosition(agentId) {
        // Simple grid layout for visualization
        const index = this.agents.size;
        const gridSize = Math.ceil(Math.sqrt(this.config.maxAgents));
        
        return {
            x: (index % gridSize) * 100,
            y: Math.floor(index / gridSize) * 100
        };
    }

    async updateTopology() {
        const connections = this.generateConnections();
        
        for (const [agentId, agent] of this.agents) {
            await this.database.runQuery(`
                INSERT OR REPLACE INTO swarm_topology (node_id, node_type, connections, position) 
                VALUES (?, ?, ?, ?)
            `, [agentId, agent.type, JSON.stringify(connections[agentId] || []), JSON.stringify(agent.position)]);
        }
    }

    generateConnections() {
        const connections = {};
        const agentIds = Array.from(this.agents.keys());
        
        switch (this.topology) {
            case 'mesh':
                // Full mesh - every agent connected to every other agent
                for (const agentId of agentIds) {
                    connections[agentId] = agentIds.filter(id => id !== agentId);
                }
                break;
                
            case 'hierarchical':
                // Tree structure with coordinator at root
                for (let i = 0; i < agentIds.length; i++) {
                    const agentId = agentIds[i];
                    connections[agentId] = [];
                    
                    if (i === 0) {
                        // Root connects to first level
                        connections[agentId] = agentIds.slice(1, Math.min(4, agentIds.length));
                    } else {
                        // Connect to parent and siblings
                        const parentIndex = Math.floor((i - 1) / 3);
                        if (parentIndex >= 0) {
                            connections[agentId].push(agentIds[parentIndex]);
                        }
                    }
                }
                break;
                
            case 'ring':
                // Ring topology - each agent connected to next and previous
                for (let i = 0; i < agentIds.length; i++) {
                    const agentId = agentIds[i];
                    const nextId = agentIds[(i + 1) % agentIds.length];
                    const prevId = agentIds[(i - 1 + agentIds.length) % agentIds.length];
                    connections[agentId] = [nextId, prevId];
                }
                break;
                
            default:
                // Default to mesh
                for (const agentId of agentIds) {
                    connections[agentId] = agentIds.filter(id => id !== agentId);
                }
        }
        
        return connections;
    }

    broadcastTopologyUpdate() {
        if (this.io) {
            this.io.emit('swarm:topology-update', {
                topology: this.topology,
                agents: Array.from(this.agents.values()),
                timestamp: new Date().toISOString()
            });
        }
    }

    async isHealthy() {
        return this.isInitialized;
    }

    async stop() {
        console.log('🛑 Stopping Swarm Coordinator...');
        this.agents.clear();
        this.connections.clear();
        this.isInitialized = false;
    }
}

module.exports = SwarmCoordinator;