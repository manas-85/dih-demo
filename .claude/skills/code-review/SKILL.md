---
name: code-review
description:
  Advanced Code Review — Framework-Aware Performance & Architecture Audit. Analyzes TypeScript/Next.js code for memory leaks,
  rendering inefficiencies, architectural correctness, and maintainability. Produces a priority-based improvement roadmap with
  refactored code examples and a quality score out of 100.
argument-hint: [<file-path>] [--scope <function-or-component>] [--fix] [--trend]
---

# Advanced Code Review — Framework-Aware Performance & Architecture Audit

You are an expert Next.js and TypeScript performance architect. Your task is to perform an *advanced, framework-aware* code review of the specified file(s).

Your goal is to identify all improvements necessary for **performance, stability, architectural correctness, and maintainability**.

## Input

Parse `$ARGUMENTS` to extract:

- **file-path** (optional, positional): Path to the file to review (e.g., `src/sections/dashboard/projects/projects-list.tsx`). If omitted, review the file currently open in the user's IDE (check IDE context), or ask the user which file to review.
- **--scope**: Optional. Narrow the review to a specific function or component name within the file (e.g., `--scope ProjectsList`).
- **--fix**: Optional flag. If present, apply the suggested fixes directly to the file after presenting the findings. Without this flag, only report findings — do NOT modify any files.
- **--trend**: Optional flag. If present, save the review score to `.claude/review-scores.json` after the report is complete, and display the score trend history for this file.

## Step 1: Read and Understand the File

1. **Read the target file** in full using the Read tool.
2. **Identify the file's role** in the architecture:
   - Is it a **Server Component** or **Client Component** (`'use client'`)?
   - Is it a **Page** (`page.tsx`), **Layout** (`layout.tsx`), **Section/Component**, **Hook**, **API service**, **Store**, **Utility**, or **Type definition**?
   - What are its imports and dependencies?
3. **If `--scope` is provided**, focus the review on that function/component but still note file-level issues.

## Step 2: Perform Analysis

Run each of the following analysis passes against the code:

### Pass 1: Memory Leaks & Resource Mismanagement (React/Next.js)

- Identify potential memory leaks: uncleaned `useEffect` dependencies, subscriptions, listeners, intervals, or observers not being disposed of.
- Check for server-side resource misuse (e.g., open file handles, non-closed database connections, unhandled promise rejections).
- Check for stale closures in event handlers or callbacks registered in `useEffect`.
- Verify that async operations in `useEffect` handle component unmount (abort controllers, cleanup flags).
- **Fix pattern:** Provide error-proof fixes using `useEffect` cleanup or `try...finally` blocks.

### Pass 2: Computational & Algorithmic Efficiency

- Locate CPU-heavy or redundant synchronous blocks in Server/Client components.
- State the estimated **Time Complexity** (O(n), O(n^2), etc.) for each major function or loop.
- Identify unnecessary re-computations that could be memoized.
- Check for:
  - Missing `useMemo` for expensive derived state.
  - Missing `useCallback` for function props passed to child components.
  - Inline object/array literals in JSX props causing unnecessary re-renders.
  - Computations that could be moved from Client to Server.
  - Array lookups that should use Map/Set for O(1) access.
  - Blocking operations that should use streaming, pagination, or lazy loading.
  - **Dependency Reference Tracking:** Audit `useEffect`, `useMemo`, and `useCallback` dependencies. If a dependency is an object, array, or function created in the component body (without its own memoization), the hook will re-run on every render.
  - **Event Handling Audit:** Check handlers for high-frequency events (`onScroll`, `onResize`, `onMouseMove`). Verify they are **throttled** or **debounced** to prevent main-thread choking.
  - **Loop Optimizations:** Combine multiple `.filter().map()` chains into a single loop or `flatMap()`. Hoist `RegExp` creation outside loops. Use a single loop for min/max instead of `.sort()`. Check array `.length` before expensive comparisons.
  - **Micro-caching & Early Exits:** Cache object property access inside heavy loops and cache frequent `localStorage` reads. Ensure functions use early returns to reduce nesting and execution overhead.

