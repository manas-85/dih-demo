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

## Workflow

Follow these phases in order.

### Phase 1: Deep Audit and Indexing (Mandatory Before Coding)

#### 1) Visual Mapping

Audit the source and map all visual details:

- Layout model: Flex, Grid, absolute, sticky, responsive containers
- Spacing: margin, padding, gap, section rhythm
- Typography: variants, sizes, weights, line-heights, letter-spacing
- Colors: background, text, border, icon, hover, active, disabled, semantic states
- Shape and elevation: border radius, shadows, borders, dividers
- Motion: transitions, animations, timing, easing

#### 2) Functionality Index

List every interactive element and behavior:

- Buttons, links, icon buttons
- Inputs/select/autocomplete/date pickers
- Filters, tabs, pagination, sorting, search
- Drawers, dialogs, tooltips, menus, popovers
- Hover/focus/active/disabled/loading states
- Keyboard interactions and shortcuts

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

#### Functional Parity

Implement all source behaviors with the same logic outcomes:

- Click handlers
- Hover and focus behavior
- Loading and disabled transitions
- Open/close modal or drawer interactions
- Selection logic and bulk actions
- Form validation and submit flow

State contracts such as `isLoading`, `isOpen`, `isSelected`, `isDirty`, `hasError` must be behaviorally equivalent.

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

#### Accessibility Parity

Ensure parity for:

- ARIA labels/roles
- Keyboard navigation and focus order
- Focus visibility
- Semantic HTML landmarks
- Disabled/read-only semantics

## Output Contract

When presenting completion, include:

1. **Audit Summary**
   - Visual mapping highlights
   - Functionality index summary
   - Data dependency map summary
   - Utility mapping summary
2. **Implemented Files**
   - All created/updated file paths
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
- [ ] Visual hierarchy and spacing match source
- [ ] Typography and color usage match source
- [ ] Interactive states match source
- [ ] Data dependencies mapped and represented in mocks
- [ ] Existing utilities reused where appropriate
- [ ] No real server integration in clone path
- [ ] Loading/error/empty states implemented
- [ ] Mobile/tablet/desktop parity verified
- [ ] ARIA and keyboard behavior verified
- [ ] Architecture aligns with project conventions

## Guardrails

- Do not simplify behavior just to reduce code size.
- Do not replace precise source behavior with approximations when exact behavior is feasible.
- Do not introduce unrelated refactors while cloning.
- If source behavior is unclear, infer from neighboring components and note assumptions explicitly.
