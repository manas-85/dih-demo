# Augment UI - Design Specification Guideline

**Version:** 2.0
**Role:** UI/UX Design Standard Operating Procedure
**Objective:** To define the standards for high-fidelity, interactive prototypes that bridge the gap between initial concept and final development -- grounded in the design system already implemented in the Augment UI codebase.

---

## 1. Color System

### 1.1 Brand Palette

The primary brand identity uses three core colors defined in `src/lib/theme/colors.ts`. The default color preset is **Dogwood Rose**.

| Token | Lightest | Light | Main | Dark | Darkest |
|-------|----------|-------|------|------|---------|
| **Dogwood Rose** (default) | `#FCE8F0` | `#F8B3D1` | `#DC0069` | `#9A0048` | `#5A002A` |
| **Claret** | `#F5E8EB` | `#E6B3C0` | `#6E0028` | `#4A001B` | `#2D0010` |
| **Byzantium** | `#F5E8F0` | `#E6B3D1` | `#820064` | `#5A0045` | `#330028` |

Additional presets available: `blue`, `indigo`, `purple`. Each color automatically generates alpha variants at 4%, 8%, 12%, 30%, and 50% opacity for backgrounds, borders, and hover states.

### 1.2 Neutral Palette

Used for text, backgrounds, borders, and UI chrome. This is the backbone of the interface.

| Token | Hex | Usage |
|-------|-----|-------|
| `neutral[50]` | `#F8F9FA` | Light-mode high-contrast background |
| `neutral[100]` | `#F3F4F6` | Subtle backgrounds, dividers |
| `neutral[200]` | `#E5E7EB` | Borders, input borders (light mode) |
| `neutral[300]` | `#D2D6DB` | Disabled text, muted borders |
| `neutral[400]` | `#9DA4AE` | Placeholder text |
| `neutral[500]` | `#6C737F` | Secondary text (light mode) |
| `neutral[600]` | `#4D5761` | Body text emphasis |
| `neutral[700]` | `#2F3746` | Input borders (dark mode) |
| `neutral[800]` | `#1C2536` | Dark-mode surface |
| `neutral[900]` | `#111927` | Primary text (light mode), dark-mode paper |

### 1.3 Semantic / Status Colors

| Status | Main | Light | Lightest | Use Case |
|--------|------|-------|----------|----------|
| **Success** | `#10B981` | `#3FC79A` | `#F0FDF9` | Confirmations, completed states |
| **Warning** | `#F79009` | `#FEF0C7` | `#FFFAEB` | Caution, pending actions |
| **Error** | `#F04438` | `#FEE4E2` | `#FEF3F2` | Validation failures, destructive actions |
| **Info** | `#06AED4` | `#CFF9FE` | `#ECFDFF` | Informational messages, help tips |

### 1.4 Surface Colors by Theme Mode

| Token | Light Mode | Dark Mode |
|-------|------------|-----------|
| Background (default) | `#FFFFFF` (normal) / `#F8F9FA` (high contrast) | `#0E1320` (high contrast) / `#0B0F19` |
| Background (paper) | `#FFFFFF` | `#111927` |
| Text (primary) | `#111927` | `#EDF2F7` |
| Text (secondary) | `#6C737F` | `#A0AEC0` |
| Divider | `#F2F4F7` | `#2D3748` |

---

## 2. Typography

### 2.1 Font Stack

| Purpose | Family |
|---------|--------|
| **Primary** | `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` |
| **Monospace** | `"Roboto Mono"` (weights 300, 400) |

Inter is loaded via `@fontsource/inter` in weights 100--900. The system supports dynamic font size adjustment (Small: -0.125rem, Medium: 0, Large: +0.125rem) persisted in `localStorage`.

### 2.2 Type Scale

