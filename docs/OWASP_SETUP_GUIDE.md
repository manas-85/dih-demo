# OWASP Dependency Check Setup Guide

## Quick Start

This guide will help you set up OWASP Dependency Check for the Augment-UI Next.js application in under 10 minutes.

### Prerequisites

- Node.js 18+ 
- npm or pnpm
- Java 8+ (required for OWASP Dependency Check)
- Git

### 1. Install OWASP Dependency Check

```bash
# Install globally (recommended)
npm run security:install

# Or install locally
npm install --save-dev @dependency-check/cli
```

### 2. Verify Installation

```bash
# Check version
dependency-check --version

# Update vulnerability database
npm run security:update
```

### 3. Run Your First Scan

```bash
# Quick scan for development
npm run security:scan:quick

# Full scan
npm run security:scan
```

### 4. View Results

Reports are generated in `./security-reports/`:
- `dependency-check-report.html` - Human-readable report
- `dependency-check-report.json` - Machine-readable data
- `dependency-check-report.xml` - XML format for tools

## Detailed Setup

### System Requirements

#### Minimum Requirements
- **RAM**: 2GB available
- **Disk**: 1GB free space
- **CPU**: 2 cores
- **Network**: Internet connection for database updates

#### Recommended Requirements
- **RAM**: 4GB available
- **Disk**: 5GB free space
- **CPU**: 4+ cores
- **Network**: Stable internet connection

### Installation Methods

#### Method 1: Global Installation (Recommended)
```bash
npm install -g @dependency-check/cli
```

#### Method 2: Local Installation
```bash
npm install --save-dev @dependency-check/cli
npx dependency-check --version
```

#### Method 3: Docker Installation
```bash
docker pull owasp/dependency-check
docker run --rm -v $(pwd):/src owasp/dependency-check --scan /src
```

### Configuration

#### Basic Configuration
The application comes pre-configured with optimal settings in `dependency-check.properties`:

```properties
# Key settings
autoUpdate=true
enableExperimental=true
failOnCVSS=7.0
format=HTML,JSON,XML
outputDirectory=./security-reports
```

#### Custom Configuration
Edit `dependency-check.properties` to customize:

```properties
# Customize failure threshold
failOnCVSS=6.0

# Add more output formats
format=HTML,JSON,XML,CSV,JUNIT,SARIF

# Custom output directory
outputDirectory=./custom-reports
```

### Suppression Management

#### Understanding Suppressions
Suppressions allow you to ignore false positives and acceptable risks:

```xml
<suppress>
  <notes><![CDATA[Development dependency - acceptable risk]]></notes>
  <packageUrl regex="true">^pkg:npm/jest@.*</packageUrl>
  <cve>CVE-2023-XXXX</cve>
</suppress>
```

#### Adding Suppressions
1. **Identify**: Find the false positive in the report
2. **Document**: Provide clear justification
3. **Add**: Insert suppression in `dependency-check-suppressions.xml`
4. **Test**: Re-run scan to verify suppression works

#### Suppression Types
- **Package-based**: Suppress by package name/version
- **CVE-based**: Suppress specific CVE
- **CWE-based**: Suppress vulnerability types
- **CVSS-based**: Suppress by severity score

## Usage Examples

### Development Workflow

#### Daily Development
```bash
# Quick check before coding
npm run security:check

# Full scan before committing
npm run security:check:full
```

#### Pre-commit Hooks
Husky automatically runs security checks:
- **Pre-commit**: Quick security check + linting
- **Pre-push**: Full security check + tests + build

### CI/CD Integration

#### GitHub Actions
The workflow automatically:
- Runs on every push/PR
- Generates reports
- Comments on PRs
- Fails builds on critical vulnerabilities

#### Manual Trigger
```bash
# Trigger security scan workflow
gh workflow run security-scan.yml -f scan_type=full
```

### Production Deployment

#### Pre-deployment Scan
```bash
# Production-specific scan
npm run security:scan:production
```

#### Deployment Checklist
- [ ] Security scan passed
- [ ] No critical/high vulnerabilities
- [ ] Suppressions reviewed
- [ ] Reports archived

## Advanced Configuration

### Performance Tuning

#### Large Projects
```bash
# Increase memory
export JAVA_OPTS="-Xmx4g"

# Use more threads
dependency-check --threadCount 8

# Limit dependencies
dependency-check --maxDependencies 1000
```