### Pass 3: Rendering Performance & DOM Inefficiencies

- Identify code causing excessive re-renders:
  - New object/array/function literals created on every render and passed as props.
  - State updates that trigger re-renders of large subtrees unnecessarily.
  - Components doing unnecessary work that should be split.
- Check for:
  - Large lists that should use **virtualization** (e.g., `react-window`, `@tanstack/react-virtual`).
  - Missing `React.memo` on pure components receiving stable props.
  - Components that could be converted to Server Components (no state, no effects, no browser APIs).
  - Unnecessary `'use client'` directive when the component doesn't need client-side interactivity.
  - Missing `key` props or incorrect key usage in lists.
  - Layout thrashing from frequent DOM measurements.
  - **Static JSX Hoisting:** Extract completely static JSX outside of component functions so it isn't recreated.
  - **CSS & Event Rendering:** Suggest `content-visibility: auto` for long off-screen lists, batch CSS changes via classes instead of inline styles, and use `{ passive: true }` for scroll event listeners.
  - **Transitions & Deferrals:** Suggest `startTransition` or `useTransition` for non-urgent state updates, and `useDeferredValue` for expensive renders to keep inputs responsive.
  - **Derived State vs. Syncing State:** Identify "State Syncing" anti-patterns where `useEffect` is used to update `stateB` when `stateA` changes. Suggest replacing these with **Derived State** (computation during render) to eliminate extra render cycles and "flicker."

### Pass 4: Next.js & React Architectural Best Practices

- **Server vs. Client boundary & Performance:**
  - Find Client Components used where a Server Component would suffice.
  - Check for data fetching in Client Components that should happen on the server.
  - Verify correct use of the `'use client'` directive (should be as deep in the tree as possible).
  - **Server-Side Optimization:** Suggest `React.cache()` for per-request deduplication, hoisting static I/O (fonts, images) to module level, and avoiding duplicate serialization in RSC props. Use `after()` for non-blocking server operations.
- **Data Fetching patterns & Waterfalls:**
  - Check for blocking/waterfall data fetching — suggest parallel fetching with `Promise.all`. Check cheap sync conditions *before* awaiting flags or remote values.
  - Verify correct caching strategies (`cache: 'no-store'`, `revalidate`, ISR) for server-side fetches.
  - Check React Query / TanStack Query usage: correct query keys, stale times, enabled flags, error handling.
- **Streaming & Concurrency:**
  - Suggest correct use of **Suspense Boundaries** and **Error Boundaries** to leverage React concurrency and streaming.
  - Check for missing loading states and error handling.
  - **Async Exception Boundaries:** Verify that every async operation (APIs, timeouts, async computations) has a robust `catch` path. Flag scenarios where a failure leaves the UI in a "perma-loading" state or a broken state without feedback.
- **TypeScript Safety:**
  - Ensure strict TypeScript type safety (no implicit `any`, no unsafe type assertions).
  - Check for missing generic parameters, overly broad types, or incorrect type narrowing.
  - Verify consistent use of `interface` vs `type` per project conventions.

### Pass 5: Code Quality & Maintainability

- **Code organization:** Proper separation of concerns, single responsibility principle.
- **Naming conventions:** Consistent with project patterns (kebab-case files, PascalCase components, camelCase variables).
- **Error handling:** Proper try/catch blocks, user-facing error messages, fallback UI.
- **Advanced Security & Privacy Audit:**
  - Strict checking for `dangerouslySetInnerHTML` and raw string-to-DOM injections (`innerHTML`/`outerHTML` on refs).
  - Verify that URL constructions (especially from user input) are sanitized to prevent open redirects or script injection.
  - **Over-fetching & Data Leaks:** Flag Server Components that pass entire database objects (with sensitive fields like passwords, internal IDs, or PII) down to Client Components as props, instead of passing only the necessary fields (DTOs).
  - **Server Actions Security:** If using Next.js Server Actions, verify that authorization and user-role checks are performed *inside* the action itself, not just hidden/disabled in the UI.
