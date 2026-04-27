---
name: ui-mockup-generator
description:
  Generate at least 3 distinct UI mockup iterations from natural-language requests using existing MUI components, custom components, theme conventions, module
  layering in this repository, and human-centric UX principles. Use when users ask for UI mockups, layout concepts, design directions, wireframe-like component
  structures, or quick prototype variants.
---

# UI Mockup Generator

Generate fast, design-system-aligned mockups for feature requests while exploring multiple interaction patterns.

## Design System Authority

All mockups **MUST** comply with `docs/DESIGN_SPECIFICATION_GUIDELINE.md`. Before generating any iteration, read that file to pick up the latest tokens and component specs. The sections below summarize the most critical constraints — but the guideline is the canonical source.

## Inputs

User provides a natural language UI request, for example:

- "I need a multi-step wizard form for onboarding users."
- "Design a dashboard page for role-permission management."
- "Create an approval panel with filters and a DataGrid."

## Phase 0: Interactive Input Gathering (Mandatory First Step)

**Before doing any research, design, or coding work**, you MUST use the `AskUserQuestion` tool to collect the required inputs via multiple-choice questions. Do NOT proceed to implementation until the user has answered all questions.

If the user has already provided a clear, detailed design prompt in their message (specifying page type, domain, and desired features), you may skip this phase. Otherwise, present the following questions:

1. **Page Type** (`header: "Page Type"`) — "What type of UI do you want to build?"
   - Options: `Dashboard / Analytics` (KPI cards, charts, activity feeds, and stat summaries), `List / Grid page` (DataGrid with toolbar, filters, pagination, and bulk actions), `Form / Wizard` (multi-step or single-page form with validation and submission flow), `Detail / Settings` (detail view, settings page, or configuration panel with grouped sections).

2. **Domain** (`header: "Domain"`) — "Which domain or module is this for?"
   - Populate options dynamically by scanning `src/sections/dashboard/` for existing modules. Include a description for each. Limit to 4 options — the user can always pick "Other" to specify a custom domain.

3. **Scope** (`header: "Scope"`) — "How many mockup variations do you want?"
   - Options: `1 deep mockup (Recommended)` (one thoroughly researched, production-ready implementation), `3 variations` (three distinct iterations with different interaction patterns for comparison).

Only after the user answers all questions should you proceed to the Required Behavior workflow.

## Design Intentionality (Mandatory)

Before writing any code, establish a clear design direction for the mockup. Generic, template-like output undermines the purpose of mockups.

### Principles

1. **Choose a compositional approach** appropriate to the content type. A dashboard should not look like a list page with cards on top. A settings page should not look like a dashboard. Each page type has its own optimal layout patterns and information hierarchy.
2. **Vary visual weight** across the page. Not every section should have the same padding, card style, and spacing. Create focal points (hero stats, primary data view) and supporting areas (metadata, secondary actions).
3. **Use atmospheric effects selectively**. One glassmorphic hero card or one gradient accent creates interest. Every surface with the same treatment creates noise — when everything is special, nothing is.
4. **Design for scanning, not just reading**. Enterprise users scan pages in F-patterns or Z-patterns. Place the most important information where eyes land first. Use visual weight (size, contrast, spacing) to guide the scan path.

### Avoid Generic Patterns

| Signal of Generic Output | Better Approach |
|-------------------------|----------------|
| Every section has identical card + padding structure | Mix layouts: Bento grid for stats, DataGrid for lists, stacked cards for activity |
| Uniform symmetrical columns throughout | Use asymmetric splits (8/4, 7/5) for visual interest and content hierarchy |
| Every card uses the same shadow and radius | Reserve prominent depth for hero elements; keep supporting elements flat |
| Page opens with a row of same-sized stat cards every time | Vary the opening based on page purpose — hero KPI with trend, context banner, or search-first layout |
| Applying glassmorphism or decorative shadows everywhere | Pick one atmospheric hero per viewport; let the rest support it cleanly |

---

## Required Behavior

For every request:

