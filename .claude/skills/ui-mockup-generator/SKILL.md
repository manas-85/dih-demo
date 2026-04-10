---
name: ui-mockup-generator
description:
  Generate at least 3 distinct UI mockup iterations from natural-language requests using existing MUI components, custom components, theme conventions, module
  layering in this repository, and human-centric UX principles. Use when users ask for UI mockups, layout concepts, design directions, wireframe-like component
  structures, or quick prototype variants.
---

# UI Mockup Generator

Generate fast, design-system-aligned mockups for feature requests while exploring multiple interaction patterns.

## Inputs

User provides a natural language UI request, for example:

- "I need a multi-step wizard form for onboarding users."
- "Design a dashboard page for role-permission management."
- "Create an approval panel with filters and a DataGrid."

## Required Behavior

For every request:

1. Produce **at least 3 distinct iterations**.
2. Ensure each iteration differs in **layout, structure, or interaction pattern** (not color-only changes).
3. Base outputs on:
   - MUI components and MUI X patterns used in this repo
   - Existing custom components under `src/custom-components/**`
   - Existing theme/tokens from `src/theme/**`
   - Layering rules from `docs/FOLDER_BLUEPRINT.md`
4. For each iteration include:
   - Mockup representation (component tree or TSX-style skeleton)
   - Design rationale in **under 100 words**
5. Ensure each design is **modern and practical** for production-oriented enterprise UI.
6. Explicitly apply **human-centric UI/UX principles** in all iterations.
7. **Generate real mockup files in the codebase** for the proposed iterations (not chat-only suggestions).
8. Create or update a **local preview route** so the user can view all iterations in-browser.
9. End with a **comparison section** listing pros and cons of each approach.

## Mandatory File Generation

When this skill is used, always generate files for the mockups:

- Create section components under `src/sections/dashboard/<feature>/`.
- Create a showcase container component that renders all iterations.
- Create a thin route page under `src/app/dashboard/ui-mockups/<feature>/page.tsx`.

Minimum expected artifacts:

1. `src/sections/dashboard/<feature>/<feature>-iteration-1.tsx`
2. `src/sections/dashboard/<feature>/<feature>-iteration-2.tsx`
3. `src/sections/dashboard/<feature>/<feature>-iteration-3.tsx`
4. `src/sections/dashboard/<feature>/<feature>-mockups-showcase.tsx`
5. `src/app/dashboard/ui-mockups/<feature>/page.tsx`

If similarly named files already exist, update them safely instead of duplicating.

## Human-Centric UX Principles (Mandatory)

Apply these principles in every iteration:

- Clarity first: reduce cognitive load with clear hierarchy, concise labels, and progressive disclosure.
- User control: provide back/edit affordances, non-destructive defaults, and visible system status.
- Accessibility by default: keyboard flow, readable contrast, clear focus states, and descriptive helper/error text.
- Error prevention and recovery: inline validation, constraints, contextual guidance, and actionable error feedback.
- Efficiency for frequent users: sensible defaults, quick actions, and reduced input friction.
- Responsive realism: layouts should adapt well across desktop/tablet and keep critical actions reachable.

## Repository-Aware Constraints

Follow these architecture expectations in mockups:

- Route pages should stay thin and orchestration-only (`src/app/**/page.tsx`).
- Main UI should live in `src/sections/**`.
- Server-state interactions should be represented as hooks in `src/lib/hooks/**`.
- API concerns should be represented in `src/lib/api/**`.
- Keep naming in kebab-case for file suggestions.

Do not invent a parallel architecture that conflicts with `docs/FOLDER_BLUEPRINT.md`.

## Iteration Strategy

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

## Output Format (Always)

Use this exact structure:

````markdown
## Request Understanding

<1-2 sentences>

## Iteration 1 - <name>

### Mockup

```tsx
// component structure / skeleton
```
````

### Rationale

<under 100 words>

## Iteration 2 - <name>

### Mockup

```tsx
// component structure / skeleton
```

### Rationale

<under 100 words>

## Iteration 3 - <name>

### Mockup

```tsx
// component structure / skeleton
```

### Rationale

<under 100 words>

## Comparison (Pros/Cons)

| Iteration   | Pros | Cons | Best For |
| ----------- | ---- | ---- | -------- |
| Iteration 1 | ...  | ...  | ...      |
| Iteration 2 | ...  | ...  | ...      |
| Iteration 3 | ...  | ...  | ...      |

## Generated Files
- `src/sections/dashboard/<feature>/...`
- `src/app/dashboard/ui-mockups/<feature>/page.tsx`

## Local Preview URL
- `http://localhost:3000/dashboard/ui-mockups/<feature>`

```

## Mockup Quality Checklist

Before finalizing, verify:

- [ ] At least 3 iterations are present.
- [ ] Variations are substantial, not cosmetic.
- [ ] MUI-first component choices are clear.
- [ ] Custom component reuse opportunities are explicit where relevant.
- [ ] Structure respects `app -> sections -> hooks -> api -> types`.
- [ ] Each rationale is below 100 words.
- [ ] Modern and practical UX patterns are used in every iteration.
- [ ] Human-centric principles (clarity, control, accessibility, recovery, efficiency) are visible in each concept.
- [ ] A final comparison table includes pros/cons.
- [ ] Mockup files were actually created in the repository.
- [ ] A local preview route exists and is shared with the user.

## Recommended Building Blocks

Prefer these building blocks when relevant:

- Layout: `Box`, `Stack`, `Grid`, `Card`, `Paper`, `Container`
- Form: `TextField`, `Select`, `Autocomplete`, `FormControl`, `FormHelperText`
- Wizard patterns: `Stepper`, `Step`, `StepLabel`, `Tabs`, `Timeline`
- Data-heavy screens: `DataGridPremium` plus existing custom DataGrid wrappers
- Feedback: `Alert`, `Snackbar`, `Dialog`, loading/skeleton states

## Example (Compressed)

User request: "I need a wizard with a multi-step form for onboarding users."

- Iteration 1: Linear `Stepper` with strict step validation and final review step.
- Iteration 2: Left-side step navigation + right-side editable form panel with draft autosave.
- Iteration 3: Tabbed sections with completion badges and persistent summary drawer.

Each iteration should provide TSX-style structure plus a short rationale and then a pros/cons comparison.
```