| Variant | Size | Weight | Line Height | Usage |
|---------|------|--------|-------------|-------|
| **h1** | 3.5rem (56px) | 700 | 1.2 | Hero sections, marketing pages |
| **h2** | 3rem (48px) | 500 | 1.2 | Page titles (via `NavInfo` component) |
| **h3** | 2.25rem (36px) | 700 | 1.2 | Section headers |
| **h4** | 2rem (32px) | 700 | 1.2 | Card group titles |
| **h5** | 1.5rem (24px) | 700 | 1.2 | Dialog/drawer titles |
| **h6** | 1rem (16px) | 500 | 1.2 | Card headers, sidebar section titles |
| **subtitle1** | 1rem (16px) | 500 | 1.57 | Emphasized labels |
| **subtitle2** | 0.875rem (14px) | 500 | 1.57 | Stat values, bold captions |
| **body1** | 1rem (16px) | 400 | 1.5 | Primary body copy |
| **body2** | 0.875rem (14px) | 400 | 1.57 | Secondary copy, descriptions |
| **caption** | 0.75rem (12px) | 500 | 1.66 | Timestamps, metadata |
| **overline** | 0.75rem (12px) | 600 | 2.5 | Column headers, labels (uppercase) |
| **button** | inherited | 600 | -- | All button text |

### 2.3 Font Weight Tokens

| Token | Value | Usage |
|-------|-------|-------|
| Light | 300 | Rounded tab selected state |
| Regular | 400 | Body text, form labels |
| Medium | 500 | Subtitles, chips, tabs, table headers |
| SemiBold | 600 | Buttons, overline, toggle groups |
| Bold | 700 | Headings (h1, h3, h4, h5) |

---

## 3. Spacing, Shape & Elevation

### 3.1 Spacing System

Base unit: **8px** (MUI default). All padding, margins, and gaps use multiples of the base unit.

| `theme.spacing(n)` | Value | Common Use |
|---------------------|-------|------------|
| `spacing(0.5)` | 4px | Icon button padding (small) |
| `spacing(1)` | 8px | Tight gaps, chip margin |
| `spacing(2)` | 16px | Standard form field gaps |
| `spacing(3)` | 24px | Section padding, card content inline padding |
| `spacing(4)` | 32px | Card content block padding |

**Card content padding** is specifically `32px 24px` (block / inline).

### 3.2 Border Radius

| Element | Radius | Token |
|---------|--------|-------|
| **Global default** | 8px | `theme.shape.borderRadius` |
| **Buttons** | 12px | MuiButton override |
| **Cards** | 20px | MuiCard override |
| **Inputs (filled)** | 8px | MuiFilledInput override |
| **Rounded tabs** | 14px | `.rounded-tabs` first/last child |
| **DataGrid toolbar inputs** | 12px | DataGrid toolbar override |
| **Linear progress** | 3px | MuiLinearProgress override |

### 3.3 Shadows / Elevation

| Mode | Base Opacity | Example |
|------|-------------|---------|
| Light | `rgba(0, 0, 0, 0.08)` | `0px 3px 14px rgba(0, 0, 0, 0.08)` |
| Dark | `rgba(0, 0, 0, 0.24)` | Same geometry, higher opacity |

Key shadow usages:
- **Menu dropdowns**: `0px 3px 14px 0px rgba(0, 0, 0, 0.08)` with `1px solid #D2D6DB` border
- **Tooltips**: `0 3px 14px rgb(0 0 0 / 0.08)` on white background
- **Toast notifications**: `theme.shadows[16]` with blurred dark backdrop

---

## 4. Breakpoints & Responsive Design

### 4.1 Breakpoint Values

| Breakpoint | Min-width | Usage |
|------------|-----------|-------|
| `xs` | 0px | Mobile-first base |
| `sm` | 600px | Small tablets |
| `md` | 900px | Tablets |
| `lg` | 1200px | Desktop -- sidebar/mobile nav toggle |
| `xl` | 1440px | Large desktop |

### 4.2 Responsive Patterns

- **Sidebar visibility**: Hidden below `lg` (1200px), replaced by mobile drawer
- **Sidebar widths**: 280px (open), 64px (collapsed)
- **Top nav height**: 60px
- **MUI `useMediaQuery`** hook is used for conditional rendering
- **Responsive `sx` prop** for fluid values: `padding: { xs: 1, sm: 2, md: 3 }`
- **Grid2** component for responsive column layouts: `<Grid xs={12} md={6}>`
- `responsiveFontSizes: true` is the default setting, scaling typography per viewport

