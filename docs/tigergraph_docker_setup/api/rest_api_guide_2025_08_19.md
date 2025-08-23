# TigerGraph REST API Guide & Examples

**Created**: 2025-08-19 16:06:22 UTC  
**Environment**: Development & Production  
**Version**: 1.0.0  
**API Version**: TigerGraph 3.9+

## 🎯 REST API Overview

TigerGraph provides comprehensive REST APIs for graph operations, data loading, querying, and administration. This guide covers practical examples with multiple programming languages and authentication methods.

### API Categories
```yaml
DATA APIS:
  - Vertex/Edge Operations: CRUD operations on graph data
  - Bulk Loading: High-performance data ingestion
  - Query Execution: Running installed GSQL queries

ADMIN APIS:
  - User Management: Authentication and authorization
  - Schema Management: Graph schema operations
  - System Administration: Monitoring and configuration

UTILITY APIS:
  - Health Checks: Service status and diagnostics
  - Statistics: Performance and usage metrics
  - Backup/Restore: Data management operations
```

### Base URLs and Endpoints
```yaml
DEVELOPMENT:
  Base URL: http://localhost:9000
  GraphStudio: http://localhost:14240
  Admin: http://localhost:8123

PRODUCTION:  
  Base URL: https://api.yourdomain.com
  GraphStudio: https://studio.yourdomain.com
  Admin: https://admin.yourdomain.com

COMMON ENDPOINTS:
  Authentication: /requesttoken, /showtoken
  Health: /echo, /version
  Data: /restpp/graph/{graph_name}
  Query: /restpp/query/{graph_name}
  Admin: /gsql/v1/
```

## 🔐 Authentication & Authorization

### Token-Based Authentication
```bash
# Request authentication token
curl -X POST "http://localhost:9000/requesttoken" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tigergraph",
    "password": "tigergraph123",
    "lifetime": "1000000"
  }'

# Response:
{
  "code": "REST-0000",
  "expiration": 1692454800,
  "message": "Generate token successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

# Use token in subsequent requests
curl -X GET "http://localhost:9000/restpp/version" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Basic Authentication Alternative
```bash
# Using basic auth (development only)
curl -X GET "http://localhost:9000/restpp/version" \
  --user "tigergraph:tigergraph123"
```

### Python Authentication Example
```python
import requests
import json
from datetime import datetime, timedelta

class TigerGraphAPI:
    def __init__(self, host='localhost', port=9000, username='tigergraph', password='tigergraph123'):
        self.base_url = f"http://{host}:{port}"
        self.username = username
        self.password = password
        self.token = None
        self.token_expiry = None
        
    def authenticate(self):
        """Get authentication token"""
        url = f"{self.base_url}/requesttoken"
        payload = {
            "username": self.username,
            "password": self.password,
            "lifetime": "3600"  # 1 hour
        }
        
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            data = response.json()
            self.token = data['token']
            # Set expiry time (token lifetime in seconds)
            self.token_expiry = datetime.now() + timedelta(seconds=int(data['expiration']) - int(datetime.now().timestamp()))
            return True
        return False
    
    def get_headers(self):
        """Get authentication headers"""
        if not self.token or datetime.now() >= self.token_expiry:
            self.authenticate()
        
        return {
            'Authorization': f'Bearer {self.token}',
            'Content-Type': 'application/json'
        }
    
    def make_request(self, method, endpoint, data=None, params=None):
        """Make authenticated API request"""
        url = f"{self.base_url}{endpoint}"
        headers = self.get_headers()
        
        response = requests.request(
            method=method,
            url=url,
            headers=headers,
            json=data,
            params=params
        )
        
        return response

# Usage example
tg = TigerGraphAPI()
response = tg.make_request('GET', '/restpp/version')
print(response.json())
```

## 📊 Graph Data Operations

### Vertex Operations

#### Create/Update Vertices
```bash
# Insert single vertex
curl -X POST "http://localhost:9000/restpp/graph/MyGraph/vertices/Person" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vertices": {
      "person1": {
        "name": {"value": "Alice Johnson"},
        "age": {"value": 28},
        "email": {"value": "alice@example.com"}
      }
    }
  }'

