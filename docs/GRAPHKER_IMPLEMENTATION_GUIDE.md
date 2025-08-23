# GraphKer Implementation Guide - Fresh Start v4

**Last Updated**: August 20, 2025  
**Status**: Ready for Implementation  
**Target**: Neo4j Windows Docker with TigerGraph Migration Path

---

## 🎯 **GraphKer Implementation Overview**

GraphKer is an open-source cybersecurity graph database tool originally designed for Neo4j. This guide provides complete implementation instructions for the Fresh Start v4 environment with migration planning to TigerGraph.

### **Implementation Strategy**
1. **Neo4j Baseline**: Establish working GraphKer on Neo4j for performance measurement
2. **Data Validation**: Verify CVE/CWE/CAPEC data loading and query performance
3. **TigerGraph Migration**: Convert GraphKer to high-performance TigerGraph platform
4. **Performance Comparison**: Measure improvements and validate migration success

---

## 🛡️ **GraphKer System Requirements**

### **✅ Neo4j Configuration (Complete)**
- **Image**: `neo4j:5.23.0-community`
- **Authentication**: `neo4j/graphker2025!`
- **APOC Plugin**: ✅ Enabled and configured
- **Memory Allocation**: 2GB heap, 512MB page cache
- **Import Directory**: `/var/lib/neo4j/import` mounted
- **Security**: APOC procedures unrestricted for data loading

### **✅ Python Environment**
```bash
# Required Python dependencies
pip install neo4j-driver pandas requests beautifulsoup4 lxml
```

### **✅ Data Sources**
- **CVE Database**: NIST vulnerability data
- **CWE Database**: Common Weakness Enumeration
- **CAPEC Database**: Common Attack Pattern Enumeration

---

## 🚀 **GraphKer Implementation Steps**

### **Step 1: Verify Neo4j Readiness**
```bash
# Start all services
cd /home/jim/1_Fresh_Start_v4
docker-compose -f config/docker-compose-unified.yml up -d

# Validate Neo4j with GraphKer requirements
bash scripts/validate-all-services.sh

# Expected: ≥90% success rate with APOC plugin available
```

### **Step 2: GraphKer Source Preparation**
```bash
# Navigate to GraphKer source
cd /home/jim/1_Fresh_Start_v4/cybersecurity/GraphKer

# Install Python dependencies
pip install -r requirements.txt

# Verify Neo4j connectivity
python3 -c "
from neo4j import GraphDatabase
driver = GraphDatabase.driver('bolt://localhost:7687', auth=('neo4j', 'graphker2025!'))
with driver.session() as session:
    result = session.run('RETURN \"GraphKer Ready!\" as message')
    print(result.single()['message'])
driver.close()
"
```

### **Step 3: Database Schema Creation**
```bash
# Connect to Neo4j and create GraphKer schema
docker exec -it neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025!

# Create nodes and relationships for cybersecurity data
CREATE CONSTRAINT cve_id IF NOT EXISTS FOR (c:CVE) REQUIRE c.id IS UNIQUE;
CREATE CONSTRAINT cwe_id IF NOT EXISTS FOR (w:CWE) REQUIRE w.id IS UNIQUE;
CREATE CONSTRAINT capec_id IF NOT EXISTS FOR (a:CAPEC) REQUIRE a.id IS UNIQUE;

# Create indexes for performance
CREATE INDEX cve_score IF NOT EXISTS FOR (c:CVE) ON (c.score);
CREATE INDEX cve_published IF NOT EXISTS FOR (c:CVE) ON (c.published);
CREATE INDEX cwe_name IF NOT EXISTS FOR (w:CWE) ON (w.name);
```

### **Step 4: Data Loading and Validation**
```bash
# Run GraphKer data loading process
cd /home/jim/1_Fresh_Start_v4/cybersecurity/GraphKer

# Load CVE data (sample or full dataset)
python3 load_cve_data.py --neo4j-uri bolt://localhost:7687 --neo4j-user neo4j --neo4j-password graphker2025!

# Load CWE taxonomy
python3 load_cwe_data.py --neo4j-uri bolt://localhost:7687 --neo4j-user neo4j --neo4j-password graphker2025!

# Load CAPEC attack patterns
python3 load_capec_data.py --neo4j-uri bolt://localhost:7687 --neo4j-user neo4j --neo4j-password graphker2025!

# Validate data loading
docker exec -it neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025! -c "
MATCH (c:CVE) RETURN count(c) as cve_count;
MATCH (w:CWE) RETURN count(w) as cwe_count;
MATCH (a:CAPEC) RETURN count(a) as capec_count;
"
```

### **Step 5: Performance Baseline Measurement**
```bash
# Run GraphKer performance tests
cd /home/jim/1_Fresh_Start_v4/cybersecurity/neo4j-graphker-baseline

# Execute baseline measurement
python3 baseline_performance.py --neo4j-uri bolt://localhost:7687 --neo4j-user neo4j --neo4j-password graphker2025!

# Generate performance report
python3 generate_baseline_report.py

# Expected output: Performance metrics for TigerGraph comparison
```

---

## 📊 **GraphKer Query Examples**

### **Basic CVE Queries**
```cypher
// Count vulnerabilities by severity
MATCH (c:CVE)
WHERE c.score IS NOT NULL
WITH CASE 
    WHEN c.score >= 9.0 THEN "Critical"
    WHEN c.score >= 7.0 THEN "High"
    WHEN c.score >= 4.0 THEN "Medium"
    ELSE "Low"
END as severity, count(c) as count
RETURN severity, count
ORDER BY count DESC;

// Find vulnerabilities related to specific weakness
MATCH (c:CVE)-[:HAS_WEAKNESS]->(w:CWE)
WHERE w.name CONTAINS "injection"
RETURN c.id, c.description, w.name
LIMIT 10;
```