---

## 5. Interaction & Component States

### 5.1 Component State Matrix

Every interactive element must have:

| State | Description |
|-------|-------------|
| **Default** | Standard resting state |
| **Hover** | Desktop-only. DataGrid rows use light pink hover (`rgb(252, 232, 240)`). Tabs hover uses black text. |
| **Active / Pressed** | Immediate click feedback |
| **Focus** | DataGrid cells suppress focus outlines on non-editable cells. Editable cells show `1px solid #6366F1` outline on hover. |
| **Disabled** | Reduced opacity, pointer-events none. Buttons disable during loading state. |
| **Loading** | Buttons show `CircularProgress` spinner and optional loading text. Full-page loading uses centered `CircularProgress`. |
| **Error** | DataGrid error cells use `#FFE7E5` background with `#FF2D1E` text. Form fields show `helperText` with `error` prop. Required field asterisks are `#F04438`. |

### 5.2 System Feedback States

| State | Pattern |
|-------|---------|
| **Empty State** | `CustomNoRowsOverlay` -- SVG illustration + "No records found" title + optional description. Specialized variants: `CustomNoMediaOverlay`, `CustomNoDocumentOverlay`, `CustomNoVideoOverlay`. |
| **No Search Results** | `CustomNoResultOverlay` -- "Sorry, no results found" + "Try modifying your filters" guidance. |
| **Loading (page-level)** | Centered `CircularProgress` in `calc(100vh - 146px)` height container. |
| **Loading (data)** | Skeleton components (`<Skeleton variant="rounded" />`) for async data. |
| **Error (page-level)** | `error.tsx` boundary that logs to `/api/log-error` and shows retry button. |
| **Error (component-level)** | `<ErrorBoundary>` wrapper with optional custom fallback and `onError` callback. |

---

## 6. Layout Architecture

### 6.1 Layout Modes

Configured via `SettingsContext`. Default settings:

```
colorPreset: 'dogwoodRose'    contrast: 'high'
direction: 'ltr'               layout: 'vertical'
navColor: 'blend-in'           paletteMode: 'light'
responsiveFontSizes: true      stretch: true
```

| Layout | Description |
|--------|-------------|
| **Vertical** | Left sidebar (280px) + main content area |
| **Horizontal** | Top navigation bar + full-width content |

### 6.2 Page Structure

Standard dashboard page anatomy (top to bottom):

1. **Top Navigation Bar** (60px) -- account button, notifications, search, language/tenant switcher
2. **Breadcrumbs** -- auto-generated from URL path via `usePathname()`
3. **Tab Bar** (optional) -- MUI `Tabs` with router integration for sub-routes
4. **Toolbar / Action Bar** -- `CustomToolbar` with search, create, filter, export, density controls
5. **Content Area** -- DataGrid, cards, forms, or detail views
6. **Drawers / Dialogs** -- Slide-in from right (drawers) or centered overlay (dialogs)

### 6.3 Navigation Components

| Component | Location | Behavior |
|-----------|----------|----------|
| **Sidebar** | `layouts/dashboard/vertical-layout/side-nav.tsx` | Collapsible, 280px / 64px. Sections with grouped items. |
| **Top Nav** | `layouts/dashboard/vertical-layout/top-nav-breadcrumbs.tsx` | Breadcrumb trail + action buttons |
| **Mobile Nav** | `layouts/dashboard/mobile-nav.tsx` | Full drawer, toggled below `lg` breakpoint |
| **Tabs** | `layouts/users/tab-layout.tsx` (pattern) | `Tabs` + `Tab` with `router.push(href)` on click. Border-bottom styling is theme-aware. |

---

## 7. Core Component Specifications

### 7.1 Buttons

