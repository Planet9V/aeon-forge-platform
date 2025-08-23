# Fresh Start v4 - Tutorials & Usage Examples

**Step-by-step guides for all major project components**

---

## 🚀 **Getting Started Tutorial**

### **1. Project Initialization**

**Start the complete development environment:**
```bash
# Navigate to project directory
cd /home/jim/1_Fresh_Start_v4

# Automatic system startup (runs on project open)
bash scripts/startup-initialization.sh
```

**Expected output:**
```
🚀 SuperClaude Framework: READY (with visual enhancements)
🐝 Claude-Flow Swarm: ACTIVE (with diagram coordination)
🎨 Visual Documentation: OPERATIONAL (26+ diagram types)
🗄️ Database Services: CONNECTED
📡 MCP Servers: OPERATIONAL
```

### **2. Health Check Validation**

**Verify all systems are operational:**
```bash
# Check Kroki visual documentation service
curl http://localhost:8080/health

# Verify database containers
docker ps --filter "name=tigergraph"
docker ps --filter "name=neo4j"

# Test MCP server connectivity
~/.local/bin/mcp-health-check.sh
```

---

## 🎨 **Visual Documentation Tutorial**

### **Tutorial 1: Create Enhanced Documentation**

**Generate documentation with embedded diagrams:**

```bash
# Use enhanced SuperClaude command
/sc:document --visual "System architecture documentation for cybersecurity graph database"
```

**What happens:**
1. SuperClaude analyzes the content for diagram opportunities
2. Mermaid-Visualizer persona activates automatically
3. Kroki service generates visual diagrams
4. Enhanced documentation includes both syntax and rendered visuals

**Example workflow:**
```markdown
# Input: Documentation with diagram code
## System Architecture

```mermaid
graph TD
    A[User Input] --> B[SuperClaude Framework]
    B --> C[Kroki Service]
    C --> D[Visual Output]
```

# Output: Enhanced documentation with embedded SVG
## System Architecture

```mermaid
graph TD
    A[User Input] --> B[SuperClaude Framework]
    B --> C[Kroki Service]
    C --> D[Visual Output]
```

![System Architecture Diagram](docs/generated_diagrams/mermaid_1_abc123.svg)
```

### **Tutorial 2: Multi-Format Diagram Generation**

**Generate diagrams in multiple formats:**

```python
# Python integration example
from src.kroki_integration import create_kroki_client

client = create_kroki_client()

# Multi-format generation
diagram_source = """
graph TD
    A[Fresh Start v4] --> B{Database Choice}
    B -->|Primary| C[TigerGraph 3.9.3]
    B -->|Baseline| D[Neo4j 5.23.0]
    C --> E[GraphKer Migration]
    D --> E
    E --> F[Enhanced AI Analysis]
"""

result = client.generate_multiple_formats(
    diagram_source=diagram_source,
    diagram_type="mermaid",
    output_formats=["svg", "png"]
)

print(f"Generated {result['successful_formats']} formats")
print(f"Success rate: {result['success_rate']*100:.1f}%")
```

### **Tutorial 3: Swarm-Coordinated Diagram Generation**

**Use multi-agent coordination for complex diagrams:**

```python
import asyncio
from src.swarm_kroki_coordination import create_swarm_kroki_coordinator, DiagramType

async def swarm_diagram_tutorial():
    coordinator = create_swarm_kroki_coordinator()
    
    # Create multiple diagram tasks
    tasks = [
        coordinator.create_diagram_task(
            content="""
            graph TD
                A[SuperClaude] --> B[Swarm Coordination]
                B --> C[Specialized Agents]
                C --> D[Parallel Processing]
            """,
            diagram_type=DiagramType.MERMAID,
            output_format="svg",
            description="SuperClaude swarm architecture"
        ),
        coordinator.create_diagram_task(
            content="""
            @startuml
            participant User
            participant SuperClaude
            participant Swarm
            participant Kroki
            
            User -> SuperClaude: /sc:document --visual
            SuperClaude -> Swarm: Coordinate agents
            Swarm -> Kroki: Generate diagrams
            Kroki --> Swarm: Return visuals
            Swarm --> SuperClaude: Enhanced content
            SuperClaude --> User: Visual documentation
            @enduml
            """,
            diagram_type=DiagramType.PLANTUML,
            output_format="png",
            description="Interaction sequence"
        )
    ]
    
    # Coordinate generation across agents
    results = await coordinator.coordinate_multi_diagram_generation(tasks)
    
    print(f"Coordination Results:")
    print(f"  Success Rate: {results['coordination_summary']['success_rate']*100:.1f}%")
    print(f"  Total Time: {results['coordination_summary']['total_execution_time']:.2f}s")
    print(f"  Agent Distribution: {results['agent_assignments']}")

# Run the tutorial
asyncio.run(swarm_diagram_tutorial())
```

