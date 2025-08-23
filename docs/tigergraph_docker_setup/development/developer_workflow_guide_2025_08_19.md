# TigerGraph Developer Workflow Guide

**Created**: 2025-08-19 16:06:22 UTC  
**Environment**: Development Best Practices  
**Version**: 1.0.0  
**Prerequisites**: Basic TigerGraph Docker setup completed

## 🎯 Development Workflow Overview

This guide establishes best practices for TigerGraph development including schema version control, query development, testing procedures, and CI/CD integration.

### Development Phases
1. **Schema Design** - Graph data modeling and version control
2. **Query Development** - GSQL query creation and optimization
3. **Testing** - Unit testing, integration testing, performance validation
4. **Deployment** - Environment promotion and release management
5. **Monitoring** - Performance tracking and optimization

## 📊 Graph Schema Version Control

### Schema Management Strategy
```yaml
SCHEMA VERSIONING:
  Structure: /schemas/v{major}.{minor}.{patch}/
  Naming: descriptive_schema_v1_0_0.gsql
  Migration: Forward-compatible changes only
  Documentation: Schema changelog and impact analysis

BRANCHING MODEL:
  main: Production-ready schemas
  develop: Integration of new features  
  feature/*: Individual schema features
  release/*: Release preparation
  hotfix/*: Emergency schema fixes
```

### Schema Directory Structure
```bash
# Create schema development structure
mkdir -p schemas/{v1.0.0,v1.1.0,migrations,templates,docs}

# Schema organization
schemas/
├── v1.0.0/
│   ├── vertices/
│   │   ├── person_vertex.gsql
│   │   ├── company_vertex.gsql
│   │   └── location_vertex.gsql
│   ├── edges/
│   │   ├── works_for_edge.gsql
│   │   ├── knows_edge.gsql
│   │   └── located_at_edge.gsql
│   ├── schema.gsql              # Complete schema definition
│   └── install.gsql             # Installation script
├── v1.1.0/
│   └── # Next version schemas
├── migrations/
│   ├── v1.0.0_to_v1.1.0.gsql   # Migration scripts
│   └── rollback_v1.1.0.gsql    # Rollback procedures
├── templates/
│   ├── vertex_template.gsql
│   └── edge_template.gsql
└── docs/
    ├── schema_changelog.md
    ├── data_dictionary.md
    └── relationship_diagram.png
```

### Schema Development Workflow
```bash
#!/bin/bash
# Schema development script: scripts/schema_dev.sh

# 1. Create new schema branch
git checkout -b feature/add-product-catalog

# 2. Develop schema incrementally
docker exec -it tigergraph_dev gsql '
# Create new vertex types
CREATE VERTEX Product(PRIMARY_ID id STRING, name STRING, price FLOAT, category STRING)
CREATE VERTEX Category(PRIMARY_ID id STRING, name STRING, description STRING)

# Create relationships
CREATE EDGE BelongsTo(FROM Product, TO Category)
CREATE EDGE Related(FROM Product, TO Product, strength FLOAT)
'

# 3. Export and save schema
docker exec tigergraph_dev gsql 'SHOW SCHEMA' > schemas/v1.1.0/schema.gsql

# 4. Create installation script
cat > schemas/v1.1.0/install.gsql << 'EOF'
# TigerGraph Schema v1.1.0 Installation
# Created: $(date)
# Features: Product catalog with categories

USE GRAPH development_graph

# Install new vertex types
@schemas/v1.1.0/vertices/product_vertex.gsql
@schemas/v1.1.0/vertices/category_vertex.gsql

# Install new edge types  
@schemas/v1.1.0/edges/belongs_to_edge.gsql
@schemas/v1.1.0/edges/related_edge.gsql

# Install schema
INSTALL GRAPH development_graph
EOF

# 5. Test schema installation
./scripts/test_schema.sh v1.1.0

# 6. Commit schema changes
git add schemas/v1.1.0/
git commit -m "feat: add product catalog schema v1.1.0"
```

