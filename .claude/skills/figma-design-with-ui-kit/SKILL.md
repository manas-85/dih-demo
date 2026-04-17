---
name: figma-design-with-ui-kit
description: Create Figma design blueprints from natural-language requests by using a user-selected Augment UI kit, explicit destination targeting, and token/component-safe construction rules.
---

# Figma Design With UI Kit

Generate implementation-ready Figma construction blueprints from user requests while staying aligned with selected Augment UI kits.

## Mandatory First Read

Before producing any blueprint, read:

- `docs/FIGMA_UI_KITS_REFERENCE.md`
- `docs/DESIGN_SPECIFICATION_GUIDELINE.md`

Treat these as the canonical knowledge base for philosophy, metadata schema, and system constraints.

## Setup Gates (Strict)

No blueprint is allowed until both gates are confirmed.

### Gate A: UI Kit Selection

Ask the user to choose one:

1. `V2.0`
2. `V1`
3. `Mixed`

If `Mixed`:

- ask the user to map sections/components to each kit,
- do not infer mapping without confirmation.

### Gate B: Destination Selection

Ask the user to choose one:

1. `Use current selected UI Kit file` (create a new page/frame in that same file)
2. `Create in a new Figma file`
3. `Use an existing target file link` (user must provide URL)

If option 3 is selected and link is missing, stop and request the link.

## Input Contract

Collect these inputs before generation:

- Selected Kit
- Destination Option
- Target File Link (required only for destination option 3)
- View Name
- Platform (`Desktop`, `Tablet`, `Mobile`)
- Purpose
- Key Sections
- Primary CTA
- Data Density (`Low`, `Medium`, `High`)
- Tone
- Special Constraints

## Blueprint Generation Rules

### 1. Component Mapping

For each layer:

- reference exact component name from the selected kit,
- specify full variant/property configuration,
- include content bindings (text, icons, helper content, badges, etc.).

Format:

`<LayerName> -> <Library/ComponentName> | Variant: key=value, key=value | Content: ...`

### 2. Auto Layout Contract

For every frame/group define:

- direction,
- gap token,
- padding tokens (top/right/bottom/left),
- alignment,
- sizing (`Hug`, `Fill`, `Fixed`),
- child resize behavior.

### 3. Token-Safe Styling

- Prefer semantic tokens.
- Do not emit raw hex or arbitrary style values if tokenized equivalents exist.
- If a required token is missing, mark `TOKEN_MISSING` in assumptions.

### 4. Responsive Behavior

When responsive output is requested:

- specify desktop/tablet/mobile structural behavior,
- include grid/container changes and variant swaps.

## Output Format (Always)

### 1) Structure Map

Nested hierarchy mirroring Figma layer panel order.

### 2) Component Spec Table

Columns:

- Layer Path
- Component Name
- Variant Config
- Token Usage
- Content Bindings
- Notes

### 3) Auto Layout Table

Columns:

- Frame Path
- Direction
- Gap Token
- Padding Tokens
- Alignment
- Child Sizing Rules

### 4) Assumption Log

List:

- missing metadata,
- missing tokens/components,
- unresolved ambiguities,
- user confirmations still needed.

### 5) Build Sequence

Ordered steps to construct the screen in Figma.

### 6) Optional JSON

Only when requested:

- Figma-oriented node schema or Builder-compatible payload.

## Figma MCP Metadata Refresh Workflow

Use this when metadata in `docs/FIGMA_UI_KITS_REFERENCE.md` needs updates:

1. confirm target kit with the user,
2. inspect structure via `get_metadata`,
3. inspect key components/pages via `get_design_context`,
4. update docs reference file using normalized summaries (not raw dumps),
5. record unknowns explicitly.

## Quality Gates

Before final response, verify:

- kit selection confirmed,
- destination selection confirmed,
- component names are tied to selected kit context,
- variant declarations are complete,
- major frames have explicit auto layout instructions,
- assumptions are listed instead of guessed.

## Response Starter

Use this opening after reading inputs:

"Kit and destination confirmed. I am ready to produce the Figma Construction Blueprint for `<View Name>`."

