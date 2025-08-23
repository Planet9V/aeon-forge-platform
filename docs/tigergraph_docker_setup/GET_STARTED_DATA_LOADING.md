# 📊 Getting Started: Data Loading & First Steps

**Environment**: TigerGraph Development Setup  
**Last Updated**: 2025-08-19 12:02:45 UTC  
**Prerequisites**: TigerGraph Docker container running

## 🎯 Quick Start Checklist

### ✅ **Before You Begin**
```yaml
VERIFY SETUP:
□ TigerGraph container is running
□ Can access GraphStudio at http://localhost:14240
□ Can connect via GSQL command line
□ All credentials are working

QUICK VERIFICATION:
curl http://localhost:9000/echo
# Expected: {"error":false,"message":"Hello GSQL"}
```

## 🚀 **Step 1: Create Your First Graph**

### **Option A: Using GraphStudio (Visual)**
1. **Open GraphStudio**: http://localhost:14240
2. **Login**: `tigergraph` / `tigergraph123`
3. **Click**: "Create New Graph"
4. **Name**: `MyFirstGraph`
5. **Follow the visual wizard**

### **Option B: Using Command Line**
```bash
# Connect to TigerGraph
docker exec -it tigergraph_dev gsql

# Create your first graph schema
USE GLOBAL
CREATE GRAPH MyFirstGraph()
USE GRAPH MyFirstGraph

# Define your data structure
CREATE VERTEX Person(
  PRIMARY_ID id STRING, 
  name STRING, 
  age INT, 
  email STRING DEFAULT "",
  created_date DATETIME DEFAULT NOW()
)

CREATE VERTEX Company(
  PRIMARY_ID id STRING,
  name STRING,
  industry STRING,
  founded_year INT DEFAULT 0
)

CREATE EDGE WorksFor(
  FROM Person, 
  TO Company,
  start_date STRING DEFAULT "",
  position STRING DEFAULT "Employee"
)

CREATE EDGE Knows(
  FROM Person, 
  TO Person,
  strength FLOAT DEFAULT 0.5,
  since_date STRING DEFAULT ""
)

# Install the graph
INSTALL GRAPH MyFirstGraph
```

## 📥 **Step 2: Load Your First Data**

### **Method 1: Direct INSERT Statements**
```bash
# Insert sample people
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph

INSERT INTO Person VALUES 
  ("alice_001", "Alice Johnson", 28, "alice@example.com", NOW()),
  ("bob_002", "Bob Smith", 32, "bob@example.com", NOW()),
  ("charlie_003", "Charlie Brown", 25, "charlie@example.com", NOW()),
  ("diana_004", "Diana Miller", 29, "diana@example.com", NOW())
'

# Insert companies
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph

INSERT INTO Company VALUES 
  ("tech_corp", "Tech Corp", "Technology", 2010),
  ("finance_inc", "Finance Inc", "Finance", 2005),
  ("startup_xyz", "Startup XYZ", "Technology", 2020)
'

# Create relationships
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph

INSERT INTO WorksFor VALUES 
  ("alice_001", "tech_corp", "2022-03-15", "Software Engineer"),
  ("bob_002", "finance_inc", "2021-08-01", "Financial Analyst"),
  ("charlie_003", "startup_xyz", "2023-01-10", "Developer"),
  ("diana_004", "tech_corp", "2023-06-01", "Product Manager")

INSERT INTO Knows VALUES 
  ("alice_001", "bob_002", 0.8, "2020-01-15"),
  ("alice_001", "diana_004", 0.9, "2022-03-15"),
  ("bob_002", "charlie_003", 0.6, "2021-05-20"),
  ("charlie_003", "diana_004", 0.7, "2023-02-10")
'
```