### Schema Testing Framework
```bash
#!/bin/bash
# Schema testing script: scripts/test_schema.sh

VERSION=$1
SCHEMA_DIR="schemas/${VERSION}"

echo "Testing TigerGraph Schema ${VERSION}..."

# 1. Validate schema syntax
docker exec tigergraph_dev gsql -f "${SCHEMA_DIR}/schema.gsql" --syntax-check

# 2. Install schema in test environment
docker exec tigergraph_dev gsql '
DROP ALL
' 
docker exec tigergraph_dev gsql -f "${SCHEMA_DIR}/install.gsql"

# 3. Insert test data
docker exec tigergraph_dev gsql '
USE GRAPH development_graph

# Test vertex insertion
INSERT INTO Person VALUES ("test_user", "Test User", 30)
INSERT INTO Company VALUES ("test_company", "Test Company", "Technology")

# Test edge insertion
INSERT INTO WorksFor VALUES ("test_user", "test_company", "2023-01-01")
'

# 4. Test basic queries
docker exec tigergraph_dev gsql '
USE GRAPH development_graph

# Verify data integrity
SELECT * FROM Person WHERE name = "Test User"
SELECT * FROM Company WHERE industry = "Technology"
SELECT * FROM WorksFor WHERE start_date = "2023-01-01"
'

echo "Schema ${VERSION} testing completed successfully!"
```

## 🔧 GSQL Query Development

### Query Development Best Practices
```yaml
NAMING CONVENTIONS:
  Queries: descriptive_action_v1 (e.g., find_connected_users_v1)
  Variables: camelCase or snake_case consistently
  Parameters: Input parameters with type hints
  
CODE ORGANIZATION:
  Structure: Header comment, parameters, logic, output
  Formatting: Consistent indentation and spacing
  Comments: Explain complex logic and business rules
  
PERFORMANCE:
  Indexing: Use PRIMARY_ID for fast lookups
  Filtering: Apply filters early in query path
  Batching: Process large datasets in chunks
  Caching: Cache frequently accessed results
```

### Query Development Environment
```bash
# Create query development structure  
mkdir -p queries/{analytics,utilities,reports,tests}

queries/
├── analytics/
│   ├── user_behavior_analysis_v1.gsql
│   ├── recommendation_engine_v2.gsql
│   └── fraud_detection_v1.gsql
├── utilities/
│   ├── data_validation_v1.gsql
│   ├── schema_stats_v1.gsql
│   └── cleanup_orphaned_data_v1.gsql
├── reports/
│   ├── monthly_user_report_v1.gsql
│   ├── performance_metrics_v1.gsql
│   └── data_quality_report_v1.gsql
└── tests/
    ├── test_user_behavior_analysis.gsql
    ├── test_recommendation_engine.gsql
    └── query_performance_tests.gsql
```

### Query Development Template
```sql
-- Query Template: queries/templates/query_template.gsql
-- Title: [Query Purpose]
-- Author: [Developer Name]  
-- Created: [Date]
-- Version: v1.0.0
-- Description: [Detailed description of query functionality]
-- Parameters: [List and describe all input parameters]
-- Returns: [Describe return format and data]
-- Performance: [Expected execution time and resource usage]

CREATE OR REPLACE QUERY query_name_v1(
  -- Input parameters with type hints and descriptions
  STRING user_id,           -- Target user identifier
  INT max_results = 10,     -- Maximum number of results to return
  DATETIME start_date,      -- Analysis start date
  SET<STRING> categories    -- Filter categories
) FOR GRAPH development_graph {
  
  -- Variable declarations
  SumAccum<INT> @result_count;
  MapAccum<STRING, FLOAT> @score_map;
  
  -- Query logic
  Start = {Person.*};
  
  -- Apply filters and transformations
  Filtered = SELECT s FROM Start:s
    WHERE s.id == user_id
    AND s.created_date >= start_date
    ACCUM s.@result_count += 1;
  
  -- Generate results  
  Results = SELECT s FROM Filtered:s
    ORDER BY s.score DESC
    LIMIT max_results;
  
  -- Return formatted output
  PRINT Results AS user_results;
  
  -- Performance metrics
  PRINT "Query executed successfully" AS status;
  PRINT NOW() AS execution_time;
}
```

