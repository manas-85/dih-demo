# 🔒 OWASP Dependency Check Integration

This repository includes a comprehensive security scanning setup using OWASP Dependency Check, following industry best practices and security standards.

## 🚀 Quick Start

### Automated Setup (Recommended)

**Windows (PowerShell):**
```powershell
.\scripts\security-setup.ps1
```

**Linux/macOS (Bash):**
```bash
./scripts/security-setup.sh
```

### Manual Setup

1. **Install OWASP Dependency Check:**
   ```bash
   npm run security:install
   ```

2. **Update vulnerability database:**
   ```bash
   npm run security:update
   ```

3. **Run your first scan:**
   ```bash
   npm run security:scan:quick
   ```

## 📋 Available Security Commands

| Command | Description | Use Case |
|---------|-------------|----------|
| `npm run security:install` | Install OWASP Dependency Check CLI | Initial setup |
| `npm run security:update` | Update vulnerability database | Manual updates |
| `npm run security:scan` | Standard security scan | Regular scanning |
| `npm run security:scan:quick` | Quick scan (100 deps, CVSS 8.0+) | Development |
| `npm run security:scan:ci` | CI-optimized scan | CI/CD pipeline |
| `npm run security:scan:full` | Comprehensive scan | Weekly/monthly |
| `npm run security:scan:production` | Production scan (exclude dev deps) | Pre-deployment |
| `npm run security:audit` | npm audit | Package vulnerabilities |
| `npm run security:check` | Quick security check | Pre-commit |
| `npm run security:check:full` | Full security check | Pre-push |
| `npm run security:report` | Generate security report | Reporting |
| `npm run security:clean` | Clean security reports | Maintenance |

## 🏗️ Architecture

### Security Layers

1. **Dependency Security**: OWASP Dependency Check for vulnerability scanning
2. **Code Security**: ESLint security rules and TypeScript strict mode
3. **Runtime Security**: Security headers and CSP policies
4. **Infrastructure Security**: CI/CD pipeline security checks
5. **Monitoring**: Automated security reporting and alerting

### Configuration Files

- **`dependency-check.properties`**: Main configuration with optimal settings
- **`dependency-check-suppressions.xml`**: False positive and acceptable risk management
- **`.github/workflows/security-scan.yml`**: CI/CD automation
- **`.husky/pre-commit`**: Pre-commit security checks
- **`.husky/pre-push`**: Pre-push comprehensive checks

## 🔧 Configuration

### Security Thresholds

| Environment | CVSS Threshold | Max Dependencies | Dev Dependencies |
|-------------|----------------|------------------|------------------|
| Development | 8.0 | 100 | Included |
| CI/CD | 7.0 | Unlimited | Included |
| Production | 5.0 | Unlimited | Excluded |

### Suppression Management

The `dependency-check-suppressions.xml` file includes pre-configured suppressions for:

- Development dependencies (Jest, ESLint, Prettier, etc.)
- Testing frameworks (Testing Library, Playwright, etc.)
- Build tools (Webpack, TypeScript, etc.)
- Storybook and documentation tools

**Adding new suppressions:**
```xml
<suppress>
  <notes><![CDATA[Detailed justification for suppression]]></notes>
  <packageUrl regex="true">^pkg:npm/package-name@.*</packageUrl>
  <cve>CVE-YYYY-NNNN</cve>
</suppress>
```

## 🚦 CI/CD Integration

### GitHub Actions Workflow

The security pipeline automatically:

- **Triggers**: Push, PR, schedule (daily), manual dispatch
- **Scans**: Multiple scan types with different thresholds
- **Reports**: HTML, JSON, XML formats with 30-90 day retention
- **Comments**: Automatic PR comments with vulnerability summary
- **Failure**: Build failure on critical vulnerabilities

### Workflow Features

- **Parallel Execution**: Quick and full scans run simultaneously
- **Artifact Storage**: Reports stored for 30-90 days
- **Security Metrics**: JSON metrics for dashboard integration
- **Notifications**: Slack/email alerts for failures
- **Production Scans**: Specialized production deployment scans

