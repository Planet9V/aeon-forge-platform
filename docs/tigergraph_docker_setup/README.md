# TigerGraph Docker Development Setup

**Created**: 2025-08-18 23:34:07 UTC  
**Version**: 1.0.0  
**Environment**: Windows 10 Docker Development  
**Status**: Ready for Use ✅

## 🚀 Quick Start (2 Minutes)

### Option 1: Docker Compose (Recommended)
```bash
cd /home/jim/1_Fresh_Start_v4/docs/tigergraph_docker_setup
docker-compose -f configuration/docker_compose_2025_08_18.yml up -d
```

### Option 2: Manual Docker Run
```bash
source .env
docker run -d \
  --name tigergraph_dev \
  -p 9000:9000 -p 14240:14240 -p 8123:8123 \
  -e TG_USER=tigergraph -e TG_PASSWORD=tigergraph123 \
  docker.tigergraph.com/tigergraph:latest
```

## 🔐 Access Information (Development Environment)

| Service | URL | Username | Password |
|---------|-----|----------|----------|
| **GraphStudio** | http://localhost:14240 | tigergraph | tigergraph123 |
| **Admin Portal** | http://localhost:8123 | tigergraph | admin123 |
| **REST API** | http://localhost:9000/restpp | tigergraph | tigergraph123 |

## 📁 Documentation Structure

```
tigergraph_docker_setup/
├── README.md                                    # This file - Overview & quick start
├── .env                                        # Environment variables & secrets
├── installation/
│   └── docker_setup_guide_2025_08_18.md       # Complete setup instructions
├── configuration/
│   └── docker_compose_2025_08_18.yml          # Docker Compose configuration
├── reference/
│   └── connection_reference_2025_08_18.md     # Connection details & troubleshooting
└── troubleshooting/
    └── (Created as needed)
```

## 🛠️ Essential Commands

### Container Management
```bash
# Start TigerGraph
docker start tigergraph_dev

# Stop TigerGraph  
docker stop tigergraph_dev

# View logs
docker logs tigergraph_dev

# Shell access
docker exec -it tigergraph_dev bash

# GSQL access
docker exec -it tigergraph_dev gsql
```

### Quick Health Check
```bash
# Test all services
curl http://localhost:9000/echo        # REST API
curl http://localhost:8123/api/ping    # Admin API
curl -I http://localhost:14240         # GraphStudio
```

## 🔧 Troubleshooting

### Common Issues
- **Port conflicts**: See reference/connection_reference_2025_08_18.md
- **Container won't start**: Check Docker Desktop is running
- **GraphStudio not loading**: Wait 2-3 minutes for full startup
- **Authentication issues**: Use credentials from .env file

### Get Help
1. Check container logs: `docker logs tigergraph_dev`
2. Verify services: `docker exec tigergraph_dev gadmin status`
3. Restart container: `docker restart tigergraph_dev`

## 📊 What's Included

### Development Features
- ✅ TigerGraph Community Edition
- ✅ GraphStudio Web Interface
- ✅ REST API endpoints
- ✅ GSQL command line access
- ✅ Admin portal
- ✅ Persistent data volumes
- ✅ Health monitoring
- ✅ Backup capabilities

### Security & Access
- ✅ Development credentials clearly documented
- ✅ All passwords and tokens in .env file
- ✅ Connection reference for easy access
- ✅ Multiple access methods (web, CLI, API)

### Documentation
- ✅ Timestamped files with descriptive names
- ✅ Well-organized directory structure
- ✅ Version controlled setup
- ✅ Easy reference guides
- ✅ Troubleshooting documentation

## 🎯 Next Steps

1. **Start Container**: Use Quick Start commands above
2. **Access GraphStudio**: http://localhost:14240 (tigergraph/tigergraph123)
3. **Create First Graph**: Follow GraphStudio tutorials
4. **Explore GSQL**: `docker exec -it tigergraph_dev gsql`
5. **Test REST API**: Use provided curl commands

## 📱 Mobile Quick Reference

**Essential URLs**: 
- GraphStudio: localhost:14240
- Admin: localhost:8123  
- API: localhost:9000

**Credentials**: tigergraph/tigergraph123

**Container**: `docker exec -it tigergraph_dev gsql`

---

**🔄 Maintained By**: SuperClaude Documentation System  
**📞 Support**: All credentials and troubleshooting info in reference/ folder  
**⚠️ Environment**: Development only - NOT for production use

**🎉 Ready to use! Follow Quick Start above to begin.**