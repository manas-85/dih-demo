# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev                  # Next.js dev server (Turbopack)

# Build
npm run build                # Standard build
npm run build:qa             # Build with .env.qa
npm run build:production     # Build with .env.production

# Quality
npm run lint                 # ESLint
npm run lint:fix             # ESLint with auto-fix
npm run format               # Prettier write
npm run type-check           # TypeScript (no emit)

# Testing
npm run test                 # Jest unit tests
npm run test:watch           # Jest watch mode
npm run test:coverage        # Coverage report (80% threshold)
npm run test:e2e             # Playwright E2E
npm run storybook            # Component docs (port 6006)

# Analysis
npm run analyze              # Webpack Bundle Analyzer
```

## Architecture

This is a multi-tenant enterprise platform (Next.js 16 App Router, React 19, MUI v5) for field operations management — assets, locations, users, tickets, analytics, and AI modules.

### App Router Structure

Pages live under `src/app/`. All primary application routes are under `src/app/dashboard/`. Use `src/paths.ts` as the single source of truth for all route strings — never hardcode paths.

```
src/app/
  api/            # Next.js API routes (proxies to backend)
  auth/           # Auth pages (JWT, Auth0, Firebase, Amplify)
  dashboard/      # Main application (assets, locations, users, tickets, etc.)
  errors/         # Error boundary pages
```

Root layout sets `dynamic = 'force-dynamic'` — no static caching at the page level.

### State Management: Two Layers

**Client state** — Zustand stores in `src/lib/stores/`, all using `devtools + persist` middleware:
- `useAppStore` — theme, sidebar, tenant, notifications
- `useAuthStore` — token, user, auth status
- Domain stores: `useAugmentAiStore`, `useChatStore`, `useCalendarStore`, `useKanbanStore`

**Server state** — TanStack React Query v5 (staleTime: 1 min, gcTime: 5 min, retry: 3). Setup in `src/providers/query-provider/`.

### API Layer

`src/lib/api/client.ts` — Axios instance with interceptors for:
- Bearer token injection from `useAuthStore`
- `X-Tenant-Id` header
- `X-Correlation-ID` header
- Rate limiting via `defaultRateLimiter`
- Automatic 401 token refresh via `unifiedTokenRefreshManager`

Domain API services (e.g., `src/lib/api/tickets.ts`) are class-based and use this client. React Query hooks for each domain live in `src/lib/hooks/use-<domain>-grid.ts` and `use-<domain>-mutations.ts`.

### Hook Conventions

- `use-<domain>-grid.ts` — query hook for data grid server-side operations (pagination, sorting, filtering)
- `use-<domain>-mutations.ts` — mutation hooks (create, update, delete) with cache invalidation
- `use-<domain>-grid-state.ts` — persistent DataGrid UI state (column widths, filter panel, density)
- `use-persistent-data-grid-state.ts` — shared base for grid state persistence to localStorage

### Component Architecture

- `src/components/` — generic, reusable UI components
- `src/custom-components/` — domain-specific or heavily customized MUI components (50+ specialized components)
- `src/sections/` — full page sections and templates
- `src/layouts/` — layout shells (root, dashboard, auth)

Heavy third-party components (ApexCharts, PDF renderer, maps, Gantt) are dynamically imported.

### Data Grid Pattern (MUI X DataGrid Premium)

The project uses MUI X DataGrid Premium extensively. Custom grid components are in `src/custom-components/custom-datagridpro/`. Persistent state (column order, density, filter panel open) is handled via `usePersistentDataGridState` hooked to localStorage keys per grid instance.

### Authentication

Multi-provider auth is configured in `src/config.ts`. Active provider is set via `NEXT_PUBLIC_AUTH_STRATEGY` env var. The JWT provider (`src/providers/auth/`) is primary. Auth context is consumed via `useAuth()` from `src/lib/hooks/use-auth.ts`.

### Environment Variables

- `NEXT_PUBLIC_API_URL` — backend base URL
- `NEXT_PUBLIC_AUTH_STRATEGY` — active auth provider (`jwt` | `auth0` | `firebase` | `amplify`)
- `NEXT_PUBLIC_MAPBOX_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` — map providers
- `NEXT_PUBLIC_POSTHOG_KEY` — analytics

Copy `.env.example` to `.env.local` for local development.

### TypeScript Path Aliases

`@/` maps to `src/`. All imports should use `@/` — no relative `../` climbing.

## Git Commit Rules

From `.cursor/rules/atomic-git-commits.mdc`:
- **Never bundle unrelated changes** into one commit
- Conventional prefixes only: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`, `style:`, `perf:`, `ci:`, `build:`
- Ask for confirmation before committing if **more than 5 files** are involved
- No `--no-verify`, no AI attribution in commit messages
