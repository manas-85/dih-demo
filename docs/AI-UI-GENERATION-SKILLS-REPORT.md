# AI-Powered UI Generation Skills System
### Technical Report | Augment UI Platform
**Author:** Muhammad Zulkifel (shahzaib@getfieldforce.com)
**Date:** April 16, 2026
**Branch:** `dev`

---

## 1. Executive Summary

A system of **three AI skills** and a **comprehensive design guideline** has been built to enable **non-developers** to generate production-quality UI mockups from plain English descriptions. The system enforces full compliance with the Augment design system, reuses the existing 19+ custom component library, and outputs real, runnable code — not wireframes or screenshots.

**Key outcome:** What previously required a frontend developer and 2-4 hours of work per screen can now be generated in minutes by anyone who can describe what they need.

---

## 2. What Was Built

### 2.1 Three Complementary Skills

| # | Skill | Purpose | Lines of Spec |
|---|-------|---------|---------------|
| 1 | **UI Mockup Generator** | Fast prototyping from natural language | 394 |
| 2 | **UI Architect** | Smart mode-detection: create / enhance / modernize | 1,037 |
| 3 | **Duplicate Page/Component** | High-fidelity page/component cloning | 306 |

**Total skill specification:** 1,737 lines of detailed, structured instructions.

### 2.2 Design Specification Guideline

A **1,440-line** design system reference document covering 18 sections:

| Section | Coverage |
|---------|----------|
| Color System | Brand palette, neutrals, semantic colors, alpha variants, surface colors |
| Typography | Font stack, type scale (h1-overline), weights, dynamic sizing |
| Spacing & Shape | 8px base grid, border radii (Buttons 12px, Cards 20px, Inputs 8px) |
| Breakpoints | xs/sm/md/lg/xl with sidebar behavior rules |
| Component Specs | Exact values for Buttons, Inputs, Cards, DataGrid, Menus, Tabs, Dialogs, Drawers, Toasts |
| Data Patterns | Toolbar, Confirmation Dialogs, Export, Bulk Actions, Kanban, Widget Filters |
| Custom Components | 19 documented components with props, usage, and paths |
| Accessibility | WCAG AA minimum, 44px touch targets, keyboard navigation |
| State Management | Zustand patterns, grid state hooks, dialog state hooks |

---

## 3. How the Skills Work Together

```
User describes what they want (plain English)
         |
         v
  +-----------------+     +------------------+     +-------------------------+
  | UI Mockup       |     | UI Architect     |     | Duplicate Page/         |
  | Generator       |     |                  |     | Component               |
  | "Build me a     |     | Auto-detects:    |     | "Clone the tickets      |
  |  procurement    |     | - Create (blank) |     |  page for vendors"      |
  |  workflow page" |     | - Enhance (add)  |     |                         |
  |                 |     | - Modernize      |     | 3-phase process:        |
  | Generates 1     |     |                  |     | 1. Deep audit           |
  | deep mockup     |     | Generates up to  |     | 2. Implementation       |
  | (default)       |     | 3 style variants |     | 3. Verification         |
  +-----------------+     +------------------+     +-------------------------+
         |                        |                          |
         +------------------------+--------------------------+
                                  |
                                  v
                   +----------------------------+
                   | Design Specification       |
                   | Guideline (1,440 lines)    |
                   |                            |
                   | Enforced via:              |
                   | - Component Reuse Gate     |
                   | - Spec Verification Check  |
                   +----------------------------+
                                  |
                                  v
                   +----------------------------+
                   | Output:                    |
                   | - Full production TSX      |
                   | - Route page (previewable) |
                   | - Mock data (realistic)    |
                   | - Responsive + Dark mode   |
                   | - Accessible (WCAG AA)     |
                   +----------------------------+
```

### 3.1 Quality Enforcement Mechanisms

Two mandatory gates ensure every generated output meets the design standard:

**Component Reuse Gate** — Before writing any code, the AI checks a lookup table of 12+ existing custom components. If a matching component exists in the codebase (e.g., `SeverityPill` for status badges, `CustomDrawer` for side panels), it **must** use it instead of building a new one.

