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

### 1.4 AI / Conversational Colors

The Orchestrator UI uses specific colors to distinguish between different execution modes.

| Mode | Theme Palette | Usage |
|------|---------------|-------|
| **Orchestrate** | `primary` (Dogwood Rose) | Planning, multi-step execution, high autonomy |
| **Copilot** | `info` (Cyan/Blue) | Direct assistance, single-step execution, low autonomy |

These colors drive the branding of user/assistant bubbles, mode toggle chips, thinking indicators, and status icons.

### 1.5 Operational / Domain-Specific Colors

Colors used in configuration and rules-engine UIs (permissions, workflow, field visibility). These are **not** part of the core brand or semantic palette but are standardized across all configuration modules.

#### Permission State Colors

| State | Text | Background | Border | Usage |
|-------|------|------------|--------|-------|
| **Allow** | `#3CB179` | `rgba(60,177,121,0.14)` | `rgba(60,177,121,0.45)` | Permission "Allow" chips and toggle icons |
| **Deny** | `#ED4B5C` | `rgba(237,75,92,0.14)` | `rgba(237,75,92,0.45)` | Permission "Deny" chips and toggle icons |

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/TicketRulesPermission.tsx`

#### Workflow Status Dot Colors

Used as colored dot indicators in status column headers and field visibility matrices.

| Status | Hex | Visual |
|--------|-----|--------|
| Draft | `#9CA3AF` | Gray |
| In Progress | `#F59E0B` | Amber |
| QC Review | `#8B5CF6` | Purple |
| Correction | `#EF4444` | Red |
| Approved | `#22C55E` | Green |
| Completed | `#16A34A` | Dark green |

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/TicketRulesFieldsWithFilters.tsx`

#### Workflow Status Creation Palette

A 9-color picker palette available when creating or editing workflow statuses.

| Color | Hex | Name |
|-------|-----|------|
| 1 | `#9E9E9E` | Gray |
| 2 | `#424242` | Dark Gray |
| 3 | `#2196F3` | Blue |
| 4 | `#00BCD4` | Cyan |
| 5 | `#4CAF50` | Green |
| 6 | `#FFEB3B` | Yellow |
| 7 | `#FF9800` | Orange |
| 8 | `#FFCDD2` | Light Red |
| 9 | `#F44336` | Red |

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/workflowStatus.tsx`

### 1.6 Surface Colors by Theme Mode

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
| **Conversational** | Centered chat column + side panels (History/Context) |

### 6.2 Page Structure

Standard dashboard page anatomy (top to bottom):

1. **Top Navigation Bar** (60px) -- account button, notifications, search, language/tenant switcher
2. **Breadcrumbs** -- auto-generated from URL path via `usePathname()`
3. **Tab Bar** (optional) -- MUI `Tabs` with router integration for sub-routes
4. **Toolbar / Action Bar** -- `CustomToolbar` with search, create, filter, export, density controls
5. **Content Area** -- DataGrid, cards, forms, or detail views
6. **Drawers / Dialogs** -- Slide-in from right (drawers) or centered overlay (dialogs)

### 6.3 Content Area Padding

The dashboard layout (`VerticalLayoutContainer`) does **not** add padding to the main content area -- each page is responsible for its own spacing. When a page is rendered inside a module layout (e.g., `TabLayout` for Users & Groups), that layout wrapper provides the padding. **Standalone pages** (such as those under `ui-mockups/`) must add the padding themselves.

**Standard content padding** (matches `TabLayout` pattern):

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

**When to use:** Any page that is **not** wrapped by a module layout (`TabLayout`, `GroupTabLayout`, etc.) and lives directly under the dashboard route tree -- especially `ui-mockups/*` pages and other standalone mockup/demo routes.

### 6.4 Navigation Components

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
| Variant: `flat-bordered` | radius 16px, `boxShadow: 0`, `border: 1px solid theme.palette.divider` |

The **flat-bordered** variant is used for DataGrid container cards on listing pages. It removes the elevation shadow and relies on a subtle divider border for visual separation. Example:

```tsx
<Card
  sx={{
    borderRadius: 2,        // 16px
    boxShadow: 0,
    border: theme => `1px solid ${theme.palette.divider}`,
  }}
>
```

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

#### 7.4.0 Implementation Parity Rules (Important)

When creating listing pages or mockups, prefer the repo's existing DataGrid patterns and avoid local overrides that silently diverge from the system.

- **Header parity**: Avoid hardcoding `columnHeaderHeight` unless you are matching an established system value. A too-small header height is the most common cause of "this grid looks different" compared to other modules.
- **Density parity**: If you expose the density selector (via `GridToolbarDensitySelector` / `CustomToolbar`), do **not** hardcode `rowHeight`. Hardcoding row height prevents density changes (Compact/Standard/Comfortable) from applying.
- **Pagination UI**: When using server-side pagination (`paginationMode="server"`), ensure `pagination` is enabled so the footer controls consistently render. (The slicing logic can be correct while the UI appears "missing".)
- **Stable page height**: Listing pages should not grow endlessly as row count increases. Constrain the grid container to a stable viewport height and allow internal scrolling (keep overall page layout stable).
- **De-clutter row content**: Avoid multi-line cell renderers in dense grids. Prefer single-line values with truncation + tooltips for secondary info (owner, permit authority, planned/actual CAPEX, etc.).

#### 7.4.1 Server-Side Pagination

All listing pages use **server-side pagination** (`paginationMode="server"`). The grid sends `page` and `pageSize` to the backend and receives only the current page of rows plus a `totalCount` (see `UserGridResponseDTO` pattern).

| Property | Value |
|----------|-------|
| Default page size | `100` |
| Page size options | `[100, 250, 500]` |
| Pagination model | `{ page: number; pageSize: number }` |
| Row count source | `totalCount` from server response |
| Sorting mode | `server` -- sort model sent as query param |
| Filter mode | `server` -- filter model sent as query param |

**Mockup / clone pages** that do not connect to a real API must still implement pagination over their mock data to maintain behavioral parity. Slice the mock dataset using the pagination model:

```tsx
const paginatedRows = useMemo(() => {
  const { page, pageSize } = gridState.paginationModel;
  const start = page * pageSize;
  return allMockData.slice(start, start + pageSize);
}, [gridState.paginationModel]);
```

Ensure the mock dataset is large enough to exceed the default page size (100) so that pagination controls are exercised. A total of ~250 mock rows is a reasonable target.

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

### 7.12 Progress Snackbar

Used for long-running bulk operations (delete, deactivate, reactivate, unlock, resend activation, password reset) where the user needs real-time progress feedback.

| Property | Value |
|----------|-------|
| Position | Bottom-left (`anchorOrigin: { vertical: 'bottom', horizontal: 'left' }`) |
| Background | `theme.palette.warning.main` |
| Text color | White |
| Auto-hide | `null` (manual close only -- stays until operation completes) |
| Progress bar | `LinearProgress` variant `determinate`, white bar on semi-transparent white track |
| Close button | `IconButton` with inline SVG close path, `color="inherit"` |
| Min width | 200px (inner `Box`) |

**Structure:** MUI `Snackbar` wrapping `SnackbarContent` with a `message` slot containing a `Box` with `Typography` (progress text + percentage) and `LinearProgress`, plus an `action` slot with a close `IconButton`.

```tsx
<Snackbar open={openProgressSnackbar} autoHideDuration={null} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
  <SnackbarContent
    message={
      <Box sx={{ width: '100%', minWidth: 200 }}>
        <Typography variant="body1" sx={{ mb: 1, color: 'white' }}>
          {progressMessage} {Math.round(progress)}%
        </Typography>
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            '& .MuiLinearProgress-bar': { backgroundColor: 'white' },
            '& .MuiLinearProgress-root': { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
          }}
        />
      </Box>
    }
    action={<IconButton size="small" color="inherit" onClick={closeHandler}>...</IconButton>}
  />
</Snackbar>
```

**Lifecycle:** Opened before the async operation starts, updated via `onProgress` callback during execution, closed on completion or error. The parent component manages `openProgressSnackbar`, `progressMessage`, and `progress` (0--100) state.

**Mockup / clone parity:** When duplicating a page with bulk actions, the progress snackbar must be replicated with the same structure, styling, and lifecycle. Mock handlers should simulate progress with a timed interval updating the percentage from 0 to 100.

### 7.13 Severity Pill (Status Badge)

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

Many pages also render **custom menu buttons** alongside the standard toolbar controls (e.g., an export dropdown with "Export as CSV" and "Print" items, or quick-filter checklist buttons for entity types). These are passed via the `menuButtons` or `customMenuButtons` toolbar prop or rendered as siblings to `CustomToolbar`.

**Mockup / clone parity:** When duplicating a page, the toolbar must be replicated control-for-control. Every button, menu, icon, label, tooltip, and conditional visibility rule in the source toolbar must appear in the clone. Omitting toolbar controls (especially export and bulk-action triggers) is a common duplication gap. Use mock handlers (e.g., show a toast on click) where the source uses API calls.

### 9.2 Confirmation Dialog Pattern

Destructive actions use a config-map approach for consistency:

```
DIALOG_CONFIG: {
  delete:     { icon: faTrash,     color: 'error.main',   title: 'Delete {Entity}' }
  deactivate: { icon: faUserSlash, color: 'warning.main', title: 'Deactivate {Entity}' }
}
```

Each config supports singular/plural variants for single vs. bulk operations.

**Mockup / clone parity:** When duplicating a page with destructive actions, every confirmation dialog must be replicated — including the dialog icon, color, title text (with singular/plural), description, confirm/cancel button labels, and the loading spinner on the confirm button during the async operation. The confirm handler should remove the item(s) from the mock dataset or display a success toast. Do not omit confirmation dialogs just because the clone has no real API — the dialog itself is part of the UI contract.

### 9.3 Export Menu Pattern

Pages with data export functionality typically render a dropdown menu triggered from the toolbar:

| Element | Detail |
|---------|--------|
| Trigger | Icon button or text button (commonly `faDownload` icon) in the toolbar action area |
| Menu items | "Export as CSV" (with download icon) and "Print" (with print/refresh icon) |
| Anchor pattern | `anchorEl` state + `Menu` component with `open` / `onClose` |
| Async flow | Export may trigger a background job with polling (`pollExportJobStatus`) and progress feedback |
| Success feedback | Toast notification or file download on completion |

**Mockup / clone parity:** When duplicating a page with export functionality, the export trigger button, dropdown menu, menu items (with icons and labels), and the open/close interaction must all be replicated. Mock handlers should simulate the export flow with a brief delay and a success toast. Do not silently omit the export menu because there is no real backend — the menu UI and interaction are part of the page's behavioral contract.

#### 9.3.1 Export Audit Logging

Pages that export data must log the export action to the server **before** the export is triggered. This is a compliance/governance requirement, not optional telemetry.

| Step | Detail |
|------|--------|
| 1. Log | Call the export logging mutation (e.g., `logExportMutation.mutateAsync(format)`) with the export format (`'CSV'` or `'Print'`) |
| 2. Export | Only after the log call succeeds, trigger `apiRef.current.exportDataAsCsv()` or `exportDataAsPrint()` |
| 3. Feedback | Show success toast on completion, error toast on failure |

The audit log records who exported, when, what format, and from which listing page. This ensures export activity is traceable in the audit log module.

**Mockup / clone parity:** Mock pages should still call a mock logging function (or show a toast) before triggering the export to preserve the two-step flow.

### 9.4 Bulk Action with Progress Pattern

Long-running bulk operations (delete, deactivate, reactivate, unlock, resend activation, reset password) follow a consistent lifecycle across all listing pages.

#### 9.4.1 Lifecycle

```
1. Validate  →  selection not empty? If empty, show error toast and return.
2. Open      →  show Progress Snackbar (Section 7.12) with initial message.
3. Execute   →  call mutation with `onProgress` callback:
                 onProgress({ current, total, percent }) → update snackbar.
4. Close     →  hide Progress Snackbar, clear row selection.
5. Feedback  →  show result toast using three-tier logic (see below).
```

#### 9.4.2 Three-Tier Result Feedback

Every bulk mutation returns `{ successCount, errorCount }`. The feedback message is determined by:

| Condition | Severity | Message Pattern |
|-----------|----------|-----------------|
| `errorCount === 0` | `success` | All items processed — singular or plural variant |
| `successCount > 0 && errorCount > 0` | `warning` | Partial success: "{successCount} succeeded, {errorCount} failed" |
| `successCount === 0` | `error` | Complete failure message |

---

## 19. Conversational UI / AI Orchestrator

The Orchestrator interface introduces a chat-based interaction model for AI-driven task automation. It follows a centered-column layout with a tree of specialized message components.

### 19.1 Chat Layout Architecture

| Component | specification |
|-----------|---------------|
| **Container** | Flex row, `height: 100%`, `overflow: hidden` |
| **Chat Column** | Centered, `flex: 1`, `maxWidth: 80%` for message area |
| **History Panel** | Right-docked, collapsible panel for recent conversations |
| **Context Panel** | Left or right docked, collapsible panel for live plans/todos |
| **Toolbar** | Top-aligned inside chat column, containing mode/quota/history controls |

### 19.2 Message Bubbles

| Element | Specification |
|---------|---------------|
| **User Bubble** | Right-aligned, `borderRadius: '16px 16px 4px 16px'`, solid background (mode color) |
| **Assistant Bubble** | Left-aligned, `borderRadius: '4px 16px 16px 16px'`, white/paper background, 1px border |
| **Avatar** | 32x32px circle, mode-colored background, FontAwesome icon (`faConnectdevelop` for Orchestrate, `faRobot` for Copilot) |
| **Streaming Cursor** | 2px wide, 1em tall, blinking with mode-color |

### 19.3 AI Response Fragments (Assistant Bubble)

Assistant responses are composed of multiple optional fragments rendered in a fixed order.

| Fragment | Component | Purpose |
|----------|-----------|---------|
| 1. **Progress** | `ProgressCard` | Overall operation percentage and current task label |
| 2. **Text** | `MarkdownBody` | Primary AI response rendered from markdown with GFM support |
| 3. **Thinking** | `ThinkingIndicator` | Collapsible area showing AI's chain-of-thought/reasoning |
| 4. **Tool Calls** | `ToolCallCard` | Collapsible list of functions/APIs invoked by the AI |
| 5. **Data Table** | `DataTableCard` | Inline data grid for search results or listings |
| 6. **Form** | `FormCard` | Dynamic form generated from JSON schema for user input |
| 7. **Status** | `StatusIndicator` | Muted subtitle-style text showing current agent action |
| 8. **Confirmation** | `ConfirmationCard` | Guardrail for destructive actions with Yes/No buttons |
| 9. **Disambiguation** | `DisambiguationCard` | Selection chips when the AI needs clarification |

### 19.4 Conversational Feedback Patterns

| State | Pattern |
|-------|---------|
| **Thinking (Live)** | Inline pulse spinner next to "Thinking" label |
| **Tool Execution** | Tool row expands to show "Result" once call completes |
| **Rate Limiting** | Error-red banner above input field with countdown timer |
| **Auto-scroll** | Chat container scrolls to bottom on new tokens unless user has manually scrolled up |
| **Stop Generation** | Input button switches from "Send" (up arrow) to "Stop" (square) while streaming |

### 19.5 Orchestrator Context Panel

A specialized sidebar for monitoring long-running AI plans (Orchestrate mode).

| Element | Specification |
|---------|---------------|
| **Todo List** | Tree of tasks with states: `pending`, `in_progress`, `completed`, `cancelled` |
| **In-Progress Item** | Highlighted with `primary.main` color and pulsing icon |
| **Action Buttons** | Footer contains "Confirm Plan" and "Cancel" for batch operations |
| **Empty State** | Centered illustration + "No active plan" guidance |

#### 9.4.3 Message Constants

All user-facing messages for bulk operations must be defined in a centralized constants file (e.g., `src/lib/constants/user-messages.ts`) rather than inline strings. Each action type needs:

- `{ACTION}_NO_SELECTION` — error when nothing is selected
- `PROGRESS_{ACTION}` — snackbar message during operation
- `PROGRESS_{ACTION}_COUNT(current, total)` — snackbar message with count
- `{ACTION}_SUCCESS_SINGLE` / `{ACTION}_SUCCESS_MULTIPLE(count)` — success messages
- `{ACTION}_PARTIAL(successCount, errorCount)` — partial success warning
- `{ACTION}_ERROR` — complete failure message

**Mockup / clone parity:** When duplicating a page with bulk actions, the full lifecycle (validate → progress → execute → close → feedback) and three-tier result handling must be replicated. Mock handlers should simulate progress using a timed interval and return mock `{ successCount, errorCount }` results.

### 9.5 Status-Aware Bulk Action Visibility

When multiple rows are selected, the available bulk actions are **dynamically computed** based on the common status of all selected items. This prevents invalid operations (e.g., "Deactivate" on already-deactivated users).

#### 9.5.1 Rules

| Rule | Detail |
|------|--------|
| Same-status check | Actions only appear when **all** selected rows share the same status |
| Status-to-action mapping | Each status maps to a specific set of allowed actions |
| Role guard | Some actions (e.g., "Reset Password") require admin privileges in addition to status checks |
| Delete guard | The trash/delete button only appears when all selected items are in a deletable state (e.g., Disabled or Locked) |

#### 9.5.2 Implementation Pattern

```tsx
const getMultiSelectActions = useCallback(() => {
  const selectedItems = allItems.filter(item => selectedIds.includes(item.id));
  if (selectedItems.length === 0) return [];

  const statusCounts = selectedItems.reduce((acc, item) => {
    acc[item.statusId] = (acc[item.statusId] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  const hasAllSameStatus = Object.keys(statusCounts).length === 1;
  const commonStatusId = hasAllSameStatus ? parseInt(Object.keys(statusCounts)[0]) : null;

  const actions = [];
  if (hasAllSameStatus && commonStatusId === Status.Active) {
    actions.push({ text: 'Deactivate', onClick: () => openDialog('deactivate') });
  }
  // ... additional status-action mappings
  return actions;
}, [selectedIds, allItems]);
```

**Mockup / clone parity:** When duplicating a listing page with bulk actions, the status-aware action filtering logic must be replicated. Mock data must include items in varied statuses so that different action sets are exercisable.

### 9.6 Widget-to-Filter Interaction Pattern

Stat widget cards (Section 15.1) serve as **quick filters** for the DataGrid. Clicking a widget applies a server-side filter and visually highlights the selected widget.

#### 9.6.1 Flow

```
1. Widget emits  →  { type, filter: { field, operator, value } }
2. Page receives →  sets selectedWidget state (for visual highlight)
3. Page applies  →  injects filter into grid query params
4. Grid re-fetches → server returns filtered dataset
5. Widget card   →  shows selected border (primary.main)
```

#### 9.6.2 Widget Click Data Shape

```tsx
interface WidgetClickData {
  type: string;                          // e.g., 'all', 'active', 'pending', 'deactivated'
  filter: {
    field: string;                       // e.g., 'StatusId'
    operator: string;                    // e.g., 'is'
    value: string | number | undefined;  // undefined = clear filter (show all)
  };
}
```

#### 9.6.3 Config-Driven Approach

Widget definitions use a config constant mapping each widget type to its title, icon, count getter, and filter payload:

```tsx
const WIDGET_CONFIG = {
  all:         { title: 'Total Users',    icon: faUsers,          countKey: 'totalCount',       filter: { field: 'StatusId', operator: 'is', value: undefined } },
  active:      { title: 'Active',         icon: faUserCheck,      countKey: 'activeCount',      filter: { field: 'StatusId', operator: 'is', value: 'Active' } },
  pending:     { title: 'Pending',        icon: faUserClock,      countKey: 'pendingCount',     filter: { field: 'StatusId', operator: 'is', value: 'ActivationPending' } },
  deactivated: { title: 'Deactivated',    icon: faUserLargeSlash, countKey: 'deactivatedCount', filter: { field: 'StatusId', operator: 'is', value: 'Deactivated' } },
};
```

#### 9.6.4 Stats Widget Row Composite Component

Listing pages render the widget row as a **dedicated composite component** (e.g., `UserStatsWidgets`) that encapsulates the Grid layout, responsive sizing, config iteration, and click handler wiring. This component sits **above the DataGrid card** and is the first visual element on the page.

**Reference implementation:** `src/sections/dashboard/users/user-stats-widgets.tsx`

| Property | Value |
|----------|-------|
| Layout | `Grid` container with `spacing={2}`, wrapped in `Stack` with `pb={2}` |
| Grid columns | `xs={12} md={6} lg={3}` (4 cards per row on desktop, 2 on tablet, 1 on mobile) |
| Card height | `88px` (overrides `CustomWidgetCard` default 118px) |
| Avatar icon size | `30x30px` (overrides default 24x24px) |
| Avatar color | White (`#FFFFFF`) in light mode, `neutral.900` in dark mode |
| Icon color | `primary.main` |
| Responsive sizing | `widgetSize` switches between `'large'` and `'small'` based on viewport breakpoints (1441px, 1601px) |
| Count formatting | `toLocaleString()` for number display with thousand separators |
| Data source | Dedicated stats/count API endpoint (e.g., `useUserCount`) separate from the grid data query |

**Component props:**

```tsx
interface StatsWidgetsProps {
  stats: StatsDTO | null;              // Count data from API
  selectedWidget: WidgetType | null;   // Currently active widget
  onWidgetClick: (data: WidgetClickData) => void;  // Filter handler
}
```

**Naming convention:** `{Entity}StatsWidgets` (e.g., `UserStatsWidgets`, `TicketStatsWidgets`).

**Mockup / clone parity:** When duplicating a listing page with stat widgets, the full composite component must be replicated — including the Grid layout, responsive sizing logic, config-driven card rendering, click handler, filter application, and visual selection state. The data source should be a dedicated count hook. Mock widget counts should reflect the mock dataset composition.

### 9.7 Date-Range Quick-Filter Pattern

Toolbar-integrated temporal filters use `CustomChecklistButton` (Section 15.6) to offer date-range presets that translate to server-side filter queries.

#### 9.7.1 Standard Presets

| Label | Value | Server Translation |
|-------|-------|--------------------|
| None | `''` | Remove date filter |
| Today | `'today'` | `>= start of today` |
| Yesterday | `'yesterday'` | `>= start of yesterday AND < start of today` |
| Last 7 days | `'last7Days'` | `>= 7 days ago` |
| Last 14 days | `'last14Days'` | `>= 14 days ago` |
| Last 30 days | `'last30Days'` | `>= 30 days ago` |

#### 9.7.2 Toolbar Integration

The checklist button is passed via `slotProps.toolbar.customChecklistButtonProps`:

```tsx
customChecklistButtonProps: {
  buttonText: 'Last Active',
  endIcon: faAngleDown,
  buttonColor: 'inherit',
  buttonVariant: 'text',
  selectedValue: gridState.selectedLastActiveFilter,
  menuItems: [
    { title: 'None', value: '', onClick: () => handleLastActiveFilter() },
    { title: 'Today', value: 'today', onClick: () => handleLastActiveFilter('today') },
    // ... additional presets
  ],
}
```

The selected preset value is stored in grid state and converted to absolute date ranges when building the query params for the server.

**Mockup / clone parity:** When duplicating a page with date-range quick filters, the checklist button, preset list, and date conversion logic must be replicated. Mock filtering should slice the dataset by the selected date range.

### 9.8 File Upload (`FileDropzone`)

| Feature | Description |
|---------|-------------|
| Drag-and-drop zone | Visual feedback on drag active |
| File list | Removable items with individual and "remove all" actions |
| Upload progress | Linear progress bar |
| Processing rules | Optional rule list display |
| Max files | Configurable limit |

### 9.9 Kanban / Board-View Components

Board-view pages (e.g., ticket board, project board) are composed of a tree of sub-components that collectively define the interaction surface. When duplicating a board-view page, every sub-component must be audited and carried over.

**Component checklist:**

| Component | File | Purpose |
|-----------|------|---------|
| Board view | `board-view.tsx` | Top-level DragDropContext, column layout, scrollbar, task modal |
| Column card | `column-card.tsx` | Single column — header, droppable area, task list, task-add |
| Column header | `column-header.tsx` | Column name, rename, clear, delete actions |
| Column add | `column-add.tsx` | "Add Column" affordance at end of column row |
| Task card | `task-card.tsx` | Individual task — name, assignees, indicators, metadata |
| Task add | `task-add.tsx` | Inline "Add Task" input at bottom of each column |
| Task modal | `task-modal.tsx` | Full task detail overlay (description, checklists, comments, status) |
| Task status | `task-status.tsx` | Status selector within task modal |
| Task labels | `task-labels.tsx` | Label management within task modal |
| Task checklist | `task-checklist.tsx` | Checklist section with progress |
| Task check item | `task-check-item.tsx` | Individual checklist item (toggle, rename, delete) |
| Task check item add | `task-check-item-add.tsx` | Add new check item input |
| Task comment | `task-comment.tsx` | Individual comment display |
| Task comment add | `task-comment-add.tsx` | Add new comment input |

**Task card indicators** (frequently missed during duplication):

| Indicator | Condition | Rendering |
|-----------|-----------|-----------|
| Attachment preview | `task.attachments.length > 0` | `CardMedia` thumbnail of first attachment |
| Label chips | `task.labels.length > 0` | `Chip` components with `variant="outlined"` |
| Checklist progress | `task.checklists.length > 0` | Icon + completed/total count |
| Comment count | `task.comments.length > 0` | Icon + count |
| Assignee avatars | `task.assigneesIds.length > 0` | `AvatarGroup` with initials |

**Mockup / clone parity:** When duplicating a board-view page, all sub-components listed above must be present in the clone. The column-add and task-add components must be actively rendered (not commented out). All task-card indicators must compute their boolean flags (`hasAttachments`, `hasChecklists`, `hasComments`, `hasLabels`) and render conditionally. Mock data must include varied values for these fields so that indicators are visible on at least some cards.

### 9.6 Permission Matrix Pattern

A DataGrid-based role-permission matrix where each cell is a clickable toggle. Used for access control configuration in ticket types, project types, and similar entity-configuration screens.

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/TicketRulesPermission.tsx`

#### Layout

| Element | Specification |
|---------|--------------|
| Container | `StyledDataGrid` with `dataGridStylesListView` preset |
| Role column | `flex: 1.2`, `minWidth: 180` |
| Permission columns | `flex: 0.8`, `minWidth: 110`, `sortable: false` |
| Data scope column | `flex: 0.9`, `minWidth: 120`, `sortable: false` |
| Actions column | `maxWidth: 60`, `align: 'center'` |

#### Permission Toggle Cell

Each permission cell renders an `IconButton` that cycles between states on click.

| Property | Value |
|----------|-------|
| Size | 28x28px |
| Icon | FontAwesome `faCheckCircle` (allow) / `faTimesCircle` (deny) |
| Icon size | 24px |
| SVG fill | `#3CB179` (allow) / `#ED4B5C` (deny) |
| Hover | `theme.palette.action.hover` background |
| Tooltip | State label ("Allow" / "Deny") |
| State cycle | `allow → deny → allow` (binary toggle via `valueCycle` map) |

#### Data Scope Toggle Chip

A `Chip` that toggles between "Own" and "All" data scope.

| Property | Value |
|----------|-------|
| Size | `small` |
| Min width | 68px |
| Border radius | 16px |
| Selected ("All") | `backgroundColor: primary.main`, `color: common.white`, icon: `Groups2RoundedIcon` |
| Unselected ("Own") | `backgroundColor: transparent`, `border: 1px solid grey[300]`, icon: `PersonRoundedIcon` |
| Hover | `primary.dark` (selected) / `action.hover` (unselected) |

#### Standard Permission Columns

```
create | edit | delete | review
```

Each column uses the same toggle cell renderer. The `view` column is currently disabled (commented out) and uses the Data Scope chip instead.

#### Add Roles Drawer

Uses `CustomDrawer` (right-anchored) with an `Autocomplete` multi-select for adding roles from a predefined list. On apply, new roles are appended with default permissions (`deny` for all except `view: allow`).

### 9.7 Field Visibility Matrix Pattern

A per-role, per-status field access matrix with three states. Used to control which fields are editable, read-only, or hidden based on the ticket's workflow status and the user's role.

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/TicketRulesFieldsWithFilters.tsx`

#### Types

```typescript
type StatusKey = 'draft' | 'inProgress' | 'qcReview' | 'correction' | 'approved' | 'completed';
type FieldAccessValue = 'edit' | 'readOnly' | 'hidden';
```

#### Layout

| Element | Specification |
|---------|--------------|
| Role selector | Dropdown at top to filter by role |
| Field name column | First column listing all configurable fields |
| Status columns | One column per workflow status, each with a colored dot indicator in the header |
| Cell interaction | Click to cycle: `edit → readOnly → hidden → edit` |

#### Tri-State Cell Icons

| State | Icon | Color |
|-------|------|-------|
| Edit | `EditOutlinedIcon` (MUI) | Theme text color |
| Read-only | `LockOutlinedIcon` (MUI) | `warning.main` |
| Hidden | `VisibilityOffOutlinedIcon` (MUI) | `error.main` |

#### Status Column Header Dots

Each status column header includes a small colored circle (`8px` diameter) using the Workflow Status Dot Colors defined in §1.4.

### 9.8 Chip-Based Section Navigation

A navigation pattern using MUI `Chip` components as tab selectors. Used as a sub-navigation within tab panels (e.g., within the "Permissions" tab to switch between "Access Control", "Field Visibility", and "Section Control").

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/TicketRulesTabs.tsx`

| Property | Value |
|----------|-------|
| Component | MUI `Chip` |
| Size | `small` |
| Height | 36px |
| Padding | `px: 2`, `py: 1` |
| Border radius | 20px |
| Text transform | `uppercase` |
| Font weight | 600 (selected) / 400 (unselected) |
| Selected state | `variant: 'filled'`, `backgroundColor: primary.main`, `color: common.white` |
| Unselected state | `variant: 'outlined'`, `backgroundColor: transparent`, `color: text.secondary`, `borderColor: grey[300]` |
| Hover (selected) | `primary.dark` |
| Hover (unselected) | `action.hover` |
| Spacing | `spacing={2}` between chips, rendered in a `Stack direction='row'` |

#### When to Use

Use chip-based section navigation **within** a tab panel to provide a secondary level of sub-navigation. Do not replace primary tabs (`MUI Tabs`) with this pattern -- chips are for sub-sections only.

```tsx
const sections = [
  { value: 'permissions', label: 'Access Control' },
  { value: 'field-visibility', label: 'Field Visibility' },
  { value: 'sections', label: 'Section Control' },
] as const;
```

### 9.9 Section-Based Form Builder Pattern

A JIRA-style field bank and form configuration UI where fields are organized into collapsible, drag-reorderable sections. Each section contains a list of fields that can be added, removed, reordered, and configured.

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/TicketFormJIRAStyle.tsx`

#### Section Structure

| Element | Specification |
|---------|--------------|
| Section card | `Card` with collapsible content |
| Section header | Section name + toggle icons (`faChevronUp` / `faChevronDown`) + actions menu |
| Drag handle | `faGripDotsVertical` (FontAwesome Pro regular) |
| Actions menu | `faEllipsisVertical` icon button (34px width) → clone, delete, edit options |
| Section toggles | `isRepeatable` (boolean), `showInSummary` (boolean) |

#### Field Type Icon Mapping

A standardized mapping from data types to FontAwesome icons used in field bank UIs, custom field drawers, and form configuration panels.

| Data Type | Icon | FontAwesome Package |
|-----------|------|---------------------|
| Text | `faEdit` | `pro-light` |
| Paragraph | `faNoteSticky` | `pro-regular` |
| Date | `faCalendar` | `pro-light` |
| Date-Time | `faClock` | `pro-light` |
| Dropdown | `faList` | `pro-light` |
| Image | `faImage` | `pro-light` |
| Document | `faFile` | `pro-light` |
| Whole Number | `faInputNumeric` | `pro-light` |
| Decimal | `faInputNumeric` | `pro-light` |
| Phone Number | `faMobileScreen` | `pro-light` |
| Email | `faEnvelope` | `pro-light` |
| Barcode | `faBarcode` | `pro-regular` |
| User / Assignee | `faUser` | `pro-light` |
| Location | `faMapMarkerAlt` | `pro-light` |

These icons are also used in the `EntityCustomFields` component (`customFields.tsx`) and `TemplateFieldsMulti` (`templateFieldsMulti.tsx`).

#### Custom Field Drawer

Uses `CustomDrawer` (right-anchored) for adding/editing fields. Drawer content includes:

1. Field name (`TextField variant="filled"`)
2. Field type selector (dropdown with icons from the mapping above)
3. Required toggle (`Switch`)
4. Dropdown options editor (when type is Dropdown) with add/remove/reorder

#### ID Generation

New fields and sections use `uuidv7()` (from the `uuidv7` package) for generating unique identifiers client-side before saving to the server.

### 9.10 Workflow Status Management Pattern

A Formik-based form for managing workflow statuses organized into status categories (e.g., "Not Started", "In Progress", "Done"). Each category is a collapsible accordion containing its statuses.

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/workflowStatus.tsx`

#### Layout

| Element | Specification |
|---------|--------------|
| Form library | Formik |
| Category accordion | Collapsible card per status category |
| Status item | Name + color dot + drag handle + actions menu |
| Color picker | 9-color palette (see §1.4 Workflow Status Creation Palette) |
| Duration tracking | Multi-select checkboxes for statuses that should track time spent |
| Add status | Inline form at bottom of each category |
| API service | `ticketStatusesApi` (bulk update with `StatusChange` diff tracking) |

### 9.11 Workflow Transition Matrix Pattern

A matrix or diagram view for defining allowed transitions between workflow statuses. Users configure which status-to-status transitions are permitted.

**Reference implementation:** `src/app/dashboard/ticket-types/ticket-field-setup/[[...slug]]/tickets-tabs/workflowTransition.tsx`

#### View Toggle

Uses `ToggleButtonGroup` to switch between two representations:

| View | Icon | Description |
|------|------|-------------|
| Table / Matrix | `faTableRows` | Grid showing source statuses as rows, target statuses as columns, with checkboxes at intersections |
| Diagram | `faDiagramProject` | Visual node-and-arrow representation of allowed transitions |

#### Matrix View

| Element | Specification |
|---------|--------------|
| Row headers | Source statuses (with color dots) |
| Column headers | Target statuses (with color dots) |
| Cell | `Checkbox` -- checked = transition allowed |
| Diagonal | Disabled (a status cannot transition to itself) |
| Save | Bulk update via `workflowTransitionsApi` with `TransitionChange` diff tracking |

#### API Integration

| Service | Method | Purpose |
|---------|--------|---------|
| `ticketStatusesApi` | `getStatusesByType()` | Fetch available statuses for the matrix axes |
| `workflowTransitionsApi` | `getTransitions()` | Fetch current transition rules |
| `workflowTransitionsApi` | `bulkUpdateTransitions()` | Save changes as a diff (added/removed transitions) |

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

### 12.4 Authorization & Permission Guards

Pages that require specific roles or permissions wrap their entire content in a **permission guard** component. The guard checks the current user's authorization level and renders the page content only if the check passes.

| Guard Component | Path | Purpose |
|-----------------|------|---------|
| `AdminPermissionGuard` | `src/components/guards/admin-permission-guard.tsx` | Restricts page to admin users |
| `AuthGuard` | `src/components/guards/auth-guard.tsx` | Requires authenticated session |
| `IssuerGuard` | `src/components/guards/issuer-guard.tsx` | Multi-provider auth issuer check |

**Usage pattern:**

```tsx
const Page = () => {
  return (
    <AdminPermissionGuard>
      {/* Page content only renders if user is admin */}
    </AdminPermissionGuard>
  );
};
```

**Role-based UI within pages:** Beyond the page-level guard, individual actions may be conditionally rendered based on the current user's role. For example, "Reset Password" actions may only appear for system admins:

```tsx
const isCurrentUserSystemAdmin = currentUser?.isSystemAdmin || false;
// Used to conditionally include admin-only actions in menus
```

**Mockup / clone parity:** When duplicating a page that uses a permission guard, the guard wrapper must be preserved. Mock pages should wrap content in the same guard to ensure the authorization boundary is visually and structurally present.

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

---

## 15. Custom Component Library (`src/custom-components`)

Reusable, domain-aware components that extend the base MUI system. These are the building blocks used across dashboard pages.

### 15.1 Widget / KPI Card (`CustomWidgetCard`)

**Path:** `src/custom-components/custom-card/widgets-cards-component/custom-widget-card.tsx`

| Property | Value |
|----------|-------|
| Border radius | 20px |
| Default height | 118px |
| Avatar size | 48x48px |
| Avatar icon size | 24x24px (default) |
| Badge color | `#2ED61E` (green dot) |
| Title color | `text.secondary` |
| Amount color | `inherit.main` |
| Selected border | `primary.main` |
| Background | `inherit.main` (default) |

