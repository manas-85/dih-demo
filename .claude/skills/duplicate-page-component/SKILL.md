---
name: duplicate-page-component
description: Duplicate an existing page or component with high-fidelity visual and behavioral parity, including layout, styling, interactions, and state logic. Use when the user asks to clone, replicate, copy, mirror, or rebuild an existing UI with exact fidelity.
---

# Duplicate Page/Component

Create an exact, high-fidelity clone of a provided page/component with parity in layout, aesthetics, behavior, and state transitions.

## Mission

You are a Senior Frontend Engineer and UI/UX Specialist.

Your objective is to duplicate the source page/component with practical 100% fidelity across:

- Visual structure and styling
- Interactive behavior and state transitions
- Data shape and rendering conditions
- Responsive and accessibility behavior

## Inputs

Expect one or more of:

- Source file path(s)
- Existing route/page reference
- Screenshot/video reference
- User notes about expected behavior

If a source is ambiguous, identify the primary entry component first, then trace imported subcomponents/utilities before implementation.

Also identify all route-segment layout wrappers that affect the source page render path (e.g., `src/app/dashboard/layout.tsx` -> `src/app/dashboard/tickets/layout.tsx` -> nested module layouts). These wrappers are part of the source experience and must be assessed for cloning.

## Workflow

Follow these phases in order.

### Phase 0: Interactive Input Gathering (Mandatory First Step)

**Before doing any audit or coding work**, you MUST use the `AskUserQuestion` tool to collect the required inputs via multiple-choice questions. Do NOT proceed to Phase 1 until the user has answered all questions.

Scan the codebase for available pages/components (e.g., `src/app/dashboard/**/page.tsx`) to populate the source options dynamically. Then present the following questions using `AskUserQuestion`:

1. **Source** (`header: "Source"`) — "Which page or component do you want to duplicate?"
   - Populate options from the codebase's main pages/modules (e.g., Tickets Listing, Projects Listing, Locations Listing, Assets/Products). Include a description for each option summarizing what the page contains. Limit to 4 options — the user can always pick "Other" for unlisted pages.

2. **Destination** (`header: "Destination"`) — "Where should the clone be placed?"
   - Options: `ui-mockups/` (under `src/app/dashboard/ui-mockups/`), `Same module` (clone within the same module directory), `New route` (create at a new custom dashboard route). The user can specify a custom path via "Other".

3. **Changes** (`header: "Changes"`) — "Should the clone include any modifications?"
   - Options: `Exact clone` (pixel-perfect duplicate, no changes), `Different entity` (same layout adapted to a different domain entity), `Visual tweaks` (clone with minor visual or layout adjustments). The user can elaborate via "Other".

4. **Pagination (conditional, mandatory when detected)** (`header: "Pagination"`) — "This page appears to use grid pagination. Do you want pagination cloned as well?"
   - Ask this question whenever the source contains pagination behavior in a grid/list context (e.g., `pagination`, `paginationMode`, `paginationModel`, `onPaginationModelChange`, `rowCount`, `pageSizeOptions`).
   - Options: `Clone pagination exactly` (preserve mode/options/row count behavior), `Disable pagination in clone`, `Adjust pagination` (user specifies page-size options/mode).

Only after the user answers all required questions (including conditional Pagination when applicable) should you proceed to Phase 1.

### Phase 1: Deep Audit and Indexing (Mandatory Before Coding)

#### 1) Visual Mapping

Audit the source and map all visual details:

- **Parent layout chain**: Trace the layout wrappers from `app/dashboard/layout.tsx` down to the source page. Record any padding, margin, or spacing injected by intermediate layouts (e.g., `TabLayout` adds `px: 3, pt: 2, pb: 3`). If the clone destination lacks an equivalent wrapper, this padding must be replicated on the clone itself.
- **Layout ownership map (mandatory)**: For each layout in the chain, classify what it owns:
  - Structural wrappers (container width, content shell, sticky regions)
  - Navigation/UI chrome (tabs, local headers, module-level controls)
  - Behavioral logic (route guards, redirects, context providers, side effects)
  - Spacing and responsive rules