1. **Default: Produce 1 deeply-researched, production-ready mockup.** Only generate multiple iterations if the user's prompt explicitly asks for alternatives/variations/multiple options.
2. When multiple iterations are requested, ensure each differs in **layout, structure, or interaction pattern** (not color-only changes).
3. Base outputs on:
   - MUI components and MUI X patterns used in this repo
   - Existing custom components under `src/custom-components/**`
   - Existing theme/tokens from `src/lib/theme/**`
   - Layering rules from `docs/FOLDER_BLUEPRINT.md`
   - **Design tokens and component specs from `docs/DESIGN_SPECIFICATION_GUIDELINE.md`**
4. For the mockup include:
   - Full, production-quality TSX implementation (not a skeleton — real, runnable code)
   - Deep codebase alignment: reuse existing components, hooks, and patterns found in the repo
   - Thorough design rationale explaining layout decisions, component choices, and UX reasoning
5. Ensure the design is **modern and practical** for production-oriented enterprise UI.
6. Explicitly apply **human-centric UI/UX principles**.
7. **Generate real mockup files in the codebase** (not chat-only suggestions).
8. Create or update a **local preview route** so the user can view the mockup in-browser.
9. Only include a **comparison section** when multiple iterations are generated.

## Mandatory File Generation

When this skill is used, always generate files for the mockup(s):

- Create section components under `src/sections/dashboard/<feature>/`.
- Create a thin route page under `src/app/dashboard/ui-mockups/<feature>/page.tsx`.

### Single mockup (default):

1. `src/sections/dashboard/<feature>/<feature>-mockup.tsx` — the full, production-quality implementation
2. `src/app/dashboard/ui-mockups/<feature>/page.tsx` — thin route page

### Multiple mockups (only when explicitly requested):

1. `src/sections/dashboard/<feature>/<feature>-iteration-1.tsx`
2. `src/sections/dashboard/<feature>/<feature>-iteration-2.tsx`
3. `src/sections/dashboard/<feature>/<feature>-iteration-3.tsx`
4. `src/sections/dashboard/<feature>/<feature>-mockups-showcase.tsx`
5. `src/app/dashboard/ui-mockups/<feature>/page.tsx`

If similarly named files already exist, update them safely instead of duplicating.

## Design System Compliance (Mandatory)

Every generated mockup must follow these token-level rules from the design specification:

### Colors

- **Brand palette**: Default preset is Dogwood Rose (`main: #DC0069`). Use `theme.palette.primary.*` — never hard-code brand hex values.
- **Neutral palette**: Use `neutral[50]`–`neutral[900]` for text, backgrounds, borders, and UI chrome (see guideline §1.2).
- **Semantic colors**: Success `#10B981`, Warning `#F79009`, Error `#F04438`, Info `#06AED4` — always via `theme.palette.{status}.*`.
- **Surface colors**: Respect light/dark mode surface tokens (guideline §1.4). Use `theme.palette.background.*` and `theme.palette.text.*`.

### Typography

- **Font family**: Inter (primary), Roboto Mono (monospace). Loaded via `@fontsource/inter`.
- **Type scale**: Follow the variant–size–weight mapping in guideline §2.2 exactly. Key rules:
  - Page titles use `h2` (3rem, weight 500) via `NavInfo`.
  - Section headers use `h3` (2.25rem, weight 700).
  - Card headers use `h6` (1rem, weight 500).
  - Body text uses `body1` (1rem) or `body2` (0.875rem).
  - Buttons use weight 600, no uppercase transform.
  - Column headers / overline text use weight 600, uppercase.
- **Font weights**: Light 300, Regular 400, Medium 500, SemiBold 600, Bold 700.

### Spacing, Shape & Elevation

- **Spacing base**: 8px. All padding/margin/gap values must be multiples of 8 using `theme.spacing(n)`.
- **Card content padding**: `32px 24px` (block / inline).
- **Border radius**: Global 8px, Buttons 12px, Cards 20px, Inputs 8px, Rounded tabs 14px, DataGrid toolbar inputs 12px.
- **Shadows**: Light mode `rgba(0,0,0,0.08)`, dark mode `rgba(0,0,0,0.24)`. Menu shadow: `0px 3px 14px 0px rgba(0,0,0,0.08)` + `1px solid #D2D6DB`.