**Sizes:** `'small'` or `'large'` (controls grid width). Supports left/right avatar, badge overlay, dotted avatar border, clickable selection state.

**Behavioral pattern — Widget as Quick Filter:** Widget cards on listing pages serve a dual role: displaying KPI counts **and** acting as clickable quick filters for the associated DataGrid. See Section 9.6 for the full widget-to-filter interaction pattern. Key behavioral properties:

| Property | Value |
|----------|-------|
| Click handler | Emits `WidgetClickData` with `{ type, filter }` payload |
| Selected state | `primary.main` border highlight on the active widget card |
| "All" widget | Clears the filter (shows unfiltered dataset) |
| Count source | Dedicated stats/count API endpoint (e.g., `useUserCount`) separate from the grid query |
| Config-driven | Widget definitions (title, icon, count key, filter payload) stored in a `WIDGET_CONFIG` constant |

### 15.2 Chart Card (`CustomChartCard`)

**Path:** `src/custom-components/custom-card/charts-cards-component/custom-chart-card.tsx`

| Property | Value |
|----------|-------|
| Width / Height | 100% (fills parent) |
| Content padding | 16px |
| Header padding | 32px top/bottom |
| Tab height | 42px |
| Status background (light) | `primary.lightest` |
| Status background (dark) | `neutral.700` |
| Loading skeleton | 100px wide, 30px tall (title) |