### Query Testing Framework
```bash
#!/bin/bash
# Query testing script: scripts/test_queries.sh

QUERY_FILE=$1
TEST_DATA_FILE="test_data/sample_data.gsql"

echo "Testing query: ${QUERY_FILE}"

# 1. Install query
docker exec tigergraph_dev gsql -f "${QUERY_FILE}"

# 2. Load test data
docker exec tigergraph_dev gsql -f "${TEST_DATA_FILE}"

# 3. Execute query with test parameters
QUERY_NAME=$(basename "${QUERY_FILE}" .gsql)
docker exec tigergraph_dev gsql "
RUN QUERY ${QUERY_NAME}(
  \"test_user_123\",
  10,
  TO_DATETIME(\"2023-01-01 00:00:00\"),
  [\"technology\", \"finance\"]
)
"

# 4. Performance testing
echo "Performance testing..."
START_TIME=$(date +%s%N)
docker exec tigergraph_dev gsql "RUN QUERY ${QUERY_NAME}(...)"
END_TIME=$(date +%s%N)
DURATION=$((($END_TIME - $START_TIME) / 1000000))
echo "Query execution time: ${DURATION}ms"

# 5. Resource usage monitoring
docker stats tigergraph_dev --no-stream --format "table {{.CPUPerc}}\t{{.MemUsage}}"
```

## 🧪 Testing Strategy

### Test Environment Setup
```yaml
TEST ENVIRONMENTS:
  unit: Single container, isolated tests
  integration: Multi-service setup  
  performance: Production-like resources
  staging: Full production mirror

TEST DATA MANAGEMENT:
  Fixtures: Standardized test datasets
  Factories: Dynamic test data generation
  Cleanup: Automated data cleanup after tests
  Versioning: Test data version control
```

### Automated Testing Pipeline
```bash
#!/bin/bash
# Testing pipeline: scripts/run_tests.sh

echo "Starting TigerGraph testing pipeline..."

# 1. Unit tests
echo "Running unit tests..."
./scripts/test_schema.sh v1.1.0
./scripts/test_queries.sh queries/analytics/user_behavior_analysis_v1.gsql

# 2. Integration tests  
echo "Running integration tests..."
docker-compose -f docker-compose.test.yml up -d
./scripts/test_integration.sh
docker-compose -f docker-compose.test.yml down

# 3. Performance tests
echo "Running performance tests..."
./scripts/test_performance.sh

# 4. Data quality tests
echo "Running data quality tests..."
docker exec tigergraph_dev gsql -f queries/utilities/data_validation_v1.gsql

# 5. Generate test report
echo "Generating test report..."
./scripts/generate_test_report.sh

echo "Testing pipeline completed!"
```

### Test Data Management
```sql
-- Test data setup: test_data/sample_data.gsql
-- Sample dataset for development and testing

USE GRAPH development_graph

-- Clear existing test data
DELETE FROM Person WHERE id LIKE "test_%"
DELETE FROM Company WHERE id LIKE "test_%"

-- Insert test persons
INSERT INTO Person VALUES ("test_alice", "Alice Johnson", 28)
INSERT INTO Person VALUES ("test_bob", "Bob Smith", 32)
INSERT INTO Person VALUES ("test_charlie", "Charlie Brown", 25)

-- Insert test companies
INSERT INTO Company VALUES ("test_tech_corp", "Tech Corp", "Technology")
INSERT INTO Company VALUES ("test_finance_inc", "Finance Inc", "Finance")

-- Insert test relationships
INSERT INTO WorksFor VALUES ("test_alice", "test_tech_corp", "2022-03-15")
INSERT INTO WorksFor VALUES ("test_bob", "test_finance_inc", "2021-08-01")
INSERT INTO Knows VALUES ("test_alice", "test_bob", 0.8)
INSERT INTO Knows VALUES ("test_bob", "test_charlie", 0.6)

-- Verify test data insertion
SELECT COUNT(*) FROM Person WHERE id LIKE "test_%"
SELECT COUNT(*) FROM Company WHERE id LIKE "test_%"  
SELECT COUNT(*) FROM WorksFor WHERE person LIKE "test_%"
```

## 🚀 CI/CD Integration

