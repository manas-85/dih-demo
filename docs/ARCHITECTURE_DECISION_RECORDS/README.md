# Architecture Decision Records (ADRs)

This directory contains Architecture Decision Records for the Augment UI project. ADRs document significant architectural decisions made during the development and evolution of the system.

## Purpose

Architecture Decision Records serve to:
- Document the reasoning behind architectural choices
- Provide context for future developers and stakeholders
- Track the evolution of architectural decisions over time
- Enable informed discussions about architectural changes

## Format

Each ADR follows a standardized format:
- **Status**: Current state of the decision (Proposed, Accepted, Superseded, Deprecated)
- **Context**: Background information and problem description
- **Decision**: The architectural choice made and its rationale
- **Consequences**: Positive, negative, and neutral outcomes

## ADR Index

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [ADR-001](./ADR-001-optimized-docker-centric-cicd-pipeline.md) | Optimized Docker-Centric CI/CD Pipeline with Build Consolidation | Accepted | 2025-09-22 |
| [ADR-002](./ADR-002-tanstack-query-state-management.md) | TanStack Query for Server State Management | Accepted | 2026-01-15 |

## Guidelines

When creating new ADRs:
1. Use the next available ADR number
2. Follow the established naming convention: `ADR-XXX-descriptive-title.md`
3. Include all required sections: Status, Context, Decision, Consequences
4. Update this README with the new ADR entry
5. Cross-reference related ADRs when applicable

## Related Documentation

- [Development Workflow](../DEVELOPMENT_WORKFLOW.md)
- [Multi-Environment Deployment](../MULTI_ENVIRONMENT_DEPLOYMENT.md)
- [Security Guidelines](../SECURITY.md)