- **Accessibility (A11y):**
  - Missing ARIA attributes, keyboard navigation issues, screen reader concerns.
  - **Focus Trap & Restoration:** For Modals, Drawers, and Dialogs, verify that focus is trapped within the component while open and restored to the previous active element upon closing.
- **Dead code:** Unused imports, unreachable code, commented-out blocks.

### Pass 6: Dependency & Import Analysis

> Run this pass for ALL file types.

- **Barrel import bloat:** Detect imports from barrel/index paths that pull in more than needed.
  - Flag: `import { Button } from '@mui/material'` → Suggest: `import Button from '@mui/material/Button'` (tree-shaking friendly).
  - Flag: `import { debounce } from 'lodash'` → Suggest: `import debounce from 'lodash/debounce'` or switch to `lodash-es`.
  - Flag: Full icon library imports → Suggest specific icon imports.
- **Heavy dependency detection & Bundle Optimization:** Flag imports of known heavy libraries and suggest lighter alternatives:
  - `moment` → `dayjs` or `date-fns`
  - `lodash` (full) → `lodash-es` or individual imports
  - `axios` in client components where `fetch` suffices
  - Large charting libraries imported but only using one chart type
  - **Dynamic Imports:** Flag heavy client components (like rich text editors or complex charts) that should be loaded via `next/dynamic`.
  - **Third-Party Scripts:** Ensure analytics/logging or heavy non-critical scripts are deferred until after hydration.
- **Circular dependency detection:** Trace the import chain and flag if file A imports from file B which imports from file A (directly or transitively through 1-2 hops). Check by reading the import statements of direct dependencies.
- **Server/Client import boundary violations:**
  - Flag client-only packages (`window`, `document`, browser APIs) imported in Server Components.
  - Flag server-only packages (`fs`, `path`, database clients, `next/headers`) imported in Client Components.
  - Flag missing `import 'server-only'` guard in files that should never run on the client.
- **Unused imports:** Detect imports that are declared but never referenced in the file body.
- **Duplicate imports:** Detect the same module imported on multiple lines that should be consolidated.
- **Import ordering:** Check if imports follow a consistent grouping pattern (external → internal → relative → types).

### Pass 7: Zustand Store Review

> Run this pass ONLY when the file is a Zustand store (imports from `zustand`), or a component that consumes a Zustand store.

**For store definition files:**

- **State shape:**
  - Flag deeply nested state objects — prefer flat state for easier updates and selector granularity.
  - Flag arrays as primary state when a `Map` or `Record` would enable O(1) lookups by ID.
  - Check that state types are properly exported for consumer use.
- **Action design:**
  - Flag actions that mutate multiple unrelated slices of state in one call (violates single responsibility).
  - Check that async actions properly handle errors and loading states.
  - Verify Immer usage if the project uses it — flag manual spread-based updates in Immer-enabled stores.
- **Middleware:**
  - Check for missing `devtools` middleware (should be present for debugging).
  - Check `persist` middleware: verify `name` is unique, `partialize` is used to avoid persisting transient state (loading flags, errors), and `version` is set for migration support.
  - Flag missing `subscribeWithSelector` middleware when the store would benefit from fine-grained subscriptions.
- **Selector patterns:**
  - Flag `useStore()` calls with no selector (subscribes to entire store, causes re-render on ANY state change).
  - Flag inline selectors `useStore((s) => ({ a: s.a, b: s.b }))` without `shallow` — creates a new object reference every time.
  - Suggest pre-defined selector hooks: `const useCount = () => useStore((s) => s.count)`.

**For consumer components:**