### **Method 2: CSV File Loading**
```bash
# Create sample CSV files
mkdir -p /tmp/tigergraph_data

# People data
cat > /tmp/tigergraph_data/people.csv << EOF
id,name,age,email
person_001,John Doe,35,john@example.com
person_002,Jane Smith,28,jane@example.com
person_003,Mike Johnson,42,mike@example.com
person_004,Sarah Wilson,31,sarah@example.com
EOF

# Copy CSV to container
docker cp /tmp/tigergraph_data/people.csv tigergraph_dev:/tmp/people.csv

# Load CSV data using GSQL
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph

CREATE LOADING JOB load_people FOR GRAPH MyFirstGraph {
  DEFINE FILENAME people_file = "/tmp/people.csv";
  LOAD people_file TO VERTEX Person VALUES(
    $"id", $"name", $"age", $"email", NOW()
  ) USING SEPARATOR=",", HEADER="true", EOL="\n";
}

INSTALL LOADING JOB load_people

RUN LOADING JOB load_people
'
```

## 🔍 **Step 3: Verify Your Data**

### **Basic Queries**
```bash
# Count all vertices
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph
SELECT COUNT(*) FROM Person
SELECT COUNT(*) FROM Company
'

# View all people
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph
SELECT * FROM Person LIMIT 10
'

# View relationships
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph
SELECT * FROM WorksFor LIMIT 10
'

# Find connections
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph
SELECT p1.name, p2.name, k.strength
FROM Person:p1 -(Knows:k)- Person:p2
WHERE k.strength > 0.7
'
```

### **Using GraphStudio for Exploration**
1. **Open GraphStudio**: http://localhost:14240
2. **Select Graph**: Choose `MyFirstGraph`
3. **Go to "Explore Graph"**
4. **Click "Pick Vertices"** → Select some Person vertices
5. **Click "Expand"** to see connections

## 📊 **Step 4: Create Your First Analytical Query**

### **Simple Analytics Query**
```bash
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph

CREATE OR REPLACE QUERY find_colleagues(VERTEX<Person> start_person) FOR GRAPH MyFirstGraph {
  
  OrAccum @@colleagues;
  
  # Find people who work at the same company
  colleagues = 
    SELECT p2 
    FROM start_person:p1 -(WorksFor:w1)- Company:c -(WorksFor:w2)- Person:p2
    WHERE p1 != p2
    ACCUM @@colleagues += p2.name;
  
  PRINT @@colleagues AS colleague_names;
}

INSTALL QUERY find_colleagues

# Run the query
RUN QUERY find_colleagues("alice_001")
'
```

### **Network Analysis Query**
```bash
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph

CREATE OR REPLACE QUERY network_stats() FOR GRAPH MyFirstGraph {
  
  SumAccum<INT> @@total_people, @@total_companies, @@total_relationships;
  MaxAccum<FLOAT> @@strongest_connection;
  
  people = {Person.*};
  companies = {Company.*};
  
  results = SELECT p FROM people:p
    ACCUM @@total_people += 1;
    
  company_results = SELECT c FROM companies:c
    ACCUM @@total_companies += 1;
    
  connection_results = SELECT k FROM people -(Knows:k)- people
    ACCUM 
      @@total_relationships += 1,
      @@strongest_connection += k.strength;
  
  PRINT @@total_people AS people_count;
  PRINT @@total_companies AS company_count;
  PRINT @@total_relationships AS relationship_count;
  PRINT @@strongest_connection AS strongest_connection;
}

INSTALL QUERY network_stats

RUN QUERY network_stats()
'
```

## 🌐 **Step 5: Connect via REST API**

### **Basic API Testing**
```bash
# Get authentication token
TOKEN=$(curl -s -X POST http://localhost:9000/requesttoken \
  -H "Content-Type: application/json" \
  -d '{"username": "tigergraph", "password": "tigergraph123"}' | \
  jq -r '.token')

echo "Token: $TOKEN"

# Query people using REST API
curl -s -H "Authorization: Bearer $TOKEN" \
  "http://localhost:9000/restpp/graph/MyFirstGraph/vertices/Person?limit=5" | jq .

# Run your custom query via API
curl -s -H "Authorization: Bearer $TOKEN" \
  "http://localhost:9000/restpp/query/MyFirstGraph/network_stats" | jq .
```

