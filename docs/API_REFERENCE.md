# Fresh Start v4 - API Reference Documentation

**Complete API documentation for all project components**

---

## 🎨 **Kroki Integration APIs**

### **KrokiClient** (`src/kroki_integration.py`)

**Primary REST API client for diagram generation with caching and error handling**

#### **Constructor**
```python
KrokiClient(base_url="http://localhost:8080", cache_dir=None, timeout=30)
```

#### **Core Methods**

**`generate_diagram(diagram_source, diagram_type, output_format="svg", use_cache=True, save_to_file=None)`**
```python
# Generate diagram with comprehensive error handling
result = client.generate_diagram(
    diagram_source="graph TD\n    A[Start] --> B[End]",
    diagram_type="mermaid",
    output_format="svg",
    use_cache=True,
    save_to_file="/path/to/output.svg"
)

# Returns:
{
    "success": True,
    "content": bytes,
    "content_type": "image/svg+xml",
    "content_size": 8542,
    "response_time": 0.285,
    "source": "generated",  # or "cache"
    "cache_key": "md5hash",
    "saved_to": "/path/to/output.svg"
}
```

**`health_check()`**
```python
# Check service health with detailed status
health = client.health_check()

# Returns:
{
    "healthy": True,
    "status_code": 200,
    "response_time": 0.089,
    "service_version": {"kroki": {"number": "0.28.0"}},
    "service_status": "pass"
}
```

**`get_supported_formats()`**
```python
# Get all supported diagram types and output formats
formats = client.get_supported_formats()

# Returns:
{
    "diagram_types": ["mermaid", "plantuml", "graphviz", ...],
    "output_formats": ["svg", "png", "pdf", "txt"],
    "total_diagram_types": 26
}
```

**`generate_multiple_formats(diagram_source, diagram_type, output_formats=["svg", "png"])`**
```python
# Generate same diagram in multiple formats
results = client.generate_multiple_formats(
    diagram_source="graph TD\n    A-->B",
    diagram_type="mermaid",
    output_formats=["svg", "png", "pdf"]
)

# Returns:
{
    "total_formats": 3,
    "successful_formats": 2,
    "success_rate": 0.67,
    "results": {"svg": {...}, "png": {...}, "pdf": {...}},
    "successful_list": ["svg", "png"]
}
```

#### **Supported Diagram Types** (26 Total)
- **Primary**: `mermaid`, `plantuml`, `graphviz`, `d2`, `c4plantuml`
- **Specialized**: `bpmn`, `excalidraw`, `structurizr`, `erd`, `nomnoml`
- **Extended**: `blockdiag`, `seqdiag`, `actdiag`, `ditaa`, `dbml`
- **Advanced**: `vega`, `vegalite`, `wavedrom`, `bytefield`, `tikz`

#### **Output Formats**
- **SVG**: Vector graphics (recommended for web/documentation)
- **PNG**: Raster images (presentations, reports)
- **PDF**: Print-ready documents (limited diagram type support)
- **TXT**: Text-based output (accessibility)

---

### **SuperClaudeKrokiIntegration** (`src/superclaude_kroki_integration.py`)

**Enhanced SuperClaude commands with visual diagram generation**

#### **Constructor**
```python
SuperClaudeKrokiIntegration(kroki_base_url="http://localhost:8080")
```

#### **Core Methods**

**`enhance_document_command(content, include_visuals=True, output_formats=["svg"])`**
```python
# Enhance documentation with visual diagrams
integration = create_superclaude_kroki_integration()
enhanced = integration.enhance_document_command(
    content=markdown_content_with_diagram_blocks,
    include_visuals=True,
    output_formats=["svg", "png"]
)

# Returns:
{
    "content": "enhanced_markdown_with_embedded_diagrams",
    "original_content": "original_markdown",
    "visuals": [
        {
            "name": "mermaid_1_abc123",
            "type": "mermaid",
            "output_format": "svg",
            "file_path": "/path/to/diagram.svg",
            "file_size": 8542,
            "syntax": "graph TD...",
            "cache_key": "md5hash",
            "source": "generated"
        }
    ],
    "visual_count": 1,
    "enhanced": True,
    "output_directory": "/path/to/generated_diagrams"
}
```

**`enhance_analyze_command(analysis_results, generate_architecture_diagram=True)`**
```python
# Enhance analysis with visual diagrams
enhanced_analysis = integration.enhance_analyze_command(
    analysis_results={
        "complexity": 0.8,
        "components": ["Service A", "Service B", "Database"],
        "relationships": ["A->B", "B->DB"]
    },
    generate_architecture_diagram=True
)

# Returns: Original analysis + visual_diagrams array
{
    # ... original analysis results
    "visual_diagrams": [
        {
            "type": "architecture_analysis",
            "file_path": "/path/to/analysis_architecture.svg",
            "syntax": "graph TD\n    C1[Service A]...",
            "description": "Auto-generated architecture diagram"
        }
    ],
    "enhanced_with_visuals": True
}
```

