---
allowed-tools: Bash(git add:*), Bash(git status:*), Bash(git commit:*), Bash(git log:*)
description: Create a pull request
model: claude-sonnet-4-20250514
---

## Context

- Current git status: !`git status`
- Current git diff (staged and unstaged changes): !`git diff HEAD`
- Current branch: !`git branch --show-current`
- Recent commits: !`git log --oneline -10`
- Target branch: main
- Commits since target branch: !`git log main..HEAD --oneline`

## Your task

Based on the current branch and its changes, create a pull request to the main branch following the guidelines in @docs/DEVELOPMENT_WORKFLOW.md. Use the PR template format and ensure all changes are committed before creating the PR.