# Insert multiple vertices
curl -X POST "http://localhost:9000/restpp/graph/MyGraph/vertices/Person" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vertices": {
      "person1": {
        "name": {"value": "Alice Johnson"},
        "age": {"value": 28}
      },
      "person2": {
        "name": {"value": "Bob Smith"}, 
        "age": {"value": 32}
      },
      "person3": {
        "name": {"value": "Charlie Brown"},
        "age": {"value": 25}
      }
    }
  }'
```

#### Read Vertices
```bash
# Get specific vertex
curl -X GET "http://localhost:9000/restpp/graph/MyGraph/vertices/Person/person1" \
  -H "Authorization: Bearer $TOKEN"

# Get vertices with filter
curl -X GET "http://localhost:9000/restpp/graph/MyGraph/vertices/Person" \
  -H "Authorization: Bearer $TOKEN" \
  -G -d "filter=age>25" -d "limit=10"

# Get vertices with select attributes
curl -X GET "http://localhost:9000/restpp/graph/MyGraph/vertices/Person" \
  -H "Authorization: Bearer $TOKEN" \
  -G -d "select=name,email" -d "limit=5"
```

#### Update Vertices
```bash
# Update vertex attributes
curl -X POST "http://localhost:9000/restpp/graph/MyGraph/vertices/Person/person1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": {"value": "Alice Johnson-Smith"},
    "age": {"value": 29},
    "last_updated": {"value": "2025-08-19"}
  }'

# Upsert vertex (create if doesn't exist)
curl -X POST "http://localhost:9000/restpp/graph/MyGraph/vertices/Person/person4?vertex_must_exist=false" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": {"value": "David Wilson"},
    "age": {"value": 30}
  }'
```

#### Delete Vertices
```bash
# Delete single vertex
curl -X DELETE "http://localhost:9000/restpp/graph/MyGraph/vertices/Person/person1" \
  -H "Authorization: Bearer $TOKEN"

# Delete multiple vertices with filter
curl -X DELETE "http://localhost:9000/restpp/graph/MyGraph/delete_by_type/vertices/Person" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"filter": "age<25"}'
```

### Edge Operations

#### Create Edges
```bash
# Insert single edge
curl -X POST "http://localhost:9000/restpp/graph/MyGraph/edges/Person/person1/Knows/Person/person2" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "strength": {"value": 0.8},
    "since": {"value": "2023-01-15"},
    "relationship_type": {"value": "colleague"}
  }'

# Insert multiple edges
curl -X POST "http://localhost:9000/restpp/graph/MyGraph/edges" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "edges": {
      "Person": {
        "person1": {
          "Knows": {
            "Person": {
              "person2": {
                "strength": {"value": 0.8}
              },
              "person3": {
                "strength": {"value": 0.6}
              }
            }
          }
        }
      }
    }
  }'
```

#### Read Edges
```bash
# Get specific edge
curl -X GET "http://localhost:9000/restpp/graph/MyGraph/edges/Person/person1/Knows/Person/person2" \
  -H "Authorization: Bearer $TOKEN"

# Get all edges of a type
curl -X GET "http://localhost:9000/restpp/graph/MyGraph/edges/Knows" \
  -H "Authorization: Bearer $TOKEN" \
  -G -d "limit=10"

# Get edges from specific vertex
curl -X GET "http://localhost:9000/restpp/graph/MyGraph/vertices/Person/person1/edges" \
  -H "Authorization: Bearer $TOKEN"
```

### Python SDK Examples

#### Vertex Operations with Python
```python
import requests
import json

class TigerGraphClient:
    def __init__(self, api_instance):
        self.api = api_instance
    
    def create_person(self, person_id, name, age, email=None):
        """Create a person vertex"""
        endpoint = f'/restpp/graph/MyGraph/vertices/Person'
        data = {
            "vertices": {
                person_id: {
                    "name": {"value": name},
                    "age": {"value": age}
                }
            }
        }
        
        if email:
            data["vertices"][person_id]["email"] = {"value": email}
        
        response = self.api.make_request('POST', endpoint, data)
        return response.json()
    
    def get_person(self, person_id):
        """Get a person vertex"""
        endpoint = f'/restpp/graph/MyGraph/vertices/Person/{person_id}'
        response = self.api.make_request('GET', endpoint)
        return response.json()
    
    def update_person(self, person_id, **attributes):
        """Update person attributes"""
        endpoint = f'/restpp/graph/MyGraph/vertices/Person/{person_id}'
        data = {}
        
        for key, value in attributes.items():
            data[key] = {"value": value}
        
        response = self.api.make_request('POST', endpoint, data)
        return response.json()
    
    def create_relationship(self, from_person, to_person, strength=1.0, relationship_type="knows"):
        """Create a relationship between two people"""
        endpoint = f'/restpp/graph/MyGraph/edges/Person/{from_person}/Knows/Person/{to_person}'
        data = {
            "strength": {"value": strength},
            "relationship_type": {"value": relationship_type}
        }
        
        response = self.api.make_request('POST', endpoint, data)
        return response.json()
    
    def get_connections(self, person_id, limit=10):
        """Get all connections for a person"""
        endpoint = f'/restpp/graph/MyGraph/vertices/Person/{person_id}/edges'
        params = {"limit": limit}
        
        response = self.api.make_request('GET', endpoint, params=params)
        return response.json()

