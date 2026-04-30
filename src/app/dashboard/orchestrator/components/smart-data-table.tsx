'use client';

import React, { useMemo } from 'react';
import MarkdownDataGrid from './markdown-data-grid';
import TreeDataGrid from './tree-data-grid';

interface Column {
  key: string;
  label: string;
}

interface SmartDataTableProps {
  title?: string;
  columns: Column[];
  rows: Record<string, unknown>[];
  totalCount?: number | null;
}

interface GroupingResult {
  colIndex: number;
  groups: Map<string, Record<string, unknown>[]>;
}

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
    if (uniqueCount < 2 || uniqueCount >= rows.length) continue;
    if (transitions !== uniqueCount - 1) continue;

    if (!best || uniqueCount < best.uniqueCount) {
      best = { colIndex: ci, groups, uniqueCount };
    }
  }

  return best ? { colIndex: best.colIndex, groups: best.groups } : null;
}

const SmartDataTable: React.FC<SmartDataTableProps> = ({
  title,
  columns,
  rows,
  totalCount,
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

  if (treeData) {
    return (
      <TreeDataGrid
        title={title}
        columns={treeData.columns}
        rows={treeData.rows}
        defaultExpandedDepth={-1}
      />
    );
  }

  return (
    <MarkdownDataGrid
      title={title}
      columns={columns}
      rows={rows}
      totalCount={totalCount}
    />
  );
};

export default React.memo(SmartDataTable);