### GitHub Actions Workflow
```yaml
# .github/workflows/tigergraph-ci.yml
name: TigerGraph CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  DOCKER_COMPOSE_VERSION: 2.0.0
  TIGERGRAPH_VERSION: latest

jobs:
  schema-validation:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup TigerGraph Test Environment
      run: |
        docker-compose -f docker-compose.test.yml up -d
        sleep 60  # Wait for TigerGraph to be ready
    
    - name: Validate Schema Syntax
      run: |
        find schemas/ -name "*.gsql" -exec docker exec tigergraph_test gsql -f {} --syntax-check \;
    
    - name: Test Schema Installation
      run: |
        ./scripts/test_schema.sh v1.1.0
    
    - name: Cleanup
      run: docker-compose -f docker-compose.test.yml down
  
  query-testing:
    needs: schema-validation
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Test Environment
      run: |
        docker-compose -f docker-compose.test.yml up -d
        sleep 60
        docker exec tigergraph_test gsql -f test_data/sample_data.gsql
    
    - name: Run Query Tests
      run: |
        find queries/ -name "*.gsql" -exec ./scripts/test_queries.sh {} \;
    
    - name: Performance Testing
      run: |
        ./scripts/test_performance.sh
        
    - name: Generate Test Report
      run: |
        ./scripts/generate_test_report.sh
        
    - name: Upload Test Results
      uses: actions/upload-artifact@v3
      with:
        name: test-results
        path: test-results/
        
  deployment:
    if: github.ref == 'refs/heads/main'
    needs: [schema-validation, query-testing]
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to Staging
      run: |
        ./scripts/deploy_staging.sh
        
    - name: Run Staging Tests
      run: |
        ./scripts/test_staging.sh
        
    - name: Deploy to Production
      if: success()
      run: |
        ./scripts/deploy_production.sh
```

### Environment Promotion Pipeline
```bash
#!/bin/bash
# Deployment script: scripts/deploy_staging.sh

echo "Deploying to staging environment..."

# 1. Backup current staging state
docker exec tigergraph_staging gadmin backup create "pre_deployment_$(date +%Y%m%d_%H%M%S)"

# 2. Deploy new schema version
docker exec tigergraph_staging gsql -f schemas/v1.1.0/install.gsql

# 3. Run migration scripts
docker exec tigergraph_staging gsql -f migrations/v1.0.0_to_v1.1.0.gsql

# 4. Install new queries
find queries/ -name "*.gsql" -exec docker exec tigergraph_staging gsql -f {} \;

# 5. Verify deployment
./scripts/verify_deployment.sh staging

# 6. Run smoke tests
docker exec tigergraph_staging gsql "RUN QUERY system_health_check()"

echo "Staging deployment completed successfully!"
```

## 📊 Performance Optimization

### Query Performance Monitoring
```sql
-- Performance monitoring query: queries/utilities/performance_monitor_v1.gsql
CREATE OR REPLACE QUERY performance_monitor_v1() FOR GRAPH development_graph {
  
  -- System performance metrics
  PRINT "=== TigerGraph Performance Report ===" AS title;
  PRINT NOW() AS report_time;
  
  -- Query execution statistics
  PRINT "Top 10 Slowest Queries (Last 24 Hours)" AS slow_queries_title;
  
  -- Database size statistics  
  vertex_count = SELECT COUNT(*) FROM (Person:p);
  edge_count = SELECT COUNT(*) FROM (WorksFor:w);
  
  PRINT vertex_count AS total_vertices;
  PRINT edge_count AS total_edges;
  
  -- Memory usage estimation
  PRINT "Memory and storage utilization" AS memory_title;
  
  -- Performance recommendations
  PRINT "Performance optimization suggestions:" AS recommendations;
  PRINT "1. Add indexes for frequently queried attributes" AS rec1;
  PRINT "2. Consider query result caching for complex analytics" AS rec2;
  PRINT "3. Monitor query execution plans for optimization opportunities" AS rec3;
}
```

