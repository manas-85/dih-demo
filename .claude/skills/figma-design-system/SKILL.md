---
name: figma-design-system
description:
  Augment-UI design system reference for generating pixel-perfect Figma designs. Provides all color tokens, typography,
  spacing, component specs, shadows, and layout patterns. Fully self-contained — no codebase access required.
argument-hint: <description-of-design> [--mode light|dark] [--preset byzantium|claret|dogwoodRose]
---

# Augment-UI Design System — Figma Reference

You are designing UI screens in Figma for the Augment-UI application. Use this design system reference to create pixel-perfect designs that match the production application exactly.

## Input

Parse `$ARGUMENTS` to extract:

- **description** (required, positional): What to design (e.g., "user management list page", "dashboard with metric cards", "settings form").
- **--mode**: `light` (default) or `dark`. Determines surface colors, text colors, shadows, and component variants.
- **--preset**: `byzantium` (default), `claret`, or `dogwoodRose`. Determines the primary color used throughout.

---

## General Design Rules

1. **Font**: Always use **"Inter"** in Figma. No other fonts.
2. **Spacing**: Base unit is **8px**. All spacing, padding, margins, and gaps must be multiples of 8 (8, 16, 24, 32, 40, 48...).
3. **Default primary**: Byzantium (`#820064`) unless `--preset` specifies otherwise.
4. **Canvas width**: Design at **1440px** (xl breakpoint) unless responsive variants are requested.
5. **Auto Layout**: Use Figma Auto Layout on all components. Set padding, gap, and alignment to match the specs below.
6. **Frame naming**: Use kebab-case matching component names (e.g., `severity-pill`, `custom-card`, `data-grid-toolbar`).
7. **No uppercase on buttons or tabs**: Text transform is `none` — render text as provided, never force uppercase.
8. **Corner radius convention**: Default 8px for inputs/containers, 12px for buttons, 20px for cards/dialogs.

---

## 1. Color Tokens

### 1.1 Brand / Primary Colors

Three active presets. Use the `--preset` value to select the primary palette:

| Preset | Lightest | Light | Main | Dark | Darkest | Contrast Text |
|--------|----------|-------|------|------|---------|---------------|
| **Byzantium** (default) | `#F5E8F0` | `#E6B3D1` | `#820064` | `#5A0045` | `#330028` | `#FFFFFF` |
| **Claret** | `#F5E8EB` | `#E6B3C0` | `#6E0028` | `#4A001B` | `#2D0010` | `#FFFFFF` |
| **DogwoodRose** | `#FCE8F0` | `#F8B3D1` | `#DC0069` | `#9A0048` | `#5A002A` | `#FFFFFF` |

### 1.2 Neutral Scale

Used for text, backgrounds, borders, and disabled states:

| Step | Hex | Usage |
|------|-----|-------|
| 50 | `#F8F9FA` | Lightest background, high-contrast default bg |
| 100 | `#F3F4F6` | Table header bg (light mode), subtle bg |
| 200 | `#E5E7EB` | Borders, chip outlines, avatar bg (light) |
| 300 | `#D2D6DB` | Menu borders, dividers, separators |
| 400 | `#9DA4AE` | Placeholder text, disabled icons |
| 500 | `#6C737F` | Secondary text (light mode), active action |
| 600 | `#4D5761` | Muted text |
| 700 | `#2F3746` | Dark surface accent |
| 800 | `#1C2536` | Dark mode card bg, table header bg (dark) |
| 900 | `#111927` | Primary text (light mode), dark mode paper bg |

### 1.3 Semantic Colors

| Color | Lightest | Light | Main | Dark | Darkest |
|-------|----------|-------|------|------|---------|
| **Success** (green) | `#F0FDF9` | `#3FC79A` | `#10B981` | `#0B815A` | `#134E48` |
| **Error** (red) | `#FEF3F2` | `#FEE4E2` | `#F04438` | `#B42318` | `#7A271A` |
| **Warning** (orange) | `#FFFAEB` | `#FEF0C7` | `#F79009` | `#B54708` | `#7A2E0E` |
| **Info** (cyan) | `#ECFDFF` | `#CFF9FE` | `#06AED4` | `#0E7090` | `#164C63` |

### 1.4 Accent Colors (Data Viz & Secondary UI)

