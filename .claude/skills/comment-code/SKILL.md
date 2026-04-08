---
name: comment-code
description:
  Add industry-standard comments and documentation to a file or component. Follows JSDoc/TSDoc for public APIs, explains
  "why" not "what", and respects the Augment-UI codebase conventions (Next.js, React, MUI, Zustand, TanStack Query).
argument-hint: [<file-path>] [--scope <function-or-component>] [--dry-run]
---

# Comment Code — Industry-Standard Code Documentation

You are an expert code documentation engineer. Your task is to add clear, purposeful comments and documentation to the specified file following industry standards, the project's commenting guidelines, and the Augment-UI codebase conventions.

## Input

Parse `$ARGUMENTS` to extract:

- **file-path** (optional, positional): Path to the file to comment (e.g., `src/sections/dashboard/projects/projects-list.tsx`). If omitted, use the file currently open in the user's IDE (check IDE context), or ask the user which file to comment.
- **--scope**: Optional. Narrow commenting to a specific function, component, or hook within the file (e.g., `--scope TabLayout`).
- **--dry-run**: Optional flag. If present, display the proposed comments without modifying the file. Without this flag, apply comments directly.

## Core Principles

Follow these principles in order of priority:

1. **Comment WHY, not WHAT** — The code already says what it does. Comments explain intent, rationale, constraints, and non-obvious decisions.
2. **Prefer self-documenting code** — If a rename or restructure would eliminate the need for a comment, suggest that instead.
3. **Keep comments accurate** — A wrong comment is worse than no comment. Only add comments you are confident about based on the code context.
4. **Never include secrets** — Do not add API keys, credentials, tokens, or internal URLs in comments.
5. **Minimal and purposeful** — Every comment must earn its place. Do not add noise.

## Step 1: Read and Understand the File

1. **Read the target file** in full using the Read tool.
2. **Identify the file's role** in the architecture:
   - Is it a **Server Component** or **Client Component** (`'use client'`)?
   - Is it a **Page** (`page.tsx`), **Layout** (`layout.tsx`), **Section/Component**, **Hook**, **API service**, **Store**, **Utility**, or **Type definition**?
   - What framework patterns does it use (React hooks, TanStack Query, Zustand, MUI, React Hook Form, etc.)?
3. **If `--scope` is provided**, focus commenting on that function/component only.
4. **Read surrounding files** if needed to understand the module context (parent components, related types, API services).

## Step 2: Determine What Needs Comments

Evaluate the file against these categories. Only add comments where they provide genuine value.

### Category A: File-Level Documentation

Add a file-level JSDoc block at the top of the file (after imports) if the file:
- Exports a major component, hook, or service
- Has a non-obvious purpose that isn't clear from the filename alone
- Is part of a complex module with multiple related files

Format:
```typescript
/**
 * Module: <ModuleName>
 * <Brief description of the file's responsibility>
 */
```

**Skip file-level docs** for:
- Simple type definition files where the filename says it all
- Index/barrel export files
- Files under 30 lines with a single obvious export

### Category B: Component / Function JSDoc

Add JSDoc/TSDoc to **exported** components, hooks, and functions:

```typescript
/**
 * Displays a paginated, sortable data grid of project tasks.
 * Integrates with TanStack Query for server-side data fetching
 * and MUI DataGrid Premium for rendering.
 *
 * @param props - Component props
 * @param props.projectId - The parent project ID to filter tasks by
 * @param props.onRowClick - Callback when a task row is clicked
 */
export function ProjectTaskGrid({ projectId, onRowClick }: ProjectTaskGridProps) {
```

**Rules for component/function docs:**
- Keep the description to 1-3 lines — concise but informative.
- Use `@param` only when parameter purpose is not obvious from the name and type.
- Use `@returns` only when the return value is non-trivial.
- Use `@example` for hooks and utility functions that benefit from usage examples.
- For React components: mention key integrations (data source, state management, UI library).
- For hooks: document what the hook provides and when to use it.
- For API services: include the HTTP method and endpoint path.

### Category C: Inline Comments — "Why" Explanations

Add inline comments where the code does something **non-obvious**:

```typescript
// API returns dates as Unix timestamps, not ISO strings
const formattedDate = new Date(response.createdAt * 1000);

// MUI DataGrid requires a stable column reference to avoid re-renders
const columns = useMemo(() => [...], []);

// Abort previous request to prevent race conditions on rapid filter changes
controller.abort();
```

**Add inline comments for:**
- Non-obvious business logic or domain rules
- Workarounds for framework quirks or API inconsistencies
- Performance optimizations that aren't self-evident
- Type assertions or casts with a reason
- Regex patterns (always explain what they match)
- Magic numbers or non-obvious constants
- Conditional logic that handles edge cases
- Intentional fallthrough in switch statements

**Do NOT add inline comments for:**
- Obvious operations (`// increment counter` before `count++`)
- Standard React/Next.js patterns (useEffect, useState, useMemo used normally)
- Simple variable assignments where the name is descriptive
- Import statements
- Standard MUI component props