# Usage example
api = TigerGraphAPI()
client = TigerGraphClient(api)

# Create people
client.create_person("alice", "Alice Johnson", 28, "alice@example.com")
client.create_person("bob", "Bob Smith", 32, "bob@example.com")

# Create relationship
client.create_relationship("alice", "bob", strength=0.8, relationship_type="colleague")

# Get person data
alice_data = client.get_person("alice")
print(f"Alice data: {alice_data}")

# Get Alice's connections
connections = client.get_connections("alice")
print(f"Alice's connections: {connections}")
```

## 🔍 Query Execution

### Running Installed Queries

#### GSQL Query Installation
```sql
-- Example query to install (via GSQL)
CREATE OR REPLACE QUERY find_connections(VERTEX<Person> start_person, INT max_depth=2) FOR GRAPH MyGraph {
  
  OrAccum @@visited_vertices;
  SumAccum<FLOAT> @total_strength;
  
  Start = {start_person};
  
  Result = SELECT tgt
    FROM Start:src -(Knows:e)- Person:tgt
    WHERE src != tgt
    ACCUM tgt.@total_strength += e.strength
    ORDER BY tgt.@total_strength DESC
    LIMIT 10;
  
  PRINT Result AS connections;
}

INSTALL QUERY find_connections
```

#### Execute Query via REST API
```bash
# Run query with parameters
curl -X GET "http://localhost:9000/restpp/query/MyGraph/find_connections" \
  -H "Authorization: Bearer $TOKEN" \
  -G -d "start_person=alice" -d "max_depth=2"

# Run query with JSON parameters
curl -X POST "http://localhost:9000/restpp/query/MyGraph/find_connections" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "start_person": "alice",
    "max_depth": 3
  }'
```

#### Python Query Execution
```python
def run_query(self, query_name, graph_name, **params):
    """Execute an installed GSQL query"""
    endpoint = f'/restpp/query/{graph_name}/{query_name}'
    
    # Convert parameters to proper format
    query_params = {}
    for key, value in params.items():
        if isinstance(value, str):
            query_params[key] = value
        else:
            query_params[key] = str(value)
    
    response = self.api.make_request('GET', endpoint, params=query_params)
    return response.json()

# Usage
result = client.run_query('find_connections', 'MyGraph', start_person='alice', max_depth=2)
print(f"Query result: {result}")
```

### Built-in Query Examples
```bash
# Get vertex count
curl -X GET "http://localhost:9000/restpp/builtins/MyGraph/stat_vertex_number" \
  -H "Authorization: Bearer $TOKEN"

# Get edge count
curl -X GET "http://localhost:9000/restpp/builtins/MyGraph/stat_edge_number" \
  -H "Authorization: Bearer $TOKEN"

# Shortest path between vertices
curl -X GET "http://localhost:9000/restpp/builtins/MyGraph/shortest_ss_pos_wt" \
  -H "Authorization: Bearer $TOKEN" \
  -G -d "source=alice" -d "target=bob"

# PageRank algorithm
curl -X GET "http://localhost:9000/restpp/builtins/MyGraph/tg_pagerank" \
  -H "Authorization: Bearer $TOKEN" \
  -G -d "v_type=Person" -d "e_type=Knows" -d "max_change=0.001" -d "max_iter=25"
