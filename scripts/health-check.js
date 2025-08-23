#!/usr/bin/env node

/**
 * Health Check Script
 * Validates system health and operational status
 */

const path = require('path');
const fs = require('fs').promises;
const http = require('http');
const sqlite3 = require('sqlite3').verbose();

class HealthChecker {
    constructor() {
        this.projectRoot = path.dirname(path.dirname(__filename));
        this.checks = [];
        this.results = {
            overall: 'unknown',
            timestamp: new Date().toISOString(),
            components: {},
            metrics: {},
            errors: []
        };
    }

    async runAllChecks() {
        console.log('🏥 SuperClaude Health Check Starting...');
        console.log('=====================================\n');

        try {
            await this.checkNodeEnvironment();
            await this.checkFileSystem();
            await this.checkDatabase();
            await this.checkApplication();
            await this.checkPorts();
            await this.checkSystemResources();
            
            this.calculateOverallHealth();
            this.displayResults();
            
            return this.results.overall === 'healthy';
        } catch (error) {
            console.error('❌ Health check failed:', error.message);
            this.results.overall = 'failed';
            this.results.errors.push(error.message);
            return false;
        }
    }

    async checkNodeEnvironment() {
        this.log('🔧 Checking Node.js environment...');
        
        try {
            const nodeVersion = process.version;
            const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
            
            if (majorVersion >= 18) {
                this.results.components.node = { status: 'healthy', version: nodeVersion };
                this.log(`  ✅ Node.js ${nodeVersion}`);
            } else {
                throw new Error(`Node.js version ${nodeVersion} is below minimum required (18+)`);
            }

            // Check memory usage
            const memUsage = process.memoryUsage();
            const memoryMB = Math.round(memUsage.heapUsed / 1024 / 1024);
            
            this.results.metrics.memory = {
                heapUsed: memoryMB,
                heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
                rss: Math.round(memUsage.rss / 1024 / 1024)
            };
            
            if (memoryMB < 500) {
                this.log(`  ✅ Memory usage: ${memoryMB}MB`);
            } else {
                this.log(`  ⚠️ High memory usage: ${memoryMB}MB`);
            }
            
        } catch (error) {
            this.results.components.node = { status: 'failed', error: error.message };
            throw error;
        }
    }

    async checkFileSystem() {
        this.log('📁 Checking file system...');
        
        try {
            // Check critical directories
            const directories = ['src', 'scripts', 'docs', 'data'];
            for (const dir of directories) {
                const dirPath = path.join(this.projectRoot, dir);
                try {
                    await fs.access(dirPath);
                    this.log(`  ✅ Directory exists: ${dir}`);
                } catch (error) {
                    if (dir === 'data') {
                        // Create data directory if it doesn't exist
                        await fs.mkdir(dirPath, { recursive: true });
                        this.log(`  ✅ Created directory: ${dir}`);
                    } else {
                        throw new Error(`Required directory missing: ${dir}`);
                    }
                }
            }

            // Check critical files
            const files = ['package.json', 'src/index.js'];
            for (const file of files) {
                const filePath = path.join(this.projectRoot, file);
                await fs.access(filePath);
                this.log(`  ✅ File exists: ${file}`);
            }

            this.results.components.filesystem = { status: 'healthy' };
            
        } catch (error) {
            this.results.components.filesystem = { status: 'failed', error: error.message };
            throw error;
        }
    }

    async checkDatabase() {
        this.log('🗄️ Checking database...');
        
        try {
            const dbPath = path.join(this.projectRoot, 'data', 'superclaude.db');
            
            // Check if database file exists
            let dbExists = true;
            try {
                await fs.access(dbPath);
                this.log('  ✅ Database file exists');
            } catch (error) {
                dbExists = false;
                this.log('  ⚠️ Database file does not exist (will be created)');
            }

            // Test database connection
            const db = new sqlite3.Database(dbPath);
            
            const testQuery = () => {
                return new Promise((resolve, reject) => {
                    db.get('SELECT 1 as test', (err, row) => {
                        if (err) reject(err);
                        else resolve(row);
                    });
                });
            };

            await testQuery();
            this.log('  ✅ Database connection successful');

            // Count entries if database exists
            if (dbExists) {
                const countQuery = () => {
                    return new Promise((resolve, reject) => {
                        db.all(`
                            SELECT name FROM sqlite_master 
                            WHERE type='table' AND name NOT LIKE 'sqlite_%'
                        `, (err, tables) => {
                            if (err) reject(err);
                            else resolve(tables.length);
                        });
                    });
                };

                const tableCount = await countQuery();
                this.log(`  ✅ Database tables: ${tableCount}`);
                this.results.metrics.database = { tables: tableCount };
            }

            db.close();
            this.results.components.database = { status: 'healthy', exists: dbExists };
            
        } catch (error) {
            this.results.components.database = { status: 'failed', error: error.message };
            throw error;
        }
    }

