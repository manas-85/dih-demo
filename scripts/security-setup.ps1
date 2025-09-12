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
    Write-Host "SUCCESS: $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "WARNING: $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "ERROR: $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "INFO: $Message" -ForegroundColor Blue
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
        Write-Host ""
        Write-Info "To install Java:"
        Write-Host "1. Download from: https://adoptium.net/"
        Write-Host "2. Or use Chocolatey: choco install openjdk"
        Write-Host "3. Or use winget: winget install Microsoft.OpenJDK.11"
        Write-Host ""
        Write-Info "For basic security checks without Java, run:"
        Write-Host "  npm run security:install:basic"
        Write-Host ""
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
    Write-Info "Installing OWASP Dependency Check..."
    
    $DEPENDENCY_CHECK_DIR = "$env:USERPROFILE\.dependency-check"
    $DEPENDENCY_CHECK_BIN = "$DEPENDENCY_CHECK_DIR\dependency-check\bin\dependency-check.bat"
    
    # Create directory if it doesn't exist
    if (!(Test-Path $DEPENDENCY_CHECK_DIR)) {
        New-Item -ItemType Directory -Path $DEPENDENCY_CHECK_DIR -Force | Out-Null
    }
    
    # Download the JAR file
    $JAR_URL = "https://github.com/jeremylong/DependencyCheck/releases/download/v$DEPENDENCY_CHECK_VERSION/dependency-check-$DEPENDENCY_CHECK_VERSION-release.zip"
    $ZIP_FILE = "$DEPENDENCY_CHECK_DIR\dependency-check-$DEPENDENCY_CHECK_VERSION.zip"
    
    try {
        Write-Info "Downloading OWASP Dependency Check v$DEPENDENCY_CHECK_VERSION..."
        Invoke-WebRequest -Uri $JAR_URL -OutFile $ZIP_FILE -UseBasicParsing
        
        Write-Info "Extracting OWASP Dependency Check..."
        Expand-Archive -Path $ZIP_FILE -DestinationPath $DEPENDENCY_CHECK_DIR -Force
        
        # Remove the zip file
        Remove-Item $ZIP_FILE -Force
        
        Write-Success "OWASP Dependency Check installed successfully"
        Write-Info "Installation location: $DEPENDENCY_CHECK_DIR"
    } catch {
        Write-Error "Failed to install OWASP Dependency Check: $($_.Exception.Message)"
        exit 1
    }
}

function Test-Installation {
    Write-Info "Verifying installation..."
    
    $DEPENDENCY_CHECK_DIR = "$env:USERPROFILE\.dependency-check"
    $DEPENDENCY_CHECK_BAT = "$DEPENDENCY_CHECK_DIR\dependency-check\bin\dependency-check.bat"
    
    if (Test-Path $DEPENDENCY_CHECK_BAT) {
        try {
            $version = & $DEPENDENCY_CHECK_BAT --version 2>&1 | Select-Object -First 1
            Write-Success "Dependency Check installed: $version"
        } catch {
            Write-Error "Dependency Check executable found but failed to run"
            exit 1
        }
    } else {
        Write-Error "Dependency Check not found at expected location: $DEPENDENCY_CHECK_BAT"
        exit 1
    }
}

function Update-Database {
    Write-Info "Updating vulnerability database (this may take a few minutes)..."
    
    $DEPENDENCY_CHECK_DIR = "$env:USERPROFILE\.dependency-check"
    $DEPENDENCY_CHECK_BAT = "$DEPENDENCY_CHECK_DIR\dependency-check\bin\dependency-check.bat"
    
    try {
        & $DEPENDENCY_CHECK_BAT --updateonly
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
Write-Header

Test-Requirements
Install-DependencyCheck
Test-Installation
New-SecurityDirectories
Update-Database
Install-GitHooks
Start-TestScan
Show-NextSteps