```

## 📈 Bulk Data Loading

### JSON Data Loading
```bash
# Load vertices from JSON
curl -X POST "http://localhost:9000/restpp/ddl/MyGraph?tag=load_vertices" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vertices": {
      "Person": {
        "alice": {"name": "Alice Johnson", "age": 28},
        "bob": {"name": "Bob Smith", "age": 32},
        "charlie": {"name": "Charlie Brown", "age": 25}
      },
      "Company": {
        "tech_corp": {"name": "Tech Corp", "industry": "Technology"},
        "finance_inc": {"name": "Finance Inc", "industry": "Finance"}
      }
    },
    "edges": {
      "Person": {
        "alice": {
          "Knows": {
            "Person": {
              "bob": {"strength": 0.8},
              "charlie": {"strength": 0.6}
            }
          },
          "WorksFor": {
            "Company": {
              "tech_corp": {"start_date": "2022-01-15", "position": "Developer"}
            }
          }
        }
      }
    }
  }'
```

### CSV Data Loading
```bash
# Create loading job (via GSQL first)
# Then trigger via REST API
curl -X POST "http://localhost:9000/restpp/ddl/MyGraph/jobs/load_person_csv" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@person_data.csv"
```

### Python Bulk Loading
```python
def bulk_load_data(self, graph_name, vertices_data=None, edges_data=None):
    """Bulk load vertices and edges"""
    endpoint = f'/restpp/ddl/{graph_name}?tag=bulk_load'
    
    data = {}
    if vertices_data:
        data['vertices'] = vertices_data
    if edges_data:
        data['edges'] = edges_data
    
    response = self.api.make_request('POST', endpoint, data)
    return response.json()

# Example usage
vertices = {
    "Person": {
        "user1": {"name": "User One", "age": 25},
        "user2": {"name": "User Two", "age": 30},
        "user3": {"name": "User Three", "age": 35}
    }
}

edges = {
    "Person": {
        "user1": {
            "Knows": {
                "Person": {
                    "user2": {"strength": 0.9},
                    "user3": {"strength": 0.7}
                }
            }
        }
    }
}

result = client.bulk_load_data("MyGraph", vertices, edges)
print(f"Bulk load result: {result}")
```

## 🛠️ Administrative Operations

### Schema Management
```bash
# Get schema information
curl -X GET "http://localhost:9000/gsql/v1/schema" \
  -H "Authorization: Bearer $TOKEN"

# Create vertex type
curl -X POST "http://localhost:9000/gsql/v1/schema/vertextypes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "VertexTypeName": "Product",
    "Attributes": [
      {"AttributeName": "name", "AttributeType": {"Name": "STRING"}},
      {"AttributeName": "price", "AttributeType": {"Name": "FLOAT"}},
      {"AttributeName": "category", "AttributeType": {"Name": "STRING"}}
    ]
  }'

# Create edge type
curl -X POST "http://localhost:9000/gsql/v1/schema/edgetypes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "EdgeTypeName": "Purchases",
    "FromVertexTypeName": "Person",
    "ToVertexTypeName": "Product",
    "Attributes": [
      {"AttributeName": "purchase_date", "AttributeType": {"Name": "DATETIME"}},
      {"AttributeName": "quantity", "AttributeType": {"Name": "INT"}}
    ]
  }'
```

### User Management
```bash
# Create user
curl -X POST "http://localhost:9000/gsql/v1/users" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "new_user",
    "password": "secure_password123"
  }'

# Grant privileges
curl -X POST "http://localhost:9000/gsql/v1/users/new_user/privileges" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "privileges": ["READ_GRAPH", "WRITE_GRAPH"],
    "graph": "MyGraph"
  }'

# List users
curl -X GET "http://localhost:9000/gsql/v1/users" \
  -H "Authorization: Bearer $TOKEN"
```

### System Statistics
```bash
# Get system statistics
curl -X GET "http://localhost:9000/restpp/statistics" \
  -H "Authorization: Bearer $TOKEN"

# Get graph statistics
curl -X GET "http://localhost:9000/restpp/statistics/MyGraph" \
  -H "Authorization: Bearer $TOKEN"

# Get query performance stats
curl -X GET "http://localhost:9000/restpp/query/MyGraph?stats=true" \
  -H "Authorization: Bearer $TOKEN"
```

## 🧪 JavaScript/Node.js Examples

### Complete Node.js Client
```javascript
const axios = require('axios');

class TigerGraphClient {
    constructor(host = 'localhost', port = 9000, username = 'tigergraph', password = 'tigergraph123') {
        this.baseURL = `http://${host}:${port}`;
        this.username = username;
        this.password = password;
        this.token = null;
        this.tokenExpiry = null;
    }
    