    async checkApplication() {
        this.log('🚀 Checking application...');
        
        try {
            // Check if application is running by attempting HTTP request
            const port = process.env.PORT || 3000;
            
            const checkApp = () => {
                return new Promise((resolve, reject) => {
                    const req = http.get(`http://localhost:${port}/`, (res) => {
                        let data = '';
                        res.on('data', chunk => data += chunk);
                        res.on('end', () => {
                            if (res.statusCode === 200) {
                                resolve(JSON.parse(data));
                            } else {
                                reject(new Error(`HTTP ${res.statusCode}`));
                            }
                        });
                    });
                    
                    req.on('error', (err) => {
                        reject(new Error('Application not running'));
                    });
                    
                    req.setTimeout(5000, () => {
                        req.abort();
                        reject(new Error('Request timeout'));
                    });
                });
            };

            try {
                const appInfo = await checkApp();
                this.log(`  ✅ Application running (${appInfo.version})`);
                this.log(`  ✅ Agents: ${appInfo.agents || 0}`);
                this.log(`  ✅ Neural patterns: ${appInfo.neural_patterns || 0}`);
                this.log(`  ✅ MCP servers: ${appInfo.mcp_servers || 0}`);
                
                this.results.components.application = { 
                    status: 'healthy',
                    version: appInfo.version,
                    agents: appInfo.agents,
                    neural_patterns: appInfo.neural_patterns,
                    mcp_servers: appInfo.mcp_servers
                };
            } catch (error) {
                this.log(`  ⚠️ Application not running (${error.message})`);
                this.results.components.application = { 
                    status: 'stopped',
                    note: 'Use "npm start" to start the application'
                };
            }
            
        } catch (error) {
            this.results.components.application = { status: 'failed', error: error.message };
            // Don't throw - app not running is not a fatal error for health check
        }
    }

    async checkPorts() {
        this.log('🔌 Checking port availability...');
        
        const ports = [3000, 7474, 9000];
        const portResults = {};
        
        for (const port of ports) {
            try {
                const isListening = await this.checkPort(port);
                if (isListening) {
                    this.log(`  ✅ Port ${port}: In use`);
                    portResults[port] = 'in_use';
                } else {
                    this.log(`  ✅ Port ${port}: Available`);
                    portResults[port] = 'available';
                }
            } catch (error) {
                this.log(`  ❌ Port ${port}: Error - ${error.message}`);
                portResults[port] = 'error';
            }
        }

        this.results.components.ports = { status: 'checked', ports: portResults };
    }

    checkPort(port) {
        return new Promise((resolve) => {
            const net = require('net');
            const socket = new net.Socket();

            socket.setTimeout(1000);
            
            socket.on('connect', () => {
                socket.destroy();
                resolve(true); // Port is in use
            });

            socket.on('timeout', () => {
                socket.destroy();
                resolve(false); // Port is available
            });

            socket.on('error', () => {
                resolve(false); // Port is available
            });

            socket.connect(port, '127.0.0.1');
        });
    }

    async checkSystemResources() {
        this.log('📊 Checking system resources...');
        
        try {
            const stats = await fs.stat(this.projectRoot);
            const packageJson = JSON.parse(await fs.readFile(path.join(this.projectRoot, 'package.json'), 'utf8'));
            
            this.results.metrics.system = {
                platform: process.platform,
                arch: process.arch,
                nodeVersion: process.version,
                packageVersion: packageJson.version,
                projectSize: 'calculated'
            };
            
            this.log(`  ✅ Platform: ${process.platform} ${process.arch}`);
            this.log(`  ✅ Project version: ${packageJson.version}`);
            
            this.results.components.system = { status: 'healthy' };
            
        } catch (error) {
            this.results.components.system = { status: 'warning', error: error.message };
        }
    }

    calculateOverallHealth() {
        const components = this.results.components;
        const healthy = Object.values(components).filter(c => c.status === 'healthy').length;
        const total = Object.keys(components).length;
        const healthPercentage = (healthy / total) * 100;

        this.results.metrics.healthPercentage = healthPercentage;

        if (healthPercentage >= 90) {
            this.results.overall = 'healthy';
        } else if (healthPercentage >= 70) {
            this.results.overall = 'warning';
        } else {
            this.results.overall = 'critical';
        }
    }

    displayResults() {
        console.log('\n📋 Health Check Results');
        console.log('========================\n');

        const statusEmoji = {
            'healthy': '✅',
            'warning': '⚠️',
            'critical': '❌',
            'failed': '💥',
            'stopped': '🔄'
        };

        console.log(`Overall Status: ${statusEmoji[this.results.overall]} ${this.results.overall.toUpperCase()}`);
        console.log(`Health Score: ${this.results.metrics.healthPercentage?.toFixed(1) || 'N/A'}%\n`);

        console.log('Component Status:');
        for (const [component, result] of Object.entries(this.results.components)) {
            const emoji = statusEmoji[result.status] || '❓';
            console.log(`  ${emoji} ${component}: ${result.status}`);
            if (result.error) {
                console.log(`    └─ Error: ${result.error}`);
            }
            if (result.note) {
                console.log(`    └─ Note: ${result.note}`);
            }
        }

        if (this.results.metrics.memory) {
            console.log(`\nResource Usage:`);
            console.log(`  Memory: ${this.results.metrics.memory.heapUsed}MB`);
        }

        if (this.results.errors.length > 0) {
            console.log('\nErrors:');
            this.results.errors.forEach(error => console.log(`  ❌ ${error}`));
        }

        console.log('\n🎯 Quick Actions:');
        console.log('  npm start              # Start the platform');
        console.log('  npm run setup          # Run full setup');
        console.log('  npm run docs           # Open documentation');
        console.log('  npm run health         # Run this health check');
    }

    log(message) {
        console.log(message);
    }
}

// Run health check if called directly
if (require.main === module) {
    const checker = new HealthChecker();
    checker.runAllChecks()
        .then(isHealthy => {
            process.exit(isHealthy ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Health check failed:', error);
            process.exit(1);
        });
}

module.exports = HealthChecker;