### **Add Data via REST API**
```bash
# Add a new person via REST API
curl -X POST "http://localhost:9000/restpp/graph/MyFirstGraph/vertices/Person" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vertices": {
      "api_person_001": {
        "name": {"value": "API User"},
        "age": {"value": 30},
        "email": {"value": "api@example.com"}
      }
    }
  }'
```

## 📈 **Step 6: Data Loading Best Practices**

### **For Small Datasets (<1M records)**
```bash
# Direct INSERT statements (good for development)
docker exec -it tigergraph_dev gsql '
USE GRAPH MyFirstGraph
INSERT INTO Person VALUES ("id", "name", age, "email")
'
```

### **For Medium Datasets (1M-100M records)**
```bash
# Use LOADING JOBS with CSV files
docker exec -it tigergraph_dev gsql '
CREATE LOADING JOB bulk_load FOR GRAPH MyFirstGraph {
  DEFINE FILENAME data_file = "/path/to/data.csv";
  LOAD data_file TO VERTEX Person VALUES(...);
}
INSTALL LOADING JOB bulk_load
RUN LOADING JOB bulk_load
'
```

### **For Large Datasets (>100M records)**
```bash
# Use parallel loading with multiple files
# Split large files and load in parallel
# Consider data preprocessing and cleaning
# Monitor memory usage and adjust batch sizes
```

## 🔧 **Step 7: Common Data Patterns**

### **Time-Series Data**
```sql
CREATE VERTEX Event(
  PRIMARY_ID id STRING,
  timestamp DATETIME,
  event_type STRING,
  value FLOAT
)

CREATE EDGE HappenedBefore(FROM Event, TO Event)
```

### **Hierarchical Data**
```sql
CREATE VERTEX Category(
  PRIMARY_ID id STRING,
  name STRING,
  level INT
)

CREATE EDGE ParentOf(FROM Category, TO Category)
CREATE EDGE BelongsTo(FROM Product, TO Category)
```

### **Network/Social Graph**
```sql
CREATE VERTEX User(
  PRIMARY_ID id STRING,
  username STRING,
  join_date DATETIME
)

CREATE EDGE Follows(FROM User, TO User, followed_date DATETIME)
CREATE EDGE Likes(FROM User, TO Post, liked_date DATETIME)
```

## ⚠️ **Important Notes**

### **Data Types**
```yaml
SUPPORTED TYPES:
  - STRING: Text data
  - INT: Integer numbers
  - FLOAT: Decimal numbers
  - BOOL: True/false values
  - DATETIME: Date and time
  - SET<type>: Collections
  - MAP<key_type, value_type>: Key-value pairs
```

### **Performance Tips**
- **Use PRIMARY_ID** for fastest lookups
- **Index frequently queried attributes**
- **Batch INSERT statements** for better performance
- **Monitor memory usage** during large loads
- **Clean data before loading** to avoid errors

### **Common Mistakes to Avoid**
- Don't forget to `INSTALL GRAPH` after schema changes
- Don't use spaces in vertex/edge IDs
- Always validate data format before loading
- Don't skip error checking in loading jobs

## 🎓 **Next Steps for Advanced Usage**

1. **Learn GSQL Query Language**
   - Pattern matching and path traversal
   - Accumulator usage and aggregations
   - User-defined functions (UDFs)

2. **Explore Graph Algorithms**
   - PageRank for influence scoring
   - Community detection algorithms
   - Shortest path calculations

3. **Production Considerations**
   - Schema versioning and migrations
   - Backup and recovery procedures
   - Performance monitoring and tuning

4. **Integration Development**
   - REST API client development
   - Stream processing integration
   - Real-time data pipeline setup

---

## 📚 **Additional Resources**

- **Complete API Guide**: `api/rest_api_guide_2025_08_19.md`
- **Troubleshooting**: `troubleshooting/common_issues_2025_08_18.md`
- **Production Setup**: `production/production_deployment_guide_2025_08_19.md`
- **Admin Reference**: `ADMIN_QUICK_REFERENCE.md`

---
*Getting Started Guide - TigerGraph Data Loading*  
*Generated: 2025-08-19 12:02:45 UTC*