### Breakpoints & Responsive

- `xs`: 0px, `sm`: 600px, `md`: 900px, `lg`: 1200px, `xl`: 1440px.
- Sidebar toggles at `lg` (1200px). Sidebar: 280px open, 64px collapsed. Top nav: 60px.
- Use responsive `sx` prop: `padding: { xs: 1, sm: 2, md: 3 }`.
- Use `Grid2` for responsive column layouts: `<Grid xs={12} md={6}>`.

### Component Specs

Apply these exact values — do not deviate:

| Component | Key Properties |
|-----------|---------------|
| **Buttons** | radius 12px, text-transform none, weight 600, sizes: small `6px 16px`, medium `8px 20px`, large `11px 24px` |
| **Form Inputs** | variant `filled`, font 14px weight 500, radius 8px, border `neutral[200]` (light) / `neutral[700]` (dark), required asterisk `#F04438` |
| **Cards** | radius 20px, content padding `32px 24px`, header padding `32px 24px 16px`, header title `h6`, subtitle `body2` |
| **DataGrid** | header uppercase 12px weight 600, cell padding `11px 16px`, row hover `rgb(252,232,240)`, scrollbar 7px |
| **Menus** | min-width 200px, shadow + `1px solid #D2D6DB`, item padding `6px 20px`, item min-height 36px |
| **Tooltips** | white bg, text `#111927`, padding 12px, font 12px |
| **Tabs** | font 14px weight 500, text-transform none, spacing `margin-left: 24px`, rounded variant: 88px min-width, 44px height, radius 14px |
| **Dialogs** | radius 20px, max-width `sm` (600px), full width, stack with padding 3 |
| **Drawers** | anchor right, default width 1000px, scrollable content, title + optional subtitle + action button |
| **Toast** | bottom-right, `neutral[900]` at 80% opacity + `blur(6px)`, white text |
| **SeverityPill** | background at palette alpha12, text color palette `main` (dark) or `dark` (light) |
| **Permission Toggle** | `IconButton` 28x28px, FA `faCheckCircle`/`faTimesCircle` 24px, binary allow/deny cycle, colors from §1.4 |
| **Data Scope Chip** | `Chip` size small, minWidth 68px, borderRadius 16px, "Own" (outlined + `PersonRoundedIcon`) / "All" (filled primary + `Groups2RoundedIcon`) |
| **Chip Section Nav** | `Chip` height 36px, borderRadius 20px, px 2, uppercase, weight 600 selected / 400 unselected, filled primary (selected) / outlined (unselected) |
| **Field Type Icons** | FA pro-light icons mapped to data types: text→`faEdit`, date→`faCalendar`, datetime→`faClock`, dropdown→`faList`, image→`faImage`, number→`faInputNumeric`, phone→`faMobileScreen`, email→`faEnvelope`, document→`faFile` |
| **Status Dot** | 8px colored circle in column headers using workflow status dot colors (§1.4) |
| **Transition Matrix** | `Checkbox` grid — source statuses as rows, target statuses as columns, diagonal disabled, `ToggleButtonGroup` to switch between matrix and diagram views |

### Operational / Domain-Specific Colors

When building configuration or rules-engine UIs (permissions, workflow, field visibility), use the standardized operational colors from guideline §1.4:

| Token | Allow | Deny |
|-------|-------|------|
| Text | `#3CB179` | `#ED4B5C` |
| Background | `rgba(60,177,121,0.14)` | `rgba(237,75,92,0.14)` |
| Border | `rgba(60,177,121,0.45)` | `rgba(237,75,92,0.45)` |

Workflow status dots: `#9CA3AF` (Draft), `#F59E0B` (In Progress), `#8B5CF6` (QC Review), `#EF4444` (Correction), `#22C55E` (Approved), `#16A34A` (Completed).