| Property | Value |
|----------|-------|
| Border radius | 12px |
| Text transform | `none` (no uppercase) |
| Font weight | 600 |
| Size (small) | padding `6px 16px` |
| Size (medium) | padding `8px 20px` |
| Size (large) | padding `11px 24px` |
| Toolbar buttons | height `42.13px`, border-radius `12px` |
| Loading state | Shows `CircularProgress` + optional `loadingText`, disables button |

### 7.2 Form Inputs

| Property | Value |
|----------|-------|
| Default variant | `filled` (MuiTextField default) |
| Font size | 14px |
| Font weight | 500 |
| Line height | 24px |
| Border radius | 8px |
| Background | Transparent with 1px solid border |
| Border color (light) | `neutral[200]` (`#E5E7EB`) |
| Border color (dark) | `neutral[700]` (`#2F3746`) |
| Required asterisk | `#F04438` (error red) |
| Label transform (filled, resting) | `translate(12px, 18px) scale(1)` |
| Label transform (filled, shrunk) | `translate(12px, 6px) scale(0.85)` |

### 7.3 Cards

| Property | Value |
|----------|-------|
| Border radius | 20px |
| Content padding | `32px 24px` |
| Header padding | `32px 24px 16px` |
| Header title variant | `h6` |
| Header subtitle variant | `body2` |
| Variant: `right-bordered` | radius 0, `border-right: 1px solid` |

### 7.4 Tables & DataGrid

| Property | Value |
|----------|-------|
| Header text | Uppercase, 12px, weight 600, letter-spacing 0.5px |
| Cell padding | `11px 16px` (standard), `11.5px 16px` (body) |
| Header cell padding | `13.5px 16px` |
| Row hover | Light pink `rgb(252, 232, 240)` |
| Scrollbar | 7px width, transparent track, appears on container hover |
| Editable cell hover | `1px solid #6366F1` outline |
| Error cell | Background `#FFE7E5`, text `#FF2D1E` |
| Column headers | `borderRadius: 0`, uppercase text |

### 7.5 Menus & Dropdowns

| Property | Value |
|----------|-------|
| Min width | 200px |
| Shadow | `0px 3px 14px 0px rgba(0, 0, 0, 0.08)` |
| Border | `1px solid #D2D6DB` |
| Margin top | 4px from trigger |
| List padding | 12px top/bottom |
| Item padding | `6px 20px` with `4px` vertical margin |
| Item min height | 36px |
| Item font size | 16px |

### 7.6 Tooltips

| Property | Value |
|----------|-------|
| Background | `#FFFFFF` |
| Text color | `#111927` |
| Padding | 12px |
| Font size | 12px |
| Shadow | `0 3px 14px rgb(0 0 0 / 0.08)` |
| Arrow | White with subtle shadow |

### 7.7 Tabs

| Property | Value |
|----------|-------|
| Font size | 14px |
| Font weight | 500 |
| Line height | 1.71 |
| Text transform | `none` |
| Tab spacing | `margin-left: 24px` between tabs |
| Hover (unselected) | Black text |
| Rounded tabs variant | Min-width 88px, height 44px, radius 14px (first/last), no indicator |

### 7.8 Checkboxes

Custom SVG icons replace the default MUI checkboxes:
- **Unchecked**: Rounded rectangle stroke (rx="5", strokeWidth="2")
- **Checked**: Filled rounded rectangle with checkmark path
- **Indeterminate**: Filled rounded rectangle with horizontal dash
- Default color: `primary`

### 7.9 Dialogs (`CustomDialog`)

| Property | Value |
|----------|-------|
| Border radius | 20px |
| Max width | `sm` (600px) |
| Full width | Yes (responsive) |
| Layout | Stack with padding 3 |
| Icon | Optional FontAwesome icon with colored background circle |
| Actions | Up to 3 buttons (button1Text, button2Text, button3Text) |

### 7.10 Drawers (`CustomDrawer`)

| Property | Value |
|----------|-------|
| Anchor | Right |
| Default width | 1000px |
| Backdrop | Optional (`hideBackDrop` prop) |
| Header | Title (configurable variant/color) + optional subtitle + action button |
| Content | Scrollable area with configurable padding |
| Full-width mode | `fullWidthDrawer` prop |

