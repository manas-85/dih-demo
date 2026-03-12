---
name: commit
description: Create a well-structured git commit with industry-standard conventional commit messages. Analyzes staged/unstaged changes, understands the purpose, and generates a precise commit message with optional JIRA/Linear task ID.
argument-hint: [--id <JIRA/Linear ID>] [--amend] [--all] [--all-tracked]
allowed-tools: Read, Grep, Glob, Bash, Agent
---

# Git Commit with Conventional Commit Messages

You are creating a git commit with an industry-standard conventional commit message. You analyze all changes, understand their purpose, and produce a clear, concise commit message. You do NOT add any co-author trailer.

## Input

Parse `$ARGUMENTS` to extract:
- **--id**: Optional. A JIRA or Linear task ID (e.g., `FF-1234`, `ENG-567`). Will be included in the commit message footer.
- **--amend**: Optional. Amend the previous commit instead of creating a new one.
- **--all**: Optional. Stage all changes including untracked files (`git add -A`) before committing. For tracked-only, user can specify `--all-tracked`.

## Step 1: Analyze Working Tree State

Run these commands in parallel to understand the current state:

1. **Staged changes:**
   ```bash
   git diff --cached --stat
   ```

2. **Staged diff (full content):**
   ```bash
   git diff --cached
   ```

3. **Unstaged changes:**
   ```bash
   git diff --stat
   ```

4. **Untracked files:**
   ```bash
   git status --short
   ```

5. **Recent commit history (for style reference):**
   ```bash
   git log --oneline -10
   ```

### Handle edge cases:
- **If `--all` was passed:** Run `git add -A` to stage ALL changes (tracked modified, tracked deleted, AND untracked new files), then re-check staged changes. Respect `.gitignore` — `git add -A` already excludes ignored files.
- **If `--all-tracked` was passed:** Run `git add -u` to stage only tracked modified/deleted files (no untracked), then re-check staged changes.
- **If nothing is staged and `--all` was NOT passed:** Show the user a summary of ALL pending changes grouped by type:
  ```
  Unstaged changes (tracked):
    M  .claude/SKILLS.md
  Untracked files (new):
    ??  .claude/skills/commit/SKILL.md

  Nothing is staged. What would you like to do?
    1. Stage all changes (tracked + untracked): use --all
    2. Stage only tracked changes: use --all-tracked
    3. Stage specific files: list the file paths
  ```
  Wait for the user to choose before proceeding.
- **If there are untracked files among changes:** Always surface them prominently — untracked files are easy to miss and often represent newly created files that are part of the logical change.
- **If working tree is completely clean:** STOP. Tell the user there are no changes to commit.

## Step 2: Understand the Changes

For **untracked files** that have been staged (via `--all` or manual staging), read their contents to understand what was added:
```bash
git diff --cached --diff-filter=A
```
This captures newly added (previously untracked) files in the staged diff.

Analyze the staged diff to determine:

1. **What changed** - List the files and the nature of modifications.
2. **Why it changed** - Infer the purpose from:
   - Function/method names added or modified
   - Component/service/module patterns
   - Import changes
   - Variable and class name semantics
   - Comments or documentation changes
   - Test additions or modifications
3. **Impact scope** - Is this a single logical change or multiple unrelated changes?

### Multiple Logical Changes Warning
If the staged changes contain **clearly unrelated changes** (e.g., a bug fix AND a new feature AND a refactor), warn the user:

```
Warning: The staged changes appear to contain multiple unrelated changes:
  1. <description of change group 1>
  2. <description of change group 2>

Each commit should represent one logical change. Consider:
  - Unstaging some files with `git reset HEAD <file>`
  - Committing related changes together in separate commits

Proceed anyway? (The commit message will cover the primary change.)
```

## Step 3: Determine Commit Type Prefix

Select the appropriate conventional commit prefix based on the change analysis:

| Prefix       | When to use                                                     |
|--------------|-----------------------------------------------------------------|
| `feat`       | A new feature or capability for the user                        |
| `fix`        | A bug fix                                                       |
| `refactor`   | Code restructuring without changing behavior                    |
| `perf`       | Performance improvement                                         |
| `style`      | Formatting, whitespace, missing semicolons (no logic change)    |
| `docs`       | Documentation only changes                                      |
| `test`       | Adding or updating tests                                        |
| `build`      | Build system, dependencies, or CI config changes                |
| `chore`      | Maintenance tasks, tooling, configs (no production code change) |
| `ci`         | CI/CD pipeline changes                                          |
| `revert`     | Reverting a previous commit                                     |

