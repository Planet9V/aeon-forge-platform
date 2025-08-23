# Codacity MCP Server - Production Ready
FROM node:18-alpine

LABEL maintainer="AEON-FORGE Team" \
      service="codacity-mcp" \
      priority="high" \
      type="security"

# Create app directory
WORKDIR /app

# Install system dependencies for security scanning
RUN apk add --no-cache \
    curl \
    git \
    python3 \
    py3-pip \
    && rm -rf /var/cache/apk/*

# Create non-root user for security
RUN addgroup -g 1001 -S mcpuser && \
    adduser -S -D -H -u 1001 -s /bin/bash mcpuser -G mcpuser

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application code
COPY . .

# Create necessary directories
RUN mkdir -p logs data uploads && \
    chown -R mcpuser:mcpuser /app

# Switch to non-root user
USER mcpuser

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# Start the application
CMD ["node", "server.js"]