**`create_superclaude_diagram(diagram_type, content_description, output_formats=["svg"])`**
```python
# Create framework-specific diagrams
result = integration.create_superclaude_diagram(
    diagram_type="mermaid",
    content_description="SuperClaude workflow with swarm coordination",
    output_formats=["svg", "png"]
)

# Returns:
{
    "success": True,
    "diagram_syntax": "graph TD\n    A[SuperClaude]...",
    "results": {"svg": {...}, "png": {...}},
    "successful_formats": ["svg", "png"],
    "description": "SuperClaude workflow with swarm coordination"
}
```

**`get_integration_status()`**
```python
# Get comprehensive integration status
status = integration.get_integration_status()

# Returns:
{
    "integration_ready": True,
    "kroki_service": {
        "healthy": True,
        "url": "http://localhost:8080",
        "response_time": 0.089,
        "version": "0.28.0"
    },
    "capabilities": {
        "supported_diagram_types": 26,
        "supported_output_formats": 4,
        "diagram_types": ["mermaid", "plantuml", ...]
    },
    "storage": {
        "output_directory": "/path/to/generated_diagrams",
        "cache_files": 15,
        "generated_diagrams": 23
    },
    "features": {
        "document_enhancement": True,
        "analyze_enhancement": True,
        "multi_format_generation": True,
        "caching": True,
        "auto_embedding": True
    }
}
```

---

### **SwarmKrokiCoordinator** (`src/swarm_kroki_coordination.py`)

**Multi-agent coordination for diagram generation with specialized agents**

#### **Constructor**
```python
SwarmKrokiCoordinator(kroki_base_url="http://localhost:8080")
```

#### **Core Classes**

**`DiagramTask`**
```python
@dataclass
class DiagramTask:
    task_id: str
    content: str
    diagram_type: DiagramType
    output_format: str
    priority: int
    description: str = ""
    assigned_agent: Optional[str] = None
    agent_specialization: Optional[AgentSpecialization] = None
    status: str = "pending"  # pending, assigned, executing, completed, failed
    result: Optional[Dict[str, Any]] = None
    created_timestamp: float = None
    started_timestamp: Optional[float] = None
    completed_timestamp: Optional[float] = None
```

**`DiagramType` (Enum)**
```python
class DiagramType(Enum):
    MERMAID = "mermaid"
    PLANTUML = "plantuml"
    GRAPHVIZ = "graphviz"
    C4PLANTUML = "c4plantuml"
    D2 = "d2"
    BPMN = "bpmn"
    EXCALIDRAW = "excalidraw"
    # ... additional types
```

**`AgentSpecialization` (Enum)**
```python
class AgentSpecialization(Enum):
    VISUAL_DOCUMENTATION = "visual_documentation"
    SYSTEM_ARCHITECTURE = "system_architecture"
    PROCESS_DOCUMENTATION = "process_documentation"
    TECHNICAL_ANALYSIS = "technical_analysis"
    UI_UX_DESIGN = "ui_ux_design"
```

#### **Core Methods**

**`create_diagram_task(content, diagram_type, output_format="svg", priority=1, description="")`**
```python
# Create new diagram generation task
task = coordinator.create_diagram_task(
    content="graph TD\n    A[User] --> B[System]",
    diagram_type=DiagramType.MERMAID,
    output_format="svg",
    priority=1,
    description="User interaction flow"
)

# Returns: DiagramTask instance
```

**`assign_diagram_task(task)`**
```python
# Assign task to best available agent
assigned_agent = coordinator.assign_diagram_task(task)

# Returns: Agent name (str) or None if no capable agents
# "visual_documentation_agent", "system_architecture_agent", etc.
```

**`execute_diagram_task(task)` (async)**
```python
# Execute single diagram generation task
result = await coordinator.execute_diagram_task(task)

# Returns:
{
    "task_id": "diagram_task_123_456789",
    "agent": "visual_documentation_agent",
    "status": "success",
    "execution_time": 0.285,
    "diagram_path": "/path/to/swarm_diagram_task_123.svg",
    "content_size": 8542,
    "cache_source": "generated"
}
```

