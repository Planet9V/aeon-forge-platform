# Security Configuration Guidelines SOP

## Overview
Standard Operating Procedure for implementing comprehensive security measures, access controls, and threat mitigation in the SuperClaude/Claude-Flow integration platform.

## Security Architecture Overview
```
Security Framework
├── Authentication & Authorization
│   ├── API key management
│   ├── Session management
│   ├── Role-based access control (RBAC)
│   └── Multi-factor authentication (optional)
├── Data Protection
│   ├── Encryption at rest (database)
│   ├── Encryption in transit (API calls)
│   ├── Key management and rotation
│   └── Sensitive data masking
├── Network Security
│   ├── Firewall configuration
│   ├── Port access control
│   ├── Rate limiting and DDoS protection
│   └── Network segmentation
├── Audit and Compliance
│   ├── Comprehensive audit logging
│   ├── Security event monitoring
│   ├── Compliance reporting
│   └── Incident response procedures
└── Vulnerability Management
    ├── Dependency scanning
    ├── Code security analysis
    ├── Regular security assessments
    └── Patch management
```

## Phase 1: Authentication and Access Control

### Step 1: API Key Management System
```bash
#!/bin/bash
# API key management and security system

SECURITY_DIR="config/security"
KEYS_DIR="$SECURITY_DIR/keys"
LOG_DIR="logs"

echo "🔐 API Key Management System"
echo "==========================="

# Create security directories with restricted permissions
mkdir -p "$SECURITY_DIR" "$KEYS_DIR"
chmod 700 "$SECURITY_DIR"
chmod 700 "$KEYS_DIR"

# Function to generate secure API key
generate_api_key() {
    local key_name=$1
    local key_type=${2:-"standard"}
    local expiry_days=${3:-90}
    
    if [ -z "$key_name" ]; then
        echo "❌ Key name required"
        return 1
    fi
    
    # Generate secure random key
    local api_key=$(openssl rand -hex 32)
    local key_id=$(openssl rand -hex 8)
    local timestamp=$(date +%s)
    local expiry_timestamp=$((timestamp + expiry_days * 86400))
    
    # Create key metadata
    cat > "$KEYS_DIR/${key_id}.json" << EOF
{
    "keyId": "$key_id",
    "keyName": "$key_name",
    "keyType": "$key_type",
    "apiKey": "$api_key",
    "createdAt": $timestamp,
    "expiresAt": $expiry_timestamp,
    "status": "active",
    "permissions": {
        "read": true,
        "write": $([ "$key_type" = "admin" ] && echo "true" || echo "false"),
        "admin": $([ "$key_type" = "admin" ] && echo "true" || echo "false")
    },
    "usage": {
        "totalRequests": 0,
        "lastUsed": null,
        "rateLimit": 1000
    }
}
EOF
    
    # Set restrictive permissions
    chmod 600 "$KEYS_DIR/${key_id}.json"
    
    # Log key creation
    echo "$(date '+%Y-%m-%d %H:%M:%S') - API key created: $key_name (ID: $key_id, Type: $key_type)" >> "$LOG_DIR/security.log"
    
    echo "✅ API key generated successfully"
    echo "🔑 Key ID: $key_id"
    echo "📝 Key Name: $key_name"
    echo "🔐 API Key: $api_key"
    echo "⏰ Expires: $(date -d @$expiry_timestamp '+%Y-%m-%d %H:%M:%S')"
    echo ""
    echo "⚠️  Store this key securely - it will not be shown again!"
    
    return 0
}

# Function to validate API key
validate_api_key() {
    local api_key=$1
    
    if [ -z "$api_key" ]; then
        echo "❌ API key required"
        return 1
    fi
    
    # Search for key in all key files
    for key_file in "$KEYS_DIR"/*.json; do
        if [ -f "$key_file" ]; then
            local stored_key=$(jq -r '.apiKey' "$key_file" 2>/dev/null)
            local expiry=$(jq -r '.expiresAt' "$key_file" 2>/dev/null)
            local status=$(jq -r '.status' "$key_file" 2>/dev/null)
            local current_time=$(date +%s)
            
            if [ "$stored_key" = "$api_key" ]; then
                # Check if key is active
                if [ "$status" != "active" ]; then
                    echo "❌ API key is inactive"
                    return 1
                fi
                
                # Check if key is expired
                if [ "$expiry" -lt "$current_time" ]; then
                    echo "❌ API key has expired"
                    return 1
                fi
                
                # Update usage statistics
                local key_id=$(jq -r '.keyId' "$key_file")
                local total_requests=$(jq -r '.usage.totalRequests' "$key_file")
                
                # Update key file with new usage
                jq --arg time "$current_time" --arg requests "$((total_requests + 1))" \
                   '.usage.lastUsed = ($time | tonumber) | .usage.totalRequests = ($requests | tonumber)' \
                   "$key_file" > "${key_file}.tmp" && mv "${key_file}.tmp" "$key_file"
                
                echo "✅ API key valid (ID: $key_id)"
                return 0
            fi
        fi
    done
    
    echo "❌ Invalid API key"
    return 1
}

# Function to revoke API key
revoke_api_key() {
    local key_identifier=$1  # Can be key ID or API key
    
    if [ -z "$key_identifier" ]; then
        echo "❌ Key identifier required"
        return 1
    fi
    
    # Search for key by ID or API key
    for key_file in "$KEYS_DIR"/*.json; do
        if [ -f "$key_file" ]; then
            local stored_key=$(jq -r '.apiKey' "$key_file" 2>/dev/null)
            local key_id=$(jq -r '.keyId' "$key_file" 2>/dev/null)
            local key_name=$(jq -r '.keyName' "$key_file" 2>/dev/null)
            
            if [ "$stored_key" = "$key_identifier" ] || [ "$key_id" = "$key_identifier" ]; then
                # Update key status to revoked
                jq '.status = "revoked" | .revokedAt = now' "$key_file" > "${key_file}.tmp" && mv "${key_file}.tmp" "$key_file"
                
                # Log key revocation
                echo "$(date '+%Y-%m-%d %H:%M:%S') - API key revoked: $key_name (ID: $key_id)" >> "$LOG_DIR/security.log"
                
                echo "✅ API key revoked successfully"
                echo "🔑 Key ID: $key_id"
                echo "📝 Key Name: $key_name"
                return 0
            fi
        fi
    done
    
    echo "❌ API key not found"
    return 1
}

# Function to list API keys
list_api_keys() {
    echo "📋 API Keys:"
    echo "============"
    
    if [ ! -d "$KEYS_DIR" ] || [ -z "$(ls -A "$KEYS_DIR" 2>/dev/null)" ]; then
        echo "No API keys found."
        return 0
    fi
    
    printf "%-16s %-20s %-12s %-12s %-20s\n" "KEY ID" "NAME" "TYPE" "STATUS" "EXPIRES"
    printf "%-16s %-20s %-12s %-12s %-20s\n" "--------" "----" "----" "------" "-------"
    
    for key_file in "$KEYS_DIR"/*.json; do
        if [ -f "$key_file" ]; then
            local key_id=$(jq -r '.keyId' "$key_file" 2>/dev/null)
            local key_name=$(jq -r '.keyName' "$key_file" 2>/dev/null)
            local key_type=$(jq -r '.keyType' "$key_file" 2>/dev/null)
            local status=$(jq -r '.status' "$key_file" 2>/dev/null)
            local expiry=$(jq -r '.expiresAt' "$key_file" 2>/dev/null)
            local expiry_date=$(date -d "@$expiry" '+%Y-%m-%d' 2>/dev/null || echo "Invalid")
            
            printf "%-16s %-20s %-12s %-12s %-20s\n" "$key_id" "$key_name" "$key_type" "$status" "$expiry_date"
        fi
    done
}

# Command processing
case "$1" in
    generate)
        generate_api_key "$2" "$3" "$4"
        ;;
    validate)
        validate_api_key "$2"
        ;;
    revoke)
        revoke_api_key "$2"
        ;;
    list)
        list_api_keys
        ;;
    *)
        echo "Usage: $0 {generate|validate|revoke|list}"
        echo ""
        echo "Commands:"
        echo "  generate <name> [type] [expiry_days]  - Generate new API key"
        echo "                                          type: standard|admin (default: standard)"
        echo "                                          expiry_days: default 90"
        echo "  validate <api_key>                    - Validate API key"
        echo "  revoke <key_id_or_api_key>           - Revoke API key"
        echo "  list                                  - List all API keys"
        exit 1
        ;;
esac

echo "==========================="
```

