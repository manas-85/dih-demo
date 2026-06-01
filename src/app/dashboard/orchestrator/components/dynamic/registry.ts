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

// ---- Registry ----

/** Backend component name literals recognised by the dynamic renderer. */
export type DynamicComponentName =
  | 'DataTableCard'
  | 'MarkdownDataGrid';

/** A registry entry pairing a lazy-loaded React component with its Zod validation schema. */
export interface DynamicComponentEntry {
  /** Lazy-loaded React component mounted by `DynamicComponentRenderer`. */
  Component: React.LazyExoticComponent<React.ComponentType<any>>;
  /** Zod schema used for runtime prop validation before mounting. */
  schema: ZodType;
}

const smartDataTableImport = () => import('../data-grid/smart-data-table');
const markdownDataGridImport = () => import('../data-grid/markdown-data-grid');

const LazySmartDataTable = lazy(smartDataTableImport);
const LazyMarkdownDataGrid = lazy(markdownDataGridImport);

export const DYNAMIC_COMPONENTS: Record<DynamicComponentName, DynamicComponentEntry> = {
  DataTableCard: {
    Component: LazySmartDataTable,
    schema: TablePropsSchema,
  },
  MarkdownDataGrid: {
    Component: LazyMarkdownDataGrid,
    schema: TablePropsSchema,
  },
};

/** Looks up a component entry by backend name. Returns `null` for unknown names. */
export function getDynamicComponent(name: string): DynamicComponentEntry | null {
  return DYNAMIC_COMPONENTS[name as DynamicComponentName] ?? null;
}

let _preloaded = false;
/** Eagerly load all dynamic component chunks. Resolves once every chunk is cached. */
export function preloadDynamicComponents(): Promise<void> {
  if (_preloaded) return Promise.resolve();
  _preloaded = true;
  return Promise.all([smartDataTableImport(), markdownDataGridImport()]).then(() => {});
}
