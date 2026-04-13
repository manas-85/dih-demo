---
name: scaffold-store
description:
  Scaffold a Zustand store with devtools and persist middleware, typed state/actions, selector hooks, and automatic
  registration in the stores index. Follows the exact pattern from app-store.ts.
argument-hint: <store-name> [--fields <field1:type=default,field2:type=default,...>] [--persist <field1,field2,...>] [--no-persist]
---

# Scaffold Store — Zustand Store with Devtools & Persist

You are scaffolding a Zustand store in the Augment-UI project. Given a store name, you generate a fully typed store file with devtools and persist middleware, selector hooks, and register it in the stores index.

## Input

Parse `$ARGUMENTS` to extract:

- **store-name** (required, positional): The name of the store in kebab-case (e.g., `notifications`, `filters`, `sidebar`). If the user provides PascalCase or camelCase, convert to kebab-case automatically. The word "store" should NOT be included — it is appended automatically.
- **--fields**: Optional. Comma-separated `fieldName:type=defaultValue` entries defining the store state (e.g., `isOpen:boolean=false,selectedId:string|null=null,items:Item[]=[]`). If omitted, generate a minimal example store with `isLoading` and `error` fields.
- **--persist**: Optional. Comma-separated list of field names to persist to localStorage. If omitted, all non-function, non-transient fields are persisted. Use `--no-persist` to skip persist middleware entirely.
- **--no-persist**: Optional flag. If present, do not wrap with `persist` middleware — only use `devtools`.

## Naming Conventions

| Artifact          | Convention                               | Example (`notifications`)                  |
| ----------------- | ---------------------------------------- | ------------------------------------------ |
| Store file        | `src/lib/stores/<kebabName>-store.ts`    | `src/lib/stores/notifications-store.ts`    |
| Store hook        | `use<PascalName>Store`                   | `useNotificationsStore`                    |
| PascalCase name   | Kebab → PascalCase                       | `Notifications`                            |
| DevTools label    | `<PascalName>Store`                      | `NotificationsStore`                       |
| Persist key       | `<kebabName>-store`                      | `notifications-store`                      |

## Step 1: Validate and Prepare

1. **Check if the store file already exists** at `src/lib/stores/<kebabName>-store.ts`. If it does, STOP and warn the user. Wait for confirmation.

2. **Derive names:**
   - `kebabName` = store name in kebab-case (e.g., `notifications`)
   - `PascalName` = PascalCase (e.g., `Notifications`)
   - `camelName` = camelCase (e.g., `notifications`)

3. **Parse fields** from `--fields` or use defaults:
   ```
   isLoading: boolean = false
   error: string | null = null
   ```

4. **For each state field, auto-generate a setter action:**
   - `fieldName: type` → `setFieldName: (fieldName: type) => void`
   - Boolean fields also get a toggle: `toggleFieldName: () => void`
   - Array fields also get `addItem` / `removeItem` actions
   - Nullable fields also get a `clearFieldName: () => void`

5. **Determine persist fields** from `--persist`, all fields, or none (`--no-persist`).

## Step 2: Generate Store File

**Path:** `src/lib/stores/<kebabName>-store.ts`

### With persist (default):

