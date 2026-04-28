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
 * To add a component:
 *   1. Add its Pydantic props model to backend `COMPONENT_CATALOG` and the
 *      Literal union on `RenderComponentParams.name`.
 *   2. Add the React component file in this folder.
 *   3. Add the entry below: name → { Component: lazy(...), schema: zod }.
 */

// ---- DataTableCard ----

const TableColumnSchema = z.object({
  key: z.string(),
  label: z.string(),
});

const DataTableCardPropsSchema = z.object({
  title: z.string(),
  columns: z.array(TableColumnSchema),
  rows: z.array(z.record(z.string(), z.any())),
  totalCount: z.number().int().nullable().optional(),
});

// ---- Registry ----

export type DynamicComponentName = 'DataTableCard';

export interface DynamicComponentEntry {
  Component: React.LazyExoticComponent<React.ComponentType<any>>;
  schema: ZodType;
}

export const DYNAMIC_COMPONENTS: Record<DynamicComponentName, DynamicComponentEntry> = {
  DataTableCard: {
    Component: lazy(() => import('../data-table-card')),
    schema: DataTableCardPropsSchema,
  },
};

export function getDynamicComponent(name: string): DynamicComponentEntry | null {
  return (DYNAMIC_COMPONENTS as Record<string, DynamicComponentEntry>)[name] ?? null;
}
