# AEON-FORGE MCP API Key Setup Guide

**Version**: v1.0  
**Last Updated**: 2025-08-23 19:35:00 UTC  
**Status**: Production Ready  

## 🎯 Overview

This guide provides step-by-step instructions for acquiring API keys needed for the AEON-FORGE MCP services. Follow this guide to activate all external MCP integrations.

## 📋 API Keys Required

| Service | Priority | API Key | Purpose | Cost |
|---------|----------|---------|---------|------|
| **Codacity** | High | `CODACY_API_TOKEN` | Code quality & security analysis | Free tier available |
| **Hugging Face** | High | `HUGGINGFACE_API_TOKEN` | ML models & datasets | Free tier available |
| **Firecrawl** | Medium | `FIRECRAWL_API_KEY` | Web scraping & data extraction | Paid service |
| **DeepWiki** | Low | `DEEPWIKI_API_KEY` | Repository search | Free tier available |
| **Notion** | Low | `NOTION_API_KEY` + `NOTION_DATABASE_ID` | Workspace integration | Free tier available |

## 🚀 Step-by-Step Setup Instructions

### 1. Codacity API Token (High Priority)

**Purpose**: Code quality analysis, SAST, secrets detection, dependency scanning

#### Steps:
1. **Visit Codacy**: Go to https://www.codacy.com/
2. **Sign Up**: Create free account (GitHub/GitLab/Bitbucket integration available)
3. **Add Repository**: 
   - Click "Add Repository" 
   - Connect your Git provider
   - Select your project repository
4. **Generate API Token**:
   - Go to Account Settings → API Tokens
   - Click "Create API Token"
   - Give it a descriptive name (e.g., "AEON-FORGE MCP Integration")
   - Copy the generated token
5. **Set Environment Variable**:
   ```bash
   export CODACY_API_TOKEN=your_actual_token_here
   ```

#### Capabilities Unlocked:
- Static Application Security Testing (SAST)
- Secrets detection in code
- Dependency vulnerability scanning
- Code complexity analysis
- Infrastructure as Code security

---

### 2. Hugging Face API Token (High Priority)

**Purpose**: Access ML models, datasets, and Spaces on Hugging Face Hub

#### Steps:
1. **Visit Hugging Face**: Go to https://huggingface.co/
2. **Sign Up**: Create free account
3. **Generate Token**:
   - Click your profile picture → Settings
   - Go to "Access Tokens" tab
   - Click "New token"
   - Name: "AEON-FORGE MCP Integration"
   - Type: Select "Read" or "Write" based on needs
   - Click "Generate a token"
   - Copy the generated token
4. **Set Environment Variable**:
   ```bash
   export HUGGINGFACE_API_TOKEN=your_actual_token_here
   ```

#### Capabilities Unlocked:
- Access to 100,000+ ML models
- Dataset download and processing
- Model inference and fine-tuning
- Spaces integration for demos
- Community model contributions

---

### 3. Firecrawl API Key (Medium Priority)

**Purpose**: Advanced web scraping, crawling, search, and structured data extraction

#### Steps:
1. **Visit Firecrawl**: Go to https://firecrawl.dev/
2. **Sign Up**: Create account (requires payment)
3. **Get API Key**:
   - Navigate to Dashboard
   - Go to API Keys section
   - Generate new API key
   - Name: "AEON-FORGE MCP"
   - Copy the API key
4. **Set Environment Variable**:
   ```bash
   export FIRECRAWL_API_KEY=your_actual_key_here
   ```

#### Capabilities Unlocked:
- Advanced web scraping with JS rendering
- Batch website crawling
- Structured data extraction
- Search functionality across crawled data
- Rate-limited professional scraping

---

### 4. DeepWiki API Key (Low Priority)

**Purpose**: GitHub repository querying and documentation extraction

#### Steps:
1. **Visit DeepWiki**: Contact DeepWiki service provider
2. **Register**: Sign up for developer account
3. **Generate API Key**: 
   - Access developer dashboard
   - Create new API key
   - Configure repository access permissions
4. **Set Environment Variable**:
   ```bash
   export DEEPWIKI_API_KEY=your_actual_key_here
   ```

#### Capabilities Unlocked:
- Repository content search
- Code documentation extraction
- Cross-repository queries
- Semantic code search

---

### 5. Notion Integration (Low Priority)

**Purpose**: Workspace integration with Notion pages and databases

#### Steps:
1. **Visit Notion**: Go to https://www.notion.so/
2. **Create Integration**:
   - Go to https://www.notion.so/my-integrations
   - Click "Create new integration"
   - Name: "AEON-FORGE MCP Integration"
   - Select workspace
   - Click "Submit"
   - Copy the "Internal Integration Token"
