# OWASP Dependency Check Setup Script for Augment-UI (Windows PowerShell)
# This script automates the setup of OWASP Dependency Check on Windows

param(
    [switch]$SkipTest,
    [switch]$SkipHooks
)

# Configuration
$DEPENDENCY_CHECK_VERSION = "8.4.3"
$JAVA_MIN_VERSION = 8
$NODE_MIN_VERSION = 18

# Functions
function Write-Header {
    Write-Host "================================" -ForegroundColor Blue
    Write-Host "  OWASP Dependency Check Setup  " -ForegroundColor Blue
    Write-Host "================================" -ForegroundColor Blue
    Write-Host ""
}

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Blue
}

function Test-Requirements {
    Write-Info "Checking system requirements..."
    
    # Check Java
    try {
        $javaVersion = java -version 2>&1 | Select-String "version" | ForEach-Object { $_.Line.Split('"')[1] }
        $javaMajorVersion = [int]($javaVersion.Split('.')[0])
        
        if ($javaMajorVersion -ge $JAVA_MIN_VERSION) {
            Write-Success "Java $javaMajorVersion found"
        } else {
            Write-Error "Java $JAVA_MIN_VERSION+ required, found $javaMajorVersion"
            exit 1
        }
    } catch {
        Write-Error "Java not found. Please install Java $JAVA_MIN_VERSION+"
        exit 1
    }
    
    # Check Node.js
    try {
        $nodeVersion = node -v
        $nodeMajorVersion = [int]($nodeVersion.TrimStart('v').Split('.')[0])
        
        if ($nodeMajorVersion -ge $NODE_MIN_VERSION) {
            Write-Success "Node.js $nodeMajorVersion found"
        } else {
            Write-Error "Node.js $NODE_MIN_VERSION+ required, found $nodeMajorVersion"
            exit 1
        }
    } catch {
        Write-Error "Node.js not found. Please install Node.js $NODE_MIN_VERSION+"
        exit 1
    }
    
    # Check npm
    try {
        npm --version | Out-Null
        Write-Success "npm found"
    } catch {
        Write-Error "npm not found. Please install npm"
        exit 1
    }
}

function Install-DependencyCheck {
    Write-Info "Installing OWASP Dependency Check CLI..."
    
    try {
        npm install -g "@dependency-check/cli@$DEPENDENCY_CHECK_VERSION"
        Write-Success "OWASP Dependency Check CLI installed successfully"
    } catch {
        Write-Error "Failed to install OWASP Dependency Check CLI"
        exit 1
    }
}

function Test-Installation {
    Write-Info "Verifying installation..."
    
    try {
        $version = dependency-check --version 2>&1 | Select-Object -First 1
        Write-Success "Dependency Check installed: $version"
    } catch {
        Write-Error "Dependency Check not found in PATH"
        exit 1
    }
}

function Update-Database {
    Write-Info "Updating vulnerability database (this may take a few minutes)..."
    
    try {
        dependency-check --updateonly
        Write-Success "Vulnerability database updated successfully"
    } catch {
        Write-Warning "Database update failed, but installation is complete"
        Write-Info "You can update the database later with: npm run security:update"
    }
}

function New-SecurityDirectories {
    Write-Info "Setting up security directories..."
    
    if (!(Test-Path "security-reports")) {
        New-Item -ItemType Directory -Path "security-reports" | Out-Null
    }
    
    if (!(Test-Path "dependency-check-data")) {
        New-Item -ItemType Directory -Path "dependency-check-data" | Out-Null
    }
    
    Write-Success "Security directories created"
}

function Start-TestScan {
    if ($SkipTest) {
        Write-Info "Skipping test scan as requested"
        return
    }
    
    Write-Info "Running test scan..."
    
    try {
        npm run security:scan:quick
        Write-Success "Test scan completed successfully"
        Write-Info "Reports generated in ./security-reports/"
    } catch {
        Write-Warning "Test scan failed, but setup is complete"
        Write-Info "You can run scans manually with: npm run security:scan"
    }
}

function Install-GitHooks {
    if ($SkipHooks) {
        Write-Info "Skipping Git hooks setup as requested"
        return
    }
    
    Write-Info "Setting up Git hooks..."
    
    if (Test-Path ".git") {
        try {
            npm install --save-dev husky lint-staged
            Write-Success "Husky and lint-staged installed"
            
            npx husky init
            Write-Success "Git hooks initialized"
        } catch {
            Write-Warning "Failed to setup Git hooks"
        }
    } else {
        Write-Warning "Not a Git repository, skipping Git hooks setup"
    }
}

function Show-NextSteps {
    Write-Host ""
    Write-Header
    Write-Success "Setup completed successfully!"
    Write-Host ""
    Write-Info "Next steps:"
    Write-Host "1. Review the configuration files:"
    Write-Host "   - dependency-check.properties"
    Write-Host "   - dependency-check-suppressions.xml"
    Write-Host ""
    Write-Host "2. Run your first security scan:"
    Write-Host "   npm run security:scan"
    Write-Host ""
    Write-Host "3. View the security report:"
    Write-Host "   start ./security-reports/dependency-check-report.html"
    Write-Host ""
    Write-Host "4. Read the documentation:"
    Write-Host "   docs/SECURITY.md"
    Write-Host "   docs/OWASP_SETUP_GUIDE.md"
    Write-Host ""
    Write-Info "Available security commands:"
    Write-Host "  npm run security:scan:quick    - Quick development scan"
    Write-Host "  npm run security:scan          - Standard scan"
    Write-Host "  npm run security:scan:full     - Comprehensive scan"
    Write-Host "  npm run security:scan:production - Production scan"
    Write-Host "  npm run security:update        - Update vulnerability database"
    Write-Host "  npm run security:clean         - Clean old reports"
    Write-Host ""
    Write-Warning "Important:"
    Write-Host "- Review and customize the suppression file for your project"
    Write-Host "- Set up CI/CD integration using the provided GitHub Actions workflow"
    Write-Host "- Consider getting an NVD API key for higher rate limits"
    Write-Host ""
}

# Main execution
function Main {
    Write-Header
    
    Test-Requirements
    Install-DependencyCheck
    Test-Installation
    New-SecurityDirectories
    Update-Database
    Install-GitHooks
    Start-TestScan
    Show-NextSteps
}

# Run main function
Main