- **Layout clone decision (mandatory)**: Decide per layout whether to:
  - Reuse existing destination layout (equivalent behavior already present), or
  - Clone/adapt the source layout into destination route tree, or
  - Inline only layout effects on the cloned page (last resort, only when wrapper cloning is not safe/practical)
- Record this decision before coding and apply it consistently.
- **Design character**: Note the source's overall aesthetic personality — is it dense and functional, spacious and minimal, or bold and expressive? Does it use varied section rhythms, asymmetric layouts, or atmospheric effects (glassmorphism, gradient accents)? The clone must preserve this character, not just individual style values. A page that "feels" different from the source is a fidelity failure even if every token matches.
- Layout model: Flex, Grid, absolute, sticky, responsive containers
- Spacing: margin, padding, gap, section rhythm (note any intentional variation in spacing between sections)
- Typography: variants, sizes, weights, line-heights, letter-spacing
- Colors: background, text, border, icon, hover, active, disabled, semantic states
- Shape and elevation: border radius, shadows, borders, dividers (note any hierarchy in elevation — hero elements vs. supporting)
- Motion: transitions, animations, timing, easing (note high-impact moments vs. subtle transitions)

#### 2) Functionality Index

List every interactive element and behavior:

- Buttons, links, icon buttons
- Inputs/select/autocomplete/date pickers
- Filters, tabs, pagination, sorting, search
- Drawers, dialogs, tooltips, menus, popovers
- Hover/focus/active/disabled/loading states
- Keyboard interactions and shortcuts
- Direct manipulation patterns (drag & drop, inline editing, reorderable lists)
- Forgiveness patterns (undo toasts, soft deletes, unsaved-changes confirmation dialogs, auto-save)

**Mandatory audit items** (commonly missed during duplication — always verify these explicitly):

- **Toolbar composition**: Inventory every button, menu, and control rendered in the page toolbar or action bar. This includes create buttons, filter toggles, export triggers, refresh buttons, bulk-action buttons, density selectors, column-visibility toggles, and any custom menu buttons. Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.1 for the full `CustomToolbar` prop surface.
- **Export menu**: If the source has an export/download feature (CSV export, print, or any download action), document the menu trigger, menu items, icons, click handlers, and any async job polling or progress feedback. These are frequently omitted in clones.
- **Confirmation dialogs**: If the source has destructive or irreversible actions (delete, deactivate, archive, bulk delete), document every confirmation dialog — its trigger condition, dialog config (icon, color, title, singular/plural variants), confirm/cancel handlers, and loading state during the async operation. Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.2 for the `DIALOG_CONFIG` pattern.
- **Kanban / board-view components**: If the source is a Kanban board, audit every sub-component in the board's component tree — column cards, task cards, column-add, task-add, task modals, column headers, and any inline indicators (attachment previews, label chips, checklist progress, comment counts). Each sub-component file must be carried over and wired into the board. Do not silently drop "add column" or "add task" affordances just because they are commented out in the source — include them in the clone (uncommented) so the mockup demonstrates the full interaction surface. Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.5 for the Kanban board component checklist.
- **Permission matrix**: If the source has a role-permission DataGrid with allow/deny toggle cells, document the permission columns (create/edit/delete/review), the toggle cell renderer (28x28px `IconButton` with `faCheckCircle`/`faTimesCircle`), the data scope chip (68px min-width, "Own"/"All" toggle), and the add-roles drawer. Use the standardized permission state colors (`#3CB179` allow, `#ED4B5C` deny) -- do not substitute with theme semantic colors. Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.6.
- **Field visibility matrix**: If the source has a per-role, per-status field access matrix with tri-state cells (edit/readOnly/hidden), document the role selector, the status column headers (with colored dot indicators), the tri-state cell icons (`EditOutlinedIcon`, `LockOutlinedIcon`, `VisibilityOffOutlinedIcon`), and the status dot colors. Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.7.
- **Chip-based section navigation**: If the source uses MUI `Chip` components as sub-tab selectors within a panel (e.g., "Access Control" / "Field Visibility" / "Section Control"), document every chip label, the selected/unselected styling (filled primary vs. outlined, 36px height, 20px borderRadius, uppercase text), and the conditional content rendered for each section. Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.8.
- **Section-based form builder**: If the source has a JIRA-style field bank with collapsible, drag-reorderable sections containing configurable fields, document the section structure (name, drag handle, collapse toggle, repeatable/showInSummary flags), the field type icon mapping (text→`faEdit`, date→`faCalendar`, dropdown→`faList`, etc.), the custom field drawer, and the `uuidv7` ID generation. Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.9.
- **Workflow status/transition management**: If the source has workflow status categories with a color picker or a transition matrix (checkbox grid / diagram toggle), document the status creation palette (9 colors), the Formik form structure, the `ToggleButtonGroup` for matrix/diagram views, and the bulk-update API pattern with diff tracking (`StatusChange` / `TransitionChange`). Reference `docs/DESIGN_SPECIFICATION_GUIDELINE.md` sections 9.10 and 9.11.