### **Complex Analysis Queries**
```cypher
// Attack pattern analysis
MATCH (c:CVE)-[:HAS_WEAKNESS]->(w:CWE)-[:RELATED_TO]->(a:CAPEC)
WITH a.name as attack_pattern, count(DISTINCT c) as vulnerability_count
ORDER BY vulnerability_count DESC
RETURN attack_pattern, vulnerability_count
LIMIT 20;

// Weakness centrality analysis
MATCH (c:CVE)-[:HAS_WEAKNESS]->(w:CWE)
WITH w, count(c) as cve_count
ORDER BY cve_count DESC
RETURN w.id, w.name, cve_count
LIMIT 15;
```

---

## 🔄 **TigerGraph Migration Planning**

### **Schema Conversion (Neo4j → TigerGraph)**
```gsql
// TigerGraph equivalent schema
CREATE VERTEX CVE (PRIMARY_ID id STRING, description STRING, score FLOAT, published DATETIME)
CREATE VERTEX CWE (PRIMARY_ID id STRING, name STRING, description STRING)
CREATE VERTEX CAPEC (PRIMARY_ID id STRING, name STRING, description STRING)

CREATE DIRECTED EDGE HAS_WEAKNESS (FROM CVE, TO CWE)
CREATE DIRECTED EDGE RELATED_TO (FROM CWE, TO CAPEC)
```

### **Data Migration Strategy**
1. **Export from Neo4j**: Use APOC export procedures
2. **Transform Data**: Convert to TigerGraph CSV format
3. **Import to TigerGraph**: Use LOADING JOBS
4. **Validate Migration**: Compare record counts and relationships

### **Query Conversion (Cypher → GSQL)**
```gsql
// TigerGraph equivalent of CVE severity analysis
CREATE QUERY cve_severity_analysis() FOR GRAPH CyberSecurity {
    MapAccum<STRING, INT> @@severity_count;
    
    S = SELECT c FROM CVE:c
        WHERE c.score IS NOT NULL
        ACCUM 
            CASE 
                WHEN c.score >= 9.0 THEN @@severity_count += ("Critical" -> 1)
                WHEN c.score >= 7.0 THEN @@severity_count += ("High" -> 1)
                WHEN c.score >= 4.0 THEN @@severity_count += ("Medium" -> 1)
                ELSE @@severity_count += ("Low" -> 1)
            END;
    
    PRINT @@severity_count;
}
```

---

## 🛠️ **Troubleshooting Guide**

### **Common Issues**

**Neo4j Connection Failed**
```bash
# Check container status
docker ps | grep neo4j

# Check Neo4j logs
docker logs neo4j_graphker_windows

# Test authentication
docker exec -it neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025! "RETURN 1"
```

**APOC Plugin Not Available**
```bash
# Verify APOC installation
docker exec -it neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025! "CALL apoc.help('load')"

# Check Neo4j configuration
docker exec -it neo4j_graphker_windows cat /var/lib/neo4j/conf/neo4j.conf | grep apoc
```

**Data Loading Errors**
```bash
# Check import directory permissions
docker exec -it neo4j_graphker_windows ls -la /var/lib/neo4j/import

# Verify CSV file format
docker exec -it neo4j_graphker_windows head /var/lib/neo4j/import/cve_data.csv
```

### **Performance Optimization**
```bash
# Monitor memory usage
docker stats neo4j_graphker_windows

# Check query performance
docker exec -it neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025! "
EXPLAIN MATCH (c:CVE)-[:HAS_WEAKNESS]->(w:CWE) RETURN count(*)
"
```

---

## 📈 **Expected Performance Metrics**

### **Neo4j Baseline Targets**
- **Data Loading**: <30 seconds for sample datasets
- **Simple Queries**: <2 seconds response time
- **Complex Queries**: <10 seconds response time
- **Memory Usage**: <2GB heap utilization
- **Concurrent Users**: 5-10 simultaneous queries

### **TigerGraph Migration Targets**
- **Data Loading**: 5-10x faster than Neo4j
- **Simple Queries**: 3-5x faster response times
- **Complex Queries**: 10-20x faster analytics
- **Memory Usage**: 30-50% reduction
- **Concurrent Users**: 50-100 simultaneous queries

---

## 🎯 **Implementation Validation Checklist**

### **✅ Neo4j GraphKer Implementation**
- [ ] Neo4j service running and accessible
- [ ] APOC plugin functional
- [ ] GraphKer Python dependencies installed
- [ ] Database schema created successfully
- [ ] Sample data loaded and validated
- [ ] Basic queries return expected results
- [ ] Performance baseline measured and documented

### **✅ Migration Readiness**
- [ ] TigerGraph service operational
- [ ] Schema conversion planned and tested
- [ ] Data export/import pipeline designed
- [ ] Query conversion strategy documented
- [ ] Performance comparison framework ready

---

## 🔗 **Related Documentation**

- **Service Credentials**: `/docs/SERVICE_CREDENTIALS.md`
- **Neo4j Setup**: `/cybersecurity/windows-neo4j-deployment/`
- **TigerGraph Setup**: `/cybersecurity/tigergraph-graphker/`
- **GraphKer Source**: `/cybersecurity/GraphKer/`
- **Migration Planning**: `/cybersecurity/neo4j-to-tigergraph-migration/`

---

**🚀 GraphKer is ready for implementation with comprehensive Neo4j support and clear TigerGraph migration path.**