---

## 🗄️ **Database Operations Tutorial**

### **Tutorial 4: TigerGraph Management**

**Work with TigerGraph database:**

```bash
# Access TigerGraph container
docker exec -it tigergraph_dev_windows bash

# Check service status
gadmin status all

# Access GSQL shell
gsql

# Create cybersecurity graph
CREATE GRAPH CyberSecurity()
USE GRAPH CyberSecurity

# Create vertex types for cybersecurity data
CREATE VERTEX CVE (PRIMARY_ID id STRING, description STRING, score FLOAT, published DATETIME)
CREATE VERTEX CWE (PRIMARY_ID id STRING, name STRING, description STRING)
CREATE VERTEX CAPEC (PRIMARY_ID id STRING, name STRING, description STRING)

# Create edge types
CREATE DIRECTED EDGE CVE_TO_CWE (FROM CVE, TO CWE)
CREATE DIRECTED EDGE CWE_TO_CAPEC (FROM CWE, TO CAPEC)

# Install schema
CREATE SCHEMA_CHANGE JOB add_schema FOR GRAPH CyberSecurity {
    ADD VERTEX CVE, CWE, CAPEC;
    ADD EDGE CVE_TO_CWE, CWE_TO_CAPEC;
}
RUN SCHEMA_CHANGE JOB add_schema
```

**Access GraphStudio UI:**
```bash
# Open in browser
http://localhost:14240

# Login and explore graphical interface
# Navigate: CyberSecurity graph → Schema → Data
```

### **Tutorial 5: Neo4j Operations**

**Work with Neo4j baseline database:**

```bash
# Access Neo4j Cypher shell
docker exec -it neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025!

# Basic queries
MATCH (n) RETURN count(n);

# Create sample cybersecurity data
CREATE (cve:CVE {id: 'CVE-2024-0001', description: 'Sample vulnerability', score: 7.5})
CREATE (cwe:CWE {id: 'CWE-79', name: 'Cross-site Scripting'})
CREATE (cve)-[:RELATES_TO]->(cwe)

# Query relationships
MATCH (cve:CVE)-[r:RELATES_TO]->(cwe:CWE) 
RETURN cve.id, cve.score, cwe.name;
```

**Access Neo4j Browser:**
```bash
# Open in browser
http://localhost:7474

# Login: neo4j / graphker2025!
# Explore visual query interface
```

---

## 🤖 **AI Framework Tutorial**

### **Tutorial 6: SuperClaude Persona System**

**Work with specialized AI personas:**

```bash
# Activate specific personas manually
/sc:analyze --persona-security "Analyze authentication vulnerabilities"
/sc:implement --persona-backend "Create REST API for graph queries"
/sc:document --persona-scribe "Write technical documentation"

# Auto-activation based on keywords
/sc:analyze "performance bottlenecks"  # → performance persona
/sc:implement "user interface"         # → frontend persona
/sc:troubleshoot "database connection" # → analyzer persona
```

**Enhanced commands with visual integration:**
```bash
# Analysis with automatic diagrams
/sc:analyze --diagram "TigerGraph to Neo4j migration strategy"

# Documentation with embedded visuals
/sc:document --visual "GraphKer conversion process documentation"

# Design with real-time rendering
/sc:design --render "Cybersecurity data pipeline architecture"
```

### **Tutorial 7: Claude-Flow Swarm Operations**

**Initialize and manage swarm:**