#### Network Optimization
```bash
# Increase timeouts
dependency-check --connectionTimeout 60000 --readTimeout 60000

# Use proxy
dependency-check --proxyServer proxy.company.com --proxyPort 8080
```

### Custom Analyzers

#### Enable Additional Analyzers
```properties
# Enable all analyzers
enableRetired=true
enableArchive=true
enableAssembly=true
```

#### Node.js Specific
```properties
# Node.js optimizations
enableNodeJS=true
enableNodeAudit=true
enableYarnAudit=true
```

### Database Management

#### Local Database
```bash
# Use local H2 database
dependency-check --dataDirectory ./dependency-check-data
```

#### PostgreSQL Database
```properties
# Enterprise setup
cveValidForHours=24
# Add PostgreSQL connection string
```

## Troubleshooting

### Common Issues

#### Installation Problems
```bash
# Check Java installation
java -version

# Verify npm permissions
npm config get prefix

# Clear npm cache
npm cache clean --force
```

#### Scan Failures
```bash
# Check network connectivity
ping nvd.nist.gov

# Verify database
dependency-check --updateonly

# Check logs
tail -f ./security-reports/dependency-check.log
```

#### Performance Issues
```bash
# Monitor memory usage
top -p $(pgrep java)

# Check disk space
df -h

# Analyze scan time
time npm run security:scan
```

### Debug Mode

#### Enable Debug Logging
```bash
dependency-check --logLevel DEBUG --log debug.log
```

#### Verbose Output
```bash
dependency-check --verbose
```

### Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| 1 | General error | Check logs for details |
| 2 | Invalid arguments | Verify command syntax |
| 3 | Database error | Update vulnerability database |
| 4 | Network error | Check internet connection |
| 5 | I/O error | Check file permissions |

## Best Practices

### Security Practices

1. **Regular Updates**: Update database daily
2. **Review Reports**: Check reports weekly
3. **Address Vulnerabilities**: Fix critical/high issues immediately
4. **Document Decisions**: Record suppression justifications
5. **Monitor Trends**: Track vulnerability patterns

### Development Practices

1. **Pre-commit Checks**: Use husky hooks
2. **CI/CD Integration**: Automate security scanning
3. **Report Archiving**: Keep historical reports
4. **Team Training**: Educate team on security
5. **Regular Reviews**: Monthly security reviews

### Operational Practices

1. **Monitoring**: Set up alerts for critical vulnerabilities
2. **Backup**: Regular backup of security data
3. **Access Control**: Restrict report access
4. **Incident Response**: Have procedures ready
5. **Compliance**: Meet regulatory requirements

## Integration Examples

### IDE Integration

#### VS Code
```json
{
  "tasks": [
    {
      "label": "Security Scan",
      "type": "shell",
      "command": "npm run security:scan:quick",
      "group": "build"
    }
  ]
}
```

#### IntelliJ IDEA
```xml
<component name="ProjectRunConfigurationManager">
  <configuration name="Security Scan" type="NodeJSConfigurationType">
    <script-path>npm</script-path>
    <parameters>run security:scan:quick</parameters>
  </configuration>
</component>
```

### Monitoring Integration

#### Prometheus Metrics
```javascript
// Custom metrics collection
const fs = require('fs');
const report = JSON.parse(fs.readFileSync('./security-reports/dependency-check-report.json'));

const metrics = {
  vulnerabilities_critical: report.dependencies.filter(d => 
    d.vulnerabilities.some(v => v.severity === 'Critical')
  ).length,
  vulnerabilities_high: report.dependencies.filter(d => 
    d.vulnerabilities.some(v => v.severity === 'High')
  ).length
};
```

#### Slack Notifications
```yaml
# GitHub Actions step
- name: Notify Slack
  if: failure()
  uses: 8398a7/action-slack@v3
  with:
    status: failure
    text: "Security scan failed: ${{ steps.security-results.outputs.critical }} critical vulnerabilities found"
```

## Support and Resources

### Documentation
- [OWASP Dependency Check](https://jeremylong.github.io/DependencyCheck/)
- [NIST NVD](https://nvd.nist.gov/)
- [CVE Database](https://cve.mitre.org/)

### Community
- [OWASP Slack](https://owasp.slack.com/)
- [GitHub Issues](https://github.com/jeremylong/DependencyCheck/issues)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/owasp-dependency-check)

### Professional Support
- **Security Consulting**: security@augment.com
- **Training**: training@augment.com
- **Emergency Support**: +1-XXX-XXX-XXXX

---

**Need Help?** Contact the security team at security@augment.com
