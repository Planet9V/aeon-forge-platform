#!/usr/bin/env node

/**
 * Package Validation Script
 * Validates completeness and portability of the SuperClaude Integration Package
 */

const fs = require('fs').promises;
const path = require('path');

class PackageValidator {
    constructor() {
        this.projectRoot = __dirname;
        this.errors = [];
        this.warnings = [];
        this.validationResults = {
            isValid: false,
            completeness: 0,
            portability: true,
            totalFiles: 0,
            requiredFiles: 0,
            optionalFiles: 0
        };
    }

    async validate() {
        console.log('🔍 SuperClaude Integration Package Validation');
        console.log('===============================================\n');

        try {
            await this.validateStructure();
            await this.validateRequiredFiles();
            await this.validateDocumentation();
            await this.validateConfiguration();
            await this.validatePortability();
            
            this.calculateResults();
            this.displayResults();
            
            return this.validationResults.isValid;
        } catch (error) {
            console.error('💥 Validation failed:', error.message);
            return false;
        }
    }

    async validateStructure() {
        console.log('📁 Validating package structure...');
        
        const requiredDirs = [
            'src',
            'scripts', 
            'docs',
            'docs/html',
            'config',
            'templates'
        ];

        for (const dir of requiredDirs) {
            try {
                const dirPath = path.join(this.projectRoot, dir);
                const stats = await fs.stat(dirPath);
                if (stats.isDirectory()) {
                    console.log(`  ✅ ${dir}/`);
                } else {
                    this.errors.push(`${dir} exists but is not a directory`);
                }
            } catch (error) {
                this.errors.push(`Required directory missing: ${dir}`);
            }
        }
    }

    async validateRequiredFiles() {
        console.log('\n📄 Validating required files...');
        
        const requiredFiles = [
            // Core files
            'package.json',
            'README.md',
            'Dockerfile',
            'docker-compose.yml',
            '.env.example',
            
            // Source code
            'src/index.js',
            'src/database/manager.js',
            'src/agents/manager.js',
            'src/swarm/coordinator.js',
            
            // Scripts
            'scripts/setup.js',
            'scripts/health-check.js',
            
            // Documentation
            'docs/index.html',
            'docs/html/quick-start.html',
            'docs/html/system-architecture.html',
            'docs/html/api-reference.html',
            'docs/html/troubleshooting.html'
        ];

        for (const file of requiredFiles) {
            try {
                const filePath = path.join(this.projectRoot, file);
                await fs.access(filePath);
                console.log(`  ✅ ${file}`);
                this.validationResults.requiredFiles++;
            } catch (error) {
                console.log(`  ❌ ${file}`);
                this.errors.push(`Required file missing: ${file}`);
            }
        }

        // Count total files
        const allFiles = await this.countFiles(this.projectRoot);
        this.validationResults.totalFiles = allFiles;
    }

    async validateDocumentation() {
        console.log('\n📚 Validating documentation...');
        
        try {
            // Check HTML documentation structure
            const htmlDir = path.join(this.projectRoot, 'docs', 'html');
            const htmlFiles = await fs.readdir(htmlDir);
            
            const expectedHtmlFiles = [
                'quick-start.html',
                'system-architecture.html', 
                'database-schema.html',
                'agent-hierarchy.html',
                'agent-spawning.html',
                'api-reference.html',
                'brownfield-integration.html',
                'greenfield-deployment.html',
                'performance-monitoring.html',
                'troubleshooting.html'
            ];

            let htmlFilesFound = 0;
            for (const expectedFile of expectedHtmlFiles) {
                if (htmlFiles.includes(expectedFile)) {
                    console.log(`  ✅ docs/html/${expectedFile}`);
                    htmlFilesFound++;
                } else {
                    console.log(`  ❌ docs/html/${expectedFile}`);
                    this.warnings.push(`HTML documentation missing: ${expectedFile}`);
                }
            }

            // Check main documentation index
            const indexPath = path.join(this.projectRoot, 'docs', 'index.html');
            const indexContent = await fs.readFile(indexPath, 'utf8');
            
            if (indexContent.includes('SuperClaude') && indexContent.includes('Documentation')) {
                console.log('  ✅ Main documentation index');
            } else {
                this.warnings.push('Main documentation index may be incomplete');
            }

            console.log(`  📊 HTML files: ${htmlFilesFound}/${expectedHtmlFiles.length}`);
            
        } catch (error) {
            this.errors.push(`Documentation validation failed: ${error.message}`);
        }
    }

    async validateConfiguration() {
        console.log('\n⚙️ Validating configuration...');
        
        try {
            // Validate package.json
            const packagePath = path.join(this.projectRoot, 'package.json');
            const packageJson = JSON.parse(await fs.readFile(packagePath, 'utf8'));
            
            const requiredPackageFields = ['name', 'version', 'description', 'main', 'scripts', 'dependencies'];
            let packageValid = true;
            
            for (const field of requiredPackageFields) {
                if (packageJson[field]) {
                    console.log(`  ✅ package.json.${field}`);
                } else {
                    console.log(`  ❌ package.json.${field}`);
                    this.errors.push(`package.json missing field: ${field}`);
                    packageValid = false;
                }
            }

            // Check essential scripts
            const requiredScripts = ['setup', 'start', 'health'];
            for (const script of requiredScripts) {
                if (packageJson.scripts && packageJson.scripts[script]) {
                    console.log(`  ✅ script: ${script}`);
                } else {
                    console.log(`  ❌ script: ${script}`);
                    this.warnings.push(`Missing npm script: ${script}`);
                }
            }

            // Validate .env.example
            const envExamplePath = path.join(this.projectRoot, '.env.example');
            const envContent = await fs.readFile(envExamplePath, 'utf8');
            
            const requiredEnvVars = ['PORT', 'NODE_ENV', 'DB_PATH', 'MAX_AGENTS'];
            for (const envVar of requiredEnvVars) {
                if (envContent.includes(envVar)) {
                    console.log(`  ✅ env var: ${envVar}`);
                } else {
                    console.log(`  ❌ env var: ${envVar}`);
                    this.warnings.push(`Missing environment variable: ${envVar}`);
                }
            }
            
        } catch (error) {
            this.errors.push(`Configuration validation failed: ${error.message}`);
        }
    }