3. **Get Database ID**:
   - Open your Notion database
   - Click "Share" → "Copy link"
   - Extract database ID from URL (32-character string)
4. **Set Environment Variables**:
   ```bash
   export NOTION_API_KEY=your_integration_token_here
   export NOTION_DATABASE_ID=your_database_id_here
   ```

#### Capabilities Unlocked:
- Read and write Notion pages
- Database operations (create, update, query)
- Block-level content manipulation
- Collaborative workspace integration

## 🔧 Environment Setup

### Option 1: Manual Environment Variables
```bash
# Set all API keys at once
export CODACY_API_TOKEN=your_codacy_token
export HUGGINGFACE_API_TOKEN=your_huggingface_token  
export FIRECRAWL_API_KEY=your_firecrawl_key
export DEEPWIKI_API_KEY=your_deepwiki_key
export NOTION_API_KEY=your_notion_token
export NOTION_DATABASE_ID=your_database_id
```

### Option 2: Create .env File
Create `.env` file in the superclaude-integration-package root:
```bash
# AEON-FORGE MCP API Keys
CODACY_API_TOKEN=your_codacy_token
HUGGINGFACE_API_TOKEN=your_huggingface_token
FIRECRAWL_API_KEY=your_firecrawl_key
DEEPWIKI_API_KEY=your_deepwiki_key
NOTION_API_KEY=your_notion_token
NOTION_DATABASE_ID=your_database_id
```

## 🧪 Testing Your Setup

### Test Individual Services
```bash
# Test high-priority services first
bash scripts/test-individual-mcp.sh test codacity
bash scripts/test-individual-mcp.sh test huggingface

# Test medium-priority services  
bash scripts/test-individual-mcp.sh test firecrawl

# Test low-priority services
bash scripts/test-individual-mcp.sh test deepwiki
bash scripts/test-individual-mcp.sh test notion
```

### Deploy Services with Docker
```bash
# Deploy all services (will use available API keys)
docker compose -f docker/docker-compose.mcp.yml up -d

# Check service health
bash scripts/test-individual-mcp.sh health
```

## 🎯 Deployment Priority

### Phase 1: High Priority (Deploy First)
1. **Codacity** - Most valuable for code quality
2. **Hugging Face** - Enhances ML capabilities

### Phase 2: Medium Priority  
3. **Firecrawl** - Valuable for research workflows

### Phase 3: Low Priority (Optional)
4. **DeepWiki** - Overlaps with existing GitHub capabilities  
5. **Notion** - External productivity integration

### Phase 4: No Auth Required (Ready Now)
6. **Image Sorcery** - Can deploy immediately
   ```bash
   bash scripts/test-individual-mcp.sh start imagesorcery-mcp
   ```

## 📊 Service Activation Status

| Service | Auth Status | Deployment Status | Next Action |
|---------|-------------|-------------------|-------------|
| Mark it Down | ✅ No auth | ✅ **Working** | None - already deployed |
| Image Sorcery | ✅ No auth | 🚀 Ready | Deploy immediately |
| Codacity | ⏳ API key needed | 🚀 Ready | Get CODACY_API_TOKEN |
| Hugging Face | ⏳ API key needed | 🚀 Ready | Get HUGGINGFACE_API_TOKEN |
| Firecrawl | ⏳ API key needed | 🚀 Ready | Get FIRECRAWL_API_KEY |  
| DeepWiki | ⏳ API key needed | 🚀 Ready | Get DEEPWIKI_API_KEY |
| Notion | ⏳ OAuth needed | 🚀 Ready | Get NOTION_API_KEY + DB_ID |

## 🚨 Security Notes

- **Never commit API keys** to version control
- **Use environment variables** or secure secret management
- **Rotate keys periodically** for security
- **Set appropriate permissions** (read-only when possible)
- **Monitor usage** to detect unauthorized access
- **Use organization accounts** for team deployments

## 📞 Support & Troubleshooting

### Common Issues:
1. **Invalid API Key**: Double-check token format and permissions
2. **Rate Limiting**: Check service quotas and upgrade if needed
3. **Network Issues**: Verify Docker network configuration
4. **Environment Variables**: Use `printenv | grep API` to verify

### Testing Commands:
```bash
# Verify environment variables are set
echo $CODACY_API_TOKEN
echo $HUGGINGFACE_API_TOKEN

# Test Docker deployment
docker compose -f docker/docker-compose.mcp.yml config

# Run comprehensive test suite
node scripts/test-mcp-servers.js
```

---

**Next Steps**: After obtaining API keys, proceed to deploy services using the Docker orchestration system and run the comprehensive testing suite to verify all integrations are working correctly.