- Flag components that call `useStore()` without a selector.
- Flag components that destructure more state than they use from the selector.
- Flag selectors that return derived/computed values without `useMemo` — the computation reruns on every subscription fire.
- Suggest splitting components that subscribe to unrelated slices of the same store.

### Pass 8: MUI-Specific Anti-Patterns

> Run this pass ONLY when the file imports from `@mui/*`.

- **Inline `sx` object recreation:**
  - Flag `sx={{ ... }}` with complex objects (3+ properties) defined inline in JSX — these create a new object reference every render, causing unnecessary style recalculation.
  - **Fix:** Extract to a `const` outside the component, or use `useMemo` if the styles depend on props/state.
  ```typescript
  // Before (re-created every render)
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3, borderRadius: 1 }}>

  // After (stable reference)
  const containerSx = { display: 'flex', alignItems: 'center', gap: 2, p: 3, borderRadius: 1 } as const;
  <Box sx={containerSx}>
  ```
- **`styled()` vs `sx` inconsistency:**
  - Flag files that mix `styled()` components and `sx` props for the same level of styling — pick one approach per file for consistency.
  - Guideline: Use `sx` for one-off styles, `styled()` for reusable styled components.
- **Hardcoded values instead of theme tokens:**
  - Flag hardcoded colors (`'#fff'`, `'rgba(...)'`, `'red'`) → Suggest `theme.palette.*` or `'text.primary'` shorthand.
  - Flag hardcoded spacing (`'16px'`, `'24px'`) → Suggest theme spacing (`2`, `3`) or `theme.spacing()`.
  - Flag hardcoded breakpoints (`'@media (max-width: 768px)'`) → Suggest `theme.breakpoints.down('md')`.
  - Flag hardcoded font sizes → Suggest `theme.typography.*` variants.
  - Flag hardcoded z-index values → Suggest `theme.zIndex.*`.
- **Component import efficiency:**
  - Flag: `import { Box, Typography, Button } from '@mui/material'` (barrel import).
  - Suggest: Individual deep imports for production builds:
    ```typescript
    import Box from '@mui/material/Box';
    import Typography from '@mui/material/Typography';
    import Button from '@mui/material/Button';
    ```
  - Note: This is **Medium Priority** — MUI's barrel exports are tree-shakeable in production with modern bundlers, but deep imports still reduce dev-server cold start time and TypeScript compilation time.
- **Deprecated API usage:**
  - Flag `@mui/styles` (JSS-based, deprecated in MUI v5) → Suggest migration to `sx` or `styled()`.
  - Flag deprecated component props (e.g., `disableRipple` on non-interactive components, `variant="standard"` when `"outlined"` is the project default).
- **DataGrid misuse (MUI X):**
  - Flag missing `getRowId` when row data doesn't have an `id` field.
  - Flag `rows` prop receiving a new array reference every render (should be memoized or stabilized).
  - Flag column definitions (`columns`) defined inline in JSX — should be a stable `const` or `useMemo`.
  - Flag missing `loading` prop when data is being fetched.
  - Flag `onRowSelectionModelChange` handlers that aren't wrapped in `useCallback`.

### Pass 9: Form Handling & Validation

> Run this pass ONLY when the file contains forms or imports form libraries (e.g., `react-hook-form`, `formik`, `zod`, `yup`).

- **Re-render Minimization:** Flag uncontrolled inputs that are accidentally being managed as controlled (causing full form re-renders on every keystroke). Prefer `react-hook-form` pattern of registering inputs.
- **Validation Logic:** Ensure complex validation is offloaded to a schema (like Zod or Yup) rather than using complex inline validation logic or custom `validate` functions in JSX.
- **Submit Handlers:** Verify that form submission handlers properly disable the submit button and handle loading states to prevent duplicate submissions.
- **Error Feedback:** Check that validation errors are visually presented to the user with proper accessibility attributes (`aria-invalid`, `aria-describedby`).

## Step 3: Calculate Quality Score