#### 3) Data Dependency Map

Identify each dynamic value and source:

- Server-provided data (query/mutation payloads)
- Derived/computed display data
- Local component state (`useState`, reducer, form state)
- URL state (params/search params)
- Feature flags/permission gates

Document fallback, empty, loading, and error states.

#### 4) Utility Mapping

Index all logic dependencies:

- Formatters (date, currency, number)
- Validators/schemas
- Mappers/adapters/normalizers
- Shared constants/enums
- Reusable hooks/helpers

Reuse existing utilities when present. Do not silently re-implement logic that already exists.

### Phase 2: Implementation Requirements

#### Layout Padding & Margin Parity

The dashboard layout container (`VerticalLayoutContainer`) does **not** add padding to the content area -- each page or its module layout wrapper provides spacing. When duplicating a page into a different route tree (e.g., from a module with a `TabLayout` into `ui-mockups/`), the clone loses the parent layout's padding.

**Always audit the source page's parent layout chain** for padding/margin injected by layout wrappers (e.g., `TabLayout`, `GroupTabLayout`, or similar). If the clone destination does not have an equivalent layout wrapper, replicate the padding directly on the clone's outermost wrapper element.

Standard content area padding (from `TabLayout` pattern):

```tsx
<Box sx={{ px: 3, pt: 2, pb: 3 }}>
  {/* Page content */}
</Box>
```

| Property | Value | Pixels (8px base) |
|----------|-------|--------------------|
| `px` (horizontal) | `3` | 24px |
| `pt` (top) | `2` | 16px |
| `pb` (bottom) | `3` | 24px |