### Step 2: Session Management and RBAC
```bash
#!/bin/bash
# Session management and role-based access control

SECURITY_DIR="config/security"
SESSIONS_DIR="$SECURITY_DIR/sessions"
ROLES_DIR="$SECURITY_DIR/roles"

echo "👥 Session Management and RBAC"
echo "============================="

# Create directories
mkdir -p "$SESSIONS_DIR" "$ROLES_DIR"
chmod 700 "$SESSIONS_DIR" "$ROLES_DIR"

# Function to create session
create_session() {
    local user_id=$1
    local api_key=$2
    local session_timeout=${3:-3600}  # 1 hour default
    
    if [ -z "$user_id" ] || [ -z "$api_key" ]; then
        echo "❌ User ID and API key required"
        return 1
    fi
    
    # Validate API key first
    if ! bash scripts/api-key-manager.sh validate "$api_key" >/dev/null; then
        echo "❌ Invalid API key"
        return 1
    fi
    
    # Generate session token
    local session_token=$(openssl rand -hex 32)
    local session_id=$(openssl rand -hex 16)
    local timestamp=$(date +%s)
    local expires_at=$((timestamp + session_timeout))
    
    # Get user permissions from API key
    local permissions=""
    for key_file in "$SECURITY_DIR/keys"/*.json; do
        if [ -f "$key_file" ]; then
            local stored_key=$(jq -r '.apiKey' "$key_file" 2>/dev/null)
            if [ "$stored_key" = "$api_key" ]; then
                permissions=$(jq -r '.permissions' "$key_file" 2>/dev/null)
                break
            fi
        fi
    done
    
    # Create session file
    cat > "$SESSIONS_DIR/${session_id}.json" << EOF
{
    "sessionId": "$session_id",
    "sessionToken": "$session_token",
    "userId": "$user_id",
    "apiKeyHash": "$(echo -n "$api_key" | sha256sum | cut -d' ' -f1)",
    "createdAt": $timestamp,
    "expiresAt": $expires_at,
    "lastActivity": $timestamp,
    "status": "active",
    "permissions": $permissions,
    "metadata": {
        "userAgent": "${HTTP_USER_AGENT:-"CLI"}",
        "ipAddress": "${REMOTE_ADDR:-"localhost"}"
    }
}
EOF
    
    chmod 600 "$SESSIONS_DIR/${session_id}.json"
    
    # Log session creation
    echo "$(date '+%Y-%m-%d %H:%M:%S') - Session created for user: $user_id (ID: $session_id)" >> "$LOG_DIR/security.log"
    
    echo "✅ Session created successfully"
    echo "🆔 Session ID: $session_id"
    echo "🎫 Session Token: $session_token"
    echo "⏰ Expires: $(date -d @$expires_at '+%Y-%m-%d %H:%M:%S')"
    
    return 0
}

# Function to validate session
validate_session() {
    local session_token=$1
    
    if [ -z "$session_token" ]; then
        echo "❌ Session token required"
        return 1
    fi
    
    local current_time=$(date +%s)
    
    # Search for session
    for session_file in "$SESSIONS_DIR"/*.json; do
        if [ -f "$session_file" ]; then
            local stored_token=$(jq -r '.sessionToken' "$session_file" 2>/dev/null)
            local expires_at=$(jq -r '.expiresAt' "$session_file" 2>/dev/null)
            local status=$(jq -r '.status' "$session_file" 2>/dev/null)
            local session_id=$(jq -r '.sessionId' "$session_file" 2>/dev/null)
            
            if [ "$stored_token" = "$session_token" ]; then
                # Check if session is active
                if [ "$status" != "active" ]; then
                    echo "❌ Session is inactive"
                    return 1
                fi
                
                # Check if session is expired
                if [ "$expires_at" -lt "$current_time" ]; then
                    echo "❌ Session has expired"
                    # Mark session as expired
                    jq '.status = "expired"' "$session_file" > "${session_file}.tmp" && mv "${session_file}.tmp" "$session_file"
                    return 1
                fi
                
                # Update last activity
                jq --arg time "$current_time" '.lastActivity = ($time | tonumber)' \
                   "$session_file" > "${session_file}.tmp" && mv "${session_file}.tmp" "$session_file"
                
                echo "✅ Session valid (ID: $session_id)"
                return 0
            fi
        fi
    done
    
    echo "❌ Invalid session token"
    return 1
}

# Function to create role definition
create_role() {
    local role_name=$1
    local permissions=$2  # JSON string
    
    if [ -z "$role_name" ] || [ -z "$permissions" ]; then
        echo "❌ Role name and permissions required"
        return 1
    fi
    
    # Validate permissions JSON
    if ! echo "$permissions" | jq empty 2>/dev/null; then
        echo "❌ Invalid permissions JSON format"
        return 1
    fi
    
    # Create role definition
    cat > "$ROLES_DIR/${role_name}.json" << EOF
{
    "roleName": "$role_name",
    "permissions": $permissions,
    "createdAt": $(date +%s),
    "updatedAt": $(date +%s),
    "description": "Role: $role_name"
}
EOF
    
    chmod 600 "$ROLES_DIR/${role_name}.json"
    
    echo "✅ Role '$role_name' created successfully"
    return 0
}

# Create default roles if they don't exist
setup_default_roles() {
    echo "🔧 Setting up default roles..."
    
    # Admin role
    create_role "admin" '{
        "agents": {"read": true, "write": true, "delete": true, "spawn": true},
        "tasks": {"read": true, "write": true, "delete": true, "orchestrate": true},
        "database": {"read": true, "write": true, "backup": true, "migrate": true},
        "system": {"read": true, "configure": true, "monitor": true, "shutdown": true},
        "security": {"read": true, "manage_keys": true, "manage_sessions": true, "audit": true}
    }' >/dev/null
    
    # Developer role
    create_role "developer" '{
        "agents": {"read": true, "write": true, "spawn": true},
        "tasks": {"read": true, "write": true, "orchestrate": true},
        "database": {"read": true, "write": true},
        "system": {"read": true, "monitor": true},
        "security": {"read": false, "manage_keys": false, "manage_sessions": false, "audit": false}
    }' >/dev/null
    
    # Viewer role
    create_role "viewer" '{
        "agents": {"read": true, "write": false, "delete": false, "spawn": false},
        "tasks": {"read": true, "write": false, "delete": false, "orchestrate": false},
        "database": {"read": true, "write": false, "backup": false, "migrate": false},
        "system": {"read": true, "configure": false, "monitor": true, "shutdown": false},
        "security": {"read": false, "manage_keys": false, "manage_sessions": false, "audit": false}
    }' >/dev/null
    
    echo "✅ Default roles created: admin, developer, viewer"
}

# Command processing
case "$1" in
    create-session)
        create_session "$2" "$3" "$4"
        ;;
    validate-session)
        validate_session "$2"
        ;;
    create-role)
        create_role "$2" "$3"
        ;;
    setup-roles)
        setup_default_roles
        ;;
    *)
        echo "Usage: $0 {create-session|validate-session|create-role|setup-roles}"
        echo ""
        echo "Commands:"
        echo "  create-session <user_id> <api_key> [timeout]  - Create new session"
        echo "  validate-session <session_token>             - Validate session"
        echo "  create-role <name> <permissions_json>        - Create role"
        echo "  setup-roles                                   - Create default roles"
        exit 1
        ;;
esac

echo "============================="
```

