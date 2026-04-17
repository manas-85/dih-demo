# Augment UI Kits Comparison Guide (V2.0 vs V1)

This document compares the two Augment Figma UI kits and maps them to the current Augment-UI codebase.

## Source Files

- V2.0: [Augment-UI-Kit-V2.0](https://www.figma.com/design/31O15rGoBj4FZwmdk2v0Hk/Augment-UI-Kit-V2.0?m=auto&t=jDWH2ogce3cH0x7K-6)
- V1: [Augment-UI-Kit-V1](https://www.figma.com/design/sGPL7tfjVba8hg34SLba6g/Augment-UI-Kit-V1?m=auto&t=jDWH2ogce3cH0x7K-6)
- Internal alignment reference: `docs/FIGMA_UI_KITS_REFERENCE.md`
- Codebase design authority: `docs/DESIGN_SPECIFICATION_GUIDELINE.md`

---

## 1) Similarities

- Both kits target Augment product UX patterns and are suitable for dashboard-style interfaces.
- Both provide button and input primitives that map naturally to MUI components used in this repo.
- Both follow componentized design-system thinking (variants, reusable sets, not one-off drawing).
- Both can support the existing brand palette direction (Dogwood Rose / Claret / Byzantium family used in codebase themes).

---

## 2) Key Differences

## 2.1 Maturity and Scope

- **V2.0 is broader and more systemized**:
  - richer component families (Buttons/Button, Button utility, Button destructive, Modal, Table cell, Section header, Input field, Textarea input field, Verification code input field).
  - stronger semantic naming and grouped component sets.
- **V1 is narrower / legacy**:
  - simpler primitives found (Button, text field, icon button style patterns).
  - lower surfaced coverage for modern app-shell patterns and advanced interaction components.

## 2.2 Design Language

- **V2.0 includes modern interaction styling artifacts**, including focus-ring effect styles and optional skeuomorphic variants.
- **V1 appears flatter and older in naming/system depth**, useful when matching legacy screens but less ideal for new feature design.

## 2.3 Naming and Mapping Quality

- **V2.0 naming is easier for design-to-code mapping** (`Buttons/Button`, `Input field`, `Modal`, `Table cell`).
- **V1 naming is less granular** (for example, generic `Button`, `text field`) which may require more interpretation during implementation.

## 2.4 Future-Proofing

- **V2.0 is the safer default for new work** (active/current system posture in internal references).
- **V1 is better treated as migration compatibility source**, not the primary source for new pages.

---

## 3) Which Kit Is Closer to Current Codebase?

## Recommendation: **V2.0 is clearly closer**.

Why:

- Current repo design docs define a mature token/state/component system (`docs/DESIGN_SPECIFICATION_GUIDELINE.md`) consistent with V2.0-level structure.
- The codebase uses a wide set of MUI patterns (Cards, Tabs, Modals, DataGrid workflows, semantic states), which aligns better with V2.0 breadth.
- Recent UI mockups (e.g. `src/sections/dashboard/ai-ticket-wizard-journey/ai-ticket-wizard-journey-mockup.tsx`) use modern layered styling, semantic status usage, and richer interaction patterns that are conceptually closer to V2.0 than V1.

---

## 4) Usage Guidelines (Practical Rules)

## 4.1 Default Kit Selection

- Use **V2.0 by default** for all new pages, modules, or redesign work.
- Use **V1 only** when:
  - maintaining an existing screen explicitly built against V1,
  - preserving legacy visual parity is required,
  - a migration slice is planned and documented.

## 4.2 Design-to-Code Mapping Rules

- Map Figma components to existing MUI-first code patterns before creating new custom components.
- Prefer existing codebase standards from `docs/DESIGN_SPECIFICATION_GUIDELINE.md` for:
  - spacing (8px base grid),
  - typography (Inter scale),
  - shape and elevation tokens,
  - semantic states (success/warning/error/info),
  - DataGrid and toolbar patterns.
- Keep naming parity when possible:
  - V2 `Input field` -> MUI `TextField` (default project variant patterns),
  - V2 `Buttons/Button` -> MUI `Button` with theme variant/size mapping,
  - V2 table primitives -> existing DataGrid/table style presets in codebase.

## 4.3 Visual Style Decisions

- If V2 component style offers skeuomorphic + flat variants, default to the style that best matches the target page's existing visual language in this repo.
- Avoid introducing one-off visual tokens from Figma if equivalent tokens already exist in the codebase theme.

## 4.4 Mixed-Kit Work (When Unavoidable)

- For mixed screens, lock this precedence:
  1. existing production code style,
  2. V2.0 component system,
  3. V1 fallback for missing legacy-only elements.
- In PR/implementation notes, explicitly log which sections are V1-derived and why.

---

## 5) Adoption Strategy for This Repository

## 5.1 Immediate

- Treat V2.0 as the canonical design source for new UI mockups and implementation tickets.
- Keep V1 as reference-only for backward compatibility tasks.

## 5.2 Migration

- During edits to legacy V1-like pages, migrate touched areas toward V2-style semantics incrementally:
  - normalize naming,
  - align component states,
  - align spacing/typography to project standards.

## 5.3 QA Checklist (Design Review + Code Review)

- Component selected from V2.0 first.
- Mapped to existing MUI/custom component in repository.
- No new ad-hoc spacing/color/type values unless justified.
- States covered: default, hover, focus, disabled, loading, error where relevant.
- Dark/light behavior verified if screen supports both.

---

## 6) Current Implementation Inventory (Codebase-Aware)

The matrix below reflects current implementation status in this repository, mapped to discovered V2/V1 kit component families.

Legend:
- **Implemented**: reusable or repeated production usage exists.
- **Partial**: present via base MUI usage or page-level implementation, but not yet a fully standardized design-system component.
- **Missing**: no clear standardized implementation found yet.

| Kit | Figma Component Family | Status in Codebase | Evidence in Repo | What still needed |
|---|---|---|---|---|
| V2.0 | `Buttons/Button` | Implemented | Broad MUI `Button` usage + theme/button conventions in `docs/DESIGN_SPECIFICATION_GUIDELINE.md` | Build an explicit V2 variant map (primary/secondary/size/state parity) in one shared component spec file. |
| V2.0 | `Buttons/Button destructive` | Partial | Destructive actions exist (delete/confirm flows) in toolbar/dialog patterns, but no single named destructive button primitive | Create a dedicated destructive button variant/token contract (including hover/focus/loading). |
| V2.0 | `Buttons/Button loading icon` | Partial | `LoadingButton` usage exists in auth flow (`src/app/auth/verify/otp.tsx`) | Standardize loading button usage into shared wrapper for consistent icon/spacing/text behavior. |
| V2.0 | `Input field` | Implemented | Widespread `TextField` usage, default form conventions in design guideline | Add formal mapping doc for V2 input variants (default/error/disabled/help text) to reduce per-page drift. |
| V2.0 | `Textarea input field` | Implemented | Multiline text fields used across dashboard/forms and mockups | Add shared textarea props preset (rows, character support, validation messaging). |
| V2.0 | `Verification code input field` | Partial | OTP/verification pattern implemented in `src/app/auth/verify/otp.tsx` | Extract to reusable verification-code component if reused outside auth. |
| V2.0 | `Modal` | Implemented | Reusable `CustomDialog` in `src/custom-components/custom-dialog/custom-dialog.tsx` | Align modal variants/states to V2 naming and create usage examples per variant. |
| V2.0 | `Slide out menu` | Implemented | Reusable `CustomDrawer` in `src/custom-components/custom-drawer/custom-drawer.tsx` | Add standardized drawer presets (width/type/state) to improve consistency. |
| V2.0 | `Dropdown menu` | Implemented | Reusable dropdown primitives in `src/components/dropdown/dropdown-menu.tsx` + toolbar/custom menu usage | Consolidate menu density/item/state rules into a single checklist. |
| V2.0 | `Horizontal tabs` / `Vertical tabs` | Implemented | Multiple tab layouts, e.g. `src/layouts/users/tab-layout.tsx` and many dashboard routes | Document approved tab patterns (scrollable/segmented/route-driven) in one spec. |
| V2.0 | `Pagination` | Implemented | Extensive `Pagination`/`TablePagination` usage across dashboard list pages | Ensure all list modules use the same pagination UX and page-size defaults. |
| V2.0 | `Table` / `Table cell` / `Table header cell` | Implemented | Strong DataGridPremium adoption across modules + shared toolbar (`src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar.tsx`) | Complete explicit mapping of V2 table semantics to DataGrid cell/header/action presets. |
| V2.0 | `Radio group` | Implemented | Repeated `RadioGroup` usage across forms/settings flows | Add a shared radio-group wrapper for label/help/error consistency. |
| V2.0 | `Section header` / `Section footer` | Partial | Header patterns are repeated but mostly page-defined, not always a shared primitive | Introduce a reusable section header/footer component with standardized spacing/actions. |
| V2.0 | `Tooltip` | Implemented | Repeated `Tooltip` usage including `CustomDrawer` and toolbar actions | Add consistent tooltip content/placement guidelines for icon-only actions. |
| V2.0 | focus-ring/shadow style signals | Partial | Focus/hover behaviors exist but not centrally expressed as V2-named tokens | Introduce explicit focus-ring token mapping in theme layer for parity with V2 styles. |
| V1 | `Button` | Implemented | Fully covered by current MUI button usage and theming | No new work required unless preserving specific legacy V1 visuals. |
| V1 | `text field` | Implemented | Fully covered by existing form/input system | No major gap; keep only for legacy parity checks. |
| V1 | `icon button` patterns | Implemented | Widespread icon button usage in toolbars/menus/cards | No major gap; map to V2 utility-button semantics over time. |
| V1 | legacy mobile/store tile style families | Missing/Unknown | No canonical V1-specific reusable module identified | Implement only if a legacy screen migration explicitly needs these patterns. |

## 7) What Else Should Be Implemented Next (Priority)

1. **Create a formal V2 component mapping layer doc**  
   Add a compact mapping file (Figma component -> repo component -> owner path -> status) to keep design/dev parity trackable.

2. **Standardize partial components into shared primitives**  
   Highest ROI: destructive button, loading button, verification code input, section header/footer.

3. **Add focus-ring token parity**  
   Convert V2 focus ring style intent into explicit theme tokens or shared `sx` utilities to reduce one-off focus styling.

4. **DataGrid semantic parity pass**  
   Map V2 table primitives (`cell`, `header`, `lead action`) directly to common DataGrid presets and action-cell wrappers.

5. **Legacy V1 containment**  
   Keep V1 usage as exception-based; require explicit note when teams intentionally choose V1 patterns.

---

## 8) Notes and Constraints

- The provided links do not include explicit `node-id` values, so full page-node traversal was limited.
- Comparison is based on:
  - Figma design-system asset discovery (component/style inventory signals),
  - internal kit reference documentation,
  - codebase design/system patterns.
- If deeper page-level comparison is needed next, provide URLs with `node-id` for exact screen-by-screen diffs.

