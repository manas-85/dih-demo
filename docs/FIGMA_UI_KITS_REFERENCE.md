# Figma UI Kits Reference

This document is the operational reference for skills that generate Figma designs from natural language.
It combines current kit metadata, design philosophy, and execution rules so skills can run consistently.

## Canonical Sources

- V2.0: https://www.figma.com/design/31O15rGoBj4FZwmdk2v0Hk/Augment-UI-Kit-V2.0?m=auto&t=abGGq9h119LjPFdF-6
- V1: https://www.figma.com/design/sGPL7tfjVba8hg34SLba6g/Augment-UI-Kit-V1?m=auto&t=abGGq9h119LjPFdF-6
- Codebase style authority: `docs/DESIGN_SPECIFICATION_GUIDELINE.md`

## Shared Design Philosophy

- System-first: build with reusable kit components before custom drawing.
- Auto-layout-first: every frame should define axis, gap, padding, alignment, and resize behavior.
- Token-first: consume semantic tokens for color/type/spacing/radius/elevation before local overrides.
- Hierarchy-first: each screen has one dominant intent (primary CTA + clear information priority).
- Responsiveness as a design-time decision: define desktop/mobile behavior in blueprint output.
- Accessibility baseline: preserve contrast, focus behavior, readable type scale, and target size.

## Skill Runtime Gates (Mandatory)

A skill using this file must ask and confirm both gates before blueprint generation:

1. **Kit Gate**
   - `V2.0`
   - `V1`
   - `Mixed` (user must map which sections/components belong to each kit)

2. **Destination Gate**
   - `Use current selected UI Kit file`
   - `Create in a new Figma file`
   - `Use an existing target file link` (required URL)

If either gate is unresolved, stop and ask follow-up questions.

## Metadata Snapshot (Live-Refreshed)

Data below was refreshed through Figma MCP library search and filtered to Augment kit libraries.

### Augment UI Kit V2.0

- `fileKey`: `31O15rGoBj4FZwmdk2v0Hk`
- `libraryName`: `Augment UI Kit V2.0`
- `libraryKey`: `lk-8436372278fa6cd423dbaedad925c43d2c418639ee5cd24cc09bc1cfd66d567587661fe59495e91229dc01a8e2b31536e7d2ea642bd63d9847fc61d0a9edde64`
- Status: active/current system
- Observed library updates: 2026-04-10 (component updates)

#### Confirmed Component Families (sampled)

- Buttons: `Buttons/Button`, `Buttons/Button utility`, `Buttons/Button destructive`, `Buttons/Button close X`, `Buttons/Button loading icon`, `Button group`
- Inputs: `Input field`, `Textarea input field`, `Verification code input field`
- Data display: `Table`, `Table cell`, `Table header cell`, `Table cell lead action`
- Navigation/layout: `Horizontal tabs`, `Vertical tabs`, `Pagination`, `Section header`, `Section footer`, `Content divider`
- Overlay/menu: `Modal`, `Dropdown menu`, `Slide out menu`, `Tooltip`
- Selection: `Radio group`, `Radio group item`

#### Confirmed Styles/Tokens Signals (sampled)

- Focus ring effect styles:
  - `Focus rings/focus-ring-error`
  - `Focus rings/focus-ring-shadow-xs`
  - `Focus rings/focus-ring-shadow-sm`
  - `Focus rings/focus-ring-error-shadow-xs`
- Surface/depth styles:
  - `Shadows/shadow-xs-skeuomorphic`
  - `Gradient/skeuemorphic-gradient-border`
- Grid style:
  - `Grid tablet`

#### Practical Meaning For Skills

- V2 has richer semantic naming and broader component coverage for app-screen generation.
- Focus-ring and skeuomorphic style artifacts exist and should be preserved unless user requests flat styling.
- Prefer V2 component names exactly as listed when mapping blueprint layers.

### Augment UI Kit V1

- `fileKey`: `sGPL7tfjVba8hg34SLba6g`
- `libraryName`: `Augment UI Kit V1`
- `libraryKey`: `lk-3bc0f55a7ed5017a2c4dba9c23de0a1006ad344e1fc9e030451c9c074a350888bcce0088f80ca3cd9294ead367d5278a6b42322b7311c2f36fdbb89b84d0e0a2`
- Status: legacy/earlier system
- Observed library updates: 2026-04-10 (component updates)

#### Confirmed Component Families (sampled)

- Buttons: `Button`, `Icon button`, `icon button`
- Inputs: `text field`
- Other observed components: `store-tile-mobile`

#### Practical Meaning For Skills

- V1 has narrower surfaced coverage in search for modern app-shell patterns.
- Use exact V1 names when user explicitly selects V1.
- If required primitives are missing in discovery, ask user whether to continue with mixed mapping.

## Search Hygiene For Reliable Metadata

Figma search returns results from external/community libraries unless filtered.
When extracting metadata:

- keep only results where `libraryName` equals `Augment UI Kit V2.0` or `Augment UI Kit V1`,
- ignore null/unknown libraries unless user explicitly asks for them,
- log ambiguous or missing findings in an assumption section.

## Shared Metadata Schema (for future refreshes)

| Section | Required Data |
|---|---|
| File Metadata | `fileKey`, `libraryName`, `libraryKey`, update timestamp |
| Component Inventory | exact component names grouped by family |
| Variant Matrix | variant props and allowed values for high-use components |
| Token/Style Inventory | semantic colors, typography, spacing, radius, elevation, focus |
| Layout Rules | responsive grid hints and common shell patterns |
| Interaction States | default, hover, active, focus, disabled, loading, error |
| Gaps/Unknowns | missing coverage, ambiguous component naming, migration notes |

## Figma MCP Refresh Workflow (Corrected)

1. Confirm target kit(s) and destination gate choices.
2. Run `search_design_system` with targeted terms (`Button`, `Input`, `Table`, `Modal`, `Tabs`, `Tooltip`, `token`, `focus`, `shadow`).
3. Filter results to Augment kit `libraryName` values only.
4. If you have a valid node id from a Figma URL, use:
   - `get_design_context` for deep component/structure understanding,
   - `get_metadata` for structural overviews.
5. Do not assume `0:1` as a fallback node id; request a valid node id when needed.
6. Update this file with normalized summaries, not raw MCP payload dumps.

## Output Contract For Skills Using This Reference

Skills should produce:

- a layer hierarchy map,
- exact component mapping with variants,
- auto-layout table (axis, gap, padding, alignment, sizing),
- assumption log (missing metadata/tokens/components),
- optional JSON payload only when requested.

## Current Gaps To Track

- Full page inventory for each kit still requires explicit page/node traversal.
- Variant prop matrices are only partially sampled from library search and should be expanded via `get_design_context`.
- Token collection names for Augment-specific variables need deeper node-level extraction.