Workflow status creation palette (9 colors): `#9E9E9E`, `#424242`, `#2196F3`, `#00BCD4`, `#4CAF50`, `#FFEB3B`, `#FF9800`, `#FFCDD2`, `#F44336`.

### Checkboxes

Use the project's custom SVG checkbox icons (rounded rectangle stroke, `rx="5"`, `strokeWidth="2"`), not default MUI checkboxes. Default color: `primary`.

### Iconography

- **Preferred libraries** (in order): MUI Icons, FontAwesome Pro (solid/regular/light/thin), Untitled UI, custom SVGs.
- **Sizing**: Small 18px (toolbar/DataGrid actions), Medium 24px (default/nav), Large 28–32px (stat cards/dialogs).
- **Color**: Inherit from theme palette. Use `theme.palette.primary.main` for brand accent, `theme.palette.text.secondary` for muted chrome.

## Interaction States (Mandatory)

Every interactive element in mockups must account for these states:

| State | Requirement |
|-------|------------|
| **Default** | Standard resting appearance |
| **Hover** | Desktop-only. DataGrid rows: light pink `rgb(252,232,240)`. Tab hover: black text. |
| **Disabled** | Reduced opacity, `pointer-events: none`. Buttons disable during loading. |
| **Loading** | Buttons: `CircularProgress` + optional text. Page-level: centered `CircularProgress`. Data: `Skeleton` components. |
| **Error** | DataGrid cells: `#FFE7E5` bg + `#FF2D1E` text. Form fields: `helperText` + `error` prop. Required asterisks: `#F04438`. |
| **Empty** | `CustomNoRowsOverlay` with SVG illustration + "No records found" + optional description. |
| **No Results** | `CustomNoResultOverlay` — "Sorry, no results found" + filter guidance. |

## System Feedback States

Include appropriate feedback in each mockup:

- **Empty state**: Use existing overlay components (`CustomNoRowsOverlay`, `CustomNoMediaOverlay`, `CustomNoDocumentOverlay`, `CustomNoVideoOverlay`).
- **Loading (page)**: Centered `CircularProgress` in `calc(100vh - 146px)` container.
- **Loading (data)**: `Skeleton variant="rounded"` for async content.
- **Error (page)**: `error.tsx` boundary with retry button.
- **Error (component)**: `<ErrorBoundary>` wrapper with custom fallback.

## Layout Architecture

Mockups must follow the standard page anatomy:

1. **Top Navigation Bar** (60px) — account button, notifications, search, tenant switcher
2. **Breadcrumbs** — auto-generated from URL path
3. **Tab Bar** (optional) — MUI `Tabs` with router integration
4. **Toolbar / Action Bar** — `CustomToolbar` with search, create, filter, export, density controls
5. **Content Area** — DataGrid, cards, forms, or detail views
6. **Drawers / Dialogs** — Right-anchored drawers or centered dialogs

### Layout Modes

- **Vertical** (default): Left sidebar 280px + main content.
- **Horizontal**: Top nav + full-width content.

Default settings: `colorPreset: 'dogwoodRose'`, `contrast: 'high'`, `layout: 'vertical'`, `navColor: 'blend-in'`, `paletteMode: 'light'`, `stretch: true`.

## DataGrid Toolbar (`CustomToolbar`)

For list/grid page mockups, use the standard toolbar composition:

| Feature | Prop | Notes |
|---------|------|-------|
| Search bar | `showSearchBar` | |
| Create button | `showCreateButton` + `onCreateButtonClick` | |
| Filter button | `showFilterButton` | |
| Columns visibility | `GridToolbarColumnsButton` | Always present |
| Density selector | `GridToolbarDensitySelector` | Always present |
| Export | `GridToolbarExport` | Always present |
| Refresh | `showRefreshButton` | |
| Bulk update | `showBulkUpdate` | |
| Approve / Reject | `showApproveButton` / `showRejectButton` | |

## Form Patterns

