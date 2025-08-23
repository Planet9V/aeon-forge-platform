# Mark it Down MCP Server - Simple Implementation
FROM node:18-alpine

WORKDIR /app

# Install system dependencies
RUN apk add --no-cache python3 py3-pip curl

# Create basic package.json
RUN echo '{"name": "@aeon-forge/markitdown-mcp", "version": "1.0.0", "main": "server.js", "dependencies": {"express": "^4.18.2", "cors": "^2.8.5"}}' > package.json

# Install dependencies
RUN npm install

# Create simple server
RUN cat > server.js << 'EOF'
const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({
        service: 'markitdown-mcp',
        version: '1.0.0',
        status: 'healthy',
        capabilities: ['document-conversion', 'pdf-processing', 'image-ocr'],
        timestamp: new Date().toISOString()
    });
});

app.post('/mcp/call', (req, res) => {
    const { operation } = req.body;
    res.json({
        success: true,
        operation: operation,
        result: { message: 'Mock implementation - service ready for integration' },
        timestamp: new Date().toISOString()
    });
});

app.listen(port, () => {
    console.log(`Mark it Down MCP Server listening on port ${port}`);
});
EOF

EXPOSE 3002

CMD ["node", "server.js"]