    async authenticate() {
        try {
            const response = await axios.post(`${this.baseURL}/requesttoken`, {
                username: this.username,
                password: this.password,
                lifetime: '3600'
            });
            
            this.token = response.data.token;
            this.tokenExpiry = new Date(Date.now() + 3600 * 1000);
            return true;
        } catch (error) {
            console.error('Authentication failed:', error.message);
            return false;
        }
    }
    
    async getHeaders() {
        if (!this.token || new Date() >= this.tokenExpiry) {
            await this.authenticate();
        }
        
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
    }
    
    async request(method, endpoint, data = null, params = null) {
        const headers = await this.getHeaders();
        const config = {
            method,
            url: `${this.baseURL}${endpoint}`,
            headers,
            data,
            params
        };
        
        try {
            const response = await axios(config);
            return response.data;
        } catch (error) {
            console.error(`API request failed:`, error.message);
            throw error;
        }
    }
    
    // Vertex operations
    async createVertex(graphName, vertexType, vertexId, attributes) {
        const endpoint = `/restpp/graph/${graphName}/vertices/${vertexType}`;
        const data = {
            vertices: {
                [vertexId]: Object.entries(attributes).reduce((acc, [key, value]) => {
                    acc[key] = { value };
                    return acc;
                }, {})
            }
        };
        
        return await this.request('POST', endpoint, data);
    }
    
    async getVertex(graphName, vertexType, vertexId) {
        const endpoint = `/restpp/graph/${graphName}/vertices/${vertexType}/${vertexId}`;
        return await this.request('GET', endpoint);
    }
    
    async updateVertex(graphName, vertexType, vertexId, attributes) {
        const endpoint = `/restpp/graph/${graphName}/vertices/${vertexType}/${vertexId}`;
        const data = Object.entries(attributes).reduce((acc, [key, value]) => {
            acc[key] = { value };
            return acc;
        }, {});
        
        return await this.request('POST', endpoint, data);
    }
    
    // Edge operations
    async createEdge(graphName, fromType, fromId, edgeType, toType, toId, attributes = {}) {
        const endpoint = `/restpp/graph/${graphName}/edges/${fromType}/${fromId}/${edgeType}/${toType}/${toId}`;
        const data = Object.entries(attributes).reduce((acc, [key, value]) => {
            acc[key] = { value };
            return acc;
        }, {});
        
        return await this.request('POST', endpoint, data);
    }
    
    // Query operations
    async runQuery(graphName, queryName, params = {}) {
        const endpoint = `/restpp/query/${graphName}/${queryName}`;
        return await this.request('GET', endpoint, null, params);
    }
    
    // Bulk operations
    async bulkLoad(graphName, vertices = {}, edges = {}) {
        const endpoint = `/restpp/ddl/${graphName}?tag=bulk_load`;
        const data = {};
        
        if (Object.keys(vertices).length > 0) {
            data.vertices = vertices;
        }
        if (Object.keys(edges).length > 0) {
            data.edges = edges;
        }
        
        return await this.request('POST', endpoint, data);
    }
    
    // Utility methods
    async getVersion() {
        return await this.request('GET', '/restpp/version');
    }
    
    async echo() {
        return await this.request('GET', '/echo');
    }
    
    async getStatistics(graphName = null) {
        const endpoint = graphName ? `/restpp/statistics/${graphName}` : '/restpp/statistics';
        return await this.request('GET', endpoint);
    }
}

