---
name: trace-usage
description:
  Trace where a file, component, hook, type, or export is imported, referenced, and used across the codebase.
  Shows the full dependency graph — who imports it, where it's rendered/called, and how deep the usage chain goes.
argument-hint: <file-path-or-symbol> [--depth <number>] [--exports-only] [--reverse]
---

# Trace Usage — Find All References & Dependents

You are tracing the usage of a file or symbol across the Augment-UI codebase. Given a file path or symbol name, you find every place it is imported, referenced, rendered, or called — and optionally follow the chain to see where *those* consumers are used too.

## Input

Parse `$ARGUMENTS` to extract:

- **file-path-or-symbol** (required, positional): Either:
  - A **file path** (relative or absolute, e.g., `src/lib/hooks/use-auth.ts`, `src/components/seo.tsx`)
  - A **symbol name** (e.g., `useAuth`, `Seo`, `UserGridDTO`, `appStore`)

  If a symbol is given without a file path, first locate the file where it is defined.

- **--depth**: Optional. How many levels deep to trace the usage chain. Default: `1` (direct consumers only). Set to `2` or `3` to see consumers-of-consumers. Max: `5`.
- **--exports-only**: Optional flag. Only trace named exports from the file, skip default exports.
- **--reverse**: Optional flag. Instead of "who uses this?", show "what does this file depend on?" (reverse direction — show imports *from* the file, not imports *of* the file).

## Step 1: Resolve the Target

1. **If a file path is given:**
   - Normalize to a relative path from project root (e.g., `src/lib/hooks/use-auth.ts`).
   - Verify the file exists. If not, search for close matches using glob patterns and suggest alternatives.
   - Read the file to extract all named and default exports.

2. **If a symbol name is given:**
   - Search the codebase for where the symbol is defined (`export const`, `export function`, `export interface`, `export type`, `export class`, `export default`, `export enum`).
   - If multiple definitions are found, list them and ask the user to clarify.
   - Once resolved, read the file and note the symbol's export type.

3. **Build the export list** — all symbols exported from the target file:
   ```
   Exports from src/lib/hooks/use-auth.ts:
   - useAuth (named, function)
   - AuthContext (named, const)
   - type AuthState (named, type)
   ```

## Step 2: Search for Direct Consumers (Depth 1)

For each export from the target file, search the entire codebase for imports:

1. **Search for import statements** referencing the file path. Use these patterns:
   - `from '@/<path-without-src-and-extension>'`
   - `from '../<relative-path>'`
   - `from './<relative-path>'`
   - `require('@/<path>')`
   - `import('@/<path>')`  (dynamic imports)

2. **Search for re-exports** from barrel files (`index.ts`):
   - `export { ... } from './<target>'`
   - `export * from './<target>'`

3. **For each consumer file found**, extract:
   - The file path
   - Which specific exports are imported (e.g., `{ useAuth, AuthState }`)
   - How they are used (rendered as JSX, called as function, used as type, passed as prop, etc.)

4. **Categorize consumers** by type:
   - **Pages** — files in `src/app/`
   - **Sections** — files in `src/sections/`
   - **Components** — files in `src/components/`
   - **Hooks** — files in `src/lib/hooks/`
   - **Stores** — files in `src/lib/stores/`
   - **API Services** — files in `src/app/api/`
   - **Utils** — files in `src/lib/utils/`
   - **Types** — files in `src/types/`
   - **Providers** — files in `src/providers/`
   - **Config** — config files
   - **Tests** — files in `tests/` or `*.test.*`
   - **Other**

## Step 3: Follow the Chain (Depth > 1)

If `--depth` is greater than 1, for each consumer found in depth 1:
- Repeat Step 2 using the consumer as the new target.
- Track the full chain: `target → consumer → consumer's consumer`.
- Avoid circular references — if a file appears twice in the chain, note it and stop.
- Continue up to the specified depth.

## Step 4: Reverse Mode (if --reverse)

If `--reverse` is specified, instead of finding consumers, find dependencies:

1. Read the target file.
2. Extract all import statements.
3. For each import, resolve the file path and categorize.
4. If depth > 1, repeat for each dependency.

## Step 5: Output Report

Display the results in this format:

```
## Usage Trace: `<target file or symbol>`

### Exports
| Export | Kind | Type |
|--------|------|------|
| `useAuth` | named | function |
| `AuthState` | named | type |

### Direct Consumers (<count> files)

#### Pages (<count>)
| File | Imports | Usage |
|------|---------|-------|
| `src/app/dashboard/account/page.tsx` | `useAuth` | Called in component body |
| `src/app/auth/login/page.tsx` | `useAuth`, `AuthState` | Called + type annotation |

#### Sections (<count>)
| File | Imports | Usage |
|------|---------|-------|
| `src/sections/dashboard/account/account-general.tsx` | `useAuth` | Called in component body |

#### Hooks (<count>)
| File | Imports | Usage |
|------|---------|-------|
| `src/lib/hooks/use-permissions.ts` | `useAuth` | Called inside hook |

#### Providers (<count>)
| File | Imports | Usage |
|------|---------|-------|
| `src/providers/auth-provider.tsx` | `useAuth`, `AuthState` | Context provider |

<...other categories if they have results...>

### Usage Summary
- **Total consumers**: <count> files
- **Most imported export**: `useAuth` (<count> files)
- **Least imported export**: `AuthState` (<count> files)
- **Deepest usage chain**: `use-auth.ts` → `auth-provider.tsx` → `layout.tsx`
<if any export has 0 consumers>
- ⚠ **Unused exports**: `<exportName>` — not imported anywhere
</if>
```

### For Depth > 1, add a chain section:

```
### Usage Chain (Depth <N>)

```
<target>
├── consumer-a.tsx
│   ├── page-x.tsx (page — leaf)
│   └── section-y.tsx
│       └── page-z.tsx (page — leaf)
├── consumer-b.ts
│   └── hook-c.ts
│       └── component-d.tsx (leaf)
└── consumer-c.tsx (leaf — no further consumers)
```
```

### For Reverse Mode, show:

```
## Dependencies: `<target file>`

### Imports (<count>)
| Import | From | Kind |
|--------|------|------|
| `useQuery` | `@tanstack/react-query` | external package |
| `userApi` | `@/app/api/Users` | internal API service |
| `UserGridDTO` | `@/types/user` | internal type |

### Dependency Summary
- **Internal imports**: <count>
- **External packages**: <count>
- **Type-only imports**: <count>
```

## Important Rules

- **Read the target file first** before searching — understand what it exports.
- **Use Grep tool** for searching imports — it's faster than reading every file.
- **Search for all import path variations** — path aliases (`@/`), relative paths (`../`, `./`), and barrel re-exports.
- **Strip file extensions** when searching — imports may use `.ts`, `.tsx`, or no extension.
- **Distinguish type-only imports** (`import type { ... }`) from value imports — they have different runtime implications.
- **Report unused exports** — if an export has zero consumers, flag it as potentially dead code.
- **Do not modify any files** — this is a read-only analysis skill.
- **For large results** (>30 consumers), group and summarize rather than listing every single file. Show the top consumers and counts per category.
- **Handle barrel files** (index.ts re-exports) — trace through them to find the actual consumers, not just the barrel.
- **Be precise about usage type** — "rendered as JSX", "called as function", "used as type", "passed as prop", "spread into object", etc.