    async validatePortability() {
        console.log('\n🚀 Validating portability...');
        
        try {
            // Check for hardcoded paths
            const filesToCheck = [
                'src/index.js',
                'scripts/setup.js',
                'scripts/health-check.js'
            ];

            let hasHardcodedPaths = false;
            
            for (const file of filesToCheck) {
                try {
                    const filePath = path.join(this.projectRoot, file);
                    const content = await fs.readFile(filePath, 'utf8');
                    
                    // Check for common hardcoded path patterns
                    const hardcodedPatterns = [
                        /\/home\/[^\/]+\/[^\/\s"']+/g,
                        /C:\\Users\\[^\\]+\\[^\\\s"']+/g,
                        /\/Users\/[^\/]+\/[^\/\s"']+/g
                    ];
                    
                    let foundHardcoded = false;
                    for (const pattern of hardcodedPatterns) {
                        if (pattern.test(content)) {
                            foundHardcoded = true;
                            break;
                        }
                    }
                    
                    if (foundHardcoded) {
                        console.log(`  ⚠️  ${file} (may contain hardcoded paths)`);
                        this.warnings.push(`Potential hardcoded paths in ${file}`);
                        hasHardcodedPaths = true;
                    } else {
                        console.log(`  ✅ ${file} (no hardcoded paths)`);
                    }
                } catch (error) {
                    // File doesn't exist - already caught in required files check
                }
            }

            // Check for relative path usage
            const dockerfilePath = path.join(this.projectRoot, 'Dockerfile');
            const dockerContent = await fs.readFile(dockerfilePath, 'utf8');
            
            if (dockerContent.includes('COPY src/') && dockerContent.includes('WORKDIR /app')) {
                console.log('  ✅ Dockerfile uses relative paths');
            } else {
                this.warnings.push('Dockerfile may have path issues');
            }

            this.validationResults.portability = !hasHardcodedPaths;
            
        } catch (error) {
            this.warnings.push(`Portability check failed: ${error.message}`);
        }
    }

    async countFiles(dir) {
        let count = 0;
        
        try {
            const items = await fs.readdir(dir);
            
            for (const item of items) {
                if (item === 'node_modules' || item === '.git') continue;
                
                const itemPath = path.join(dir, item);
                const stats = await fs.stat(itemPath);
                
                if (stats.isFile()) {
                    count++;
                } else if (stats.isDirectory()) {
                    count += await this.countFiles(itemPath);
                }
            }
        } catch (error) {
            // Directory doesn't exist or can't be read
        }
        
        return count;
    }

    calculateResults() {
        const totalRequired = 20; // Approximate number of critical files
        const completeness = (this.validationResults.requiredFiles / totalRequired) * 100;
        
        this.validationResults.completeness = Math.min(completeness, 100);
        this.validationResults.isValid = (
            this.errors.length === 0 && 
            this.validationResults.completeness >= 90 &&
            this.validationResults.portability
        );
    }

    displayResults() {
        console.log('\n📋 Validation Results');
        console.log('=====================\n');

        const status = this.validationResults.isValid ? '✅ VALID' : '❌ INVALID';
        console.log(`Package Status: ${status}`);
        console.log(`Completeness: ${this.validationResults.completeness.toFixed(1)}%`);
        console.log(`Portability: ${this.validationResults.portability ? '✅ Good' : '❌ Issues'}`);
        console.log(`Total Files: ${this.validationResults.totalFiles}`);

        if (this.errors.length > 0) {
            console.log('\n❌ Errors:');
            this.errors.forEach(error => console.log(`  • ${error}`));
        }

        if (this.warnings.length > 0) {
            console.log('\n⚠️  Warnings:');
            this.warnings.forEach(warning => console.log(`  • ${warning}`));
        }

        console.log('\n🎯 Package Summary:');
        if (this.validationResults.isValid) {
            console.log('✅ This package is ready for distribution and use');
            console.log('✅ All required files present');
            console.log('✅ Documentation complete'); 
            console.log('✅ Configuration valid');
            console.log('✅ Portable (no hardcoded paths)');
        } else {
            console.log('❌ Package needs fixes before distribution');
        }

        console.log('\n🚀 Next Steps:');
        console.log('  1. Copy this package to target location');
        console.log('  2. Run: npm run setup');
        console.log('  3. Run: npm start');
        console.log('  4. Open: http://localhost:3000/docs/');
    }
}

// Run validation if called directly
if (require.main === module) {
    const validator = new PackageValidator();
    validator.validate()
        .then(isValid => {
            process.exit(isValid ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Validation failed:', error);
            process.exit(1);
        });
}

module.exports = PackageValidator;