**Spec Verification Checkpoint** — Before writing any `sx` style prop, the AI looks up the exact design token value in the guideline document. No coding from memory — every border radius, padding, font size, and color is cross-referenced.

---

## 4. Results Produced So Far

### 4.1 Generated Mockups

| # | Mockup | Description | Complexity |
|---|--------|-------------|------------|
| 1 | AI Ticket Wizard Journey | Multi-step wizard with AI chat integration | 1,051 lines |
| 2 | Field Visibility Rules | Dynamic rules engine with permission controls | 1,540 lines |
| 3 | Procurement Engine | End-to-end procurement workflow | 1,337 lines |
| 4 | Section Edit Control | Section editing architecture | 1,021 lines |
| 5 | Telecom Site Deployment | Enterprise deployment workflow | 1,091 lines |
| 6 | Vendor Comparison | Comparison table with advanced filtering | 1,020 lines |
| 7 | Duplicate Board View | Full Kanban board (17 supporting files) | Multi-file |
| 8 | Duplicate User List | User management grid | Multi-file |
| 9 | Ticket Listing | Complex ticket grid view | 188KB |

### 4.2 Output Metrics

| Metric | Value |
|--------|-------|
| Routable mockup pages | **10** |
| Production TSX files generated | **29** |
| Total lines of generated code | **6,060+** |
| Total artifact size | **414 KB** |
| Average lines per mockup | **1,000+** |
| Git commits for skill system | **15+** |

### 4.3 Interactive Gallery

A **Mockups Gallery** page exists at `/dashboard/ui-mockups` providing:
- Card grid of all 9 mockups with visual preview
- Direct navigation to each mockup
- Documentation and configuration file listings
- All mockups are **live-previewable** on `localhost:3000`

---

## 5. Skill-by-Skill Breakdown

### 5.1 UI Mockup Generator

**Input:** `"Build me a procurement workflow page"`
**Output:** Full TSX file + Next.js route page, previewable in browser

- Generates **1 deeply-researched mockup** by default (not 3 shallow ones)
- Multiple variations only when explicitly requested
- Each variation differs in layout/structure/interaction pattern — not just colors
- Covers all interaction states: default, hover, disabled, loading, error, empty
- Realistic mock data (no Lorem Ipsum), stress-tests edge cases

### 5.2 UI Architect

**Input:** `"Modernize the tickets page"` or `"Build a new analytics dashboard"`
**Output:** Design plan + full TSX in up to 3 style variations (Minimalist / Functional / Expressive)

- **Auto-detects mode** based on context:
  - Mode A: Create from scratch (blank/new page)
  - Mode B: Gap analysis & enhance (existing page + new features)
  - Mode C: Audit & modernize (existing page + redesign request)
- Scores against 5 modern UI pillars: Visual Hierarchy, Depth & Elevation, Component Modernization, Color Theory, Motion
- Presents a design plan for alignment before implementing

### 5.3 Duplicate Page/Component

**Input:** `"Clone the projects listing page for a new vendors module"`
**Output:** Pixel-perfect clone with all behavior, state, and mock data

- 3-phase process: Deep Audit -> Implementation -> Verification
- Traces layout chains from dashboard root to capture inherited padding/margins
- Replicates pagination over mock data (~250 rows)
- Verifies responsive parity at all breakpoints
- Checks accessibility parity (ARIA, keyboard nav, focus)

---

## 6. Technical Architecture

### 6.1 File Structure

```
.claude/skills/
  ui-mockup-generator/SKILL.md      (394 lines)
  ui-architect/skill.md              (1,037 lines)
  duplicate-page-component/SKILL.md  (306 lines)

docs/
  DESIGN_SPECIFICATION_GUIDELINE.md  (1,440 lines)

src/app/dashboard/ui-mockups/       (generated output)
  ai-ticket-wizard-journey/page.tsx
  duplicate-board-view/page.tsx
  duplicate-user-list/page.tsx
  field-visibility-rules/page.tsx
  procurement/page.tsx
  section-edit-control-architect/page.tsx
  telecom-site-deployment/page.tsx
  ticket-listing/page.tsx
  vendor-comparison/page.tsx

src/sections/dashboard/             (generated components)
  ai-ticket-wizard-journey-mockup.tsx
  field-visibility-rules-mockup.tsx
  procurement-engine-mockup.tsx
  section-edit-control-architect.tsx
  telecom-site-deployment-mockup.tsx
  vendor-comparison-mockup.tsx
```