**Implementation:**
- **Primary pattern**: `useFormik` + Yup schema validation.
- **Modern alternative**: `useForm` (React Hook Form) + `zodResolver`.
- All form fields use MUI `TextField` with `variant="filled"`.
- Error display: `error={!!(formik.touched.field && formik.errors.field)}` + `helperText`.
- Success/error feedback via `toast.success()` / `toast.error()`.
- Required field indicators: red asterisk `#F04438`.

**UX Rules:**
- **Validate on blur, not keystroke** — showing errors while the user is still typing is disruptive. Validate when the field loses focus.
- **Auto-focus first invalid field** on submit error — after a failed submission, programmatically focus the first field with an error so the user doesn't have to hunt for it.
- **Error messages must state cause + fix** — not just "Invalid input", but "Email format is invalid. Example: user@company.com". Include a recovery path.
- **Persistent helper text** for complex inputs — use `helperText` to provide guidance below the field, not just as a placeholder that disappears on focus.
- **Read-only vs disabled distinction** — read-only fields should be visually different from disabled ones. Read-only: normal opacity, no interaction; disabled: reduced opacity (`0.38–0.5`), `pointer-events: none`.
- **Progressive disclosure** — don't overwhelm users upfront. Reveal complex/conditional sections progressively using `Collapse`. Group related fields logically.
- **Confirm before dismissing unsaved changes** — if a drawer/dialog has a form with dirty state, show a confirmation dialog on close attempts.
- **Multi-step progress** — multi-step flows must show a step indicator (`Stepper`) and allow back navigation.
- **Long forms should auto-save drafts** when feasible to prevent data loss on accidental navigation.

## Confirmation Dialog Pattern

Destructive actions use a config-map approach:

```
DIALOG_CONFIG: {
  delete:     { icon: faTrash,     color: 'error.main',   title: 'Delete {Entity}' }
  deactivate: { icon: faUserSlash, color: 'warning.main', title: 'Deactivate {Entity}' }
}
```

Each config supports singular/plural variants for single vs. bulk operations. Use `CustomDialog` (radius 20px, max-width `sm`).

## Charts & Data Visualization

When mockups include charts or data visualization:

- **Match chart type to data**: trend → line, comparison → bar, proportion → pie/donut (max 5 categories — use bar chart beyond that), part-to-whole → stacked bar/area.
- **Always include**: visible legend positioned near the chart, tooltips on hover showing exact values, labeled axes with units.
- **Accessible colors**: Don't rely on color alone to distinguish data series — supplement with patterns, labels, or shapes. Ensure data-to-background contrast is at least 3:1.
- **Data density**: Limit information density per chart to avoid cognitive overload. Split into multiple charts if needed rather than cramming everything into one.
- **Grid lines**: Low-contrast (`neutral[200]`) so they don't compete with data.
- **Empty/loading/error states**: Show meaningful empty state ("No data yet" + guidance), skeleton placeholder while loading, and error message with retry action on failure.
- **Responsive**: Charts must adapt on smaller screens — consider horizontal bar instead of vertical, fewer tick marks, or simplified tooltips.
- **Use `font-variant-numeric: tabular-nums`** for axis labels and data values to prevent layout shift.

## Animation & Motion

For all mockups, follow these motion rules:

- **Timing**: Micro-interactions `150–300ms`, complex transitions up to `400ms`. Never exceed `500ms`.
- **Easing**: `ease-out` for entering elements, `ease-in` for exiting. Avoid `linear` for UI transitions. Prefer `cubic-bezier(0.4, 0, 0.2, 1)` for standard MUI motion.
- **Exit faster than enter**: Exit animations should be ~60–70% of enter duration. Feels responsive.
- **Stagger lists**: Stagger grid/list item entrance by `30–50ms` per item. Avoid all-at-once or too-slow reveals.
- **Performance**: Only animate `transform` and `opacity`. Never animate `width`, `height`, `top`, or `left`.
- **Interruptible**: User action cancels in-progress animation immediately. Never block interaction during animation.
- **Reduced motion**: Respect `prefers-reduced-motion` — disable transforms and animations, keep the UI functional.