Score the file on a scale of **0–100** using the following weighted rubric.

**Weight allocation is adaptive** — only apply categories relevant to the file type. Redistribute weight from skipped categories proportionally across active ones. The table below shows default weights for a typical Client Component that uses MUI and Zustand. Adjust when categories don't apply.

| Category                        | Weight | Criteria                                                                                          | When to skip                          |
| ------------------------------- | ------ | ------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Memory & Resource Safety        | 10%    | No leaks, proper cleanup, abort controllers, no stale closures                                    | Types/DTOs, pure utilities            |
| Computational Efficiency        | 10%    | Proper memoization, no unnecessary re-computations, optimal algorithms                            | Types/DTOs                            |
| Rendering Performance           | 10%    | No unnecessary re-renders, proper component splitting, virtualization where needed                 | Non-React files, API services         |
| Architecture & Next.js Patterns | 10%    | Correct Server/Client boundary, proper data fetching, streaming, caching                          | Utilities, Types/DTOs                 |
| TypeScript Safety               | 10%    | Strict types, no `any`, correct generics, proper type narrowing                                   | Never skip                            |
| Code Quality & Maintainability  | 10%    | Clean structure, error handling, naming, accessibility, no dead code                               | Never skip                            |
| Dependency & Import Health      | 10%    | Clean imports, no barrel bloat, no heavy deps, no circular deps, correct boundary                 | Never skip                            |
| Zustand Store Quality           | 10%    | Flat state, proper selectors, middleware, no full-store subscriptions                              | Files not using Zustand               |
| MUI Usage Correctness           | 10%    | Theme tokens, no inline sx bloat, deep imports, stable DataGrid props, no deprecated APIs         | Files not using MUI                   |
| Form Handling & Validation      | 10%    | Correct controlled/uncontrolled usage, schema validation, duplicate submission prevention          | Files not containing forms            |

**Scoring guide:**
- **90–100:** Production-ready, exemplary code. Minor nitpicks only.
- **75–89:** Good quality. A few medium-priority improvements.
- **60–74:** Acceptable but has notable issues that should be addressed.
- **40–59:** Below standard. Multiple high/medium priority issues.
- **0–39:** Needs significant rework. Critical issues present.

Deduct points per finding:
- Each **High Priority** finding: **-8 to -15 points** (depending on severity)
- Each **Medium Priority** finding: **-3 to -7 points**
- Each **Low Priority** finding: **-1 to -2 points**

Start from 100 and subtract. Floor at 0.

## Step 4: Output the Report

Organize findings into the following sections:

---

### Code Review Report: `<file-path>`

**File Type:** <Server Component | Client Component | Hook | API Service | Store | Utility | Types>
**Lines of Code:** <count>
**Components/Functions:** <list of exported names>

---

#### A. Quality Score

```
╔═══════════════════════════════════════════════════════════╗
║  Code Quality Score:  XX / 100    [GRADE]                 ║
╠═══════════════════════════════════════════════════════════╣
║  Memory & Resource Safety      ██████████░░  XX/10        ║
║  Computational Efficiency      █████████░░░  XX/10        ║
║  Rendering Performance         ████████████  XX/10        ║
║  Architecture & Patterns       ██████████░░  XX/10        ║
║  TypeScript Safety             ████████████  XX/10        ║
║  Code Quality & Maintain.      ██████████░░  XX/10        ║
║  Dependency & Import Health    █████████░░░  XX/10        ║
║  Zustand Store Quality         ████████████  XX/10  [*]   ║
║  MUI Usage Correctness         ██████████░░  XX/10  [*]   ║
║  Form Handling & Validation    ██████████░░  XX/10  [*]   ║
╠═══════════════════════════════════════════════════════════╣
║  [*] = adaptive — weight redistributed if not applicable  ║
╚═══════════════════════════════════════════════════════════╝
```

Grade thresholds: **A+ (95+), A (90-94), B+ (85-89), B (75-84), C+ (68-74), C (60-67), D (40-59), F (<40)**