```bash
# Initialize swarm with mesh topology
npx claude-flow@alpha swarm init --topology mesh --agents 6

# Check swarm status
npx claude-flow@alpha swarm status

# Orchestrate complex tasks
npx claude-flow@alpha task orchestrate "Analyze GraphKer migration requirements and create implementation plan"

# Memory management
npx claude-flow@alpha memory store "migration_status" "Phase 1 complete" --namespace "project"
npx claude-flow@alpha memory retrieve "migration_status" --namespace "project"
```

---

## 🔍 **Analysis & Testing Tutorial**

### **Tutorial 8: Comprehensive Testing**

**Test all system components:**

```bash
# Test Kroki integration
/sc:test "the kroki generation capabilities"

# Test database connectivity
docker exec -it tigergraph_dev_windows gadmin status all
docker exec -it neo4j_graphker_windows cypher-shell -u neo4j -p graphker2025! -c "MATCH (n) RETURN count(n);"

# Test SuperClaude framework
/sc:analyze "system health and integration status"

# Test visual documentation
curl -s http://localhost:8080/health | python -m json.tool
```

### **Tutorial 9: Performance Analysis**

**Analyze system performance:**

```python
# Performance testing script
from src.kroki_integration import create_kroki_client
import time

client = create_kroki_client()

# Test cache performance
diagram = "graph TD\n    A[Performance Test] --> B[Cache Analysis]"

# First generation (cache miss)
start = time.time()
result1 = client.generate_diagram(diagram, "mermaid", "svg")
first_time = time.time() - start

# Second generation (cache hit)
start = time.time()
result2 = client.generate_diagram(diagram, "mermaid", "svg")
second_time = time.time() - start

print(f"Cache miss: {first_time:.3f}s ({result1['source']})")
print(f"Cache hit: {second_time:.3f}s ({result2['source']})")
print(f"Performance improvement: {((first_time - second_time) / first_time * 100):.1f}%")
```

---

## 🚨 **Troubleshooting Tutorial**

### **Tutorial 10: Common Issue Resolution**

**1. Kroki Service Not Responding**
```bash
# Check container status
docker ps --filter "name=kroki"

# Restart Kroki services
cd config
docker-compose -f docker-compose-kroki.yml restart

# Verify health
curl http://localhost:8080/health
```

**2. Database Connection Issues**
```bash
# Check TigerGraph
docker logs tigergraph_dev_windows --tail 20
docker exec -it tigergraph_dev_windows gadmin status all

# Check Neo4j
docker logs neo4j_graphker_windows --tail 20
curl -u neo4j:graphker2025! http://localhost:7474/db/data/
```

**3. SuperClaude Framework Issues**
```bash
# Reinitialize system
bash scripts/startup-initialization.sh

# Check MCP servers
~/.local/bin/mcp-health-check.sh

# Validate integration
python -c "from src.kroki_integration import kroki_available; print('✅' if kroki_available() else '❌')"
```

### **Tutorial 11: Performance Optimization**

**Optimize system performance:**

```bash
# Clear Kroki cache for fresh start
python -c "from src.kroki_integration import create_kroki_client; create_kroki_client().clear_cache()"

# Monitor Docker resource usage
docker stats --no-stream

# Optimize database queries
# TigerGraph: Use optimized GSQL queries
# Neo4j: Create appropriate indexes
```

---

## 🎯 **Advanced Integration Tutorial**

### **Tutorial 12: Custom Diagram Agent Creation**

**Create specialized diagram generation workflows:**

