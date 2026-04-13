---
name: create-pr
description: Create a GitHub pull request with automatic code review and documentation quality scoring. Detects if new components/modules were created or existing code was modified, runs code-review on changed files, evaluates documentation against comment-code standards (file docs, JSDoc, inline why-comments, section separators, type docs, tags), and includes both quality scores in the PR body.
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

## Step 3b: Documentation Quality Review (unless --no-review)

For each file already selected in Step 3 (same max-5 pool), evaluate documentation quality using the `comment-code` skill criteria. Read each file and score it against these six categories:

### Category A: File-Level Documentation (0-2 points)

- **2** — Has a file-level JSDoc block (`/** Module: ... */`) after imports for files that export a major component, hook, or service.
- **1** — Has a partial file-level comment (e.g., only a one-liner or misplaced).
- **0** — Missing file-level documentation on a file that needs it (non-trivial exports, complex module, non-obvious purpose). Files under 30 lines with a single obvious export are exempt.

### Category B: Component / Function JSDoc (0-2 points)

- **2** — All exported components, hooks, and functions have JSDoc with a 1-3 line description. `@param` used when parameter purpose is not obvious from name/type. Hooks document the return shape. API services include HTTP method and endpoint path.
- **1** — Some exported functions/components have JSDoc but coverage is incomplete, or docs are superficial.
- **0** — No JSDoc on exported functions/components.

### Category C: Inline "Why" Comments (0-2 points)

- **2** — Non-obvious logic has inline comments explaining **why** (workarounds, performance optimizations, business rules, regex patterns, magic numbers, type assertions with reasons, abort/race-condition handling). No redundant comments on obvious code.
- **1** — Some inline comments exist but miss key non-obvious sections, or include redundant "what" comments.
- **0** — No inline comments where they are clearly needed, or only noise comments (e.g., `// set state` before `setState`).

### Category D: Section Separators (0-1 point)

- **1** — Files 100+ lines use section separators (e.g., `// ── State & Refs ──`, `// ── Data Fetching ──`, `// ── Render ──`) to delineate logical sections. Files under 100 lines are exempt.
- **0** — File is 100+ lines with distinct sections but no separators.

### Category E: Interface / Type Documentation (0-2 points)

- **2** — Exported DTOs and API-contract types have JSDoc. Ambiguous or domain-specific fields are annotated. Fields whose name+type are self-evident (e.g., `id: string`) are left alone.
- **1** — Partial type documentation — some types annotated, others not.
- **0** — No documentation on exported types/interfaces that need it. Files with no exported types are exempt (score 2 by default).

### Category F: Standard Tags (0-1 point)

- **1** — `TODO`, `FIXME`, or `HACK` tags are used appropriately for genuine issues/planned work with context. No fabricated or stale tags.
- **0** — Obvious issues or known workarounds exist in the code with no tags. OR existing tags are stale/misleading. If there are simply no issues warranting tags, score 1 by default.

### Scoring

Each file gets a **Documentation Score out of 10**:

```
Raw total = Category A + B + C + D + E + F  (max 10)
```

Determine the documentation quality tier per file:
- **9-10**: Excellent — comprehensive, accurate docs
- **7-8**: Good — solid documentation with minor gaps
- **5-6**: Fair — key docs present but incomplete
- **3-4**: Poor — sparse or superficial comments
- **0-2**: Critical — effectively undocumented

### Codebase-Specific Checks

When scoring, apply these Augment-UI conventions:
- **Client vs Server Component** — Is `'use client'` noted/documented where relevant?
- **Navigation setup** — Components using `useUI` / `setComponent` in `useEffect`: is the nav info setup commented?
- **Theme-dependent styling** — Non-obvious MUI `sx` callbacks using theme: commented?
- **TanStack Query hooks** — `staleTime`, `enabled`, `placeholderData` choices documented?
- **Zustand stores** — Store responsibility and middleware choices documented?
- **DTOs** — API contract (which endpoint produces/consumes the type) noted?
- **Path references in comments** — Use `@/` alias format (e.g., `@/lib/hooks/use-router`)?

### Aggregate Documentation Score

- Calculate the **average documentation score** across all reviewed files.
- Determine the overall documentation tier using the same scale as above.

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

## Documentation Quality Review

| File                 | A (File Doc) | B (JSDoc) | C (Inline Why) | D (Separators) | E (Type Docs) | F (Tags) | Total   | Rating   |
| -------------------- | ------------ | --------- | --------------- | -------------- | ------------- | -------- | ------- | -------- |
| `dashboard/page.tsx` | 2            | 1         | 2               | 1              | 2             | 1        | 9/10    | Excellent|
| `hooks/use-auth.ts`  | 0            | 1         | 1               | 0              | 1             | 1        | 4/10    | Poor     |
| **Average**          |              |           |                 |                |               |          |**6.5/10**| **Fair**|

### Documentation Findings

- <top 3-5 documentation gaps or strengths>
  - e.g., "Missing JSDoc on 3 exported hooks in `use-auth.ts`"
  - e.g., "No section separators in 150-line component `page.tsx`"
  - e.g., "Non-obvious date transform on line 42 lacks a why comment"

### Documentation Recommendations

- <top 2-3 actionable documentation improvements>
  - e.g., "Run `/comment-code src/lib/hooks/use-auth.ts` to auto-add missing docs"

## Test Plan

- [ ] <testing checklist items based on the changes>

---

🤖 Generated with [Claude Code](https://claude.com/claude-code) 📊 Code quality: **X.X / 10** — <Rating> | 📝 Documentation: **X.X / 10** — <Rating>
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
- **Documentation Quality:** X.X / 10 — <Rating>
- **Review Coverage:** N/M files reviewed

### Code Quality Breakdown
| File | Score |
|------|-------|
| ... | ... |

### Documentation Quality Breakdown
| File | A | B | C | D | E | F | Total |
|------|---|---|---|---|---|---|-------|
| ... | . | . | . | . | . | . | .../10|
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