## Phase 2: Data Protection and Encryption

### Step 1: Database Encryption Setup
```bash
#!/bin/bash
# Database encryption and data protection

DB_PATH=".swarm/memory.db"
SECURITY_DIR="config/security"
ENCRYPTION_DIR="$SECURITY_DIR/encryption"

echo "🔒 Database Encryption Setup"
echo "==========================="

# Create encryption directory
mkdir -p "$ENCRYPTION_DIR"
chmod 700 "$ENCRYPTION_DIR"

# Function to generate encryption key
generate_encryption_key() {
    local key_name=$1
    local key_size=${2:-32}  # 32 bytes = 256 bits
    
    if [ -z "$key_name" ]; then
        echo "❌ Key name required"
        return 1
    fi
    
    # Generate secure random key
    local encryption_key=$(openssl rand -hex "$key_size")
    local key_id=$(openssl rand -hex 8)
    local timestamp=$(date +%s)
    
    # Create key metadata
    cat > "$ENCRYPTION_DIR/${key_name}.key" << EOF
{
    "keyId": "$key_id",
    "keyName": "$key_name",
    "algorithm": "AES-256-GCM",
    "keySize": $((key_size * 8)),
    "key": "$encryption_key",
    "createdAt": $timestamp,
    "status": "active",
    "usage": "database_encryption"
}
EOF
    
    # Set restrictive permissions
    chmod 600 "$ENCRYPTION_DIR/${key_name}.key"
    
    echo "✅ Encryption key generated: $key_name"
    echo "🔑 Key ID: $key_id"
    echo "🔐 Algorithm: AES-256-GCM"
    
    # Store key in environment (for application use)
    echo "export DATABASE_ENCRYPTION_KEY=\"$encryption_key\"" >> "$SECURITY_DIR/encryption.env"
    chmod 600 "$SECURITY_DIR/encryption.env"
    
    return 0
}

# Function to encrypt sensitive data
encrypt_data() {
    local plaintext=$1
    local key_name=${2:-"default"}
    
    if [ -z "$plaintext" ]; then
        echo "❌ Plaintext data required"
        return 1
    fi
    
    # Get encryption key
    local key_file="$ENCRYPTION_DIR/${key_name}.key"
    if [ ! -f "$key_file" ]; then
        echo "❌ Encryption key not found: $key_name"
        return 1
    fi
    
    local encryption_key=$(jq -r '.key' "$key_file" 2>/dev/null)
    if [ -z "$encryption_key" ]; then
        echo "❌ Could not read encryption key"
        return 1
    fi
    
    # Generate IV (initialization vector)
    local iv=$(openssl rand -hex 16)
    
    # Encrypt data using AES-256-GCM
    local encrypted=$(echo -n "$plaintext" | openssl enc -aes-256-gcm -e -K "$encryption_key" -iv "$iv" -base64)
    
    # Return encrypted data with IV
    echo "${iv}:${encrypted}"
    return 0
}

# Function to decrypt sensitive data
decrypt_data() {
    local ciphertext=$1
    local key_name=${2:-"default"}
    
    if [ -z "$ciphertext" ]; then
        echo "❌ Ciphertext required"
        return 1
    fi
    
    # Extract IV and encrypted data
    local iv=$(echo "$ciphertext" | cut -d':' -f1)
    local encrypted=$(echo "$ciphertext" | cut -d':' -f2-)
    
    # Get encryption key
    local key_file="$ENCRYPTION_DIR/${key_name}.key"
    if [ ! -f "$key_file" ]; then
        echo "❌ Encryption key not found: $key_name"
        return 1
    fi
    
    local encryption_key=$(jq -r '.key' "$key_file" 2>/dev/null)
    if [ -z "$encryption_key" ]; then
        echo "❌ Could not read encryption key"
        return 1
    fi
    
    # Decrypt data
    local plaintext=$(echo "$encrypted" | openssl enc -aes-256-gcm -d -K "$encryption_key" -iv "$iv" -base64)
    
    echo "$plaintext"
    return 0
}

# Function to setup database encryption
setup_database_encryption() {
    echo "🔧 Setting up database encryption..."
    
    # Generate default encryption key if it doesn't exist
    if [ ! -f "$ENCRYPTION_DIR/default.key" ]; then
        generate_encryption_key "default"
    fi
    
    # Enable SQLite encryption (using SQLCipher if available)
    if command -v sqlcipher >/dev/null 2>&1; then
        echo "✅ SQLCipher detected - full database encryption available"
        
        # Get encryption key
        local key_file="$ENCRYPTION_DIR/default.key"
        local encryption_key=$(jq -r '.key' "$key_file" 2>/dev/null)
        
        # Create encrypted database backup
        if [ -f "$DB_PATH" ]; then
            echo "🔄 Creating encrypted database backup..."
            sqlcipher "$DB_PATH" << EOF
PRAGMA key = '$encryption_key';
ATTACH DATABASE '${DB_PATH}.encrypted' AS encrypted KEY '$encryption_key';
SELECT sqlcipher_export('encrypted');
DETACH DATABASE encrypted;
EOF
            echo "✅ Encrypted database backup created: ${DB_PATH}.encrypted"
        fi
    else
        echo "⚠️  SQLCipher not available - using field-level encryption"
        echo "📝 Install SQLCipher for full database encryption: apt-get install sqlcipher"
    fi
    
    # Create encryption utilities
    cat > scripts/encrypt-field.sh << 'EOF'
#!/bin/bash
# Field-level encryption utility
source config/security/encryption.env 2>/dev/null
if [ -n "$DATABASE_ENCRYPTION_KEY" ]; then
    bash scripts/database-encryption.sh encrypt_data "$1" default
else
    echo "❌ Encryption key not loaded"
    exit 1
fi
EOF
    
    cat > scripts/decrypt-field.sh << 'EOF'
#!/bin/bash
# Field-level decryption utility
source config/security/encryption.env 2>/dev/null
if [ -n "$DATABASE_ENCRYPTION_KEY" ]; then
    bash scripts/database-encryption.sh decrypt_data "$1" default
else
    echo "❌ Encryption key not loaded"
    exit 1
fi
EOF
    
    chmod +x scripts/encrypt-field.sh scripts/decrypt-field.sh
    
    echo "✅ Database encryption setup completed"
}

# Command processing
case "$1" in
    generate-key)
        generate_encryption_key "$2" "$3"
        ;;
    encrypt-data)
        encrypt_data "$2" "$3"
        ;;
    decrypt-data)
        decrypt_data "$2" "$3"
        ;;
    setup)
        setup_database_encryption
        ;;
    *)
        echo "Usage: $0 {generate-key|encrypt-data|decrypt-data|setup}"
        echo ""
        echo "Commands:"
        echo "  generate-key <name> [key_size]     - Generate encryption key"
        echo "  encrypt-data <plaintext> [key]     - Encrypt data"
        echo "  decrypt-data <ciphertext> [key]    - Decrypt data"
        echo "  setup                              - Setup database encryption"
        exit 1
        ;;
esac

echo "==========================="
```