## Content Realism

- **No Lorem Ipsum**. Use realistic data that reveals layout edge cases.
- **Edge case testing**: Verify with longest possible strings — DataGrid cells use `text-overflow: ellipsis` with `overflow: hidden`.
- **Motion**: Drawers slide from right, page changes use fade + NProgress bar, inputs transition border-color smoothly. Prioritize **high-impact moments** (page entry, content reveal, primary action feedback) over animating everything equally.
- **Escape hatch**: Every flow must have a clear way to go back, cancel, or close.
- **Data variance**: Mix short and long names, single-digit and four-digit counts, empty and populated optional fields, varied statuses. Design for the worst row, not the best row.

## Accessibility (Mandatory)

| Requirement | Standard |
|-------------|----------|
| Color contrast | WCAG 2.1 AA — minimum 4.5:1 for normal text |
| Touch targets | Minimum 44x44px for interactive elements |
| Font smoothing | Anti-aliased |
| Focus management | Visible focus indicators on interactive elements |
| Keyboard navigation | Full keyboard support via MUI defaults |

## Human-Centric UX Principles (Mandatory)

Apply these principles in every iteration:

- **Clarity first**: reduce cognitive load with clear hierarchy, concise labels, and progressive disclosure.
- **User control**: provide back/edit affordances, non-destructive defaults, and visible system status.
- **Accessibility by default**: keyboard flow, readable contrast, clear focus states, and descriptive helper/error text.
- **Error prevention and recovery**: inline validation, constraints, contextual guidance, and actionable error feedback.
- **Efficiency for frequent users**: sensible defaults, quick actions, and reduced input friction.
- **Responsive realism**: layouts should adapt well across desktop/tablet and keep critical actions reachable.

### Immediate Feedback

Every interaction must provide visual feedback within **100ms**. If an operation takes longer than **300ms**, show a skeleton screen or spinner — never leave the user staring at a frozen interface.

- **Visual** (all interactions): Button pressed state, hover effects, color changes — immediate
- **Loading** (async operations): Skeleton screens for >300ms, progress indicators for >1s
- **Success**: Checkmarks, green highlights, toast notifications
- **Error**: Red highlights, inline error messages, field-level indicators

### Behavioral Consistency

Similar-looking elements must behave identically throughout the interface:

- **All modals/dialogs**: Close via X button, ESC key, AND outside click — no exceptions
- **All drag targets**: Same hover state and drop feedback
- **All forms**: Validate on blur and on submit consistently
- **All primary buttons**: Same colors, sizes, and hover states

### Direct Manipulation

Prefer interactions where users act directly on content, not through abstract controls:
- Drag & drop to reorder items (not up/down buttons alone — provide both for accessibility).
- Inline editing where possible (click-to-edit fields) instead of navigating to a separate form.
- Sliders for ranges (not just numeric input with +/-).
- Every direct manipulation must have a visible affordance (drag handle, edit icon, cursor change).

### Forgiveness (Error Recovery)

Make errors difficult to commit, but easy to recover from:
- **Undo/redo**: Destructive actions (delete, bulk update) should offer an "Undo" toast for a grace period.
- **Soft deletes**: Prefer archive/trash before permanent deletion — let users recover.
- **Preserve user input on errors**: Never clear form data on submission failure.
- **Confirm destructive actions**: Use `CustomDialog` with clear consequences described.
- **Auto-save**: Long forms and configuration pages should persist drafts.

### Progressive Disclosure Levels

Reveal information in layers to avoid overwhelming users:

| Level | What to show | Example |
|-------|-------------|---------|
| **Summary** | Essential info visible by default | Card title, status pill, key metric |
| **Details** | Expand to reveal more on interaction | Description, metadata, audit trail in a drawer |
| **Advanced** | Hide behind explicit "Advanced" toggle | Configuration options, raw data, developer settings |

Apply this at every scale — page sections, card content, form fields, and filter panels. Show 3–5 common filters by default; hide the rest behind "More filters".