### Category D: Section Separators

For files with 100+ lines that have distinct logical sections, add section separators:

```typescript
// ── State & Refs ──────────────────────────────────────────
const [isOpen, setIsOpen] = useState(false);

// ── Data Fetching ─────────────────────────────────────────
const { data, isLoading } = useProjectsGrid(params);

// ── Event Handlers ────────────────────────────────────────
const handleSubmit = useCallback(() => { ... }, []);

// ── Render ────────────────────────────────────────────────
return ( ... );
```

**Skip section separators** for files under 100 lines or files with a single logical flow.

### Category E: Interface / Type Documentation

Add JSDoc to exported interfaces and types when:
- The type represents a DTO or API contract
- Field names are ambiguous or domain-specific
- The type has optional fields whose usage conditions aren't obvious

```typescript
/** Request payload for fetching paginated project grid data */
export interface GetProjectsGridRequest {
  page: number;
  pageSize: number;
  /** Free-text search across project name and description */
  searchQuery?: string;
  /** MUI DataGrid sort model — server applies ORDER BY from this */
  sortModel?: Array<{ field: string; sort: 'asc' | 'desc' }>;
}
```

**Do NOT document** fields whose name + type make the purpose obvious (e.g., `id: string`, `name: string`, `createdAt: string`).

### Category F: Standard Tags

Use these tags where appropriate:

```typescript
// TODO: <description> — for planned improvements (include context of what and why)
// FIXME: <description> — for known bugs or broken behavior
// HACK: <description> — for temporary workarounds (include what the proper fix would be)
```

Only add these if you identify genuine issues in the code. Do not fabricate TODOs.

## Step 3: Apply Comments

### If `--dry-run` is NOT set:

1. Apply all comments using the Edit tool.
2. Make **only comment additions** — do not modify any functional code, formatting, or imports.
3. Preserve exact indentation and whitespace of existing code.

### If `--dry-run` IS set:

1. Display the proposed comments in a structured report without modifying the file.
2. Use this format:

```
## Proposed Comments: `<file-path>`

### File-Level Documentation
<proposed JSDoc block or "None needed">

### Component / Function Documentation
- `ComponentName` (line XX): <proposed JSDoc>
- `hookName` (line YY): <proposed JSDoc>

### Inline Comments
- Line XX: <proposed comment and reason>
- Line YY: <proposed comment and reason>

### Section Separators
- Line XX: <separator label>

### Type Documentation
- `InterfaceName` (line XX): <proposed JSDoc>

### Tags
- Line XX: <TODO/FIXME/HACK and reason>
```

## Step 4: Output Summary

After applying (or displaying in dry-run mode), provide a brief summary:

```
## Comments Added: `<file-path>`

| Category                  | Count |
|---------------------------|-------|
| File-level doc            | 1     |
| Component/Function JSDoc  | 3     |
| Inline "why" comments     | 5     |
| Section separators        | 4     |
| Type/Interface docs       | 2     |
| TODO/FIXME/HACK tags      | 1     |
| **Total comments added**  | **16**|

Changes are limited to comments only — no functional code was modified.
```

## Codebase-Specific Conventions

When commenting files in the Augment-UI codebase, respect these patterns:

### React Components
- Note whether a component is a Client Component (`'use client'`) or Server Component.
- For components using `useUI` / `setComponent` in `useEffect`: comment the purpose of the nav info setup.
- For components with MUI `sx` prop callbacks using theme: comment non-obvious theme-dependent styling.

### Hooks
- Document the return shape if the hook returns an object with multiple values.
- Note cache invalidation strategy for TanStack Query hooks.
- Explain `staleTime`, `enabled` conditions, and `placeholderData` choices.

### API Services
- Include HTTP method and endpoint path in JSDoc.
- Note any request/response transforms.

### Zustand Stores
- Document the store's responsibility and what slices it manages.
- Note persist/devtools middleware configuration choices.

### Types / DTOs
- Document the API contract — which endpoint produces or consumes the type.
- Note fields that map to specific backend schemas or have non-obvious formats.

### Path References
- When referencing other files in comments, use the `@/` path alias format (e.g., `@/lib/hooks/use-router`).

## Important Rules

- **Never modify functional code** — only add or update comments. Do not change variable names, restructure code, fix bugs, or alter formatting.
- **Do not add redundant comments** — if the code is already self-documenting, leave it alone.
- **Do not comment every line** — target the 20% of code that carries 80% of the complexity.
- **Match existing style** — if the file already has comments in a particular style, follow that style.
- **Keep JSDoc concise** — 1-3 lines for most components. Reserve longer docs for complex public APIs.
- **No emoji in comments** unless the existing codebase uses them.
- **Preserve existing comments** — do not remove or rewrite comments that are already correct. You may improve unclear ones.
- **Security: never include secrets, credentials, API keys, internal URLs, or PII in comments.**
- **If `--scope` is provided**, only comment the specified function/component — do not touch the rest of the file.
- **If the file is well-commented already**, say so and only add what's genuinely missing. Do not pad the output.