**`coordinate_multi_diagram_generation(tasks)` (async)**
```python
# Coordinate generation of multiple diagrams in parallel
results = await coordinator.coordinate_multi_diagram_generation([task1, task2, task3])

# Returns:
{
    "coordination_summary": {
        "total_tasks": 3,
        "successful": 3,
        "failed": 0,
        "success_rate": 1.0,
        "total_execution_time": 0.92,
        "average_task_time": 0.31
    },
    "agent_assignments": {
        "visual_documentation_agent": 2,
        "system_architecture_agent": 1
    },
    "results": {
        "successful": [result1, result2, result3],
        "failed": []
    },
    "performance_metrics": {
        "cache_hit_rate": 0.33,
        "diagrams_per_second": 3.26
    }
}
```

**`create_superclaude_documentation_suite(documentation_request)` (async)**
```python
# Create comprehensive documentation suite with multiple diagram types
suite_result = await coordinator.create_superclaude_documentation_suite(
    "SuperClaude framework architecture and workflow"
)

# Generates:
# 1. System Architecture Overview (Mermaid)
# 2. Process Workflow (Mermaid sequence)  
# 3. Component Interaction (PlantUML)
```

**`get_coordination_status()`**
```python
# Get comprehensive coordination status
status = coordinator.get_coordination_status()

# Returns:
{
    "coordination_overview": {
        "active_tasks": 2,
        "completed_tasks": 15,
        "total_tasks_processed": 17
    },
    "status_breakdown": {
        "pending": 1,
        "assigned": 1,
        "executing": 0,
        "completed": 15,
        "failed": 0
    },
    "agent_workloads": {
        "visual_documentation_agent": {"active_tasks": 1, "total_handled": 7},
        "system_architecture_agent": {"active_tasks": 0, "total_handled": 5},
        # ... other agents
    },
    "performance_statistics": {
        "total_tasks_assigned": 17,
        "total_tasks_completed": 15,
        "total_diagrams_generated": 15,
        "average_response_time": 0.31,
        "cache_hit_rate": 0.85
    },
    "kroki_service": {
        "healthy": True,
        "response_time": 0.089,
        "version": "0.28.0"
    },
    "capabilities": {
        "available_agents": 5,
        "supported_diagram_types": 10,
        "agent_specializations": ["visual_documentation", "system_architecture", ...]
    }
}
```

#### **Agent Capabilities Matrix**
```python
agent_capabilities = {
    "visual_documentation_agent": {
        "specialization": AgentSpecialization.VISUAL_DOCUMENTATION,
        "diagram_types": [DiagramType.MERMAID, DiagramType.PLANTUML, DiagramType.BLOCKDIAG],
        "strengths": ["process_flows", "user_guides", "documentation"]
    },
    "system_architecture_agent": {
        "specialization": AgentSpecialization.SYSTEM_ARCHITECTURE,
        "diagram_types": [DiagramType.C4PLANTUML, DiagramType.STRUCTURIZR, DiagramType.GRAPHVIZ],
        "strengths": ["system_design", "component_architecture", "infrastructure"]
    },
    "process_documentation_agent": {
        "specialization": AgentSpecialization.PROCESS_DOCUMENTATION,
        "diagram_types": [DiagramType.MERMAID, DiagramType.SEQDIAG, DiagramType.BPMN],
        "strengths": ["workflows", "sequence_diagrams", "business_processes"]
    },
    "technical_analysis_agent": {
        "specialization": AgentSpecialization.TECHNICAL_ANALYSIS,
        "diagram_types": [DiagramType.GRAPHVIZ, DiagramType.D2, DiagramType.PLANTUML],
        "strengths": ["data_flows", "network_diagrams", "technical_analysis"]
    },
    "ui_ux_design_agent": {
        "specialization": AgentSpecialization.UI_UX_DESIGN,
        "diagram_types": [DiagramType.EXCALIDRAW, DiagramType.MERMAID],
        "strengths": ["wireframes", "user_journeys", "interface_design"]
    }
}
```

---

## 🗄️ **Database APIs**

### **TigerGraph Connection**
```python
# TigerGraph REST API endpoints
BASE_URL = "http://localhost:9000"
GRAPHSTUDIO_URL = "http://localhost:14240"

# Example API calls
import requests

# Health check
response = requests.get(f"{BASE_URL}/echo")

# Graph statistics
response = requests.get(f"{BASE_URL}/graph/CyberSecurity/vertices")

# GSQL queries
response = requests.post(f"{BASE_URL}/gsqlserver/gsql/file", 
                        data={"graph": "CyberSecurity", "query": "..."})
```

### **Neo4j Connection**
```python
from neo4j import GraphDatabase

# Connection setup
driver = GraphDatabase.driver("bolt://localhost:7687", 
                             auth=("neo4j", "graphker2025!"))

# Session usage
with driver.session() as session:
    result = session.run("MATCH (n) RETURN count(n) as count")
    count = result.single()["count"]
    
# Cypher queries
def run_query(query, parameters=None):
    with driver.session() as session:
        result = session.run(query, parameters)
        return [record for record in result]
```

