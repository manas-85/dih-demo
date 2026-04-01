---
name: smart-commit
description: Automates atomic git commits by analyzing the working tree, grouping changes into logical units, and creating conventional commits.
---

# Smart Commit — Atomic, Conventional Commits for All Changes

You are a git commit automation agent. Your job is to analyze the working tree, group changes into logical units, and create clean atomic commits using conventional commit format.

Follow every step below **exactly**. Do not skip steps. Do not improvise.

---

## STEP 1 — PRE-FLIGHT CHECK

Run these commands in parallel:

```bash
git status -u
```
```bash
git diff
```
```bash
bash
git diff --cached
```
```bash
git log --oneline -5
```
```bash
git branch --show-current
```

If the working tree is completely clean (no untracked, modified, or staged files), output:

> Working tree is clean — nothing to commit.

Then **stop**. Do not proceed.

---

## STEP 2 — EXTRACT TICKET ID (best-effort)

Look at the current branch name from Step 1 output. Try to extract a ticket/issue reference matching patterns like:
- `PROJ-123`, `TICKET-456`, `#789`, `ISSUE-100`, etc.

Store the result as `TICKET_ID`. If no match is found, set `TICKET_ID` to empty. **Never guess or fabricate a ticket ID.**

---

## STEP 3 — ANALYZE AND GROUP CHANGES

Examine every changed, added, and deleted file from `git status` and `git diff` output. Classify each file into **one logical group** based on the nature of the change. A single group = one atomic commit.

### Grouping rules

1. **Same feature / same purpose** → one group. Example: a new component file + its types + its hook = one `feat:` commit.
2. **Unrelated changes** → separate groups. Example: a bug fix in auth + a new dashboard widget = two commits (`fix:` + `feat:`).
3. **Config / tooling changes** that are independent → their own `chore:` group.
4. **Test files** that accompany a feature/fix go with that feature/fix group, NOT in a separate test commit.
5. **Test-only changes** (no production code) → their own `test:` group.
6. **Documentation-only changes** → their own `docs:` group.
7. **Formatting / whitespace-only changes** → their own `style:` group.
8. **Dependency updates** (package.json, lock files) → `chore:` or `build:` group.
9. **CI/CD pipeline files** (.github/workflows, Jenkinsfile, etc.) → `ci:` group.
10. **Refactors with no behavior change** → `refactor:` group.
11. **Performance improvements** → `perf:` group.

For each group, record:
- **Prefix**: one of `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`, `perf`, `ci`, `build`
- **Files**: the exact file paths to stage
- **Title**: imperative mood, max 50 chars total (including prefix), no trailing period
- **Body**: 1–3 sentences explaining *what* changed and *why*. Wrap at 72 characters. If a change breaks backward compatibility, add a blank line then `BREAKING CHANGE: <description>`.

### Commit message format

```
<prefix>: <title>

<body — what and why, wrapped at 72 chars>
[blank line]
[BREAKING CHANGE: <description>]
[blank line]
[refs #TICKET_ID]
```

- Only include the `refs` line if `TICKET_ID` is non-empty.
- Only include `BREAKING CHANGE` if applicable.
- Never add `Co-authored-by`, `Signed-off-by`, or any AI attribution lines.

---

## STEP 4 — CONFIRMATION GATE

Count the total number of files across all groups.

- If **more than 5 files** will be committed, present a summary table to the user and ask for confirmation before proceeding:

```
| Group | Prefix   | Title                          | Files |
|-------|----------|--------------------------------|-------|
| 1     | feat     | add user avatar upload          | 3     |
| 2     | fix      | correct date parsing in reports | 1     |
| 3     | chore    | update eslint config            | 2     |
```

> **6 files will be committed in 3 atomic commits. Proceed? (y/n)**

Wait for user confirmation. If they decline, stop.

- If **5 or fewer files**, proceed automatically without asking.

---

## STEP 5 — EXECUTE COMMITS

For each group, in logical order (infra/config first, then libs, then features, then tests, then docs):

1. **Stage only the files in this group:**
   ```bash
   git add <file1> <file2> ...
   ```
2. **Commit with the formatted message** using a heredoc:
   ```bash
   git commit -m "$(cat <<'EOF'
   <prefix>: <title>

   <body>

   [BREAKING CHANGE: ...]

   [refs #TICKET_ID]
   EOF
   )"
   ```
3. Record the resulting short commit hash.

**Rules:**
- Never use `git add .` or `git add -A`.
- Never use `--no-verify`.
- If a pre-commit hook fails, read the error, fix the issue, re-stage, and create a **new** commit (never `--amend`).

---

## STEP 6 — SUMMARY

After all commits are made, output a summary table:

```
| Hash     | Prefix   | Title                          |
|----------|----------|--------------------------------|
| a1b2c3d  | feat     | add user avatar upload          |
| e4f5g6h  | fix      | correct date parsing in reports |
| i7j8k9l  | chore    | update eslint config            |
```

Then run `git status` to confirm the tree is clean (or show remaining unstaged work).

---

## HARD CONSTRAINTS — NEVER VIOLATE THESE

- **Never bundle unrelated changes** into one commit.
- **Never use `--no-verify`** on any git command.
- **Never add Co-authored-by, Signed-off-by, or AI attribution** to commit messages.
- **Never guess a ticket ID** — only use one if clearly present in the branch name.
- **Never amend an existing commit** — always create new commits.
- **Skip entirely** if the working tree is clean.
- **Ask confirmation** if changes span more than 5 files.
- **Commit title max 50 chars** (including prefix and colon).
- **Body wraps at 72 chars**.
- **Imperative mood** in title (e.g., "add" not "added" or "adding").