## 📊 Reporting

### Report Formats

- **HTML**: Human-readable reports with vulnerability details
- **JSON**: Machine-readable data for automation
- **XML**: Standard format for security tools
- **CSV**: Spreadsheet-compatible data
- **JUNIT**: Test framework integration
- **SARIF**: Static Analysis Results Interchange Format

### Report Locations

All reports are generated in `./security-reports/`:
- `dependency-check-report.html` - Main report
- `dependency-check-report.json` - Machine data
- `dependency-check-report.xml` - XML format
- `dependency-check.log` - Detailed logs

## 🛡️ Security Best Practices

### Development Workflow

1. **Pre-commit**: Quick security check + linting
2. **Pre-push**: Full security check + tests + build
3. **Daily**: Review security reports
4. **Weekly**: Full security scan
5. **Monthly**: Review suppressions

### Vulnerability Response

| Severity | CVSS Score | Response Time | Action |
|----------|------------|---------------|---------|
| Critical | 9.0-10.0 | Immediate | Block deployment |
| High | 7.0-8.9 | 24 hours | Address before release |
| Medium | 4.0-6.9 | 1 week | Plan for next release |
| Low | 0.1-3.9 | 1 month | Include in backlog |

### Suppression Guidelines

**When to suppress:**
- False positives confirmed by security team
- Acceptable risks with business justification
- Development-only dependencies
- Vulnerabilities in unused code paths

**Suppression process:**
1. Document detailed justification
2. Get security team approval
3. Add to suppression file
4. Regular review of suppressions

## 🔍 Troubleshooting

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

# Manual database update
dependency-check --updateonly

# Check logs
tail -f ./security-reports/dependency-check.log
```

#### Performance Issues
```bash
# Increase memory
export JAVA_OPTS="-Xmx4g"

# Use more threads
dependency-check --threadCount 8

# Limit dependencies
dependency-check --maxDependencies 1000
```

### Debug Mode

```bash
# Enable debug logging
dependency-check --logLevel DEBUG --log debug.log

# Verbose output
dependency-check --verbose
```

## 📚 Documentation

- **[Security Documentation](docs/SECURITY.md)**: Comprehensive security guide
- **[Setup Guide](docs/OWASP_SETUP_GUIDE.md)**: Detailed setup instructions
- **[OWASP Dependency Check](https://jeremylong.github.io/DependencyCheck/)**: Official documentation
- **[NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)**: Security standards

## 🆘 Support

### Getting Help

- **Security Team**: security@augment.com
- **Development Team**: dev@augment.com
- **Emergency Contact**: +1-XXX-XXX-XXXX

### Resources

- [OWASP Dependency Check GitHub](https://github.com/jeremylong/DependencyCheck)
- [NVD Database](https://nvd.nist.gov/)
- [CVE Details](https://www.cvedetails.com/)
- [Snyk Vulnerability Database](https://snyk.io/vuln)

## 🔄 Updates and Maintenance

### Regular Tasks

- **Daily**: Automated vulnerability database updates
- **Weekly**: Review security reports and address issues
- **Monthly**: Review and update suppressions
- **Quarterly**: Security configuration review

### Version Compatibility

- **Node.js**: 18+ (tested with 18.x, 20.x)
- **Next.js**: 13+ (tested with 15.x)
- **OWASP Dependency Check**: 8.4.3+
- **Java**: 8+ (recommended: 11+)

## 📈 Metrics and Monitoring

### Key Metrics

- Total dependencies scanned
- Vulnerabilities by severity
- Scan duration and performance
- False positive rate
- Suppression usage

### Dashboard Integration

The CI/CD pipeline generates JSON metrics for integration with:
- Prometheus/Grafana
- Security dashboards
- Monitoring systems
- Alerting platforms

---

**Security is everyone's responsibility.** This setup provides the tools and processes, but requires team commitment to maintain security standards.

For questions or issues, contact the security team at security@augment.com.
