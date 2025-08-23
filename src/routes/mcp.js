/**
 * MCP Integration API Routes
 * Provides endpoints for MCP service management and monitoring
 */

const express = require('express');
const router = express.Router();

module.exports = (mcpIntegration) => {
    // Get MCP integration status
    router.get('/status', async (req, res) => {
        try {
            const status = await mcpIntegration.getStatus();
            res.json({
                success: true,
                data: status
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    });

    // Get available MCP servers
    router.get('/servers', async (req, res) => {
        try {
            const availableServers = mcpIntegration.getAvailableServers();
            const pendingServers = mcpIntegration.getPendingServers();
            
            res.json({
                success: true,
                data: {
                    available: availableServers,
                    pending: pendingServers,
                    total: availableServers.length + pendingServers.length
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    });

    // Get server capabilities
    router.get('/servers/:serverName/capabilities', async (req, res) => {
        try {
            const { serverName } = req.params;
            const capabilities = mcpIntegration.getServerCapabilities(serverName);
            
            if (capabilities.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Server not found or has no capabilities'
                });
            }
            
            res.json({
                success: true,
                data: {
                    server: serverName,
                    capabilities: capabilities,
                    available: mcpIntegration.isServerAvailable(serverName)
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    });

    // Call MCP service
    router.post('/servers/:serverName/call', async (req, res) => {
        try {
            const { serverName } = req.params;
            const { operation, data } = req.body;

            if (!operation) {
                return res.status(400).json({
                    success: false,
                    error: 'Operation is required'
                });
            }

            const result = await mcpIntegration.callMCPService(serverName, operation, data);
            
            res.json({
                success: true,
                data: result
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    });

    // Perform health check
    router.post('/health-check', async (req, res) => {
        try {
            await mcpIntegration.performHealthCheck();
            const status = await mcpIntegration.getStatus();
            
            res.json({
                success: true,
                message: 'Health check completed',
                data: status
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    });

    return router;
};