```typescript
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// ── Types ───────────────────────────────────────────────────

interface <PascalName>StoreState {
  // State
  <for each field>
  <fieldName>: <type>;
  </for each>

  // Actions
  <for each field, generate appropriate setters>
  set<FieldPascal>: (<fieldName>: <type>) => void;
  </for each>
  <for boolean fields>
  toggle<FieldPascal>: () => void;
  </for boolean>
  <for nullable fields>
  clear<FieldPascal>: () => void;
  </for nullable>
  <for array fields>
  add<SingularFieldPascal>: (item: <arrayItemType>) => void;
  remove<SingularFieldPascal>: (id: string) => void;
  </for array>
  reset: () => void;
}

// ── Initial State ───────────────────────────────────────────

const initialState = {
  <for each field>
  <fieldName>: <defaultValue>,
  </for each>
};

// ── Store ───────────────────────────────────────────────────

export const use<PascalName>Store = create<<PascalName>StoreState>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,

        // Actions
        <for each field>
        set<FieldPascal>: (<fieldName>) => {
          set({ <fieldName> }, false, 'set<FieldPascal>');
        },
        </for each>

        <for boolean fields>
        toggle<FieldPascal>: () => {
          set(
            (state) => ({ <fieldName>: !state.<fieldName> }),
            false,
            'toggle<FieldPascal>'
          );
        },
        </for boolean>

        <for nullable fields>
        clear<FieldPascal>: () => {
          set({ <fieldName>: null }, false, 'clear<FieldPascal>');
        },
        </for nullable>

        <for array fields>
        add<SingularFieldPascal>: (item) => {
          set(
            (state) => ({ <fieldName>: [...state.<fieldName>, item] }),
            false,
            'add<SingularFieldPascal>'
          );
        },

        remove<SingularFieldPascal>: (id) => {
          set(
            (state) => ({ <fieldName>: state.<fieldName>.filter((item) => item.id !== id) }),
            false,
            'remove<SingularFieldPascal>'
          );
        },
        </for array>

        reset: () => {
          set(initialState, false, 'reset');
        },
      }),
      {
        name: '<kebabName>-store',
        partialize: (state) => ({
          <for each persist field>
          <fieldName>: state.<fieldName>,
          </for each>
        }),
      }
    ),
    { name: '<PascalName>Store' }
  )
);

// ── Selectors ───────────────────────────────────────────────

<for each field, export a selector hook>
export const use<FieldPascal> = () => use<PascalName>Store((state) => state.<fieldName>);
</for each>
```

### Without persist (`--no-persist`):

```typescript
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// ── Types ───────────────────────────────────────────────────

interface <PascalName>StoreState {
  // (same as above)
}

const initialState = {
  // (same as above)
};

// ── Store ───────────────────────────────────────────────────

export const use<PascalName>Store = create<<PascalName>StoreState>()(
  devtools(
    (set) => ({
      ...initialState,

      // Actions (same as above, without persist wrapper)
    }),
    { name: '<PascalName>Store' }
  )
);

// ── Selectors ───────────────────────────────────────────────
// (same as above)
```

## Step 3: Register in Stores Index

**Path:** `src/lib/stores/index.ts`

Append the new store export to the existing index file:

```typescript
export { use<PascalName>Store } from './<kebabName>-store';
```

If the store has exported types that other modules might need, also add:

```typescript
export type { <any exported interfaces> } from './<kebabName>-store';
```

**Important:** Read the existing `index.ts` first and append — do NOT overwrite the file. Maintain the existing style (named exports, comment structure).

## Step 4: Output Summary

```
## Zustand Store Scaffolded: <PascalName>Store

✅ Created / Updated:

| File | Path | Action |
|------|------|--------|
| Store | `src/lib/stores/<kebabName>-store.ts` | Created |
| Index | `src/lib/stores/index.ts` | Updated (added export) |

### State Fields
| Field | Type | Default | Persisted |
|-------|------|---------|-----------|
<for each field>
| `<fieldName>` | `<type>` | `<default>` | <yes/no> |
</for each>

### Generated Actions
<for each action>
- `<actionName>(<params>)` — <description>
</for each>
- `reset()` — reset all state to initial values

### Selector Hooks
<for each field>
- `use<FieldPascal>()` — subscribe to `<fieldName>` only
</for each>

### Usage
```typescript
import { use<PascalName>Store } from '@/stores/<kebabName>-store';

// Full store access
const { <fieldName>, set<FieldPascal>, reset } = use<PascalName>Store();

// Optimized selector (only re-renders when this field changes)
const <fieldName> = use<FieldPascal>();
```
```

## Important Rules

- **Never overwrite existing files** without user confirmation (except `index.ts` which is appended to).
- **Follow the exact pattern from `app-store.ts`** — `create()` with `devtools(persist(...))` nesting, action names as third arg to `set()`, `partialize` for selective persistence.
- **Use path aliases** (`@/`) for all imports.
- **All generated code must be valid TypeScript** — fully typed state interface, no `any`.
- **Kebab-case for file names**, PascalCase for types/hooks.
- **Extract `initialState` as a const** outside the store — used by the `reset` action.
- **Always include a `reset` action** that restores initial state.
- **Always include selector hooks** for each state field — optimizes re-renders.
- **`false` as second arg to `set()`** — prevents immediate notification batching.
- **Action name string as third arg to `set()`** — enables Redux DevTools action labeling.
- **If custom types are needed** (e.g., for array item types), define them in the same file above the store interface. Only if they're shared across multiple files should they go in `src/types/`.