### 7.11 Toast Notifications

| Property | Value |
|----------|-------|
| Library | `react-hot-toast` |
| Position | Bottom-right |
| Background | `neutral[900]` at 80% opacity with `blur(6px)` |
| Text color | White |
| Shadow | `theme.shadows[16]` |

### 7.12 Severity Pill (Status Badge)

| Property | Value |
|----------|-------|
| Colors | `primary`, `secondary`, `error`, `info`, `warning`, `success` |
| Background | Palette alpha12 (12% opacity of status color) |
| Text color | Palette `main` (dark mode) or `dark` (light mode) |

---

## 8. Iconography

### 8.1 Icon Libraries

| Library | Package | Usage |
|---------|---------|-------|
| **MUI Icons** | `@mui/icons-material` | Primary icon set for navigation, actions, status |
| **FontAwesome Pro** | `@fortawesome/react-fontawesome` | Solid, regular, light, thin variants. Used in toolbars, dialogs, stat cards. |
| **Untitled UI** | `@untitled-ui/icons-react` | Secondary set for specific UI elements |
| **Custom SVG** | Inline / `public/assets/` | Brand logos, illustrations, checkbox icons |

### 8.2 Icon Sizing

| Size | Pixels | Usage |
|------|--------|-------|
| Small | 18px | Toolbar button icons, DataGrid action icons |
| Medium | 24px | Default, navigation items |
| Large | 28--32px | Stat card icons, dialog icons, snackbar icons (30px) |

### 8.3 Icon Color Convention

Icons inherit color from the theme palette. Common patterns:
- `color: theme.palette.primary.main` -- brand accent
- `color: theme.palette.text.secondary` -- muted UI chrome
- Theme-aware: `theme.palette.mode === 'dark' ? '#ffffff' : '#1a1a1a'`

---

## 9. Data Patterns

### 9.1 DataGrid Toolbar (`CustomToolbar`)

The standard toolbar composition for list/grid pages:

| Feature | Prop | Default |
|---------|------|---------|
| Search bar | `showSearchBar` | -- |
| Create button | `showCreateButton` + `onCreateButtonClick` | -- |
| Filter button | `showFilterButton` | -- |
| Columns visibility | Built-in `GridToolbarColumnsButton` | Always |
| Density selector | Built-in `GridToolbarDensitySelector` | Always |
| Export | Built-in `GridToolbarExport` | Always |
| Refresh | `showRefreshButton` | -- |
| Bulk update | `showBulkUpdate` | -- |
| Approve / Reject | `showApproveButton` / `showRejectButton` | -- |

### 9.2 Confirmation Dialog Pattern

Destructive actions use a config-map approach for consistency:

```
DIALOG_CONFIG: {
  delete:     { icon: faTrash,     color: 'error.main',   title: 'Delete {Entity}' }
  deactivate: { icon: faUserSlash, color: 'warning.main', title: 'Deactivate {Entity}' }
}
```

Each config supports singular/plural variants for single vs. bulk operations.

### 9.3 File Upload (`FileDropzone`)

| Feature | Description |
|---------|-------------|
| Drag-and-drop zone | Visual feedback on drag active |
| File list | Removable items with individual and "remove all" actions |
| Upload progress | Linear progress bar |
| Processing rules | Optional rule list display |
| Max files | Configurable limit |

---

## 10. Form Patterns

### 10.1 Primary: Formik + Yup

The established form pattern uses `useFormik` hook with Yup schema validation:

- All form fields use MUI `TextField` (variant: `filled`)
- Error display: `error={!!(formik.touched.field && formik.errors.field)}` + `helperText`
- Success/error feedback via `toast.success()` / `toast.error()`
- Submission state managed via `formik.isSubmitting`

### 10.2 Modern Alternative: React Hook Form + Zod

Newer forms use `useForm` with `zodResolver` for improved TypeScript inference.

### 10.3 Validation Display

- Inline validation below each field via `helperText`
- Required field indicators: red asterisk (`#F04438`)
- Cross-field dependencies handled via custom validation hooks

