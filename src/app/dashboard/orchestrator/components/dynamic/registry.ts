'use client';

import React, { lazy } from 'react';
import { z, type ZodType } from 'zod';

/**
 * Frontend mirror of `Augment-Orchestrator/src/orchestrator/tools/component_catalog.py`.
 *
 * The backend's Pydantic catalog is the single source of truth. The Zod schemas
 * here are a defensive runtime check before mounting a component — they catch
 * any drift between backend and frontend during development. Keep them in sync.
 *
 * Component → React mapping:
 *   - DataTableCard         → SmartDataTable (flat rows; degrades to MarkdownDataGrid)
 *   - NestedDataTableCard   → TreeDataGrid   (grouped rows via `hierarchy[]`)
 *   - MarkdownDataGrid / TreeDataGrid are kept as direct aliases for callers that
 *     need to bypass auto-detection.
 *
 * To add a component:
 *   1. Add its Pydantic props model to backend `COMPONENT_CATALOG` and the
 *      Literal union on `RenderComponentParams.name`.
 *   2. Add the React component file in this folder.
 *   3. Add the entry below: name → { Component: lazy(...), schema: zod }.
 */

// ---- Shared column / table schema ----

const TableColumnSchema = z.object({
  key: z.string(),
  label: z.string(),
});

const TablePropsSchema = z.object({
  title: z.string().optional(),
  columns: z.array(TableColumnSchema),
  rows: z.array(z.record(z.string(), z.any())),
  totalCount: z.number().int().nullable().optional(),
});

// const TreeTablePropsSchema = z.object({
//   title: z.string().optional(),
//   columns: z.array(TableColumnSchema),
//   rows: z.array(
//     z.object({
//       id: z.union([z.string(), z.number()]),
//       hierarchy: z.array(z.string()),
//     }).passthrough(),
//   ),
//   defaultExpandedDepth: z.number().int().optional(),
// });

// ---- Registry ----

/** Backend component name literals recognised by the dynamic renderer. */
export type DynamicComponentName =
  | 'DataTableCard'
  | 'NestedDataTableCard'
  | 'MarkdownDataGrid'
  | 'TreeDataGrid';

/** A registry entry pairing a lazy-loaded React component with its Zod validation schema. */
export interface DynamicComponentEntry {
  /** Lazy-loaded React component mounted by `DynamicComponentRenderer`. */
  Component: React.LazyExoticComponent<React.ComponentType<any>>;
  /** Zod schema used for runtime prop validation before mounting. */
  schema: ZodType;
}

const LazySmartDataTable = lazy(() => import('../smart-data-table'));
const LazyMarkdownDataGrid = lazy(() => import('../markdown-data-grid'));
// const LazyTreeDataGrid = lazy(() => import('../tree-data-grid'));

export const DYNAMIC_COMPONENTS: Partial<Record<DynamicComponentName, DynamicComponentEntry>> = {
  DataTableCard: {
    Component: LazySmartDataTable,
    schema: TablePropsSchema,
  },
  // NestedDataTableCard: {
  //   Component: LazyTreeDataGrid,
  //   schema: TreeTablePropsSchema,
  // },
  // NestedDataTableCard: {
  //   Component: LazyMarkdownDataGrid,
  //   schema: TablePropsSchema,
  // },
  MarkdownDataGrid: {
    Component: LazyMarkdownDataGrid,
    schema: TablePropsSchema,
  },
  // TreeDataGrid: {
  //   Component: LazyTreeDataGrid,
  //   schema: TreeTablePropsSchema,
  // },
  // TreeDataGrid: {
  //   Component: LazyMarkdownDataGrid,
  //   schema: TablePropsSchema,
  // },
};

/** Looks up a component entry by backend name. Returns `null` for unknown names. */
export function getDynamicComponent(name: string): DynamicComponentEntry | null {
  return (DYNAMIC_COMPONENTS as Record<string, DynamicComponentEntry>)[name] ?? null;
}
