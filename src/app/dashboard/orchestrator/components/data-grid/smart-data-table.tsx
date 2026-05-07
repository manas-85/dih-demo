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

import React, { useMemo } from 'react';
import MarkdownDataGrid from './markdown-data-grid';
import TreeDataGrid from './tree-data-grid';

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

/** Result of grouping detection — which column to group by and the grouped rows. */
interface GroupingResult {
  /** Index of the detected grouping column in the `columns` array. */
  colIndex: number;
  /** Map of group label → rows belonging to that group. */
  groups: Map<string, Record<string, unknown>[]>;
}

/**
 * Detects whether any column acts as a natural grouping key using a
 * contiguous-runs heuristic.
 *
 * A column qualifies when its values form contiguous blocks (e.g. "A,A,A,B,B,C")
 * rather than being interleaved ("A,B,A,C"). Formally: the number of value
 * transitions equals `uniqueCount - 1`, meaning each distinct value appears in
 * exactly one contiguous run. When multiple columns qualify, the one with the
 * fewest unique values (strongest grouping signal) wins.
 *
 * @returns The best grouping result, or `null` if no column qualifies.
 */
function detectGroupingColumn(
  columns: Column[],
  rows: Record<string, unknown>[],
): GroupingResult | null {
  if (rows.length < 2 || columns.length < 2) return null;

  let best: (GroupingResult & { uniqueCount: number }) | null = null;

  for (let ci = 0; ci < columns.length; ci++) {
    const col = columns[ci];
    const groups = new Map<string, Record<string, unknown>[]>();
    let valid = true;
    let transitions = 0;
    let prevVal = '';

    for (let ri = 0; ri < rows.length; ri++) {
      const val = String(rows[ri][col.key] ?? '').trim();
      if (!val) { valid = false; break; }
      if (!groups.has(val)) groups.set(val, []);
      groups.get(val)!.push(rows[ri]);
      if (ri > 0 && val !== prevVal) transitions++;
      prevVal = val;
    }

    if (!valid) continue;
    const uniqueCount = groups.size;
    // Needs at least 2 groups, and can't be all-unique (that's just a regular column)
    if (uniqueCount < 2 || uniqueCount >= rows.length) continue;
    // Contiguous-runs check: transitions must exactly equal uniqueCount - 1
    if (transitions !== uniqueCount - 1) continue;

    if (!best || uniqueCount < best.uniqueCount) {
      best = { colIndex: ci, groups, uniqueCount };
    }
  }

  return best ? { colIndex: best.colIndex, groups: best.groups } : null;
}

/**
 * Renders a `DataTableCard` payload as either a TreeDataGrid (when grouping is
 * detected) or a flat MarkdownDataGrid (fallback).
 *
 * @param props.columns - Column definitions from the backend.
 * @param props.rows - Flat row data — inspected for contiguous grouping patterns.
 */
const SmartDataTable: React.FC<SmartDataTableProps> = ({
  title,
  columns,
  rows,
  totalCount,
  animate,
}) => {
  const treeData = useMemo(() => {
    const result = detectGroupingColumn(columns, rows);
    if (!result) return null;

    const { colIndex, groups } = result;
    const dataColumns = columns.filter((_, i) => i !== colIndex);
    const treeRows: { id: string; hierarchy: string[]; [key: string]: unknown }[] = [];
    let rowId = 0;

    for (const [groupLabel, groupRows] of groups) {
      for (let ri = 0; ri < groupRows.length; ri++) {
        treeRows.push({
          ...groupRows[ri],
          id: `sg-${rowId++}`,
          hierarchy: [groupLabel, String(ri + 1)],
        });
      }
    }

    return { columns: dataColumns, rows: treeRows };
  }, [columns, rows]);

  // if (treeData) {
  //   return (
  //     <TreeDataGrid
  //       title={title}
  //       columns={treeData.columns}
  //       rows={treeData.rows}
  //       defaultExpandedDepth={-1}
  //     />
  //   );
  // }

  return (
    <MarkdownDataGrid
      title={title}
      columns={columns}
      rows={rows}
      totalCount={totalCount}
      animate={animate}
    />
  );
};

export default React.memo(SmartDataTable);