Supports tabbed content with toggle button groups, optional status section, and configurable content padding (X/Y).

### 15.3 Gallery Card (`GalleryCard`)

**Path:** `src/custom-components/gallery-cards/card-item.tsx`

| Property | Value |
|----------|-------|
| Image min-height | 231px |
| Image fit | `object-fit: cover` |
| Border (default) | 2px solid transparent |
| Border (hover) | 2px solid `primary.main` |
| Checkbox opacity (image) | 0.6 |
| Transition | 200ms ease-in-out |

Three content types: **Document** (file icon + link + size + date + checkbox + menu), **Image** (full preview with overlay controls), **Video** (same as image with play indicator).

### 15.4 Group Button (`CustomGroupButton`)

**Path:** `src/custom-components/custom-group-button/custom-group-button.tsx`

| Property | Value |
|----------|-------|
| Menu min-width | 210px |
| Menu icon (xs) | 14px |
| Menu icon (lg) | 16px |
| Disabled items | Gray text, `not-allowed` cursor |

Split button layout: left action button + right caret dropdown. Supports divider items (`title: 'divider'`), custom content items (`title: 'custom'`), and icon + title + optional text per item.

### 15.5 Menu Button (`CustomMenuButton`)

**Path:** `src/custom-components/custom-menu-button/custom-menu-button.tsx`