### Development Environment Tuning
```bash
#!/bin/bash
# Development environment optimization: scripts/optimize_dev.sh

echo "Optimizing TigerGraph development environment..."

# 1. Adjust container resources based on workload
docker update --memory=12g --cpus=8 tigergraph_dev

# 2. Optimize TigerGraph settings for development
docker exec tigergraph_dev gsql '
# Increase query timeout for complex development queries
SET QUERY_TIMEOUT = 600000

# Optimize for development workload
SET GRAPH_MEMORY_LIMIT = 10000000000
SET ENABLE_QUERY_OPTIMIZATION = TRUE
'

# 3. Enable detailed logging for development
docker exec tigergraph_dev bash -c '
echo "LOG_LEVEL=DEBUG" >> /home/tigergraph/.gsql_config
'

# 4. Create development-specific indexes
docker exec tigergraph_dev gsql '
USE GRAPH development_graph
# Add indexes for common development queries
# CREATE INDEX ON Person BY name
# CREATE INDEX ON Company BY industry
'

echo "Development environment optimization completed!"
```

## 📚 Documentation Standards

### Code Documentation Template
```sql
-- Documentation template for GSQL queries
/*
 * Query Name: user_behavior_analysis_v1
 * Purpose: Analyze user interaction patterns and engagement metrics
 * Author: Developer Name <email@company.com>
 * Created: 2025-08-19
 * Last Modified: 2025-08-19
 * Version: 1.0.0
 *
 * Description:
 *   This query analyzes user behavior patterns by examining their
 *   interactions with various entities in the graph. It provides
 *   insights into user engagement levels and relationship strengths.
 *
 * Input Parameters:
 *   - user_id (STRING): Target user to analyze [Required]
 *   - analysis_period (INT): Number of days to analyze [Default: 30]
 *   - min_interaction_count (INT): Minimum interactions to consider [Default: 5]
 *
 * Output Format:
 *   - user_profile: User basic information and metrics
 *   - interaction_summary: Aggregated interaction statistics
 *   - relationship_strength: Scored relationships with other users
 *
 * Performance Notes:
 *   - Expected execution time: 2-5 seconds for typical user
 *   - Memory usage: ~500MB for users with high activity
 *   - Optimization: Uses indexed lookups on user_id and timestamps
 *
 * Dependencies:
 *   - Schema: Person, Company, WorksFor, Knows vertices/edges
 *   - Queries: None (self-contained)
 *   - Data: Requires minimum 1000 users for meaningful results
 *
 * Example Usage:
 *   RUN QUERY user_behavior_analysis_v1("user_12345", 60, 3)
 *
 * Testing:
 *   - Unit tests: test_user_behavior_analysis.gsql
 *   - Performance tests: Available in tests/ directory
 *
 * Changelog:
 *   - v1.0.0: Initial implementation with basic behavior analysis
 */
```

### Development Workflow Documentation
```markdown
# Developer Onboarding Checklist

## Prerequisites
- [ ] Docker Desktop installed and running
- [ ] Git configured with SSH keys
- [ ] Access to development TigerGraph instance
- [ ] Familiarity with GSQL syntax

## Setup Steps
1. [ ] Clone repository: `git clone <repo-url>`
2. [ ] Start development environment: `docker-compose up -d`
3. [ ] Load sample data: `./scripts/load_sample_data.sh`
4. [ ] Verify setup: `./scripts/verify_setup.sh`
5. [ ] Run example queries: `./scripts/run_examples.sh`

## Development Workflow
1. [ ] Create feature branch: `git checkout -b feature/your-feature`
2. [ ] Develop incrementally with frequent testing
3. [ ] Document all changes in schema changelog
4. [ ] Write unit tests for new queries
5. [ ] Submit pull request with test results

## Code Review Guidelines
- [ ] All queries have proper documentation headers
- [ ] Performance impact assessed and documented
- [ ] Unit tests passing
- [ ] Schema changes backward compatible
- [ ] Code follows naming conventions
```

---

**🎯 Development Workflow Summary**:
- ✅ Schema version control with Git integration
- ✅ GSQL query development best practices
- ✅ Comprehensive testing framework
- ✅ CI/CD pipeline with GitHub Actions
- ✅ Performance monitoring and optimization
- ✅ Documentation standards and templates

**📈 Next Steps**: 
1. Set up your first feature branch
2. Create initial schema version
3. Develop first analytical query
4. Implement testing pipeline
5. Configure CI/CD integration

---
*Guide created by SuperClaude Implementation Framework*  
*Last updated: 2025-08-19 16:06:22 UTC*