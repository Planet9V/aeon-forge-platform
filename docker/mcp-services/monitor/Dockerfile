# MCP Monitor Service - Health Monitoring
FROM node:18-alpine

WORKDIR /app

# Create basic package.json
RUN echo '{"name": "@aeon-forge/mcp-monitor", "version": "1.0.0", "main": "server.js", "dependencies": {"express": "^4.18.2", "cors": "^2.8.5", "axios": "^1.5.0"}}' > package.json

# Install dependencies
RUN npm install

# Create monitoring server
RUN cat > server.js << 'EOF'
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3100;

app.use(cors());
app.use(express.json());

const services = [
    { name: 'codacity', url: 'http://codacity-mcp:3001/health' },
    { name: 'markitdown', url: 'http://markitdown-mcp:3002/health' },
    { name: 'imagesorcery', url: 'http://imagesorcery-mcp:3003/health' },
    { name: 'huggingface', url: 'http://huggingface-mcp:3004/health' },
    { name: 'firecrawl', url: 'http://firecrawl-mcp:3005/health' },
    { name: 'deepwiki', url: 'http://deepwiki-mcp:3006/health' },
    { name: 'notion', url: 'http://notion-mcp:3007/health' }
];

app.get('/health', (req, res) => {
    res.json({
        service: 'mcp-monitor',
        version: '1.0.0',
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});

app.get('/services', async (req, res) => {
    const results = [];
    
    for (const service of services) {
        try {
            const response = await axios.get(service.url, { timeout: 5000 });
            results.push({
                name: service.name,
                status: 'healthy',
                response_time: response.headers['x-response-time'] || 'unknown',
                data: response.data
            });
        } catch (error) {
            results.push({
                name: service.name,
                status: 'unhealthy',
                error: error.message,
                url: service.url
            });
        }
    }
    
    res.json({
        monitor: 'mcp-services',
        timestamp: new Date().toISOString(),
        services: results,
        summary: {
            total: results.length,
            healthy: results.filter(s => s.status === 'healthy').length,
            unhealthy: results.filter(s => s.status === 'unhealthy').length
        }
    });
});

app.listen(port, () => {
    console.log(`MCP Monitor listening on port ${port}`);
});
EOF

EXPOSE 3100

CMD ["node", "server.js"]