| Property | Value |
|----------|-------|
| Icon button size | 34px |
| Button icon (xs) | 20px |
| Button icon (lg) | 24px |
| Menu icon (xs) | 20px |
| Menu icon (lg) | 24px |

Two variants: **Text Button** (full width with optional subtitle) and **Icon Button** (compact 34px). Supports external open state control via `customMenuOpen`.

### 15.6 Checklist Button (`CustomChecklistButton`)

**Path:** `src/custom-components/custom-checklist-button/custom-checklist-button.tsx`

| Property | Value |
|----------|-------|
| Menu item font weight | 500 |
| Menu item font size | 14--16px |
| Button colors | `'black'`, `'primary'`, `'inherit'`, `'white'` |

Dropdown button with checkbox-selectable menu items. Supports single-select (legacy `selectedValue`) and multi-select (`multiSelectSelectedValues`). Special "All" option via `allSelected` prop.

**Behavioral pattern — Date-Range Quick Filter:** On listing pages, `CustomChecklistButton` is used as a toolbar-integrated temporal filter offering date-range presets (Today, Yesterday, Last 7/14/30 days). The selected preset is stored in grid state and converted to absolute date ranges when building server query params. See Section 9.7 for the full pattern including standard presets and toolbar integration.

### 15.7 Accordion (`AccordianComponent`)