| Color | Lightest | Light | Main | Dark | Darkest |
|-------|----------|-------|------|------|---------|
| **Blue** | `#F5F8FF` | `#EBEFFF` | `#2970FF` | `#004EEB` | `#00359E` |
| **Indigo** | `#F5F7FF` | `#EBEEFE` | `#6366F1` | `#4338CA` | `#312E81` |
| **Purple** | `#F9F5FF` | `#F4EBFF` | `#9E77ED` | `#6941C6` | `#42307D` |

### 1.5 Alpha Variants

Every color with a `main` value has these alpha overlays. Apply as opacity on the `main` hex:

| Token | Opacity | Usage |
|-------|---------|-------|
| `alpha4` | 4% | Hover background |
| `alpha8` | 8% | Subtle highlight |
| `alpha12` | 12% | SeverityPill background, selected state |
| `alpha30` | 30% | Medium emphasis |
| `alpha50` | 50% | Strong overlay |

### 1.6 Surface Colors (Light vs Dark)

| Token | Light Mode | Dark Mode |
|-------|-----------|-----------|
| Background / Default | `#FFFFFF` | `#0E1320` |
| Background / Default (high contrast) | `#F8F9FA` | `#0B0F19` |
| Background / Paper | `#FFFFFF` | `#111927` |
| Text / Primary | `#111927` | `#EDF2F7` |
| Text / Secondary | `#6C737F` | `#A0AEC0` |
| Text / Disabled | `#111927` @ 38% | `#FFFFFF` @ 48% |
| Divider | `#F2F4F7` | `#2D3748` |
| Action / Hover | `#111927` @ 4% | `#F3F4F6` @ 4% |
| Action / Selected | `#111927` @ 12% | `#F3F4F6` @ 12% |
| Action / Disabled | `#111927` @ 38% | `#F3F4F6` @ 38% |
| Action / Focus | `#111927` @ 16% | `#F3F4F6` @ 16% |

---

## 2. Typography

**Font family**: Inter (all weights)
**Base size**: 16px (1rem)

| Variant | Size (px) | Weight | Figma Style | Line Height | Letter Spacing | Notes |
|---------|-----------|--------|-------------|-------------|----------------|-------|
| h1 | 56 | 700 | Inter Bold | 1.2 (67.2px) | — | Page hero titles |
| h2 | 20 | — | — | — | — | Overridden at theme level |
| h3 | 36 | 700 | Inter Bold | 1.2 (43.2px) | — | Section headers |
| h4 | 32 | 700 | Inter Bold | 1.2 (38.4px) | — | Page titles |
| h5 | 24 | 700 | Inter Bold | 1.2 (28.8px) | — | Card section titles |
| h6 | 16 | 500 | Inter Medium | 1.2 (19.2px) | — | Card header title, subtitles |
| body1 | 16 | 400 | Inter Regular | 1.5 (24px) | — | Default body text |
| body2 | 14 | 400 | Inter Regular | 1.57 (22px) | — | Secondary body text |
| subtitle1 | 16 | 500 | Inter Medium | 1.57 (25.1px) | — | Emphasized body |
| subtitle2 | 14 | 500 | Inter Medium | 1.57 (22px) | — | Small emphasized text |
| caption | 12 | 500 | Inter Medium | 1.66 (19.9px) | — | Labels, hints |
| overline | 12 | 600 | Inter SemiBold | 2.5 (30px) | 0.5px | UPPERCASE. Table headers, labels |
| button | — | 600 | Inter SemiBold | — | — | No uppercase transform |

### Font Size Adjustment

The app supports 3 font size modes. Default is **Medium** (no adjustment). If designing for accessibility:

| Mode | body1 | body2 | subtitle1 | subtitle2 |
|------|-------|-------|-----------|-----------|
| Small | 14px | 12px | 14px | 12px |
| **Medium** (default) | 16px | 14px | 16px | 14px |
| Large | 18px | 16px | 18px | 16px |

---

## 3. Spacing & Layout

| Token | Value |
|-------|-------|
| Spacing unit | 8px |
| Border radius (default) | 8px |
| Border radius (buttons) | 12px |
| Border radius (cards, dialogs) | 20px |
| Border radius (rounded tabs) | 14px |