### Step 2: Network Security Configuration
```bash
#!/bin/bash
# Network security and firewall configuration

echo "🔒 Network Security Configuration"
echo "================================="

# Function to configure firewall rules
configure_firewall() {
    echo "🛡️  Configuring firewall rules..."
    
    # Check if ufw is available
    if command -v ufw >/dev/null 2>&1; then
        echo "Using UFW (Uncomplicated Firewall)"
        
        # Reset firewall rules
        sudo ufw --force reset
        
        # Default policies
        sudo ufw default deny incoming
        sudo ufw default allow outgoing
        
        # Allow SSH (adjust port as needed)
        sudo ufw allow ssh
        
        # Allow HTTP/HTTPS (if web interface is used)
        sudo ufw allow 80/tcp
        sudo ufw allow 443/tcp
        
        # Claude-Flow specific ports
        sudo ufw allow 3000:3010/tcp comment "Development server"
        
        # Neo4j ports (if external access needed)
        sudo ufw allow from 10.0.0.0/8 to any port 7474 comment "Neo4j HTTP (internal)"
        sudo ufw allow from 10.0.0.0/8 to any port 7687 comment "Neo4j Bolt (internal)"
        
        # Rate limiting for SSH
        sudo ufw limit ssh/tcp
        
        # Enable firewall
        sudo ufw --force enable
        
        echo "✅ UFW firewall configured"
        
    elif command -v iptables >/dev/null 2>&1; then
        echo "Using iptables"
        
        # Create iptables rules script
        cat > scripts/iptables-rules.sh << 'EOF'
#!/bin/bash
# IPTables firewall rules for SuperClaude/Claude-Flow

# Flush existing rules
iptables -F
iptables -X
iptables -t nat -F
iptables -t nat -X

# Default policies
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT

# Allow loopback
iptables -A INPUT -i lo -j ACCEPT

# Allow established connections
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow SSH (with rate limiting)
iptables -A INPUT -p tcp --dport 22 -m limit --limit 5/min --limit-burst 10 -j ACCEPT

# Allow HTTP/HTTPS
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# Allow development server (from local networks only)
iptables -A INPUT -p tcp --dport 3000:3010 -s 10.0.0.0/8 -j ACCEPT
iptables -A INPUT -p tcp --dport 3000:3010 -s 192.168.0.0/16 -j ACCEPT
iptables -A INPUT -p tcp --dport 3000:3010 -s 172.16.0.0/12 -j ACCEPT

# Allow Neo4j (from local networks only)
iptables -A INPUT -p tcp --dport 7474 -s 10.0.0.0/8 -j ACCEPT
iptables -A INPUT -p tcp --dport 7687 -s 10.0.0.0/8 -j ACCEPT

# Drop everything else
iptables -A INPUT -j DROP

# Save rules (Ubuntu/Debian)
if command -v iptables-save >/dev/null 2>&1; then
    iptables-save > /etc/iptables/rules.v4
fi

echo "✅ IPTables firewall configured"
EOF
        
        chmod +x scripts/iptables-rules.sh
        sudo bash scripts/iptables-rules.sh
        
    else
        echo "⚠️  No firewall utility found (ufw or iptables)"
        echo "Please configure firewall manually"
    fi
}

# Function to setup rate limiting
setup_rate_limiting() {
    echo "⏱️  Setting up rate limiting..."
    
    # Create rate limiting configuration
    cat > config/security/rate-limits.json << EOF
{
    "rateLimits": {
        "api": {
            "windowMs": 60000,
            "maxRequests": 100,
            "message": "Too many API requests, please try again later"
        },
        "auth": {
            "windowMs": 900000,
            "maxRequests": 5,
            "message": "Too many authentication attempts, please try again later"
        },
        "agent": {
            "windowMs": 60000,
            "maxRequests": 50,
            "message": "Too many agent requests, please try again later"
        }
    },
    "whitelist": [
        "127.0.0.1",
        "::1"
    ],
    "enabled": true
}
EOF
    
    # Create rate limiting middleware script
    cat > scripts/rate-limit-check.sh << 'EOF'
#!/bin/bash
# Rate limiting check utility

RATE_LIMIT_DIR="tmp/rate-limits"
CONFIG_FILE="config/security/rate-limits.json"

mkdir -p "$RATE_LIMIT_DIR"

check_rate_limit() {
    local client_ip=$1
    local endpoint=$2
    local current_time=$(date +%s)
    
    if [ -z "$client_ip" ] || [ -z "$endpoint" ]; then
        echo "❌ Client IP and endpoint required"
        return 1
    fi
    
    # Load rate limit configuration
    if [ ! -f "$CONFIG_FILE" ]; then
        echo "❌ Rate limit configuration not found"
        return 1
    fi
    
    # Check if IP is whitelisted
    if jq -e --arg ip "$client_ip" '.whitelist[] | select(. == $ip)' "$CONFIG_FILE" >/dev/null 2>&1; then
        echo "✅ IP whitelisted: $client_ip"
        return 0
    fi
    
    # Get rate limit settings for endpoint
    local window_ms=$(jq -r --arg ep "$endpoint" '.rateLimits[$ep].windowMs // 60000' "$CONFIG_FILE")
    local max_requests=$(jq -r --arg ep "$endpoint" '.rateLimits[$ep].maxRequests // 100' "$CONFIG_FILE")
    local window_seconds=$((window_ms / 1000))
    
    # Create rate limit file if doesn't exist
    local rate_file="$RATE_LIMIT_DIR/${client_ip}_${endpoint}.json"
    if [ ! -f "$rate_file" ]; then
        cat > "$rate_file" << EOL
{
    "clientIp": "$client_ip",
    "endpoint": "$endpoint",
    "requests": [],
    "firstRequest": $current_time
}
EOL
    fi
    
    # Clean old requests outside the window
    jq --arg time "$current_time" --arg window "$window_seconds" \
       '.requests = [.requests[] | select((($time | tonumber) - .) < ($window | tonumber))]' \
       "$rate_file" > "${rate_file}.tmp" && mv "${rate_file}.tmp" "$rate_file"
    
    # Check current request count
    local request_count=$(jq '.requests | length' "$rate_file")
    
    if [ "$request_count" -ge "$max_requests" ]; then
        echo "❌ Rate limit exceeded: $client_ip ($request_count/$max_requests requests)"
        return 1
    fi
    
    # Add current request
    jq --arg time "$current_time" '.requests += [($time | tonumber)]' \
       "$rate_file" > "${rate_file}.tmp" && mv "${rate_file}.tmp" "$rate_file"
    
    echo "✅ Rate limit OK: $client_ip ($((request_count + 1))/$max_requests requests)"
    return 0
}

# Command processing
case "$1" in
    check)
        check_rate_limit "$2" "$3"
        ;;
    *)
        echo "Usage: $0 check <client_ip> <endpoint>"
        exit 1
        ;;
esac
EOF
    
    chmod +x scripts/rate-limit-check.sh
    
    echo "✅ Rate limiting configured"
}

# Function to configure SSL/TLS
setup_ssl_tls() {
    echo "🔐 Setting up SSL/TLS configuration..."
    
    # Create SSL directory
    mkdir -p config/security/ssl
    chmod 700 config/security/ssl
    
    # Generate self-signed certificate for development
    if [ ! -f "config/security/ssl/server.crt" ]; then
        echo "📜 Generating self-signed SSL certificate..."
        
        openssl req -x509 -newkey rsa:4096 -keyout config/security/ssl/server.key \
                   -out config/security/ssl/server.crt -days 365 -nodes \
                   -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
        
        # Set restrictive permissions
        chmod 600 config/security/ssl/server.key
        chmod 644 config/security/ssl/server.crt
        
        echo "✅ Self-signed SSL certificate generated"
        echo "⚠️  For production, use certificates from a trusted CA"
    fi
    
    # Create SSL configuration
    cat > config/security/ssl/ssl-config.json << EOF
{
    "ssl": {
        "enabled": true,
        "certificatePath": "config/security/ssl/server.crt",
        "privateKeyPath": "config/security/ssl/server.key",
        "protocols": ["TLSv1.2", "TLSv1.3"],
        "ciphers": [
            "ECDHE-ECDSA-AES256-GCM-SHA384",
            "ECDHE-RSA-AES256-GCM-SHA384",
            "ECDHE-ECDSA-CHACHA20-POLY1305",
            "ECDHE-RSA-CHACHA20-POLY1305",
            "ECDHE-ECDSA-AES128-GCM-SHA256",
            "ECDHE-RSA-AES128-GCM-SHA256"
        ],
        "honorCipherOrder": true,
        "sessionTimeout": 300,
        "sessionCacheSize": 1000
    }
}
EOF
    
    echo "✅ SSL/TLS configuration completed"
}

# Main execution
case "$1" in
    firewall)
        configure_firewall
        ;;
    rate-limiting)
        setup_rate_limiting
        ;;
    ssl)
        setup_ssl_tls
        ;;
    all)
        configure_firewall
        setup_rate_limiting
        setup_ssl_tls
        ;;
    *)
        echo "Usage: $0 {firewall|rate-limiting|ssl|all}"
        echo ""
        echo "Commands:"
        echo "  firewall      - Configure firewall rules"
        echo "  rate-limiting - Setup API rate limiting"
        echo "  ssl          - Configure SSL/TLS"
        echo "  all          - Setup all network security"
        exit 1
        ;;
esac

echo "================================="
```