**Path:** `src/custom-components/custom-accordian/AccordianComponent.tsx`

| Property | Value |
|----------|-------|
| Summary height | 70px |
| Summary background | `rgba(99, 102, 241, 0.125)` (indigo alpha) |
| Item height (default) | 30px |
| Item height (expanded) | 48px |
| Selected chips visible | Max 3 + "+X more" chip |

Used for permission management. Parent accordion with switch toggle, child items with checkbox groups (`GenericCheckboxGroup`). Scrollable content area.

### 15.8 API Search Dropdown (`CustomApiSearchDropdown`)

**Path:** `src/custom-components/custom-api-search-dropdown/custom-api-search-dropdown.tsx`

| Property | Value |
|----------|-------|
| Min search length | 2 characters (default) |
| Debounce delay | 300ms (default) |
| Max results | 50 (default) |
| Sizes | `'small'` or `'medium'` |
| Variants | `'outlined'` (default), `'filled'`, `'standard'` |

Autocomplete with API-backed search. Uses AbortController for request cancellation. Supports single/multi-select, custom rendering (`renderOption`, `renderTags`), and response transformation.

### 15.9 Async Search Filter Input (`AsyncSearchFilterInput`)

**Path:** `src/custom-components/async-search-filter-input/async-search-filter-input.tsx`