Use progress bars: each bar is 12 characters wide. Fill proportionally to the category score percentage. Use `█` for filled and `░` for empty.

---

#### B. Priority-Based Improvement Roadmap

List all findings grouped by priority:

**High Priority (Critical)**
> Issues that cause bugs, memory leaks, rendering blocks, or significant performance harm.

- `[H1]` Brief description — Component/Function @ line(s)
- `[H2]` ...

**Medium Priority (Important)**
> Architectural flaws, scalability issues, maintainability concerns.

- `[M1]` Brief description — Component/Function @ line(s)
- `[M2]` ...

**Low Priority (Suggestions)**
> Minor code style, readability, or refactoring suggestions.

- `[L1]` Brief description — Component/Function @ line(s)
- `[L2]` ...

---

#### C. Detailed Findings

For every finding listed in the roadmap, provide:

##### [H1] Issue Title

- **Issue:** Clear description of the problem and its root cause (e.g., "O(n^2) complexity in filter loop," "blocking data waterfall").
- **Location:** `ComponentName` / `functionName` — lines XX–YY
- **Impact:** Why this matters in a production Next.js app (performance impact, UX degradation, crash risk).
- **Fix:**

```typescript
// Before (problematic)
<original code snippet>

// After (fixed)
<refactored code snippet>
```

---

#### D. Summary

Conclude with:

1. **Overall Assessment:** 2-3 sentences on the file's quality and biggest concerns.
2. **Top 3 Changes:** The highest-impact improvements, in order.
3. **Estimated Gains:** Concrete expected improvements (e.g., "Reduced re-renders by ~60%," "Eliminated O(n^2) loop," "Reduced client bundle by removing unused imports").

---

## Step 5: Apply Fixes (only if `--fix` flag is present)

If `$ARGUMENTS` contains `--fix`:

1. **Show the report first** (Steps 1–4 above).
2. **Ask user for confirmation:** "Apply all fixes? Or specify finding IDs (e.g., H1, M2, L1)."
3. **Apply only the confirmed fixes** using the Edit tool.
4. **Re-read the file** after applying fixes and recalculate the score.
5. **Show a before/after score comparison:**

```
Score: 62/100 (C) → 87/100 (B+)  |  +25 points  |  Applied: H1, H2, M1, M3
```

## Step 6: Trend Tracking (only if `--trend` flag is present)

If `$ARGUMENTS` contains `--trend`, persist the review score and display historical trends.

### 6a. Save the Score

**File:** `.claude/review-scores.json`

1. **Read the file** if it exists (it may not on first run).
2. The file is a JSON object keyed by relative file path. Each value is an array of review entries:

```json
{
  "src/sections/dashboard/projects/projects-list.tsx": [
    {
      "date": "2026-04-08",
      "score": 62,
      "grade": "C",
      "findingsCount": { "high": 2, "medium": 4, "low": 3 },
      "categories": {
        "memory": 7,
        "efficiency": 8,
        "rendering": 10,
        "architecture": 9,
        "typescript": 12,
        "codeQuality": 6,
        "imports": 5,
        "zustand": null,
        "mui": 5
      }
    }
  ]
}
```

3. **Append** a new entry for the current review. Use `null` for categories that were skipped (not applicable to this file type).
4. **Write the updated file** back. Keep a maximum of **20 entries per file** — if more exist, drop the oldest entries.

### 6b. Display the Trend

After saving, display the score trend for this file:

```
Score Trend: src/sections/dashboard/projects/projects-list.tsx

  100 ┤
   90 ┤
   80 ┤                                          ╭── 87 (B+) ← current
   70 ┤                              ╭── 74 (C+)─╯
   60 ┤              ╭── 62 (C)──────╯
   50 ┤  ╭── 55 (D)─╯
   40 ┤──╯
      └──────────────────────────────────────────────
        2026-03-01  03-15  03-28  04-05  04-08

  Reviews: 5  |  Best: 87  |  Worst: 55  |  Avg: 71.6  |  Trend: ▲ +25 since first review
```

