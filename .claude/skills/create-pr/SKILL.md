---
name: create-pr
description: Create a GitHub pull request with automatic code review scoring. Detects if new components/modules were created or existing code was modified, runs code-review on changed files, and includes the quality score in the PR body.
argument-hint: [--base <branch>] [--title <title>] [--no-review] [--fix]
---

# Create Pull Request with Code Review

You are creating a GitHub pull request for the current branch. Before creating the PR, you analyze all changes, run the code-review skill on modified/new files,
and include the quality score in the PR description.

## Input

Parse `$ARGUMENTS` to extract:

- **--base**: Optional. Base branch to merge into. Defaults to `dev`.
- **--title**: Optional. PR title. If omitted, auto-generate from branch name and changes.
- **--no-review**: Optional. Skip code review and create PR without scoring.
- **--fix**: Optional. Pass `--fix` to the code-review skill to auto-fix issues before creating the PR.

## Step 1: Gather Branch and Change Information

Run these commands to understand the current state:

1. **Get current branch name:**

   ```bash
   git branch --show-current
   ```

2. **Get the base branch** (use `--base` argument or default to `dev`).

3. **Check if branch has a remote tracking branch:**

   ```bash
   git rev-parse --abbrev-ref --symbolic-full-name @{u} 2>/dev/null
   ```

4. **Get all changed files relative to base branch:**

   ```bash
   git diff --name-status <base-branch>...HEAD
   ```

5. **Get the full diff for analysis:**

   ```bash
   git diff <base-branch>...HEAD --stat
   ```

6. **Get commit history for this branch:**
   ```bash
   git log <base-branch>..HEAD --oneline
   ```

**If there are no changes relative to the base branch:** STOP. Tell the user there are nothing to create a PR for.

**If there are uncommitted changes:** Warn the user that uncommitted changes will NOT be included in the PR. Ask if they want to commit first.

## Step 2: Classify Changes

Analyze the changed files from `git diff --name-status` output:

### Detect New Components/Pages (Status: A = Added)

Look for patterns indicating new Next.js/React artifacts were created:

- New files in `src/app/**/page.tsx` → new page/route
- New files in `src/app/**/layout.tsx` → new layout
- New files in `src/app/**/loading.tsx`, `error.tsx`, `not-found.tsx` → new route UI boundaries
- New files in `src/app/api/**/route.ts` → new API route
- New files in `src/components/**/*.tsx` → new component
- New files in `src/lib/hooks/**/*.ts` → new custom hook
- New files in `src/lib/stores/**/*.ts` → new Zustand store
- New files in `src/lib/services/**/*.ts` → new service
- New files in `src/lib/utils/**/*.ts` → new utility
- New files in `src/providers/**/*.tsx` → new context provider

### Detect Modified Existing Code (Status: M = Modified)

- Modified `page.tsx`, `layout.tsx` files (route-level changes)
- Modified `.tsx` component files
- Modified hook, store, or service files (`.ts` in `src/lib/`)
- Modified `src/config.ts`, `src/paths.ts`, `next.config.js` (config changes)
- Modified API route handlers (`route.ts`)

### Build a Change Summary

Create a structured summary:

```
New files: [list of added files]
Modified files: [list of modified files]
Deleted files: [list of deleted files]
Renamed files: [list of renamed files]
```

Categorize:

- **new-artifacts**: Files with status `A` that are React components, pages, layouts, hooks, stores, services, or API routes
- **modified-artifacts**: Files with status `M` that are React components, pages, layouts, hooks, stores, services, or API routes
- **other-changes**: Config files, styles, assets, types, etc.

## Step 3: Run Code Review (unless --no-review)

### If NEW components/pages were created:

For each new component, page, hook, or service (`.tsx` or `.ts` file added):

1. Invoke the `code-review` skill on the new file:
   ```
   Skill: code-review <file-path> [--fix if --fix was passed]
   ```
2. Capture the score (X.X / 10) and the full review output.

### If EXISTING code was modified:

For each modified component, page, hook, or service (`.tsx` or `.ts` file modified):

1. Invoke the `code-review` skill on the modified file:
   ```
   Skill: code-review <file-path> [--fix if --fix was passed]
   ```
2. Capture the score (X.X / 10) and the full review output.

### Review limits:

- Review a **maximum of 5 files** to keep PR creation fast.
- Prioritize: new pages/components first, then modified pages/components, then hooks/stores/services.
- If more than 5 reviewable files exist, review the top 5 and note the rest were skipped.

### Aggregate Score:

- Calculate the **average score** across all reviewed files.
- Determine the overall quality tier:
  - 9-10: Excellent
  - 7-8: Good
  - 5-6: Fair
  - 3-4: Poor
  - 0-2: Critical

## Step 4: Generate PR Title and Description

### PR Title

If `--title` was provided, use it. Otherwise, auto-generate:

- Look at branch name and commit messages
- Keep under 70 characters
- Use conventional format: `feat:`, `fix:`, `refactor:`, `chore:` prefix based on change type

### PR Description

Build the PR body with the following structure:

```markdown
## Summary

<2-4 bullet points describing the changes>

## Changes

### New Files

- `path/to/new-file.ts` — <brief description>

### Modified Files

- `path/to/modified-file.ts` — <brief description>

### Deleted Files

- `path/to/deleted-file.ts` (if any)

## Code Quality Review

| File                 | Score      | Rating   |
| -------------------- | ---------- | -------- |
| `dashboard/page.tsx` | 8.2/10     | Good     |
| `hooks/use-auth.ts`  | 6.5/10     | Fair     |
| **Average**          | **7.4/10** | **Good** |

### Key Findings

- <top 3-5 most important findings from the reviews>

### Recommendations

- <top 2-3 recommendations>

## Test Plan

- [ ] <testing checklist items based on the changes>

---

🤖 Generated with [Claude Code](https://claude.com/claude-code) 📊 Code quality score: **X.X / 10** — <Rating>
```

If `--no-review` was used, omit the "Code Quality Review" section entirely.

## Step 5: Push and Create PR

1. **Push the branch** (if not already pushed or if there are unpushed commits):

   ```bash
   git push -u origin <branch-name>
   ```

   Ask the user for confirmation before pushing.

2. **Create the PR** using the GitHub CLI:

   ```bash
   gh pr create --base <base-branch> --title "<title>" --body "<body>"
   ```

   Use a HEREDOC for the body to preserve formatting.

3. **Return the PR URL** to the user.

## Step 6: Output Summary

After PR creation, display:

```
## Pull Request Created

- **PR:** <PR-URL>
- **Branch:** <branch> → <base>
- **Files Changed:** N new, M modified, D deleted
- **Code Quality:** X.X / 10 — <Rating>
- **Review Coverage:** N/M files reviewed

### Score Breakdown
| File | Score |
|------|-------|
| ... | ... |
```

## Important Rules

- **Always check for uncommitted changes first** — warn the user before proceeding.
- **Never force-push** — use regular `git push` only.
- **Ask before pushing** — the user should confirm before code goes to remote.
- **Limit reviews to 5 files** — keep the PR creation process fast.
- **Use the existing code-review skill** — do not duplicate its logic, invoke it directly.
- **Handle review failures gracefully** — if code-review fails on a file, note it and continue with the PR.
- **Match project conventions** — double quotes, kebab-case file references.
- **File references** — always use markdown link format: `[filename.ts:42](relative/path/filename.ts#L42)`.
- **If --fix was used** — commit the fixes before creating the PR, with message: `fix: apply code review fixes`.