### 6.2 Integration with Existing Codebase

The skills don't operate in isolation — they deeply integrate with the existing codebase:

- **19+ custom components** are reused (not rebuilt): `CustomToolbar`, `CustomDrawer`, `CustomDialog`, `SeverityPill`, `StyledDataGrid`, `CustomMenuButton`, `CustomGroupButton`, etc.
- **Existing hooks** are leveraged: grid state hooks, dialog state hooks, debounced callbacks
- **Theme system** is respected: `theme.palette.*`, `theme.spacing()`, dark/light mode
- **Path aliases** are used: `@/components/*`, `@/lib/*`, `@/types/*`
- **Utility functions** are reused: `convertHexToRGBA`, `stringAvatar`, date formatters

---

## 7. Value Proposition

### 7.1 Before (Without Skills)

| Step | Who | Time |
|------|-----|------|
| Understand requirements | Developer | 30 min |
| Research existing patterns | Developer | 30 min |
| Look up design tokens | Developer | 15 min |
| Implement mockup | Developer | 1-3 hours |
| Review design compliance | Designer/Lead | 30 min |
| Fix inconsistencies | Developer | 30 min |
| **Total** | **Developer + Designer** | **3-5 hours** |

### 7.2 After (With Skills)

| Step | Who | Time |
|------|-----|------|
| Describe what's needed | Anyone | 2 min |
| AI generates mockup | AI (via skill) | 3-5 min |
| Review & iterate | Anyone | 10 min |
| **Total** | **Anyone** | **~15 min** |

### 7.3 Key Benefits

- **Democratizes UI prototyping** — non-developers can generate real, previewable pages
- **Enforces design consistency** — every output follows the same 1,440-line specification
- **Prevents component fragmentation** — Component Reuse Gate ensures existing components are used
- **Accelerates iteration** — multiple design directions can be explored in minutes
- **Reduces review cycles** — outputs are already design-system compliant
- **Preserves institutional knowledge** — design rules are codified, not tribal

---

## 8. Usage Examples

### Example 1: Quick Mockup
```
User: /ui-mockup-generator "Build a vendor comparison page with 
      side-by-side pricing, ratings, and delivery timelines"

Output: vendor-comparison-mockup.tsx (1,020 lines)
        + route page at /dashboard/ui-mockups/vendor-comparison
```

### Example 2: Smart Architecture
```
User: /ui-architect "Build a new analytics dashboard with KPI 
      widgets, trend charts, and a filterable activity feed"

Output: Design plan for review
        -> analytics-dashboard-architect.tsx (1,000+ lines)
        -> 3 style variants if requested (minimalist/functional/expressive)
```

### Example 3: Page Cloning
```
User: /duplicate-page-component "Clone the tickets listing page 
      as a starting point for a new vendors module"

Output: Full audit report
        -> All cloned files with mock data
        -> Verification notes (responsive + accessibility)
```

---

## 9. What's Next (Potential Enhancements)

| Enhancement | Description |
|-------------|-------------|
| Figma integration | Skill already exists (`figma-design-with-ui-kit`) — could chain with mockup generator |
| Automated testing | Generate Playwright tests alongside mockups |
| Design token sync | Auto-update guideline when theme changes |
| Multi-page flows | Generate connected page sequences (e.g., full CRUD flow) |
| Component extraction | Promote mockup elements to shared components |

---

*Report generated from the `dev` branch of the Augment UI repository.*
*Skills system: 3 skills | 1,737 lines of specifications | 1,440-line design guideline*
*Output: 10 mockup pages | 29 files | 6,060+ lines of production TypeScript/React*