// Usage example
async function example() {
    const tg = new TigerGraphClient();
    
    try {
        // Test connection
        console.log('Testing connection...');
        const version = await tg.getVersion();
        console.log('TigerGraph version:', version);
        
        // Create vertices
        console.log('Creating vertices...');
        await tg.createVertex('MyGraph', 'Person', 'alice', {
            name: 'Alice Johnson',
            age: 28,
            email: 'alice@example.com'
        });
        
        await tg.createVertex('MyGraph', 'Person', 'bob', {
            name: 'Bob Smith', 
            age: 32,
            email: 'bob@example.com'
        });
        
        // Create edge
        console.log('Creating edge...');
        await tg.createEdge('MyGraph', 'Person', 'alice', 'Knows', 'Person', 'bob', {
            strength: 0.8,
            since: '2023-01-15'
        });
        
        // Get vertex
        console.log('Getting vertex...');
        const alice = await tg.getVertex('MyGraph', 'Person', 'alice');
        console.log('Alice data:', JSON.stringify(alice, null, 2));
        
        // Run query (if installed)
        try {
            console.log('Running query...');
            const result = await tg.runQuery('MyGraph', 'find_connections', {
                start_person: 'alice',
                max_depth: 2
            });
            console.log('Query result:', JSON.stringify(result, null, 2));
        } catch (error) {
            console.log('Query not found or not installed');
        }
        
        // Get statistics
        console.log('Getting statistics...');
        const stats = await tg.getStatistics('MyGraph');
        console.log('Graph statistics:', JSON.stringify(stats, null, 2));
        
    } catch (error) {
        console.error('Example failed:', error.message);
    }
}

// Export for use as module
module.exports = TigerGraphClient;

// Run example if called directly
if (require.main === module) {
    example();
}
```

## 🔍 Error Handling & Best Practices

### Common Error Responses
```json
// Authentication error
{
  "code": "REST-1000",
  "message": "Authentication failed",
  "error": true
}

// Vertex not found
{
  "code": "REST-1001", 
  "message": "Vertex does not exist",
  "error": true
}

// Invalid query parameters
{
  "code": "REST-1002",
  "message": "Invalid parameter: limit must be a positive integer",
  "error": true
}

// Rate limiting
{
  "code": "REST-1003",
  "message": "Rate limit exceeded",
  "error": true,
  "retry_after": 60
}
```

### Python Error Handling
```python
import time
from requests.exceptions import RequestException, HTTPError

class TigerGraphError(Exception):
    def __init__(self, message, code=None, response=None):
        self.message = message
        self.code = code
        self.response = response
        super().__init__(self.message)

def make_request_with_retry(self, method, endpoint, data=None, params=None, max_retries=3):
    """Make API request with retry logic"""
    for attempt in range(max_retries + 1):
        try:
            response = self.api.make_request(method, endpoint, data, params)
            
            if response.status_code == 429:  # Rate limited
                retry_after = int(response.headers.get('Retry-After', 60))
                if attempt < max_retries:
                    time.sleep(retry_after)
                    continue
                    
            if response.status_code >= 400:
                error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
                raise TigerGraphError(
                    error_data.get('message', f'HTTP {response.status_code}'),
                    error_data.get('code'),
                    response
                )
            
            return response
            
        except RequestException as e:
            if attempt < max_retries:
                time.sleep(2 ** attempt)  # Exponential backoff
                continue
            raise TigerGraphError(f'Network error: {str(e)}')
    
    raise TigerGraphError('Max retries exceeded')
```

### Performance Best Practices
```python
# Connection pooling
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

class OptimizedTigerGraphAPI:
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        
        # Configure session with connection pooling
        self.session = requests.Session()
        
        # Retry strategy
        retry_strategy = Retry(
            total=3,
            backoff_factor=1,
            status_forcelist=[429, 500, 502, 503, 504],
        )
        
        adapter = HTTPAdapter(
            pool_connections=10,
            pool_maxsize=20,
            max_retries=retry_strategy
        )
        
        self.session.mount("http://", adapter)
        self.session.mount("https://", adapter)
    
    def make_request(self, method, endpoint, data=None, params=None):
        """Use session for connection reuse"""
        url = f"{self.base_url}{endpoint}"
        headers = self.get_headers()
        
        response = self.session.request(
            method=method,
            url=url,
            headers=headers,
            json=data,
            params=params,
            timeout=(5, 30)  # (connect_timeout, read_timeout)
        )
        
        return response
```

---

**🎯 API Integration Summary**:
- ✅ Comprehensive REST API examples with authentication
- ✅ CRUD operations for vertices and edges
- ✅ Query execution and bulk data loading
- ✅ Python and JavaScript/Node.js client libraries
- ✅ Administrative operations and error handling
- ✅ Performance optimization and best practices

**📈 Next Steps**:
1. Set up authentication and test basic connectivity
2. Implement vertex and edge operations
3. Install and execute GSQL queries
4. Build bulk data loading pipelines
5. Add comprehensive error handling

---
*Guide created by SuperClaude Implementation Framework*  
*Last updated: 2025-08-19 16:06:22 UTC*