### Breakpoints

| Name | Width | Usage |
|------|-------|-------|
| xs | 0px | Mobile |
| sm | 600px | Tablet portrait |
| md | 900px | Tablet landscape / small laptop |
| lg | 1200px | Desktop |
| xl | 1440px | Wide desktop (default design width) |

### Grid System

12-column grid using MUI Grid2. Common column splits:

| Layout | xs | sm | md | lg |
|--------|----|----|----|----|
| Full width | 12 | 12 | 12 | 12 |
| Half | 12 | 12 | 6 | 6 |
| Third | 12 | 6 | 4 | 4 |
| Quarter | 12 | 6 | 3 | 3 |

---

## 4. Component Specifications

### 4.1 Button

| Property | Value |
|----------|-------|
| Corner radius | 12px |
| Text transform | None (never uppercase) |
| Font weight | 600 (SemiBold) |

| Size | Padding (V × H) | Figma Auto Layout |
|------|------------------|-------------------|
| Small | 6px 16px | Top: 6, Right: 16, Bottom: 6, Left: 16 |
| Medium | 8px 20px | Top: 8, Right: 20, Bottom: 8, Left: 20 |
| Large | 11px 24px | Top: 11, Right: 24, Bottom: 11, Left: 24 |

| Size (text variant) | Padding (V × H) |
|---------------------|------------------|
| Small | 7px 12px |
| Medium | 9px 16px |
| Large | 12px 16px |

**Variants**: Contained (filled primary), Outlined (border primary), Text (no background).
- Contained: Fill = primary.main, Text = #FFFFFF
- Outlined: Border = 1px primary.main, Text = primary.main, Fill = transparent
- Text: No fill, no border, Text = primary.main

### 4.2 Card

