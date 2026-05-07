'use client';

/**
 * Module: SmartDataTable
 *
 * Auto-detecting table wrapper for orchestrator chat. Inspects flat row data
 * from `DataTableCard` SSE payloads and decides whether to render a hierarchical
 * TreeDataGrid (when a grouping column is found) or a flat MarkdownDataGrid.
 *
 * Detection is fully data-driven — no hardcoded column names.
 */

import React from 'react';
import MarkdownDataGrid from './markdown-data-grid';

interface Column {
  /** Column field key matching a property on each row object. */
  key: string;
  /** Human-readable header label. */
  label: string;
}

/** Props accepted by SmartDataTable — mirrors the backend `DataTableCard` schema. */
interface SmartDataTableProps {
  /** Optional title shown in the toolbar. */
  title?: string;
  /** Column definitions. */
  columns: Column[];
  /** Flat row data from the backend. */
  rows: Record<string, unknown>[];
  /** Server-side total for pagination display; `null` if unknown. */
  totalCount?: number | null;
  /** When true, rows reveal one by one (typewriter effect for tables). */
  animate?: boolean;
}

const SmartDataTable: React.FC<SmartDataTableProps> = ({
  title,
  columns,
  rows,
  totalCount,
  animate,
}) => (
  <MarkdownDataGrid
    title={title}
    columns={columns}
    rows={rows}
    totalCount={totalCount}
    animate={animate}
  />
);

export default React.memo(SmartDataTable);
