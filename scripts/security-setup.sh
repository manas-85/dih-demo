#!/bin/bash

# OWASP Dependency Check Setup Script for Augment-UI
# This script automates the setup of OWASP Dependency Check

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DEPENDENCY_CHECK_VERSION="8.4.3"
JAVA_MIN_VERSION="8"
NODE_MIN_VERSION="18"

# Functions
print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}  OWASP Dependency Check Setup  ${NC}"
    echo -e "${BLUE}================================${NC}"
    echo
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

check_requirements() {
    print_info "Checking system requirements..."
    
    # Check Java
    if command -v java &> /dev/null; then
        JAVA_VERSION=$(java -version 2>&1 | head -n 1 | cut -d'"' -f2 | cut -d'.' -f1)
        if [ "$JAVA_VERSION" -ge "$JAVA_MIN_VERSION" ]; then
            print_success "Java $JAVA_VERSION found"
        else
            print_error "Java $JAVA_MIN_VERSION+ required, found $JAVA_VERSION"
            exit 1
        fi
    else
        print_error "Java not found. Please install Java $JAVA_MIN_VERSION+"
        exit 1
    fi
    
    # Check Node.js
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_VERSION" -ge "$NODE_MIN_VERSION" ]; then
            print_success "Node.js $NODE_VERSION found"
        else
            print_error "Node.js $NODE_MIN_VERSION+ required, found $NODE_VERSION"
            exit 1
        fi
    else
        print_error "Node.js not found. Please install Node.js $NODE_MIN_VERSION+"
        exit 1
    fi
    
    # Check npm
    if command -v npm &> /dev/null; then
        print_success "npm found"
    else
        print_error "npm not found. Please install npm"
        exit 1
    fi
}

install_dependency_check() {
    print_info "Installing OWASP Dependency Check..."
    
    DEPENDENCY_CHECK_DIR="$HOME/.dependency-check"
    DEPENDENCY_CHECK_BIN="$DEPENDENCY_CHECK_DIR/bin/dependency-check.sh"
    
    # Create directory if it doesn't exist
    mkdir -p "$DEPENDENCY_CHECK_DIR"
    
    # Download the JAR file
    JAR_URL="https://github.com/jeremylong/DependencyCheck/releases/download/v$DEPENDENCY_CHECK_VERSION/dependency-check-$DEPENDENCY_CHECK_VERSION-release.zip"
    ZIP_FILE="$DEPENDENCY_CHECK_DIR/dependency-check-$DEPENDENCY_CHECK_VERSION.zip"
    
    print_info "Downloading OWASP Dependency Check v$DEPENDENCY_CHECK_VERSION..."
    if curl -L -o "$ZIP_FILE" "$JAR_URL"; then
        print_info "Extracting OWASP Dependency Check..."
        if unzip -o "$ZIP_FILE" -d "$DEPENDENCY_CHECK_DIR"; then
            # Remove the zip file
            rm "$ZIP_FILE"
            print_success "OWASP Dependency Check installed successfully"
            print_info "Installation location: $DEPENDENCY_CHECK_DIR"
        else
            print_error "Failed to extract OWASP Dependency Check"
            exit 1
        fi
    else
        print_error "Failed to download OWASP Dependency Check"
        exit 1
    fi
}

verify_installation() {
    print_info "Verifying installation..."
    
    DEPENDENCY_CHECK_DIR="$HOME/.dependency-check"
    DEPENDENCY_CHECK_BIN="$DEPENDENCY_CHECK_DIR/bin/dependency-check.sh"
    
    if [ -f "$DEPENDENCY_CHECK_BIN" ]; then
        if [ -x "$DEPENDENCY_CHECK_BIN" ]; then
            VERSION=$("$DEPENDENCY_CHECK_BIN" --version 2>&1 | head -n 1)
            print_success "Dependency Check installed: $VERSION"
        else
            print_error "Dependency Check executable found but not executable"
            exit 1
        fi
    else
        print_error "Dependency Check not found at expected location: $DEPENDENCY_CHECK_BIN"
        exit 1
    fi
}

update_database() {
    print_info "Updating vulnerability database (this may take a few minutes)..."
    
    DEPENDENCY_CHECK_DIR="$HOME/.dependency-check"
    DEPENDENCY_CHECK_BIN="$DEPENDENCY_CHECK_DIR/bin/dependency-check.sh"
    
    if "$DEPENDENCY_CHECK_BIN" --updateonly; then
        print_success "Vulnerability database updated successfully"
    else
        print_warning "Database update failed, but installation is complete"
        print_info "You can update the database later with: npm run security:update"
    fi
}

setup_directories() {
    print_info "Setting up security directories..."
    
    mkdir -p security-reports
    mkdir -p dependency-check-data
    
    print_success "Security directories created"
}

run_test_scan() {
    print_info "Running test scan..."
    
    if npm run security:scan:quick; then
        print_success "Test scan completed successfully"
        print_info "Reports generated in ./security-reports/"
    else
        print_warning "Test scan failed, but setup is complete"
        print_info "You can run scans manually with: npm run security:scan"
    fi
}

setup_git_hooks() {
    print_info "Setting up Git hooks..."
    
    if [ -d ".git" ]; then
        # Install husky
        if npm install --save-dev husky lint-staged; then
            print_success "Husky and lint-staged installed"
            
            # Initialize husky
            if npx husky init; then
                print_success "Git hooks initialized"
            else
                print_warning "Failed to initialize Git hooks"
            fi
        else
            print_warning "Failed to install Git hook dependencies"
        fi
    else
        print_warning "Not a Git repository, skipping Git hooks setup"
    fi
}

display_next_steps() {
    echo
    print_header
    print_success "Setup completed successfully!"
    echo
    print_info "Next steps:"
    echo "1. Review the configuration files:"
    echo "   - dependency-check.properties"
    echo "   - dependency-check-suppressions.xml"
    echo
    echo "2. Run your first security scan:"
    echo "   npm run security:scan"
    echo
    echo "3. View the security report:"
    echo "   open ./security-reports/dependency-check-report.html"
    echo
    echo "4. Read the documentation:"
    echo "   docs/SECURITY.md"
    echo "   docs/OWASP_SETUP_GUIDE.md"
    echo
    print_info "Available security commands:"
    echo "  npm run security:scan:quick    - Quick development scan"
    echo "  npm run security:scan          - Standard scan"
    echo "  npm run security:scan:full     - Comprehensive scan"
    echo "  npm run security:scan:production - Production scan"
    echo "  npm run security:update        - Update vulnerability database"
    echo "  npm run security:clean         - Clean old reports"
    echo
    print_warning "Important:"
    echo "- Review and customize the suppression file for your project"
    echo "- Set up CI/CD integration using the provided GitHub Actions workflow"
    echo "- Consider getting an NVD API key for higher rate limits"
    echo
}

# Main execution
main() {
    print_header
    
    check_requirements
    install_dependency_check
    verify_installation
    setup_directories
    update_database
    setup_git_hooks
    run_test_scan
    display_next_steps
}

# Run main function
main "$@"