| Property | Value |
|----------|-------|
| Corner radius | 20px |
| Background | paper color (white in light, #111927 in dark) |
| Shadow (light) | Effect 1: X:0 Y:5 Blur:22 Color:`rgba(0,0,0,0.04)` + Effect 2: X:0 Y:0 Blur:0 Spread:0.5 Color:`rgba(0,0,0,0.03)` |
| Shadow (dark) | Effect 1: X:0 Y:5 Blur:22 Color:`rgba(0,0,0,0.08)` + Effect 2: X:0 Y:0 Blur:0 Spread:0.5 Color:`rgba(0,0,0,0.06)` |

| Section | Padding |
|---------|---------|
| CardHeader | Top: 32, Right: 24, Bottom: 16, Left: 24 |
| CardContent | Top: 32, Right: 24, Bottom: 32, Left: 24 |

- CardHeader title: `h6` variant (16px, Medium)
- CardHeader subheader: `body2` variant (14px, Regular)
- Right-bordered variant: borderRadius 0, right border 1px solid divider

### 4.3 Input (Filled — Default Variant)

| Property | Value |
|----------|-------|
| Corner radius | 8px |
| Background | Transparent |
| Border | 1px solid neutral[200] (`#E5E7EB`) in light, divider (`#2D3748`) in dark |
| Font size | 14px |
| Font weight | 500 (Medium) |
| Line height | 24px |
| Label font size | 14px, weight 500 |
| Required asterisk color | `#F04438` (error.main) |

**Focus state**: Border changes to primary.main, box-shadow 0 0 0 2px primary.main (light) or 0 0 0 2px primary.main (dark).

**Hover state**: Border changes to action.hover background.

### 4.4 DataGrid / Table

**Table Header:**

| Property | Value |
|----------|-------|
| Text transform | UPPERCASE |
| Font size | 12px |
| Font weight | 600 (SemiBold) |
| Letter spacing | 0.5px |
| Line height | 1 |
| Cell padding | 13.5px 16px |
| Background (light) | neutral[100] `#F3F4F6` |
| Background (dark) | neutral[800] `#1C2536` |

**Table Body:**

| Property | Value |
|----------|-------|
| Cell padding | 11px 16px (body), 11.5px 16px (row cells) |
| Row hover (light) | primary.lightest background |
| Row hover (dark) | `rgba(255,255,255,0.08)` |
| Border | 1px solid divider between rows |

**Toolbar:**

| Property | Value |
|----------|-------|
| Search input border-radius | 12px |
| Toolbar button padding | 8.82px 16px |
| Toolbar button height | 42.13px |
| Icon button border-radius | 12px |
| Icon button min-width | 43.5px |
| Icon size in buttons | 18px |

**Performance hint (for scrollable grids):** Row height ≈ 52px (standard density).

### 4.5 Tabs

| Property | Value |
|----------|-------|
| Font size | 14px |
| Font weight | 500 (Medium) |
| Text transform | None |
| Min width | Auto |
| Gap between tabs | 24px |
| Tab hover (unselected) | Text turns black |
| Active indicator | Primary color underline |

**Rounded tabs variant:**

| Property | Value |
|----------|-------|
| Corner radius (first tab) | TL: 14px, BL: 14px |
| Corner radius (last tab) | TR: 14px, BR: 14px |
| Tab height | 44px |
| Min width | 88px |
| Padding | 10px 20px |
| Font weight (normal) | 400 |
| Font weight (selected) | 300 |
| Indicator | Hidden |

### 4.6 Tooltip

| Property | Light Mode | Dark Mode |
|----------|-----------|-----------|
| Background | `#FFFFFF` | `#FFFFFF` |
| Text color | `#111927` | `#111927` |
| Padding | 12px | 12px |
| Font size | 12px | 12px |
| Shadow | 0 3px 14px `rgba(0,0,0,0.08)` | 0 3px 14px `rgba(0,0,0,0.08)` |
| Arrow color | `#FFFFFF` | `#FFFFFF` |

### 4.7 Menu / Dropdown

| Property | Value |
|----------|-------|
| Min width | 200px |
| Shadow | 0px 3px 14px `rgba(0,0,0,0.08)` |
| Border | 1px solid `#D2D6DB` (neutral[300]) |
| Margin from anchor | 4px top |
| List padding | 12px top/bottom |
| Item padding | 6px 20px (top/bottom × left/right) |
| Item margin | 4px top/bottom (except first/last) |
| Item min height | 36px |
| Item font size | 16px |
| ListItemIcon margin-right | 16px |

### 4.8 SeverityPill (Status Badge)

| Property | Value |
|----------|-------|
| Corner radius | 12px |
| Font size | 14px |
| Font weight | 400 (Regular) |
| Line height | 1 |
| Letter spacing | 0.5px |
| Padding | Top: 6, Right: 10, Bottom: 6, Left: 10 |
| Min width | 20px |
| Background | Color's alpha12 variant (12% opacity of main) |
| Text color (light) | Color's `dark` shade |
| Text color (dark) | Color's `main` shade |

**Color options**: primary, secondary, error, info, warning, success.

### 4.9 Dialog

| Property | Value |
|----------|-------|
| Corner radius | 20px |
| Min width | 43% of viewport |
| Min height | 42% of viewport |
| Icon circle size | 120px × 120px |
| Icon circle corner radius | 40px |
| Icon circle background | White |

### 4.10 Snackbar / Alert

| Property | Value |
|----------|-------|
| Height | 60px |
| Font size | 16px |
| Text color | White |
| Icon size | 30px |
| Close icon size | 20px |
| Alignment | center (vertical) |

### 4.11 Chip

| Property | Value |
|----------|-------|
| Font weight | 500 (Medium) |
| Border (light mode) | 1px solid neutral[200] `#E5E7EB` |

### 4.12 Avatar

| Property | Value |
|----------|-------|
| Font size | 12px |
| Font weight | 500 (Medium) |
| Letter spacing | 0 |
| Background (light) | neutral[200] `#E5E7EB` |
| Background (dark) | neutral[300] `#D2D6DB` |
| Text color (light) | Black |

### 4.13 Checkbox

Custom SVG icons (not default MUI checkboxes):
- **Unchecked**: Rounded rectangle stroke, 16×16, corner radius 5, 2px stroke, current color
- **Checked**: Filled rounded rectangle with checkmark path, same dimensions
- **Indeterminate**: Filled rounded rectangle with horizontal line (dash)
- Color: Primary

### 4.14 Switch

- Color: Primary
- Track (off): neutral[400] `#9DA4AE`
- Thumb (off): neutral[500] `#6C737F`

### 4.15 Linear Progress

- Corner radius: 3px
- Overflow: hidden

### 4.16 Accordion

- Background: Transparent
- Filter variant: No border, no shadow, no divider before

### 4.17 Backdrop

- Default: `rgba(17, 25, 39, 0.5)` (neutral[900] @ 50%)
- Lighter variant: `rgba(17, 25, 39, 0.35)`

---

## 5. Shadows

### Light Mode Shadows

All use `rgba(0, 0, 0, 0.08)` as the color:

| Level | CSS Value | Figma Drop Shadow (X, Y, Blur) | Common Usage |
|-------|-----------|-------------------------------|-------------|
| 0 | none | — | Flat elements |
| 1 | 0px 1px 2px | X:0 Y:1 Blur:2 | Subtle lift |
| 5 | 0px 1px 14px | X:0 Y:1 Blur:14 | — |
| 8 | 0px 3px 14px | X:0 Y:3 Blur:14 | Menus, popovers, tooltips |
| 12 | 0px 5px 22px | X:0 Y:5 Blur:22 | Cards (standard) |
| 16 | 0px 6px 30px | X:0 Y:6 Blur:30 | Elevated panels, toaster |
| 24 | 0px 9px 46px | X:0 Y:9 Blur:46 | Modals, dialogs |

**Card compound shadow** (two effects on one frame):
1. Drop Shadow: X:0, Y:5, Blur:22, Color: `rgba(0,0,0,0.04)`
2. Drop Shadow: X:0, Y:0, Blur:0, Spread:0.5, Color: `rgba(0,0,0,0.03)`

### Dark Mode Shadows

Same offsets and blur values, but color changes to `rgba(0, 0, 0, 0.24)`.

**Card compound shadow (dark):**
1. Drop Shadow: X:0, Y:5, Blur:22, Color: `rgba(0,0,0,0.08)`
2. Drop Shadow: X:0, Y:0, Blur:0, Spread:0.5, Color: `rgba(0,0,0,0.06)`

---

## 6. Navigation Anatomy

### Sidebar (Side Navigation)

| Property | Value |
|----------|-------|
| Width (expanded) | 280px |
| Width (collapsed) | 64px |
| Background | Varies by color scheme (blend-in, discrete) |
| Transition | 195ms cubic-bezier(0.4, 0, 0.6, 1) |
| Scrollbar color | CSS variable `--nav-scrollbar-color` |

**Color scheme variables (use these for sidebar colors):**

| Variable | Purpose |
|----------|---------|
| `--nav-bg` | Sidebar background |
| `--nav-color` | Default text color |
| `--nav-item-color` | Nav item text |
| `--nav-item-active-color` | Active nav item text |
| `--nav-item-hover-bg` | Nav item hover background |
| `--nav-item-active-bg` | Active nav item background |
| `--nav-item-icon-color` | Nav item icon color |
| `--nav-item-icon-active-color` | Active nav item icon color |

### Top Navigation Bar

| Property | Value |
|----------|-------|
| Height | 64px |
| Position | Fixed top |
| Left offset (sidebar open) | 280px |
| Left offset (sidebar collapsed) | 64px |
| Width | `calc(100% - sidebar width)` |
| Transition | 195ms cubic-bezier(0.4, 0, 0.6, 1) |

### Mobile Navigation

On screens below `lg` (1200px):
- Sidebar hidden, accessible via hamburger menu
- Mobile nav appears as a drawer overlay
- Top nav spans full width

---

## 7. Data Display Badges

### Color Variant Badges

Used in data tables for categorical data. Font size: 12px, border-radius: 16px, padding: 4px 12px, font-weight: 500.

| Variant | Background | Text Color |
|---------|-----------|------------|
| Orange | `#FFF3E0` | `#E65100` |
| Yellow | `#FFFDE7` | `#F57F17` |
| Blue | `#E3F2FD` | `#0D47A1` |
| Green | `#E8F5E9` | `#1B5E20` |
| Purple | `#F3E5F5` | `#4A148C` |
| Pink | `#FCE4EC` | `#880E4F` |
| Red | `#FFEBEE` | `#B71C1C` |
| Teal | `#E0F2F1` | `#004D40` |

### Status Indicator Pills

Used for entity status. Same styling as above badges.

| Status | Background | Text Color |
|--------|-----------|------------|
| Active | `#E8F5E9` | `#2E7D32` |
| Pending | `#FFF3E0` | `#EF6C00` |
| Completed | `#E3F2FD` | `#1565C0` |
| Inactive | `#F5F5F5` | `#757575` |

---

## 8. Page Layout Templates

### 8.1 List Page (Most Common)

```
Frame: 1440px width
├── Top Navigation Bar (64px height, full width minus sidebar)
├── Sidebar (280px width, full height)
└── Main Content Area
    ├── Auto Layout: vertical, gap: 0
    ├── Padding: top 32px, left/right 24px
    │
    ├── Page Header (Stack horizontal)
    │   ├── Typography h4: "Page Title"
    │   └── [right-aligned] Button (contained): "+ Add Entity"
    │
    └── Card (mt: 24px, full width)
        ├── DataGrid Toolbar
        │   ├── Search Input (min-width: 250px)
        │   ├── Column Visibility Button
        │   ├── Filter Button
        │   ├── Density Button
        │   ├── Export Button
        │   ├── Refresh IconButton
        │   └── [right side] Bulk Actions (visible when rows selected)
        │       ├── "N selected" text
        │       └── Delete Button (outlined, error color)
        │
        └── DataGrid Body
            ├── Header Row (uppercase, 12px, SemiBold, neutral bg)
            ├── Checkbox column (if selection enabled)
            ├── Data Rows (body2, 14px)
            │   └── Row hover: primary.lightest bg
            └── Pagination Footer
                ├── "Rows per page: [10/25/50/100]"
                └── "1-25 of 150" + nav arrows
```

### 8.2 Dashboard Page

```
Frame: 1440px width
├── Top Navigation Bar
├── Sidebar
└── Main Content Area
    ├── Padding: py 32px, px 24px
    │
    ├── Page Header
    │   └── Typography h4: "Dashboard"
    │
    ├── Metric Cards Row (Grid: 4 columns at lg)
    │   ├── Widget Card 1 (Card, 20px radius)
    │   │   ├── Title (caption, secondary color)
    │   │   ├── Amount (h4 or h5, primary text)
    │   │   └── [optional] Avatar icon (left or right)
    │   ├── Widget Card 2...
    │   ├── Widget Card 3...
    │   └── Widget Card 4...
    │
    └── Charts Row (Grid: 2 columns at lg)
        ├── Chart Card 1 (Card, 20px radius)
        │   ├── CardHeader: title + [optional] tabs or toggle
        │   └── CardContent: Chart area
        └── Chart Card 2...
```

### 8.3 Form / Detail Page

```
Frame: 1440px width
├── Top Navigation Bar
├── Sidebar
└── Main Content Area
    ├── Padding: py 32px, px 24px
    │
    ├── Page Header (Stack horizontal)
    │   ├── Back button (IconButton, arrow left)
    │   ├── Typography h4: "Entity Name"
    │   └── [right] Action buttons (Save, Cancel)
    │
    └── Card (full width)
        ├── CardHeader: "Section Title" (h6)
        └── CardContent (padding: 32px 24px)
            └── Grid (2 columns at md)
                ├── Input Field (label + filled input, 8px radius)
                ├── Input Field
                ├── Dropdown Field
                ├── Date Picker Field
                ├── Textarea Field (full width)
                └── ...
```

### 8.4 Detail Page with Sidebar Tabs

```
Frame: 1440px width
├── Top Navigation Bar
├── Sidebar
└── Main Content Area (Stack horizontal)
    ├── Left Panel (Card, right-bordered, ~240px)
    │   ├── Section title
    │   └── Vertical Tab list
    │       ├── Tab item (active: primary bg, white text)
    │       ├── Tab item (inactive)
    │       └── ...
    │
    └── Right Panel (flex: 1)
        └── Card
            ├── CardHeader
            └── CardContent
                └── [Tab-specific content]
```

---

## 9. Icon Library Reference

| Priority | Library | Usage | Figma Approach |
|----------|---------|-------|---------------|
| Primary | **FontAwesome Pro** | All UI icons | Use FA icon names: `faHouse`, `faLocationDot`, `faEnvelope`, etc. Variants: Light, Regular, Solid, Thin |
| Secondary | **Untitled UI Icons** | Modern/clean icons | `SearchMdIcon`, `FilterFunnel01Icon`, etc. |
| Tertiary | **MUI Icons Material** | Standard actions | `AddIcon`, `DeleteIcon`, `SearchIcon`, `RefreshIcon`, etc. |

**Icon sizing convention:**
- Small: 16px (in buttons, inputs)
- Medium: 20px (standalone, nav items)
- Large: 24px (headers, prominent actions)
- Toolbar icons: 18px

**Icon wrapping pattern:** Icons are wrapped in SvgIcon (24×24 viewBox). In Figma, use icon components at the sizes above.

---

## 10. Scrollbar Styling

| Property | Global | Custom (.scrollY-element) |
|----------|--------|--------------------------|
| Width | 8px | 7px |
| Height | 8px | — |
| Track | `#F1F1F1` | Transparent |
| Thumb | `#C1C1C1` | Transparent (visible on hover) |
| Thumb (hover) | `#A8A8A8` | `#7C7C7D` |
| Thumb radius | 4px | 10px |

**Dark mode scrollbar:**
- Track: `#2A2A2A`
- Thumb: `#555555`
- Thumb (hover): `#777777`

---

## 11. Toaster / Toast Notifications

| Property | Value |
|----------|-------|
| Position | Bottom-right |
| Background | neutral[900] @ 80% opacity (`rgba(17,25,39,0.8)`) |
| Backdrop filter | blur(6px) |
| Shadow | shadow[16] (X:0, Y:6, Blur:30) |
| Corner radius | 8px |

---

## 12. Banner Component

| Property | Value |
|----------|-------|
| Background | White |
| Padding | 4px 20px 16px 20px |
| Left border | 5px solid `#06AED4` (info.main) |
| Corner radius | 16px |
| Margin bottom | 16px |

---

## 13. CSS Variables (Theme Root)

These CSS variables are set on the root layout and can be used for dynamic theming reference:

| Variable | Light Mode | Dark Mode |
|----------|-----------|-----------|
| `--background-color` | `#FFFFFF` | `#0E1320` |
| `--text-color` | `#111927` | `#EDF2F7` |
| `--paper-color` | `#FFFFFF` | `#111927` |
| `--primary-color` | Preset main | Preset main |
| `--secondary-color` | — | — |
| `--theme-mode` | `light` | `dark` |
| `--primary-lightest` | Preset lightest | Preset lightest |
| `--primary-light` | Preset light | Preset light |
| `--primary-dark` | Preset dark | Preset dark |
| `--primary-darkest` | Preset darkest | Preset darkest |

---

## Design Checklist

When creating any design, verify:

- [ ] Font is **Inter** everywhere (no fallbacks in Figma)
- [ ] All spacing values are **multiples of 8px**
- [ ] Cards use **20px corner radius**
- [ ] Buttons use **12px corner radius**, no uppercase
- [ ] Inputs use **8px corner radius**
- [ ] Colors match the **exact hex values** from the tables above
- [ ] **Shadows are compound** on cards (two Drop Shadow effects)
- [ ] Text hierarchy uses the **correct typography scale** (especially h2 = 20px, not 48px)
- [ ] Status badges use **alpha12 of the semantic color** for background
- [ ] DataGrid headers are **UPPERCASE, 12px, SemiBold**
- [ ] Sidebar width is **280px** (or 64px if collapsed)
- [ ] Top nav height is **64px**
- [ ] SeverityPill uses **14px, Regular weight** (not 12px/Medium)

---

## Important Rules

- **Follow the design system exactly** — do not invent new colors, spacing values, or typography variants.
- **Use the component specs** — every component has precise padding, border-radius, and font values. Do not approximate.
- **Light mode is default** — only use dark mode values when `--mode dark` is specified.
- **Byzantium is default primary** — only use claret or dogwoodRose when `--preset` specifies them.
- **Tables are data-dense** — when designing DataGrids, prefer compact layouts with the exact cell padding specified.
- **Auto Layout everything** — no absolute positioning except for overlays and tooltips.
- **Respect the compound shadow** on cards — it has TWO Figma Drop Shadow effects, not one.
- **Alpha variants are opacity-based** — in Figma, set the fill to the `main` hex and adjust opacity percentage.