```python
from src.swarm_kroki_coordination import SwarmKrokiCoordinator, DiagramType, AgentSpecialization
import asyncio

class CustomDiagramWorkflow:
    def __init__(self):
        self.coordinator = SwarmKrokiCoordinator()
    
    async def create_cybersecurity_documentation(self, threat_data):
        """Create comprehensive cybersecurity documentation suite"""
        
        tasks = []
        
        # 1. Threat landscape overview
        threat_overview = self.coordinator.create_diagram_task(
            content=self._generate_threat_landscape(threat_data),
            diagram_type=DiagramType.MERMAID,
            output_format="svg",
            priority=1,
            description="Cybersecurity threat landscape overview"
        )
        tasks.append(threat_overview)
        
        # 2. Attack vector analysis
        attack_vectors = self.coordinator.create_diagram_task(
            content=self._generate_attack_vectors(threat_data),
            diagram_type=DiagramType.PLANTUML,
            output_format="png",
            priority=2,
            description="Attack vector analysis diagram"
        )
        tasks.append(attack_vectors)
        
        # 3. Mitigation strategy flowchart
        mitigation_flow = self.coordinator.create_diagram_task(
            content=self._generate_mitigation_flow(threat_data),
            diagram_type=DiagramType.BPMN,
            output_format="svg",
            priority=3,
            description="Security mitigation workflow"
        )
        tasks.append(mitigation_flow)
        
        # Coordinate generation across specialized agents
        results = await self.coordinator.coordinate_multi_diagram_generation(tasks)
        
        return results
    
    def _generate_threat_landscape(self, data):
        return """
        graph TD
            A[Threat Landscape] --> B[CVE Vulnerabilities]
            A --> C[CWE Weaknesses]
            A --> D[CAPEC Attack Patterns]
            B --> E[High Severity]
            B --> F[Medium Severity]
            C --> G[Input Validation]
            C --> H[Authentication]
            D --> I[Social Engineering]
            D --> J[Technical Attacks]
        """
    
    def _generate_attack_vectors(self, data):
        return """
        @startuml
        title Attack Vector Analysis
        
        actor Attacker
        participant "Web Application" as Web
        participant "Database" as DB
        participant "Security Controls" as SEC
        
        Attacker -> Web: Malicious Input
        Web -> SEC: Validation Check
        alt Input Validated
            SEC -> Web: Clean Input
            Web -> DB: Safe Query
        else Input Not Validated
            Web -> DB: Malicious Query
            DB -> Web: Sensitive Data
            Web -> Attacker: Data Breach
        end
        @enduml
        """
    
    def _generate_mitigation_flow(self, data):
        return """
        <?xml version="1.0" encoding="UTF-8"?>
        <definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL">
          <process id="SecurityMitigation">
            <startEvent id="ThreatDetected" name="Threat Detected"/>
            <task id="AssessRisk" name="Assess Risk Level"/>
            <exclusiveGateway id="RiskLevel" name="Risk Level?"/>
            <task id="ImmediateResponse" name="Immediate Response"/>
            <task id="StandardResponse" name="Standard Response"/>
            <endEvent id="ThreatMitigated" name="Threat Mitigated"/>
          </process>
        </definitions>
        """

# Usage example
async def cybersecurity_tutorial():
    workflow = CustomDiagramWorkflow()
    threat_data = {"cves": 150, "cwes": 75, "capecs": 45}
    
    results = await workflow.create_cybersecurity_documentation(threat_data)
    
    print(f"Generated {results['coordination_summary']['successful']} diagrams")
    print(f"Total execution time: {results['coordination_summary']['total_execution_time']:.2f}s")
    
    for result in results['results']['successful']:
        print(f"  - {result['task_id']}: {result['content_size']} bytes")

# Run the advanced tutorial
asyncio.run(cybersecurity_tutorial())
```

---

## 📚 **Additional Resources**

### **Complete Examples Repository**
- **Basic Usage**: See individual source files for simple examples
- **Advanced Integration**: Custom workflows and specialized use cases
- **Performance Optimization**: Caching, parallel processing, error handling
- **Testing Suites**: Comprehensive validation and health checks

### **Documentation References**
- **API Reference**: `docs/API_REFERENCE.md`
- **Project Index**: `PROJECT_INDEX.md`
- **Quick Reference**: `docs/QUICK_REFERENCE.md`
- **Integration Report**: `docs/KROKI_INTEGRATION_REPORT.md`
- **Test Results**: `docs/KROKI_TEST_REPORT.md`

### **Configuration Files**
- **Main Config**: `CLAUDE.md`
- **Kroki Docker**: `config/docker-compose-kroki.yml`
- **Mermaid Persona**: `config/mermaid-visualizer-persona.md`
- **Startup Script**: `scripts/startup-initialization.sh`

---

**🎯 These tutorials provide comprehensive coverage of all project capabilities. Start with the Getting Started tutorial and progress through the specialized topics based on your needs.**