---

## 11. Theme Switching & Customization

### 11.1 Configurable Dimensions

| Setting | Options | Default |
|---------|---------|---------|
| `paletteMode` | `'light'` / `'dark'` | `'light'` |
| `colorPreset` | `'dogwoodRose'`, `'claret'`, `'byzantium'`, `'blue'`, `'indigo'`, `'purple'` | `'dogwoodRose'` |
| `contrast` | `'normal'` / `'high'` | `'high'` |
| `direction` | `'ltr'` / `'rtl'` | `'ltr'` |
| `layout` | `'vertical'` / `'horizontal'` | `'vertical'` |
| `navColor` | `'blend-in'` / other | `'blend-in'` |
| `responsiveFontSizes` | `true` / `false` | `true` |
| `stretch` | `true` / `false` | `true` |

Settings are persisted in browser cookies (key: `app.settings`) and managed via `SettingsProvider` / `useSettings()` hook.

### 11.2 CSS Custom Properties

The root layout dynamically sets CSS variables for runtime theming:

```
--nav-scrollbar-color     --background-color
--text-color              --paper-color
--primary-color           --secondary-color
--contrast-mode           --mui-palette-primary-lightest
--mui-palette-primary-light  --mui-palette-primary-dark
```

---

## 12. Accessibility & Technical Standards

### 12.1 Accessibility Requirements

| Requirement | Standard |
|-------------|----------|
| Color contrast | **WCAG 2.1 AA** -- minimum 4.5:1 for normal text |
| Touch targets | Minimum 44x44px for interactive elements |
| Font smoothing | Anti-aliased (`-webkit-font-smoothing: antialiased`, `-moz-osx-font-smoothing: grayscale`) |
| Focus management | Visible focus indicators on interactive elements (except suppressed DataGrid non-editable cells) |
| Keyboard navigation | Full keyboard support via MUI defaults |

### 12.2 Scrollbar Styling

Custom scrollbars applied within DataGrid and scrollable containers:
- Width/height: 7px
- Track: transparent
- Thumb: transparent at rest, `rgba(0,0,0,.5)` on container hover
- Border-radius: 7px

### 12.3 Global CSS Baseline

- `box-sizing: border-box` on all elements
- `html` and `body`: flex column, min-height 100%, full width
- NProgress bar: height 3px, fixed top, z-index 2000
- Backdrop (lighter variant): `rgba(17, 25, 39, 0.35)`

---

## 13. Content & Edge-Case Guidelines

### 13.1 Content Realism

- Avoid "Lorem Ipsum" in mockups. Use realistic data that reveals layout edge cases.
- **Edge case testing**: Verify containers with the longest possible strings (e.g., full names, long email addresses) -- DataGrid cells use `text-overflow: ellipsis` with `overflow: hidden`.
- Use high-resolution, brand-appropriate imagery.

### 13.2 Motion & Transitions

- **Drawers**: Slide-in from right (spatial context for temporary overlays)
- **Page changes**: Fade transitions (NProgress bar indicates loading)
- **Input focus**: Smooth `border-color` and `box-shadow` transition via `muiTheme.transitions.create()`
- **The Escape Hatch**: Every flow must have a clear way to go back, cancel, or close

### 13.3 Layer Naming Convention

Organize design layers by functional zones:
- _Correct:_ `Auth / Login-Form / Submit-Button`
- _Incorrect:_ `Group 104 / Vector 2`

---

## 14. Third-Party Styling Dependencies

The following external libraries have custom theme CSS integrated:

| Library | Purpose |
|---------|---------|
| **SimpleBar** | Custom scrollbar styling |
| **React Quill** | Rich text editor (snow theme) |
| **React Draft WYSIWYG** | Alternative rich text editor |
| **Slick Carousel** | Image/content carousels |
| **Mapbox GL / Leaflet** | Map visualization |
| **LightGallery** | Image gallery overlays (z-index 1300--1350) |
| **ApexCharts / ECharts** | Data visualization |
