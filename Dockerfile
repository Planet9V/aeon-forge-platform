# SuperClaude/Claude-Flow Integration Platform
# Production-ready Docker image

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Add labels for better organization
LABEL name="superclaude-integration"
LABEL version="2.0.0"
LABEL description="SuperClaude/Claude-Flow Integration Platform"
LABEL maintainer="SuperClaude Team"

# Install system dependencies
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    sqlite \
    curl \
    bash

# Create app user for security
RUN addgroup -g 1001 -S superclaude && \
    adduser -S superclaude -u 1001 -G superclaude

# Copy package files first for better caching
COPY package*.json ./

# Install Node.js dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application source
COPY src/ ./src/
COPY scripts/ ./scripts/
COPY config/ ./config/
COPY templates/ ./templates/
COPY docs/ ./docs/

# Copy configuration files
COPY .env.example .env
COPY README.md ./

# Create necessary directories
RUN mkdir -p data logs backups && \
    chown -R superclaude:superclaude /app

# Switch to non-root user
USER superclaude

# Expose ports
EXPOSE 3000 7474 9000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD node scripts/health-check.js || exit 1

# Volume for persistent data
VOLUME ["/app/data", "/app/logs", "/app/backups"]

# Environment variables with defaults
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/superclaude.db
ENV LOG_LEVEL=info
ENV MAX_AGENTS=12
ENV ENABLE_NEURAL=true
ENV PERFORMANCE_MONITORING=true

# Start command
CMD ["node", "src/index.js"]

# Alternative commands for development
# CMD ["npm", "run", "dev"]      # Development mode
# CMD ["npm", "run", "setup"]    # Setup mode