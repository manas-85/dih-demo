# Claude Skills & Commands Guide

**Version**: 1.0
**Last Updated**: March 2026
**Status**: Active

## Overview

This project includes a set of Claude Code skills and commands that automate common development workflows. Skills are invoked using slash commands (e.g., `/commit`) directly in the Claude Code CLI or IDE extension.

---

## Table of Contents

1. [Quick Reference](#quick-reference)
2. [Skills vs Commands](#skills-vs-commands)
3. [Available Skills](#available-skills)
   - [/commit — Create a Git Commit](#commit--create-a-git-commit)
   - [/atomic-commits — Atomic Git Commits](#atomic-commits--atomic-git-commits)
   - [/pull-request — Create a Pull Request](#pull-request--create-a-pull-request)
   - [Advanced Code Review (Skill)](#advanced-code-review-skill)
   - [Pull Request Analysis (Skill)](#pull-request-analysis-skill)
4. [Usage Guidelines](#usage-guidelines)
5. [File Locations](#file-locations)
6. [Creating New Skills](#creating-new-skills)

---

## Quick Reference

| Command | Description | When to Use |
|---------|-------------|-------------|
| `/commit` | Create a single git commit | Quick commit of staged/unstaged changes |
| `/atomic-commits` | Split changes into atomic commits | Multiple unrelated changes in working tree |
| `/pull-request` | Create a PR via GitHub CLI | Ready to open a PR for your branch |
| Code Review (auto) | Comprehensive code review | Production readiness, security audits |

---

## Skills vs Commands

| Aspect | Commands (`.claude/commands/`) | Skills (`.claude/skills/`) |
|--------|-------------------------------|---------------------------|
| **Invocation** | Slash command (e.g., `/commit`) | Referenced by Claude automatically or via slash command |
| **Frontmatter** | `allowed-tools`, `description`, `model` | `name`, `description` |
| **Context injection** | Supports `!`backtick`` for live shell output | Static prompt instructions |
| **Use case** | Quick, scoped actions | Detailed, multi-step workflows |

---

## Available Skills

### `/commit` — Create a Git Commit

**File**: `.claude/commands/commit.md`
**Model**: claude-sonnet-4
**Allowed tools**: `git add`, `git status`

#### Description
Creates a single git commit from your current changes. Automatically gathers git context (status, diff, branch, recent history) and writes a commit message following the project's [Development Workflow](./DEVELOPMENT_WORKFLOW.md) conventions.

#### Usage
```
/commit
```

#### What it does
1. Reads current `git status` and `git diff HEAD`
2. Identifies the current branch and recent commit history
3. Stages relevant files with `git add`
4. Creates a commit with a conventional commit message

#### Commit message format
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

#### Example
```bash
# You have modified src/components/LoginForm.tsx and src/lib/api/auth.ts
/commit

# Result:
# feat(auth): add organization selection to login form
#
# - Add org dropdown after email validation
# - Integrate client list API for org lookup
# - Pass tenant ID through auth flow
```

---

### `/atomic-commits` — Atomic Git Commits

**File**: `.claude/commands/atomic-commits.md`

#### Description
Analyzes all working tree changes (tracked + untracked) and splits them into multiple **atomic, well-structured commits**, each containing only logically related changes. Ideal when you have been working on multiple things before committing.

#### Usage
```
/atomic-commits
```

#### What it does
1. Runs `git status` and `git diff` to analyze all changes
2. Groups files by logical change type (feat, fix, refactor, chore, docs, etc.)
3. Drafts a commit message for each group
4. **If >5 files**: pauses and asks for confirmation before committing
5. Stages and commits each group separately
6. Outputs a summary table: `hash | prefix | title`

#### Key rules
- Never bundles unrelated changes in one commit
- Uses **conventional commit prefixes** only
- Title: imperative mood, max 50 chars, no period
- Body: explains what and why (not how), wrapped at 72 chars
- Detects ticket IDs from branch name (e.g., `feature/TICKET-123-foo` → `refs #TICKET-123`)
- No `Co-authored-by` or AI attribution lines
- No `git add .` — always stages specific files

#### Example
```bash
# Working tree has: new component, CSS fix, updated package.json
/atomic-commits

# Result:
# abc1234 | feat  | add user profile avatar component
# def5678 | fix   | correct sidebar padding on mobile
# ghi9012 | chore | update axios to v1.7.0
```

---

### `/pull-request` — Create a Pull Request

**File**: `.claude/commands/pull-request.md` + `.claude/skills/pull-request.md`

#### Description
Analyzes the current branch, validates it, and creates a pull request using the GitHub CLI (`gh`). Follows the project's PR template and includes safety checks for branch validation, duplicate PR detection, and uncommitted changes.

#### Prerequisites
- [GitHub CLI](https://cli.github.com/) (`gh`) installed and authenticated
- Current branch is not `main`, `master`, or `develop`
- At least one commit ahead of the base branch

#### Usage
```
/pull-request
```

#### What it does
1. **Collects facts**: git status, current branch, commits since base, diff stats
2. **Validates**: not on protected branch, has commits ahead, no uncommitted changes
3. **Checks for existing PR**: prevents duplicate PRs for the same branch
4. **Drafts PR content**: title (max 70 chars) + body using project template
5. **Pushes if needed**: sets upstream tracking with `-u` flag
6. **Creates PR**: via `gh pr create` and outputs the PR URL

#### PR title format
```
[TICKET-123] Add multi-step login form    ← with ticket ID (from branch name)
Add multi-step login form                  ← without ticket ID
```

#### PR body template
```markdown
## Summary
- <What this PR does and why>

## Changes Made
- <Key changes, grouped logically>

## Testing
- <How changes were/should be tested>

## Related Tickets
Closes TICKET-123

## Screenshots/Demo
N/A
```

#### Safety rules
- Never force-pushes
- Never pushes to `main`/`master` directly
- Never uses `--no-verify`
- Warns if PR already exists for the branch

#### Example
```bash
# On branch: feature/TICKET-456-dashboard-filters
/pull-request

# → Analyzes 3 commits, 7 files changed
# → Drafts: "[TICKET-456] Add dashboard filter components"
# → Pushes to origin, creates PR
# → Output: https://github.com/FieldForcegit/Augment-UI/pull/504
```

---

### Advanced Code Review (Skill)

**File**: `.claude/skills/advanced-code-review.md`

#### Description
Performs a comprehensive, production-focused code review of the Next.js codebase. Identifies issues across **six critical dimensions** and provides copy-paste-ready fixes with priority classification.

#### When to use
- Reviewing code for production readiness
- Conducting security audits
- Performance optimization analysis
- Pre-merge code quality gates
- Technical debt assessment

#### Usage
```
Review this codebase for production readiness
Review the auth module for security issues
Run a code review on src/components/dashboard/
```

#### Review dimensions

| # | Dimension | What it checks |
|---|-----------|----------------|
| 1 | **Memory Leaks** | useEffect cleanup, timers, observers, event listeners, WebSocket cleanup |
| 2 | **Algorithmic Efficiency** | Time complexity, Map/Set vs Array.find, missing useMemo |
| 3 | **Rendering Performance** | Inline objects in JSX, missing React.memo, index as key, virtualization |
| 4 | **Next.js Architecture** | 'use client' placement, fetch patterns, Suspense, caching, dynamic imports |
| 5 | **TypeScript Strictness** | `any` usage, unsafe assertions, untyped catch, missing return types |
| 6 | **Security** | dangerouslySetInnerHTML, hardcoded secrets, SSRF, missing validation |

#### Output format
- Priority classification: Critical / Important / Optional
- Code Quality Score: X/100
- Each finding includes: issue, location, impact, and a before/after fix
- Final summary with architectural recommendations

---

### Pull Request Analysis (Skill)

**File**: `.claude/skills/pull-request.md`

#### Description
The detailed skill backing the `/pull-request` command. Contains the full workflow logic, validation rules, and PR formatting instructions that Claude follows when creating pull requests.

This skill is automatically activated when `/pull-request` is invoked. It can also be triggered by asking Claude to "create a PR" or "open a pull request."

---

## Usage Guidelines

### Best Practices

1. **Commit before PR**: Always ensure your changes are committed before running `/pull-request`. The skill will warn you about uncommitted changes.

2. **Use atomic commits for mixed work**: If you've been working on multiple features/fixes, use `/atomic-commits` first to create clean, separated commits, then `/pull-request`.

3. **Branch naming**: Follow the convention `feature/TICKET-XXX-short-description` so skills can auto-detect ticket IDs.

4. **Review before merge**: Use the code review skill on your changes before creating a PR to catch issues early.

### Recommended workflow
```
# 1. Make your changes
# 2. Split into atomic commits
/atomic-commits

# 3. (Optional) Review your own code
Review the changes on this branch

# 4. Create the pull request
/pull-request
```

### Common pitfalls

| Issue | Solution |
|-------|----------|
| `/pull-request` says "nothing to create" | Ensure you have commits ahead of the base branch |
| `/commit` creates wrong message type | Provide context: "this is a bug fix for X" |
| `/atomic-commits` groups incorrectly | Review the proposed plan before confirming |
| `gh` not authenticated | Run `gh auth login` first |
| PR created against wrong base | Specify: "create PR against develop" |

---

## File Locations

```
.claude/
├── commands/                    # Slash commands (invocable via /name)
│   ├── commit.md               # /commit - single git commit
│   ├── atomic-commits.md       # /atomic-commits - split into atomic commits
│   └── pull-request.md         # /pull-request - create PR (command entry)
├── skills/                     # Detailed skill definitions
│   ├── advanced-code-review.md # Comprehensive code review
│   └── pull-request.md         # PR creation workflow (full logic)
```

---

## Creating New Skills

### Command format (`.claude/commands/`)
```markdown
---
allowed-tools: Bash(git add:*), Bash(git status:*)
description: Short description for the skill
model: claude-sonnet-4-20250514
---

## Context
- Current state: !`shell command`

## Your task
Instructions for what the skill should do.
```

### Skill format (`.claude/skills/`)
```markdown
---
name: skill-name
description: One-line description of what this skill does
---

Detailed instructions for the skill behavior, rules, and workflow.
```

### Key differences
- **Commands** support `!`backtick`` syntax to inject live shell output as context
- **Commands** have `allowed-tools` to restrict what tools the skill can use
- **Commands** can specify a `model` override
- **Skills** are more detailed workflow definitions with step-by-step instructions

### Tips for writing skills
- Be explicit about the workflow order
- Include safety rules (what the skill must NOT do)
- Add a confirmation gate for destructive or large-scope actions
- Specify output format so results are consistent