---

## 🤖 **SuperClaude Framework APIs**

### **Command Integration**
```bash
# Enhanced commands with visual capabilities
/sc:document --visual "content description"
/sc:analyze --diagram "analysis target"
/sc:design --render "design specification"
/sc:test "testing target"
/sc:index  # Generate project documentation
```

### **Persona System**
```yaml
# 11 specialized personas
personas:
  architect: "Systems design and architecture"
  analyzer: "Root cause analysis and investigation"
  frontend: "UI/UX and accessibility specialist"
  backend: "API and infrastructure specialist"
  security: "Threat modeling and compliance"
  performance: "Optimization and bottleneck elimination"
  qa: "Testing and quality assurance"
  devops: "Infrastructure and deployment"
  mentor: "Education and knowledge transfer"
  scribe: "Documentation and writing"
  mermaid-visualizer: "Diagram generation specialist"
```

### **MCP Server Integration**
```python
# Available MCP servers
mcp_servers = {
    "context7": "Library documentation and patterns",
    "sequential": "Complex analysis and thinking",
    "perplexity": "Research and information gathering",
    "playwright": "Browser automation and testing"
}

# Auto-activation patterns
auto_activation = {
    "context7": ["library imports", "framework questions"],
    "sequential": ["complex debugging", "system design"],
    "perplexity": ["research queries", "information lookup"],
    "playwright": ["testing workflows", "E2E validation"]
}
```

---

## 🔧 **Factory Functions & Utilities**

### **Quick Creation Functions**
```python
# Kroki client
from src.kroki_integration import create_kroki_client
client = create_kroki_client("http://localhost:8080")

# SuperClaude integration
from src.superclaude_kroki_integration import create_superclaude_kroki_integration
integration = create_superclaude_kroki_integration("http://localhost:8080")

# Swarm coordinator
from src.swarm_kroki_coordination import create_swarm_kroki_coordinator
coordinator = create_swarm_kroki_coordinator("http://localhost:8080")
```

### **Health Check Functions**
```python
# Service availability
from src.kroki_integration import kroki_available
if kroki_available():
    print("Kroki service is ready")

# Integration readiness
from src.superclaude_kroki_integration import superclaude_kroki_ready
if superclaude_kroki_ready():
    print("SuperClaude integration is ready")

# Swarm coordination readiness
from src.swarm_kroki_coordination import swarm_kroki_coordination_ready
if swarm_kroki_coordination_ready():
    print("Swarm coordination is ready")
```

---

## 📊 **Error Handling**

### **Error Types**
```python
# Kroki client error types
error_types = {
    "service_unavailable": "Kroki service not responding",
    "connection_error": "Network connection failed",
    "timeout": "Request timeout exceeded",
    "http_error": "HTTP error with status code",
    "invalid_diagram_type": "Unsupported diagram type",
    "invalid_output_format": "Unsupported output format",
    "malformed_syntax": "Invalid diagram syntax",
    "unknown_error": "Unexpected error occurred"
}

# Error handling example
result = client.generate_diagram(content, type, format)
if not result["success"]:
    error_type = result.get("error_type")
    error_message = result.get("error")
    # Handle specific error types
```

### **Graceful Degradation**
```python
# Fallback strategies
fallback_strategies = {
    "kroki_unavailable": "Return syntax-only output",
    "format_unsupported": "Use default SVG format",
    "syntax_invalid": "Return error with suggestions",
    "cache_unavailable": "Generate without caching",
    "agent_unavailable": "Use default single-agent processing"
}
```

---

## 🎯 **Performance Optimization**

### **Caching System**
```python
# Cache configuration
cache_config = {
    "enable_caching": True,
    "cache_directory": "/home/jim/1_Fresh_Start_v4/docs/generated_diagrams/cache",
    "cache_key_algorithm": "MD5 hash of content + type + format",
    "cache_ttl": "Infinite (manual invalidation)",
    "cache_compression": "Automatic for large files"
}

# Cache operations
client.clear_cache()  # Clear all cached diagrams
client._get_cached_diagram(cache_key)  # Retrieve cached content
client._cache_diagram(cache_key, content)  # Store in cache
```

### **Performance Metrics**
```python
# Tracking metrics
performance_metrics = {
    "generation_time": "Time to generate new diagrams",
    "cache_hit_rate": "Percentage of cache hits vs misses",
    "success_rate": "Percentage of successful operations",
    "average_response_time": "Average time across all operations",
    "diagrams_per_second": "Throughput for multi-diagram operations"
}
```

---

**🔗 This API reference provides complete documentation for all project components. For implementation examples, see the source files and test suites.**