**Rules for the trend display:**
- Show an ASCII line chart with date on x-axis and score on y-axis.
- Annotate the latest point with the current score and grade.
- Below the chart, show: total review count, best/worst/average scores, and overall trend (delta from first to latest).
- If this is the **first review**, skip the chart and just display:
  ```
  Score Trend: First review recorded — 62/100 (C). Run /code-review --trend again after changes to track progress.
  ```
- If `--fix` was also used, save **two entries**: the before-fix score and the after-fix score (same date, marked with `"fixed": true` on the second entry).

### 6c. Git-Ignore the Scores File

On first creation of `.claude/review-scores.json`, check if `.claude/` or `.claude/review-scores.json` is in `.gitignore`. If not, display a recommendation:

```
Tip: Add `.claude/review-scores.json` to .gitignore to keep review scores local:
  echo ".claude/review-scores.json" >> .gitignore
```

Do NOT modify `.gitignore` automatically — just suggest it.

## Important Rules

- **Never modify files** unless `--fix` is explicitly passed and the user confirms.
- **Be specific with line numbers** — reference exact lines from the file.
- **Show real code** — all refactored examples must be complete, valid TypeScript that compiles and follows project conventions.
- **Don't invent problems** — only report genuine issues you can point to in the code. If the code is excellent, say so and give a high score.
- **Respect project conventions** — use single quotes in JSX, path aliases (`@/`), named exports for components, default exports for pages, etc.
- **Consider the full context** — imports, usage patterns, the component's role in the app. Don't suggest Server Component conversion if the component clearly needs client-side state.
- **Score consistently** — apply the rubric fairly. A simple utility file with no issues should score 90+, not be penalized for "not using Suspense."
- **Adapt analysis to file type:**
  - **Hooks/Utils:** Focus on algorithmic efficiency, TypeScript safety, imports, and reusability. Skip rendering and MUI passes.
  - **API Services:** Focus on error handling, type safety, caching, imports. Skip React-specific, Zustand, and MUI passes.
  - **Types/DTOs:** Focus on type correctness, naming, completeness, imports. Skip performance, rendering, Zustand, and MUI passes.
  - **Stores (Zustand):** Run ALL passes including the dedicated Zustand pass (Pass 7). Focus especially on state shape, selector patterns, middleware, and unnecessary re-renders via subscriptions.
  - **MUI-heavy components:** Run ALL passes including the dedicated MUI pass (Pass 8). Focus especially on inline sx recreation, theme token usage, import efficiency, and DataGrid prop stability.
  - **Components consuming Zustand stores:** Run the Zustand consumer checks from Pass 7 even though the file isn't a store definition — check selector usage, over-subscription, and derived state memoization.
  - **Form components:** Run the Form Handling pass (Pass 9) when `react-hook-form`, `formik`, `zod`, or similar libraries are used, focusing on controlled vs uncontrolled state and schema validation.
- **Import analysis (Pass 6) runs on EVERY file type** — it's always applicable.
- **Zustand pass (Pass 7) is conditional** — only run when the file imports from `zustand` or consumes a Zustand store hook (e.g., `useAppStore`, `useSomeStore`). If skipped, redistribute its weight.
- **MUI pass (Pass 8) is conditional** — only run when the file imports from `@mui/*`. If skipped, redistribute its weight.
- **Form Handling pass (Pass 9) is conditional** — only run when the file deals with forms. If skipped, redistribute its weight.
- **Trend tracking** — never modify `.gitignore` automatically. Only save to `.claude/review-scores.json` when `--trend` is explicitly passed. Cap history at 20 entries per file.
- **If the file is very large (500+ lines):** Note this as a code quality issue (suggests the file should be split) and review the most critical sections in detail rather than every line superficially.