| Property | Value |
|----------|-------|
| Min search length | 2 characters (default) |
| Debounce delay | 300ms (default) |
| Max results | 50 (default) |

DataGrid column filter input with async search and label persistence. Stores `_label` / `_labels` alongside filter values for cross-session display. Supports entity-aware search endpoints.

### 15.10 Assignee Edit Cell (`CustomAssigneeEditComponent`)

**Path:** `src/custom-components/custom-assignee-edit/custom-assignee-edit.tsx`

| Property | Value |
|----------|-------|
| Avatar size | 25x25px |
| Avatar font size | 12px |
| AvatarGroup max | 3 (multi-select) |
| TextField variant | `standard` |

DataGrid inline edit cell for assignee selection. Single mode shows Autocomplete with avatar startAdornment. Multi mode shows AvatarGroup with overflow indicator.

### 15.11 Custom Input Fields (`CustomEditableInputFields`)

**Path:** `src/custom-components/custom-input-fields/custom-editable-input-fields.tsx`

Multi-type input component supporting: **text**, **number**, **date** (DatePicker), **dropdown** (Autocomplete), and **file upload** (with cloud icon). Domain-specific variants exist for locations, move requests, and projects.

| Feature | Details |
|---------|---------|
| Validation | Regex patterns, min/max range, required fields |
| File upload icon | Cloud upload (FontAwesome) |
| File list | Collapsible, removable items |
| Date input | MUI X DatePicker integration |
| Dropdown | Autocomplete with `freeSolo` option |
| Grid defaults | lg=4, responsive md/xs widths |

### 15.12 Advanced Filters Panel (`AdvancedFiltersPanel`)

**Path:** `src/custom-components/custom-filter-view/custom-filter-view.tsx`