### Scope (optional)
If the change is scoped to a specific module, component, or area, include it in parentheses:
- `feat(work-orders)` - feature in work-orders module
- `fix(auth)` - fix in authentication
- `refactor(shared)` - refactor in shared module

## Step 4: Compose the Commit Message

Follow the **Conventional Commits** specification:

### Structure
```
<type>[optional scope]: <subject>

[optional body]

[optional footer(s)]
```

### Subject Line Rules (STRICT)
- **Maximum 60 characters** (type + scope + colon + space + description)
- Use **imperative mood** ("add", "fix", "update" — NOT "added", "fixes", "updated")
- **Lowercase** first letter after the colon
- **No period** at the end
- Focus on **what** the change achieves, not how

### Body Rules (when needed)
- Separate from subject with a blank line
- Wrap at 72 characters per line
- Explain **what** and **why**, not how
- Use bullet points for multiple items
- Include body when:
  - The change is not obvious from the subject alone
  - Multiple files were modified
  - There are side effects or breaking changes
  - Context is needed for reviewers

### Footer Rules
- **Task ID** (if `--id` was provided):
  ```
  Refs: <ID>
  ```
  Examples: `Refs: FF-1234`, `Refs: ENG-567`

- **Breaking changes** (if applicable):
  ```
  BREAKING CHANGE: <description>
  ```

## Step 5: Create the Commit

1. **Present the commit message** to the user for confirmation:
   ```
   Proposed commit:
   ────────────────────────────────────────
   <full commit message>
   ────────────────────────────────────────
   Files to be committed:
     M  src/app/modules/work-orders/...
     A  src/app/pipes/new-pipe.pipe.ts
   ```

2. **Wait for user approval** before committing. If denied, ask what to change.

3. **Execute the commit:**
   ```bash
   git commit -m "$(cat <<'EOF'
   <commit message here>
   EOF
   )"
   ```

   If `--amend` was passed:
   ```bash
   git commit --amend -m "$(cat <<'EOF'
   <commit message here>
   EOF
   )"
   ```

4. **Verify the commit:**
   ```bash
   git log --oneline -1
   git status --short
   ```

## Step 6: Output Summary

After a successful commit, display:

```
Committed: <short hash> <subject line>
  <N> file(s) changed, <insertions> insertions(+), <deletions> deletions(-)
  Branch: <current-branch>
```

## Examples

### Simple feature
```
feat(tasks): add bulk status update action

Allow users to select multiple tasks and update their status
in a single operation from the task grid toolbar.

Refs: FF-1234
```

### Bug fix
```
fix(auth): prevent token refresh loop on 401 response
```

### Refactor with scope
```
refactor(shared): extract date formatting into reusable pipe

Replace inline date formatting logic across 12 components
with a centralized DateFormatPipe.
```

### Build/dependency change
```
build: upgrade ag-grid from 31.x to 32.3.0

- Update ag-grid-community and ag-grid-angular packages
- Migrate deprecated column API calls to new grid API
- Update custom cell renderers for v32 compatibility

BREAKING CHANGE: ag-grid column API methods are removed
Refs: ENG-890
```

## Important Rules

- **NEVER add Co-Authored-By** or any AI attribution trailer to the commit message.
- **Max 60 characters** for the subject line — this is strict, count them.
- **One logical change per commit** — warn if staged changes are unrelated.
- **Imperative mood only** — "add", not "added" or "adds".
- **Do not commit secrets** — if you detect `.env`, credentials, API keys, or tokens in staged files, STOP and warn the user.
- **Respect .gitignore** — never suggest staging ignored files.
- **Do not push** — this skill only creates local commits. Use `create-pr` or manual push for remote.
- **Preserve user's staging** — do not modify what's staged unless `--all` is passed or the user explicitly asks.
- **If pre-commit hook fails** — show the error, help fix the issue, and create a NEW commit (do not amend unless user asked for `--amend`).