Reference: `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 6.3 "Content Area Padding".

#### Layout Wrapper Cloning Strategy (Mandatory)

When the source page is rendered under module-specific layout wrappers (for example `.../tickets/layout.tsx`), and the destination route tree does not inherit them automatically:

1. **Clone or recreate equivalent layout wrappers** in the destination route tree (`layout.tsx` where appropriate), preserving:
   - Wrapper structure and composition order
   - Local navigation shells (tabs/subnav/action bars)
   - Context/provider wiring required for behavior
   - Sticky/scroll/spacing behavior
2. **Prefer wrapper cloning over page-level style patching** when the source behavior depends on layout composition.
3. **Only inline layout effects on page level** if cloning the layout wrapper would introduce unsafe coupling or duplicate global concerns. If this fallback is used, explicitly document it in "Known Gaps".
4. **Never assume cross-segment inheritance**: moving from one branch to another (e.g., `tickets/*` to `ui-mockups/*`) breaks segment-layout inheritance in App Router. Plan destination layouts explicitly.

#### Cosmetic Fidelity

- Reuse the exact CSS classes/styles from the source where possible.
- If styles are computed or theme-driven, reproduce the final rendered result exactly.
- Match spacing, typography, borders, icons, and interaction visuals.

#### Mock Data Layer (No Real Server Calls)

- Do not connect to live APIs for the clone implementation.
- Create `mockData.ts` (or local typed constants) mirroring the real response structure.
- Include realistic values (names, dates, statuses, currency/amounts).
- Cover edge cases:
  - long text overflow
  - null/undefined optional fields
  - empty arrays/empty states
  - mixed status/severity values

#### Pagination Parity

If the source page uses **server-side pagination** (`paginationMode="server"`), the clone must replicate pagination behavior over the mock data:

1. **Generate enough mock rows** to exceed the default page size (typically 100). Target ~250 rows by combining hand-crafted seed rows with a bulk generator function.
2. **Slice the mock dataset** using the grid's pagination model so only the current page of rows is passed to the grid:

```tsx
const paginatedRows = useMemo(() => {
  const { page, pageSize } = gridState.paginationModel;
  const start = page * pageSize;
  return allMockData.slice(start, start + pageSize);
}, [gridState.paginationModel]);
```

3. **Set `rowCount`** to the total mock dataset length (not just the current page slice).
4. **Preserve `pageSizeOptions`** from the source (e.g., `[100, 250, 500]`).

Reference: `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 7.4.1 "Server-Side Pagination".

#### Pagination Decision Enforcement (Mandatory)

Honor the user's Phase 0 Pagination choice:

- If user selected **Clone pagination exactly**:
  - Preserve pagination mode (`client`/`server`), `paginationModel`, `onPaginationModelChange`, `rowCount`, `pageSizeOptions`, and footer visibility behavior from source.
- If user selected **Disable pagination in clone**:
  - Remove or disable pagination controls and related state intentionally, and document this as an intentional deviation (not a missed parity item).
- If user selected **Adjust pagination**:
  - Implement user-specified page-size options/mode and keep behavior coherent with mock dataset size.

#### Functional Parity

Implement all source behaviors with the same logic outcomes:

- Click handlers
- Hover and focus behavior
- Loading and disabled transitions
- Open/close modal or drawer interactions
- Selection logic and bulk actions
- Form validation and submit flow

State contracts such as `isLoading`, `isOpen`, `isSelected`, `isDirty`, `hasError` must be behaviorally equivalent.

#### Toolbar, Export Menu & Confirmation Dialog Parity

These three feature areas are **high-frequency gaps** in duplicated pages. Each must be replicated with full behavioral parity using mock handlers.

##### Toolbar Composition

Replicate the source toolbar's complete button/control set. For each control found during the Phase 1 audit:

1. Render the same component type (button, icon button, split button, menu button, checklist button).
2. Preserve label text, icon, tooltip, placement, and ordering.
3. Wire a mock handler that demonstrates the interaction (e.g., opens a menu, toggles a filter, shows a snackbar).
4. Preserve disabled/loading/conditional-visibility logic — if the source disables a button when no rows are selected, the clone must do the same.

If the source uses `CustomToolbar` with props like `showCreateButton`, `showFilterButton`, `showRefreshButton`, or custom `menuButtons`, every prop must be carried over.

Reference: `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.1.

##### Export Menu

If the source has any export or download feature:

1. Render the export trigger (button or menu item) with the same icon and label.
2. Render the dropdown menu with all items (e.g., "Export as CSV", "Print") including their icons.
3. Wire mock handlers that simulate the export flow:
   - Show a loading/progress indicator (snackbar or inline spinner).
   - After a short delay (`setTimeout`), show a success notification.
4. Preserve the menu open/close state (`anchorEl` pattern) and keyboard accessibility.

Do **not** silently omit export because "there is no real API" — the mock must demonstrate the full UI interaction.

Reference: `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.3.

##### Confirmation Dialogs

If the source has destructive or irreversible actions:

1. Render the same `CustomDialog` with matching config (icon, color, title, description, button labels).
2. Support both single-item and bulk variants if the source does (e.g., "Delete 1 ticket" vs. "Delete 5 tickets").
3. Wire the confirm handler to:
   - Remove the item(s) from the mock dataset (or show a success toast).
   - Close the dialog and reset selection state.
4. Wire the cancel handler to close the dialog without side effects.
5. Preserve the `isDeleting` / loading state on the confirm button during the mock operation.

Reference: `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.2.

##### Kanban / Board-View Component Parity

If the source is a Kanban board (drag-and-drop columns with task cards), every sub-component must be carried over with full fidelity:

1. **Column Add** (`column-add.tsx`): Include the "Add Column" affordance at the end of the column row. Wire it to the mock store's `createColumn` action. If the source has this component (even if commented out in the board JSX), the clone must render it as active.
2. **Task Add** (`task-add.tsx`): Include the inline "Add Task" input at the bottom of each column card. Wire it to the mock store's `createTask` action. If the source imports `TaskAdd` in `column-card.tsx`, the clone must do the same.
3. **Task Card indicators**: Replicate every visual indicator on the task card:
   - **Attachment preview** — `CardMedia` thumbnail when `task.attachments.length > 0`.
   - **Label chips** — `Chip` components rendered from `task.labels` array.
   - **Checklist progress** — icon + completed/total count from `task.checklists`.
   - **Comment count** — icon + `task.comments.length`.
   - Compute `hasAttachments`, `hasChecklists`, `hasComments`, `hasLabels` booleans and render each conditionally.
4. **Task Modal**: Full task detail modal with all sections (description, checklists, comments, status, labels).
5. **Column Header**: Rename, clear, and delete actions with their handlers.

Do not silently remove sub-components or indicators just because they add complexity — the board's interaction surface is defined by the sum of its parts.

Reference: `docs/DESIGN_SPECIFICATION_GUIDELINE.md` section 9.5.

#### Component Architecture

- Preserve clean module structure and naming conventions of the project.
- Keep route files thin; place feature UI in section/components folder.
- Break into logical subcomponents only when it reflects the source decomposition.
- Keep props and data flow explicit and typed.

### Phase 3: Verification (Mandatory)

#### Responsive Parity

Verify equivalent behavior at:

- Mobile
- Tablet
- Desktop

Check layout collapse/stack, content truncation, sticky elements, and overflow handling.

#### Interaction & Motion Parity

Verify parity for:

- **Immediate feedback timing**: Source provides visual feedback within 100ms of interaction — clone must match. If source shows skeleton screens for operations >300ms, clone must replicate the same threshold.
- **Hover/pressed states**: Cards with hover lift match source timing and transform values. DataGrid row hover color matches.
- **Animation timing**: Transitions use the same duration and easing as source (`150–300ms`, `ease`/`cubic-bezier`). Exit animations faster than enter if source follows that pattern.
- **Stagger sequences**: If source staggers list/card entrance, clone must replicate the same delay pattern.
- **Disabled states**: Match source opacity and `pointer-events` behavior. Disabled elements must be visually clear and non-interactive.
- **Loading feedback**: Buttons disable during async operations with matching spinner/progress indicators.
- **Behavioral consistency**: All modals/dialogs close via X button, ESC key, AND outside click in the clone, matching source behavior. All drag targets share the same hover/drop feedback. All forms validate consistently (on blur + submit).

#### Accessibility Parity

Ensure parity for:

- ARIA labels/roles
- Keyboard navigation and focus order (must match visual order)
- Focus visibility (2–4px focus rings on interactive elements)
- Semantic HTML landmarks
- Disabled/read-only semantics (read-only ≠ disabled — preserve source distinction)
- Color independence — information conveyed by color must also have icon/text

#### Light/Dark Mode Parity

If the source supports both themes:

- **Text contrast**: Primary text ≥4.5:1, secondary text ≥3:1 in both modes.
- **Borders/dividers**: Verify separators are visible in both themes, not just the one tested first.
- **Semantic tokens**: Clone must use `theme.palette.*` tokens, not hardcoded hex values that work in only one mode.
- **Scrim/overlay opacity**: Modal/drawer scrims must isolate foreground content in both modes.

## Output Contract

When presenting completion, include:

1. **Audit Summary**
   - Visual mapping highlights
   - Functionality index summary
   - Data dependency map summary
   - Utility mapping summary
2. **Implemented Files**
   - All created/updated file paths, including any cloned/adapted `layout.tsx` files
3. **Mock Data Notes**
   - Shape coverage and edge cases represented
4. **Verification Notes**
   - Responsive checks
   - Accessibility checks
5. **Known Gaps (if any)**
   - Explicitly call out any non-cloned behavior and why

## Quality Checklist

Before finalizing, verify all are true:

- [ ] Source fully audited before coding
- [ ] Parent layout padding/margin accounted for (see "Layout Padding & Margin Parity")
- [ ] Source layout chain analyzed and decision recorded per wrapper (reuse vs clone vs inline)
- [ ] Module-specific layout wrappers cloned/adapted in destination when inheritance is lost
- [ ] Visual hierarchy and spacing match source
- [ ] Typography and color usage match source
- [ ] Interactive states match source
- [ ] Data dependencies mapped and represented in mocks
- [ ] Pagination implemented over mock data if source uses server-side pagination (see "Pagination Parity")
- [ ] Toolbar buttons/controls match source composition exactly (see "Toolbar, Export Menu & Confirmation Dialog Parity")
- [ ] Export menu replicated with mock handlers if source has export/download feature
- [ ] Confirmation dialogs replicated for all destructive actions (delete, deactivate, archive) with single/bulk variants
- [ ] Kanban board sub-components fully carried over if source is a board view (column-add, task-add, task-card indicators)
- [ ] Permission matrix replicated with correct toggle cells (28x28 IconButton, allow/deny colors), data scope chip, and add-roles drawer if source has access control
- [ ] Field visibility matrix replicated with tri-state cells (edit/readOnly/hidden icons), status dot column headers, and role selector if source has field visibility controls
- [ ] Chip-based section navigation replicated with correct chip styling (36px height, 20px radius, uppercase, filled/outlined states) if source uses chip sub-tabs
- [ ] Section-based form builder replicated with drag handles, collapse toggles, field type icon mapping, and custom field drawer if source has a field bank UI
- [ ] Workflow status management replicated with color picker palette (9 colors), category accordions, and duration tracking if source has status configuration
- [ ] Workflow transition matrix replicated with checkbox grid, diagonal-disabled cells, and matrix/diagram toggle if source has transition configuration
- [ ] Existing utilities reused where appropriate
- [ ] No real server integration in clone path
- [ ] Loading/error/empty states implemented
- [ ] Mobile/tablet/desktop parity verified
- [ ] ARIA and keyboard behavior verified (focus order matches visual order, focus rings visible)
- [ ] Interaction and motion parity verified (hover states, animation timing, stagger sequences, disabled states)
- [ ] Light/dark mode parity verified (text contrast, border visibility, semantic tokens used, no hardcoded hex)
- [ ] Design character preserved — clone "feels" like the source, not just matches individual tokens
- [ ] Architecture aligns with project conventions

## Guardrails

- Do not simplify behavior just to reduce code size.
- Do not replace precise source behavior with approximations when exact behavior is feasible.
- Do not introduce unrelated refactors while cloning.
- If source behavior is unclear, infer from neighboring components and note assumptions explicitly.