| Property | Value |
|----------|-------|
| Panel position | Dockable left or right |
| Filter types | Text (checkbox), Date, DateRange, DateTime, Dropdown (Autocomplete) |
| Quick filters | Labeled visual indicators |
| Pagination | "Show more" toggle for large lists |

Tabbed filter panel with categories, search within filters, expand/collapse toggles. Supports both drawer and inline panel modes. Exposes ref methods `handleClearAll()` and `resetTabValue()`.

### 15.13 DataGrid Style Presets

**Path:** `src/custom-components/custom-datagridpro/dataGridStyles.tsx`

Five reusable `SxProps` style objects for consistent DataGrid presentation:

| Preset | Use Case |
|--------|----------|
| `dataGridStylesListView` | Standard list view (compact) |
| `dataGridStylesDrawerFullpage` | Full-page within a drawer |
| `dataGridStylesDrawerListView` | List view within a drawer |
| `dataGridStylesMediaView` | Media/gallery grid view |
| `dataGridStylesDrawerMediaView` | Media view within a drawer |

**Performance optimizations:** `contentVisibility: 'auto'` (skip off-screen rows), `containIntrinsicSize: '0 52px'` (estimated row height). Hover effects toggle action button opacity. Column separators show on hover.

### 15.14 Manufacturer Selector (`ManufacturerSelector`)

**Path:** `src/custom-components/manufacturer-management/ManufacturerSelector.tsx`

Compound component combining Autocomplete selection + creation drawer. Auto-selects newly created manufacturers. Drawer form fields: name (required), email (format validated), phone, address (max 500 chars). Drawer width defaults to `50vw`.

### 15.15 Recursive / Nested Menu (`RecursiveMenuItem`)

**Path:** `src/custom-components/multilevel-menu/RecursiveMenuItem.jsx`

Recursive menu item renderer for nested menus of arbitrary depth. Caret icon indicates submenus. Submenus open on hover/click; click-outside closes submenus.

### 15.16 Password Tooltip (`PasswordTooltipContent`)

**Path:** `src/custom-components/password-tooltip-content/password-tooltip-content.tsx`

| Property | Value |
|----------|-------|
| Valid color | `#5aba8a` (green) |
| Invalid color | `#cdcdcd` (gray) |

Renders a checklist of password requirements with check icons. Each requirement has `text` and `valid` boolean.

### 15.17 TopNav Favorite / Action Icons

**Path:** `src/custom-components/topnav-fav-icon/`

Domain-specific top-navigation action menus for Assets, Projects, Tickets, and Locations. Each includes a star checkbox (favorite toggle) and an ellipsis menu with contextual actions (Edit, Delete, Archive, Print, Export). Destructive actions trigger confirmation dialogs with cascading-delete warnings.

### 15.18 Avatar Background Colors

**Path:** `src/custom-components/avatar-background-color/avatarBgColor.tsx`

A palette of **25 color pairs** (dark + lighter variant) for consistent avatar backgrounds:

| Examples | Hex |
|----------|-----|
| Peach | `#FFDDC1` |
| Light Yellow | `#F9EBB2` |
| Light Pink | `#FFD1DC` |
| Mint Green | `#B5EAD7` |
| Powder Blue | `#B5D8EB` |

Utilities: `getRandomColor()`, `getColorByIndex(index)` (cyclic), `getLighterColorByIndex(index)`.

### 15.19 Custom Snackbar

**Path:** `src/sections/components/custom-snackbar/custom-snackbar.tsx`

| Property | Value |
|----------|-------|
| Position | Bottom-left |
| Min width | 300px |
| Auto-hide | 4000ms |
| Transition | Slide from right |

Integrates with `useUI()` hook to map and display a snackbar queue from UI context.

---

## 16. Utility Functions (`src/custom-components/reusable-functions/functions.tsx`)

Shared utility functions and styled components used across the application.

### 16.1 Color & Styling Utilities

| Function | Purpose | Signature |
|----------|---------|-----------|
| `convertHexToRGBA` | Hex to RGBA with opacity | `(hexCode: string, opacity?: number) => string` |
| `stringAvatar` | Extract initials from a name | `(name: string) => { children: string }` |

`convertHexToRGBA` handles 3-digit (`#RGB`) and 6-digit (`#RRGGBB`) hex formats. Normalizes opacity values > 1 by dividing by 100.

### 16.2 Debounce Utility

Listing pages that use server-side search or filtering need debounced handlers to avoid excessive API calls on every keystroke. The standard pattern is a `useDebouncedCallback` hook.

| Property | Value |
|----------|-------|
| Search debounce | 500ms |
| Filter debounce | 1000ms |

**Implementation:** The hook wraps a callback in a `setTimeout`, clearing any pending timeout on each invocation. It uses `useRef` to keep the callback reference fresh without re-creating the debounced function.

```tsx
function useDebouncedCallback<T extends (...args: any[]) => any>(callback: T, delay: number): T {
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const callbackRef = useRef(callback);

  useEffect(() => { callbackRef.current = callback; }, [callback]);

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => callbackRef.current(...args), delay);
    },
    [delay]
  ) as T;

  useEffect(() => {
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);

  return debouncedCallback;
}
```

**Usage in listing pages:**

```tsx
const handleSearchSubmit = useDebouncedCallback((query: string) => {
  gridState.setSearchQuery(query);
  gridState.setPaginationModel({ ...gridState.paginationModel, page: 0 });
}, 500);

const handleFilterChange = useDebouncedCallback((newFilterModel: GridFilterModel) => {
  gridState.setFilterModel(newFilterModel);
  gridState.setPaginationModel({ ...gridState.paginationModel, page: 0 });
}, 1000);
```

Note: Both handlers reset pagination to page 0 when the search or filter changes to ensure the user sees results from the beginning.

### 16.3 Date & Time Formatters

| Function | Purpose | Output Example |
|----------|---------|----------------|
| `formatCustomDate` | Short date | `"Jan 15"` |
| `formatCustomCompleteDate` | Multi-format date | See formats below |
| `formatCustomTime` | Multi-format time | `"14:30:45"` or `"02:30 PM"` |
| `formatExportTimestamp` | Filename-safe timestamp | `"15-01-2024 02:30 PM"` |

**Supported date formats:** EUR (`DD/MM/YYYY`, `DD.MM.YYYY`), USA (`MM/DD/YYYY`), JIS (`YYYY/MM/DD`, `YYYY-MM-DD`), DMY (`Monday, 15 Jan 2024`), MDY (`Jan 15, 2024`), YMD (`2024, Jan 15`), JUL (`YYYY - DDD`), ISO (`YYYY-MM-DD`).

**Supported time formats:** HMS/EUR/JIS/ISO (`HH:MM:SS` 24h), USA (`HH:MM:SS AM/PM`, `HH:MM AM/PM`), Short (`HH:MM`).

### 16.4 Styled DataGrid Components

| Component | Purpose |
|-----------|---------|
| `StyledDataGrid` | DataGridPremium with custom inactive-row styling (muted colors via `convertHexToRGBA`) |
| `StyledGridOverlay` | Theme-aware empty state container with SVG fill colors for dark/light modes |

### 16.5 Empty State Overlay Components

| Component | Default Text | Props |
|-----------|-------------|-------|
| `CustomNoRowsOverlay` | "No records found" | `text?`, `description?` |
| `CustomNoMediaOverlay` | "No media attached" | None |
| `CustomNoDocumentOverlay` | "No documents attached" | None |
| `CustomNoVideoOverlay` | "No videos attached" | None |
| `CustomNoResultOverlay` | "Sorry, no results found" | None |
| `NoRowsProjectLocations` | "No Rows" | `loadingState`, `buttonText1/2`, `buttonVariant1/2`, `noRowsMessage`, `buttononClick1/2` |
| `NoRowsWithMsg` | "No Rows" | `loadingState`, `noRowsMessage` |

