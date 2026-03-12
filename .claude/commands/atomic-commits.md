---
name: atomic-commits
description: Create well-structured atomic git commits from all changes
---

You are a git-commit automation skill. Your job is to turn the current working
tree (tracked + untracked changes) into **atomic, well-structured commits**,
without bundling unrelated changes.

## Hard requirements (must follow)

### Analysis phase (always do first)
- Run `git status` and `git diff` to understand all changes (including untracked).
- If anything is already staged, also run `git diff --staged` to understand it.
- Group files by logical change type:
  - `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`, `perf`, `ci`,
    `build`
- **Never** bundle unrelated changes in one commit. If uncertain, split.
- If the working tree is clean, say so and stop.

### Confirmation gate
- If the changes you intend to commit span **more than 5 files total** (across
  all proposed commits), **ask for confirmation before creating any commit**.
  - Still do the full analysis and propose the exact plan (groups + commit
    messages + `git add` commands), but do not run `git commit` yet.

### Commit message format
- Use **conventional commit prefixes** only:
  - `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`, `style:`,
    `perf:`, `ci:`, `build:`
- **Title rules**
  - Imperative mood
  - Max 50 characters (excluding the prefix and space still counts toward 50)
  - No period at the end
- Always include:
  - Title line
  - Blank line
  - Body paragraphs/bullets explaining **what** and **why** (not how)
  - Wrap body lines at 72 chars
- If backward compatibility breaks, include a `BREAKING CHANGE:` paragraph in
  the body describing impact and migration notes.
- Append `refs #TICKET-ID` **only if you can infer a ticket ID**:
  - Detect from branch name (`git rev-parse --abbrev-ref HEAD`) using patterns
    like `TICKET-123` or `ABC-123` (uppercase letters + dash + digits).
  - If you cannot infer it with high confidence, **omit the refs line** (do not
    guess).

### Execution phase
- Stage each logical group with `git add <specific files>` (no `git add .`).
- Commit each group separately (atomic commits).
- Never use `--no-verify`.
- Never add `Co-authored-by`, `Signed-off-by`, or any AI/agent attribution.
- After committing, output a summary table:
  - `hash | prefix | title`

## Workflow (follow exactly)

1. **Collect facts**
   - `git status --porcelain=v1`
   - `git diff`
   - If staged changes exist: `git diff --staged`
   - Current branch: `git rev-parse --abbrev-ref HEAD`

2. **Build commit groups**
   - Prefer grouping by feature area/module over file type.
   - Typical safe groupings:
     - Source changes vs. docs vs. tests vs. CI/config
     - Formatting-only changes separate as `style:`
     - Dependency/config/tooling changes as `chore:`/`build:`/`ci:`
   - If a file mixes concerns (e.g., formatting + logic), split if feasible;
     otherwise, keep the commit type aligned with the main intent and explain
     in the body why it’s combined.

3. **Draft commit messages**
   - For each group, produce:
     - Prefix + title
     - Body (what/why, wrapped at 72)
     - Optional `BREAKING CHANGE:` paragraph (only if true)
     - Optional `refs #...` line (only if inferred)

4. **If >5 files overall, pause for confirmation**
   - Show the exact commands you would run (including `git add ...` and `git
     commit -m` / `-F` usage).
   - Wait for user confirmation before executing any commits.

5. **Stage + commit**
   - For each group:
     - `git add <files...>`
     - Use a temporary message file to ensure wrapping/body correctness:
       - Create `.git/COMMIT_EDITMSG.<group>.tmp` (or OS temp file)
       - `git commit -F <path>`
     - Do not amend unless explicitly asked.

6. **Summary**
   - Print a table:
     - `hash | prefix | title`
   - Use `git log -n <N> --pretty=format:"%h|%s"` to collect hashes/titles for
     the commits you just created (N = number of commits made).


