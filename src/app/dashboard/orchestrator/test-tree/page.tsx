'use client';

/**
 * Temporary test page — delete before merging.
 * Visit: /dashboard/orchestrator/test-tree
 */

import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import TreeDataGrid from '../components/tree-data-grid';

const SAMPLE_ROWS = [
  { id: 1, hierarchy: ['Section A'], field_name: 'Section A', input_type: '' },
  { id: 2, hierarchy: ['Section A', 'Form1-SectionA-Notes1'], field_name: 'Form1-SectionA-Notes1', input_type: 'NOTES' },
  { id: 3, hierarchy: ['Section A', 'Form1-SectionA-Notes2'], field_name: 'Form1-SectionA-Notes2', input_type: 'NOTES' },
  { id: 4, hierarchy: ['Section A', 'Form1-SectionA-Notes3'], field_name: 'Form1-SectionA-Notes3', input_type: 'NOTES' },
  { id: 5, hierarchy: ['Section A', 'Form1-SectionA-Notes4'], field_name: 'Form1-SectionA-Notes4', input_type: 'NOTES' },
  { id: 6, hierarchy: ['Section A', 'Form1-SectionA-Notes5'], field_name: 'Form1-SectionA-Notes5', input_type: 'NOTES' },
  { id: 7, hierarchy: ['Section B'], field_name: 'Section B', input_type: '' },
  { id: 8, hierarchy: ['Section B', 'Form1-SectionB-Notes1'], field_name: 'Form1-SectionB-Notes1', input_type: 'NOTES' },
  { id: 9, hierarchy: ['Section B', 'Form1-SectionB-Notes2'], field_name: 'Form1-SectionB-Notes2', input_type: 'NOTES' },
  { id: 10, hierarchy: ['Section B', 'Form1-SectionB-Notes3'], field_name: 'Form1-SectionB-Notes3', input_type: 'NOTES' },
  { id: 11, hierarchy: ['Section B', 'Form1-SectionB-Notes4'], field_name: 'Form1-SectionB-Notes4', input_type: 'NOTES' },
  { id: 12, hierarchy: ['Section B', 'Form1-SectionB-Notes5'], field_name: 'Form1-SectionB-Notes5', input_type: 'NOTES' },
  { id: 13, hierarchy: ['Section C'], field_name: 'Section C', input_type: '' },
  { id: 14, hierarchy: ['Section C', 'Form1-SectionC-Notes1'], field_name: 'Form1-SectionC-Notes1', input_type: 'NOTES' },
  { id: 15, hierarchy: ['Section C', 'Form1-SectionC-Notes2'], field_name: 'Form1-SectionC-Notes2', input_type: 'NOTES' },
  { id: 16, hierarchy: ['Section C', 'Form1-SectionC-Notes3'], field_name: 'Form1-SectionC-Notes3', input_type: 'NOTES' },
  { id: 17, hierarchy: ['Section C', 'Form1-SectionC-Notes4'], field_name: 'Form1-SectionC-Notes4', input_type: 'NOTES' },
  { id: 18, hierarchy: ['Section C', 'Form1-SectionC-Notes5'], field_name: 'Form1-SectionC-Notes5', input_type: 'NOTES' },
];

const DEEP_ROWS = [
  { id: 'd1', hierarchy: ['Form 2'], field_name: '', input_type: '' },
  { id: 'd2', hierarchy: ['Form 2', 'Section 1'], field_name: '', input_type: '' },
  { id: 'd3', hierarchy: ['Form 2', 'Section 1', 'Form2Section1Field1'], field_name: 'Form2Section1Field1', input_type: 'VALUE' },
  { id: 'd4', hierarchy: ['Form 2', 'Section 1', 'Form2Section1Notes1'], field_name: 'Form2Section1Notes1', input_type: 'NOTES' },
  { id: 'd5', hierarchy: ['Form 2', 'Section 2'], field_name: '', input_type: '' },
  { id: 'd6', hierarchy: ['Form 2', 'Section 2', 'Form2Section2Field2'], field_name: 'Form2Section2Field2', input_type: 'VALUE' },
  { id: 'd7', hierarchy: ['Form 2', 'Section 2', 'Form2Section2Notes1'], field_name: 'Form2Section2Notes1', input_type: 'NOTES' },
  { id: 'd8', hierarchy: ['Form 2', 'Section 2', 'Form2Section2Notes2'], field_name: 'Form2Section2Notes2', input_type: 'NOTES' },
  { id: 'd9', hierarchy: ['Form 2', 'Section 3'], field_name: '', input_type: '' },
  { id: 'd10', hierarchy: ['Form 2', 'Section 3', 'Form2Section3Field2'], field_name: 'Form2Section3Field2', input_type: 'VALUE' },
  { id: 'd11', hierarchy: ['Form 2', 'Section 3', 'Form2Section3Field3'], field_name: 'Form2Section3Field3', input_type: 'VALUE' },
  { id: 'd12', hierarchy: ['Form 2', 'Section 3', 'Form2Section3Notes1'], field_name: 'Form2Section3Notes1', input_type: 'NOTES' },
  { id: 'd13', hierarchy: ['Form 2', 'Section 3', 'Form2Section3Notes2'], field_name: 'Form2Section3Notes2', input_type: 'NOTES' },
  { id: 'd14', hierarchy: ['Form 2', 'Section 3', 'Form2Section3Notes3'], field_name: 'Form2Section3Notes3', input_type: 'NOTES' },
];

const COLUMNS = [
  { key: 'field_name', label: 'Field Name' },
  { key: 'input_type', label: 'Input Type' },
];

export default function TestTreePage() {
  return (
    <Box sx={{ p: 4, maxWidth: 950, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
        TreeDataGrid — Visual Test
      </Typography>

      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
        2-level: Sections → Fields (all expanded)
      </Typography>
      <TreeDataGrid
        title="Sections and Fields in Form 1"
        columns={COLUMNS}
        rows={SAMPLE_ROWS}
        defaultExpandedDepth={-1}
      />

      <Divider sx={{ my: 4 }} />

      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
        3-level: Form → Sections → Fields (all expanded)
      </Typography>
      <TreeDataGrid
        title="Form 2 Details"
        columns={COLUMNS}
        rows={DEEP_ROWS}
        defaultExpandedDepth={-1}
      />

      <Divider sx={{ my: 4 }} />

      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
        Collapsed by default (depth=1 — only top-level sections visible)
      </Typography>
      <TreeDataGrid
        title="Form 1 — Collapsed"
        columns={COLUMNS}
        rows={SAMPLE_ROWS}
        defaultExpandedDepth={1}
      />
    </Box>
  );
}