## Phase 3: Security Monitoring and Audit

### Step 1: Security Audit System
```bash
#!/bin/bash
# Security audit and monitoring system

AUDIT_DIR="logs/security-audit"
SECURITY_DIR="config/security"

echo "🔍 Security Audit System"
echo "======================="

# Create audit directory
mkdir -p "$AUDIT_DIR"

# Function to perform security audit
perform_security_audit() {
    local audit_timestamp=$(date +%Y%m%d_%H%M%S)
    local audit_file="$AUDIT_DIR/security_audit_${audit_timestamp}.json"
    
    echo "🔍 Performing comprehensive security audit..."
    
    # Initialize audit report
    cat > "$audit_file" << EOF
{
    "auditTimestamp": "$audit_timestamp",
    "auditDate": "$(date '+%Y-%m-%d %H:%M:%S')",
    "systemInfo": {
        "hostname": "$(hostname)",
        "platform": "$(uname -s)",
        "version": "v2.0.0-alpha.91"
    },
    "findings": {
        "critical": [],
        "high": [],
        "medium": [],
        "low": [],
        "info": []
    },
    "summary": {
        "totalFindings": 0,
        "criticalCount": 0,
        "highCount": 0,
        "mediumCount": 0,
        "lowCount": 0,
        "infoCount": 0
    }
}
EOF
    
    # Function to add finding
    add_finding() {
        local severity=$1
        local title=$2
        local description=$3
        local recommendation=$4
        
        local finding="{
            \"severity\": \"$severity\",
            \"title\": \"$title\",
            \"description\": \"$description\",
            \"recommendation\": \"$recommendation\",
            \"timestamp\": \"$(date '+%Y-%m-%d %H:%M:%S')\"
        }"
        
        # Add to appropriate severity array
        jq --argjson finding "$finding" --arg sev "$severity" \
           '.findings[$sev] += [$finding]' "$audit_file" > "${audit_file}.tmp" && mv "${audit_file}.tmp" "$audit_file"
    }
    
    # Check file permissions
    echo "📁 Checking file permissions..."
    
    # Check database file permissions
    if [ -f ".swarm/memory.db" ]; then
        local db_perms=$(stat -c "%a" ".swarm/memory.db" 2>/dev/null || stat -f "%Lp" ".swarm/memory.db" 2>/dev/null)
        if [ "$db_perms" != "600" ] && [ "$db_perms" != "644" ]; then
            add_finding "medium" "Database File Permissions" \
                       "Database file has overly permissive permissions: $db_perms" \
                       "Change database file permissions to 600: chmod 600 .swarm/memory.db"
        fi
    fi
    
    # Check security directory permissions
    if [ -d "$SECURITY_DIR" ]; then
        local sec_perms=$(stat -c "%a" "$SECURITY_DIR" 2>/dev/null || stat -f "%Lp" "$SECURITY_DIR" 2>/dev/null)
        if [ "$sec_perms" != "700" ]; then
            add_finding "high" "Security Directory Permissions" \
                       "Security directory has insecure permissions: $sec_perms" \
                       "Change security directory permissions to 700: chmod 700 $SECURITY_DIR"
        fi
    fi
    
    # Check for default passwords
    echo "🔐 Checking for default credentials..."
    
    if grep -r "password.*123456\|password.*admin\|password.*default" config/ >/dev/null 2>&1; then
        add_finding "critical" "Default Passwords Detected" \
                   "Default or weak passwords found in configuration files" \
                   "Change all default passwords to strong, unique passwords"
    fi
    
    # Check API key security
    echo "🔑 Checking API key security..."
    
    if [ -d "$SECURITY_DIR/keys" ]; then
        local expired_keys=$(find "$SECURITY_DIR/keys" -name "*.json" -exec jq -r 'select(.expiresAt < now) | .keyName' {} \; 2>/dev/null | wc -l)
        if [ "$expired_keys" -gt 0 ]; then
            add_finding "medium" "Expired API Keys" \
                       "$expired_keys expired API keys found" \
                       "Remove expired API keys: bash scripts/api-key-manager.sh list and revoke expired keys"
        fi
    fi
    
    # Check for unencrypted sensitive data
    echo "🔒 Checking data encryption..."
    
    if [ ! -f "$SECURITY_DIR/encryption/default.key" ]; then
        add_finding "high" "No Encryption Key Found" \
                   "Database encryption key not found" \
                   "Setup database encryption: bash scripts/database-encryption.sh setup"
    fi
    
    # Check firewall status
    echo "🛡️  Checking firewall configuration..."
    
    if command -v ufw >/dev/null 2>&1; then
        if ! sudo ufw status | grep -q "Status: active"; then
            add_finding "high" "Firewall Disabled" \
                       "UFW firewall is not active" \
                       "Enable firewall: sudo ufw enable"
        fi
    elif command -v iptables >/dev/null 2>&1; then
        if [ "$(sudo iptables -L INPUT | wc -l)" -lt 3 ]; then
            add_finding "high" "No Firewall Rules" \
                       "No iptables firewall rules configured" \
                       "Configure firewall rules: bash scripts/network-security.sh firewall"
        fi
    else
        add_finding "critical" "No Firewall Utility" \
                   "No firewall utility (ufw or iptables) available" \
                   "Install and configure a firewall: apt-get install ufw"
    fi
    
    # Check for security updates
    echo "🔄 Checking for security updates..."
    
    if command -v apt >/dev/null 2>&1; then
        local security_updates=$(apt list --upgradable 2>/dev/null | grep -c security || echo "0")
        if [ "$security_updates" -gt 0 ]; then
            add_finding "medium" "Security Updates Available" \
                       "$security_updates security updates available" \
                       "Install security updates: sudo apt update && sudo apt upgrade"
        fi
    fi
    
    # Check SSL/TLS configuration
    echo "🔐 Checking SSL/TLS configuration..."
    
    if [ ! -f "$SECURITY_DIR/ssl/server.crt" ]; then
        add_finding "low" "No SSL Certificate" \
                   "SSL certificate not found" \
                   "Generate SSL certificate: bash scripts/network-security.sh ssl"
    else
        # Check certificate expiration
        local cert_expiry=$(openssl x509 -in "$SECURITY_DIR/ssl/server.crt" -noout -enddate 2>/dev/null | cut -d'=' -f2-)
        local cert_expiry_epoch=$(date -d "$cert_expiry" +%s 2>/dev/null || echo "0")
        local current_epoch=$(date +%s)
        local days_until_expiry=$(( (cert_expiry_epoch - current_epoch) / 86400 ))
        
        if [ "$days_until_expiry" -lt 30 ]; then
            add_finding "medium" "SSL Certificate Expiring Soon" \
                       "SSL certificate expires in $days_until_expiry days" \
                       "Renew SSL certificate before expiration"
        fi
    fi
    
    # Calculate summary
    local critical_count=$(jq '.findings.critical | length' "$audit_file")
    local high_count=$(jq '.findings.high | length' "$audit_file")
    local medium_count=$(jq '.findings.medium | length' "$audit_file")
    local low_count=$(jq '.findings.low | length' "$audit_file")
    local info_count=$(jq '.findings.info | length' "$audit_file")
    local total_count=$((critical_count + high_count + medium_count + low_count + info_count))
    
    # Update summary
    jq --arg total "$total_count" --arg critical "$critical_count" --arg high "$high_count" \
       --arg medium "$medium_count" --arg low "$low_count" --arg info "$info_count" \
       '.summary.totalFindings = ($total | tonumber) |
        .summary.criticalCount = ($critical | tonumber) |
        .summary.highCount = ($high | tonumber) |
        .summary.mediumCount = ($medium | tonumber) |
        .summary.lowCount = ($low | tonumber) |
        .summary.infoCount = ($info | tonumber)' \
       "$audit_file" > "${audit_file}.tmp" && mv "${audit_file}.tmp" "$audit_file"
    
    # Generate summary report
    echo "📊 Security Audit Summary:"
    echo "========================="
    echo "🚨 Critical: $critical_count"
    echo "⚠️  High: $high_count"
    echo "📋 Medium: $medium_count"
    echo "ℹ️  Low: $low_count"
    echo "📝 Info: $info_count"
    echo "========================="
    echo "📄 Full report: $audit_file"
    
    # Log audit completion
    echo "$(date '+%Y-%m-%d %H:%M:%S') - Security audit completed - Total findings: $total_count" >> logs/security.log
    
    return 0
}

# Function to generate security report
generate_security_report() {
    echo "📊 Generating security report..."
    
    local latest_audit=$(ls -t "$AUDIT_DIR"/security_audit_*.json 2>/dev/null | head -1)
    
    if [ -z "$latest_audit" ]; then
        echo "❌ No audit reports found. Run audit first."
        return 1
    fi
    
    echo "Security Report - $(date '+%Y-%m-%d %H:%M:%S')"
    echo "=============================================="
    
    # System information
    echo "System Information:"
    jq -r '.systemInfo | "Hostname: \(.hostname)\nPlatform: \(.platform)\nVersion: \(.version)"' "$latest_audit"
    echo ""
    
    # Summary
    echo "Security Summary:"
    jq -r '.summary | "Total Findings: \(.totalFindings)\nCritical: \(.criticalCount)\nHigh: \(.highCount)\nMedium: \(.mediumCount)\nLow: \(.lowCount)\nInfo: \(.infoCount)"' "$latest_audit"
    echo ""
    
    # Critical findings
    local critical_count=$(jq '.findings.critical | length' "$latest_audit")
    if [ "$critical_count" -gt 0 ]; then
        echo "🚨 CRITICAL FINDINGS:"
        jq -r '.findings.critical[] | "- \(.title): \(.description)\n  Recommendation: \(.recommendation)\n"' "$latest_audit"
    fi
    
    # High findings
    local high_count=$(jq '.findings.high | length' "$latest_audit")
    if [ "$high_count" -gt 0 ]; then
        echo "⚠️  HIGH FINDINGS:"
        jq -r '.findings.high[] | "- \(.title): \(.description)\n  Recommendation: \(.recommendation)\n"' "$latest_audit"
    fi
    
    echo "=============================================="
    echo "Full report available at: $latest_audit"
}

# Command processing
case "$1" in
    audit)
        perform_security_audit
        ;;
    report)
        generate_security_report
        ;;
    *)
        echo "Usage: $0 {audit|report}"
        echo ""
        echo "Commands:"
        echo "  audit   - Perform comprehensive security audit"
        echo "  report  - Generate security report from latest audit"
        exit 1
        ;;
esac

echo "======================="
```