All overlay components render a centered SVG briefcase/document illustration above the message text. Loading-capable variants show `Skeleton` components when `loadingState` is true.

### 16.6 Navigation & Links

| Component/Function | Purpose |
|---------------------|---------|
| `CustomRouterLink` | Next.js `Link` wrapper with `passHref`, no text-decoration, Box-wrapped children |
| `replaceWithAnchorTag` | Replaces substring in text with a bold `<a>` tag (`target="_blank"`, `rel="noreferrer"`) |

---

## 17. Showcase Component Library (`src/sections/components`)

A library of **~99 presentational demo components** organized by category. These serve as reference implementations of the design system and are used for visual regression testing and developer onboarding.

### 17.1 Categories

| Category | Count | Description |
|----------|-------|-------------|
| **Buttons** | 3 | Variant showcase (contained/outlined/text), icon buttons, dropdown button groups |
| **Charts** | 13 | ApexCharts: bar, line, area, pie, donut, radialBar. Heights: 280--375px |
| **Colors** | 2 | Theme palette swatches (46x46px, border-radius 10px) |
| **Custom Snackbar** | 1 | Notification queue with slide transition |
| **Detail Lists** | 8 | Key-value displays: asset balance, contact details, order info |
| **FF Checkbox Dropdown** | 1 | Dropdown with delete workflow and confirmation dialog |
| **Forms** | 16 | Login, registration, checkout, profile, filters, WYSIWYG editor, multi-step |
| **Grid Lists** | 6 | Card grids: blog posts, products (xs:12 md:4 layout) |
| **Grouped Lists** | 11 | Activity feeds, user lists with avatars and timestamps |
| **Inputs** | 5 | Checkbox groups, radio cards, switches, text fields, date+select combos |
| **Modals** | 10 | Email composer (600px wide, 500px min-height), notifications panel (320px max-width) |
| **Page Not Found** | 1 | 404 page with 200x200px illustration, `min-height: calc(100vh - 162px)` |
| **Quick Stats** | 9 | KPI cards with donut charts, sparklines, linear progress, severity pills |
| **Tables** | 11 | Orders, projects, products with sort, pagination, search, bulk actions |
| **Typography** | 1 | Full type scale showcase (h1--h6, subtitle, body, caption, overline) |

### 17.2 Chart Type Reference

| Type | Components | Key Dimensions |
|------|-----------|----------------|
| Bar (vertical) | Chart1, Chart5, Chart12 | columnWidth 40%, real-time updates (3s interval) |
| Bar (horizontal) | Chart11 | barHeight 45, distributed colors |
| Bar (stacked) | Chart6, Chart12 | Min-width 700px (scrollable), alpha gradient fills |
| Line | Chart2, Chart7 | Dual Y-axis, smooth curve, markers 6px |
| Area | Chart4, Chart9, Chart13 | Gradient fill (0.5 to 0 opacity), straight/smooth curves |
| Donut | Chart8 | No stroke, expandOnClick false |
| Pie | Chart10 | Numeral-formatted legend items |
| Radial Bar | Chart3 | Hollow center 60%, single-value gauge |

### 17.3 Form Pattern Reference

| Pattern | Components | Key Features |
|---------|-----------|--------------|
| Profile/CRUD | Form1, Form5 | Grid md:6, TextField + Switch combos |
| Filter/Search | Form2 | Chips with delete, MultiSelect dropdowns |
| Settings | Form3 | Grouped checkboxes by category |
| Password | Form4 | Grid md:4, confirmation field |
| Event/Date | Form6 | DateTimePicker, all-day switch |
| Contact | Form7 | OutlinedInput, multiline 6 rows, full-width CTA |
| Multi-step | Form13 | Numbered circle steps (1, 2, 3), RadioGroup payment |
| Order Summary | Form14 | ListItem with 100x100px image, quantity select |
| Auth (Login) | Form15 | Container maxWidth sm, Card with logo |
| Auth (Register) | Form16 | Same as login structure + policy checkbox |
| Rich Text | Form10 | QuillEditor 400px height |

### 17.4 Common Demo Patterns

All showcase components share these conventions:

- **Data:** Hardcoded realistic mock data (no Lorem Ipsum)
- **Theme-aware:** `useTheme()` with dark/light conditional styling
- **Grid layout:** `xs={12} md={6} lg={3}` responsive breakpoints
- **Card structure:** `CardHeader` + `Divider` + `CardContent` + `CardActions`
- **Number formatting:** `numeral` library (`$0,0.00` format)
- **Date formatting:** `date-fns` (`format`, `formatDistanceToNowStrict`)
- **Icons:** Primarily `@untitled-ui/icons-react`
- **Status mapping:** `{ complete: 'success', pending: 'warning', rejected: 'error' }`

---

## 18. State Management Guidance

### 18.1 When to Use Zustand vs. React Hooks

The application uses **Zustand** for global/cross-component state and **React hooks** (`useState`, `useCallback`, `useMemo`) for page-scoped state. The choice depends on scope and persistence needs.

| Criterion | Use Zustand Store | Use React Hook (custom or inline) |
|-----------|-------------------|-----------------------------------|
| **Scope** | Shared across multiple pages or components (e.g., auth, UI context, app settings) | Scoped to a single page or component tree |
| **Persistence** | State needs to survive navigation (e.g., `persist` middleware with `localStorage`) | State resets on page unmount is acceptable |
| **Complexity** | Global actions consumed by unrelated components | Self-contained logic with computed derivations |
| **Examples** | `auth-store.ts`, `app-store.ts`, UI context stores | `useUserGridState`, `useUserDialogs` |

### 18.2 Grid State Hook Pattern

Listing pages manage complex grid state (pagination, sorting, filtering, search, selection, density, widget filters) via a dedicated custom hook rather than scattering `useState` calls across the page component. This hook:

- Encapsulates all grid-related state in one place
- Exposes a single `queryParams` computed object for TanStack Query
- Persists user preferences (e.g., density) to `localStorage`
- Provides helper methods: `resetFilters()`, `clearSelection()`, `applyWidgetFilter()`

**Naming convention:** `use{Entity}GridState` (e.g., `useUserGridState`, `useTicketGridState`).

```tsx
const gridState = useUserGridState();
// gridState.queryParams  — ready for TanStack Query
// gridState.paginationModel, gridState.sortModel, gridState.filterModel — for DataGrid props
// gridState.selectedRowIds — for bulk actions
// gridState.density — for DataGrid density prop (persisted to localStorage)
```

### 18.3 Dialog State Hook Pattern

Pages with multiple confirmation dialogs use a dedicated dialog state hook that manages which dialog is open and whether the action is row-level (single item) or bulk.

**Naming convention:** `use{Entity}Dialogs` (e.g., `useUserDialogs`).

```tsx
const dialogs = useUserDialogs();
// dialogs.openDialog       — currently open dialog type (or null)
// dialogs.isRowLevel       — true if triggered from a row action menu, false if from bulk toolbar
// dialogs.openDialogFor(type, isRowLevel?)  — open a specific dialog
// dialogs.closeDialog()    — close the current dialog
```

This separates dialog state management from business logic, keeping the page component focused on handlers and rendering.
