#!/bin/bash

# Setup script for Caddy (UI application)
# This script installs and configures Caddy for HTTPS termination

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

print_error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1"
}

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   print_error "This script must be run as root (use sudo)"
   exit 1
fi

print_status "Setting up Caddy for Augment UI..."

# Install Caddy if not already installed
if ! command -v caddy &> /dev/null; then
    print_status "Installing Caddy..."

    # Add Caddy repository
    apt install -y debian-keyring debian-archive-keyring apt-transport-https
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list

    # Update and install
    apt update
    apt install -y caddy

    print_status "Caddy installed successfully"
else
    print_status "Caddy is already installed"
fi

# Create Caddy configuration directory if it doesn't exist
mkdir -p /etc/caddy/sites

# Copy the Caddyfile for UI
print_status "Configuring Caddy for UI..."

# Create the main Caddyfile if it doesn't exist
if [ ! -f /etc/caddy/Caddyfile ]; then
    cat > /etc/caddy/Caddyfile << 'EOF'
# Main Caddyfile - imports site configurations
import /etc/caddy/sites/*.caddy
EOF
fi

# Create the UI site configuration
cat > /etc/caddy/sites/sandbox.caddy << 'EOF'
# Caddy configuration for Augment UI Sandbox
sandbox.augmentgroup.ai {
    # Reverse proxy to Next.js application
    reverse_proxy localhost:3000 {
        # Health check configuration
        health_uri /api/health
        health_interval 30s
        health_timeout 5s
        health_status 200

        # Headers for proper proxying
        header_up Host {http.request.header.Host}
        header_up X-Real-IP {http.request.header.X-Real-IP}
        header_up X-Forwarded-For {http.request.header.X-Forwarded-For}
        header_up X-Forwarded-Proto {http.request.scheme}
    }

    # Security headers
    header {
        # HSTS
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"

        # Prevent clickjacking
        X-Frame-Options DENY

        # Prevent MIME type sniffing
        X-Content-Type-Options nosniff

        # XSS Protection
        X-XSS-Protection "1; mode=block"

        # Referrer Policy
        Referrer-Policy "strict-origin-when-cross-origin"

        # Remove server header
        -Server
    }

    # Enable compression
    encode gzip zstd

    # TLS configuration
    tls {
        protocols tls1.2 tls1.3
    }

    # Logging
    log {
        output file /var/log/caddy/sandbox.log
        format json
    }
}
EOF

# Validate Caddy configuration
print_status "Validating Caddy configuration..."
if caddy validate --config /etc/caddy/Caddyfile; then
    print_status "Configuration is valid"
else
    print_error "Configuration validation failed"
    exit 1
fi

# Reload Caddy
print_status "Reloading Caddy..."
systemctl reload caddy

# Enable Caddy to start on boot
systemctl enable caddy

# Configure firewall if ufw is installed
if command -v ufw &> /dev/null; then
    print_status "Configuring firewall..."
    ufw allow 80/tcp
    ufw allow 443/tcp
    ufw allow 3000/tcp
    print_status "Firewall rules added"
fi

# Check Caddy status
if systemctl is-active --quiet caddy; then
    print_status "Caddy is running"
else
    print_error "Caddy failed to start"
    systemctl status caddy
    exit 1
fi

print_status "Caddy setup completed successfully!"
print_status ""
print_status "Next steps:"
echo "  1. Ensure DNS A record points sandbox.augmentgroup.ai to this server's IP"
echo "  2. Deploy the UI application using the deployment workflow"
echo "  3. Caddy will automatically obtain SSL certificate from Let's Encrypt"
echo ""
print_status "Useful commands:"
echo "  - Check Caddy status: systemctl status caddy"
echo "  - View Caddy logs: journalctl -u caddy -f"
echo "  - Reload Caddy: systemctl reload caddy"
echo "  - Test configuration: caddy validate --config /etc/caddy/Caddyfile"