## Security Configuration Checklist

### Authentication and Access Control
- [ ] API key management system deployed
- [ ] Session management implemented
- [ ] Role-based access control (RBAC) configured
- [ ] Default roles created (admin, developer, viewer)
- [ ] API key validation integrated

### Data Protection
- [ ] Database encryption keys generated
- [ ] Field-level encryption utilities deployed
- [ ] SQLCipher configuration (if available)
- [ ] Sensitive data masking implemented
- [ ] Key rotation procedures established

### Network Security
- [ ] Firewall rules configured and active
- [ ] Rate limiting implemented
- [ ] SSL/TLS certificates generated
- [ ] Port access controls established
- [ ] Network segmentation configured

### Security Monitoring
- [ ] Security audit system deployed
- [ ] Automated security scanning scheduled
- [ ] Security event logging active
- [ ] Vulnerability assessment procedures
- [ ] Incident response plan documented

### Compliance and Documentation
- [ ] Security policies documented
- [ ] Access control procedures established
- [ ] Audit trail requirements met
- [ ] Security training materials prepared
- [ ] Compliance reporting automated

## Next Steps
1. **Troubleshooting**: Review [Troubleshooting Runbooks](../troubleshooting/01-common-issues.md)
2. **Deployment Templates**: Use [Greenfield Deployment Template](../templates/greenfield-deployment.md)
3. **Production Hardening**: Apply additional security measures for production environments
4. **Security Training**: Provide team training on security procedures and best practices