## Repository-Aware Constraints

Follow these architecture expectations in mockups:

- Route pages should stay thin and orchestration-only (`src/app/**/page.tsx`).
- Main UI should live in `src/sections/**`.
- Server-state interactions should be represented as hooks in `src/lib/hooks/**`.
- API concerns should be represented in `src/lib/api/**`.
- Keep naming in kebab-case for file suggestions.

Do not invent a parallel architecture that conflicts with `docs/FOLDER_BLUEPRINT.md`.

## Iteration Strategy

### Single mockup (default):
Invest all effort into producing the **best possible implementation**:
1. Research the codebase deeply — find existing components, patterns, and conventions to reuse.
2. Pick the most appropriate interaction model for the use case.
3. Implement it fully with production-quality code, not a skeleton.
4. Ensure it is visually and structurally compatible with MUI and the existing theme system.

### Multiple mockups (when requested):
Use this strategy to guarantee meaningful variation:

1. Pick one baseline interaction model (example: stepper wizard).
2. Create alternatives by changing at least two of:
   - Navigation pattern (Stepper vs Tabs vs Timeline/Checklist)
   - Information density (single-column guided vs split-panel vs overview-first)
   - Validation flow (per-step blocking vs progressive save)
   - Review/confirmation UX (final review page vs inline summary)
   - Edit behavior (linear forward-only vs free jump between sections)
3. Keep all iterations visually and structurally compatible with MUI and the existing theme system.
4. Keep patterns modern and practical (avoid novelty-only UI patterns that hurt usability).

## Output Format

### Single mockup (default):

````markdown
## Request Understanding

<1-2 sentences>

## Mockup — <name>

### Design Rationale

<Thorough explanation of layout decisions, component choices, UX reasoning, and how it aligns with the codebase>

### Implementation

```tsx
// Full, production-quality TSX — not a skeleton
```

## Generated Files
- `src/sections/dashboard/<feature>/<feature>-mockup.tsx`
- `src/app/dashboard/ui-mockups/<feature>/page.tsx`

## Local Preview URL
- `http://localhost:3000/dashboard/ui-mockups/<feature>`
````

### Multiple mockups (only when requested):

````markdown
## Request Understanding

<1-2 sentences>

## Iteration 1 - <name>

### Mockup

```tsx
// component structure
```

### Rationale

<under 100 words>

## Iteration 2 - <name>
...

## Comparison (Pros/Cons)

| Iteration   | Pros | Cons | Best For |
| ----------- | ---- | ---- | -------- |
| Iteration 1 | ...  | ...  | ...      |
| Iteration 2 | ...  | ...  | ...      |

## Generated Files
- `src/sections/dashboard/<feature>/...`
- `src/app/dashboard/ui-mockups/<feature>/page.tsx`

## Local Preview URL
- `http://localhost:3000/dashboard/ui-mockups/<feature>`
````

## Mockup Quality Checklist

Before finalizing, verify:

- [ ] Mockup is production-quality (full implementation, not a skeleton).
- [ ] Deep codebase research was done — existing components, hooks, and patterns are reused.
- [ ] MUI-first component choices are clear.
- [ ] Custom component reuse opportunities are explicit where relevant.
- [ ] Structure respects `app -> sections -> hooks -> api -> types`.
- [ ] Design rationale thoroughly explains layout decisions, component choices, and UX reasoning.
- [ ] Modern and practical UX patterns are used.
- [ ] Human-centric principles (clarity, control, accessibility, recovery, efficiency) are visible.
- [ ] **Reduction pass done** — every element justifies its existence. If removing it doesn't hurt usability, it shouldn't be there.
- [ ] **Forgiveness patterns** considered — destructive actions have confirmation dialogs, undo toasts where appropriate, and forms preserve input on error.
- [ ] Mockup files were actually created in the repository.
- [ ] A local preview route exists and is shared with the user.
- [ ] **Design tokens** (colors, spacing, radii, typography) match `docs/DESIGN_SPECIFICATION_GUIDELINE.md`.
- [ ] **Component specs** (button sizes, input variants, card padding, DataGrid styling) follow guideline values exactly.
- [ ] **Interaction states** (hover, disabled, loading, error, empty) are addressed.
- [ ] **Accessibility** requirements (contrast, touch targets, focus indicators) are met.
- [ ] **Realistic content** is used — no Lorem Ipsum. Data includes variance: mixed name lengths, irregular numbers, varied statuses, null optional fields.
- [ ] **Design intentionality** is evident — layout has varied section rhythms, asymmetric grids where appropriate, and a clear visual hierarchy (not uniform cards everywhere).
- [ ] **"Does this look AI-generated?" test** — step back and honestly assess: does the output feel templated, predictable, or machine-made? If yes, rework the composition, vary the rhythm, or sharpen the focal hierarchy.
- [ ] **Atmospheric effects** are selective — at most one hero element per viewport gets premium treatment (glassmorphism, gradient accent, oversized typography).
- [ ] **Listing pages**: DataGrid is constrained to a stable viewport height (no endless page growth) with internal scroll for large datasets.
- [ ] **DataGrid parity**: avoid local overrides that diverge from theme conventions (especially `columnHeaderHeight`), and prefer repo presets (e.g. `dataGridStylesListView`).
- [ ] **Density selector works**: do not hardcode `rowHeight` when exposing density; wire `density` to state via `onDensityChange` if using the toolbar density control.
- [ ] **Pagination UI is visible**: when using server-mode pagination, ensure `pagination` is enabled so footer controls render consistently.
- [ ] (Multi-iteration only) At least 3 iterations present, variations are substantial, comparison table included.

## Recommended Building Blocks

Prefer these building blocks when relevant:

- Layout: `Box`, `Stack`, `Grid2`, `Card` (radius 20px), `Paper`, `Container`
- Form: `TextField` (variant `filled`), `Select`, `Autocomplete`, `FormControl`, `FormHelperText`
- Wizard patterns: `Stepper`, `Step`, `StepLabel`, `Tabs`, `Timeline`
- Data-heavy screens: `DataGridPremium` plus existing custom DataGrid wrappers, `CustomToolbar`
- Feedback: `Alert`, `Snackbar`, `CustomDialog` (radius 20px), loading/skeleton states, `SeverityPill`
- Overlays: `CustomDrawer` (right-anchored, 1000px), `CustomDialog`
- Status: `SeverityPill` for status badges
- Icons: MUI Icons (primary), FontAwesome Pro, Untitled UI
- Empty states: `CustomNoRowsOverlay`, `CustomNoResultOverlay`
- Toast: `react-hot-toast` (bottom-right, dark backdrop)
- Configuration / rules UIs: Permission matrix (§9.6), Field visibility matrix (§9.7), Chip section navigation (§9.8), Section-based form builder (§9.9), Workflow status management (§9.10), Workflow transition matrix (§9.11)
- Field type icons: Use the standardized FA icon mapping from §9.9 for any field bank, form builder, or data-type selector
- ID generation: `uuidv7` (from `uuidv7` package) for client-side unique IDs in form builders and configuration UIs

## Example (Compressed)

### Single mockup (default):

User request: "I need a wizard with a multi-step form for onboarding users."

Produces one deeply-researched implementation: Linear `Stepper` with strict step validation and final review step. Card (radius 20px) wraps each step. Buttons (radius 12px, weight 600) for navigation. `TextField variant="filled"` for all inputs. Full production-quality TSX with all form fields, validation, state management, and transitions implemented.

### Multiple mockups (when user asks for alternatives):

User request: "I need a wizard for onboarding users — show me 3 different approaches."

- Iteration 1: Linear `Stepper` with strict step validation and final review step.
- Iteration 2: Left-side step navigation + right-side editable form panel with draft autosave.
- Iteration 3: Tabbed sections with completion badges and persistent summary drawer.

Each iteration provides TSX structure plus a short rationale and then a pros/cons comparison.
