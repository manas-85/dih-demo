'use client';

import type { SelectChangeEvent } from '@mui/material/Select';
import type { GridColDef, GridRenderCellParams, GridRowSelectionModel } from '@mui/x-data-grid-premium';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Fade,
  FormControl,
  Grow,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  Switch,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
} from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faCheck,
  faCircleExclamation,
  faCircleInfo,
  faClock,
  faCodeMerge,
  faEye,
  faEyeSlash,
  faFileArrowUp,
  faGear,
  faLayerGroup,
  faMagnifyingGlass,
  faPen,
  faShieldCheck,
  faTableColumns,
  faTriangleExclamation,
  faWandMagicSparkles,
} from '@fortawesome/pro-light-svg-icons';
import { faCircle as faCircleSolid } from '@fortawesome/pro-solid-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type PermissionMode = 'Edit' | 'Read-only' | 'Hidden';
type StatusKey = 'draft' | 'review' | 'approved' | 'archived';
type RoleId = 'admin' | 'ops-manager' | 'auditor' | 'field-tech' | 'project-manager' | 'finance' | 'viewer';

interface FieldPermissionRow {
  id: string;
  roleId: RoleId;
  roleName: string;
  rowType: 'summary' | 'field';
  fieldName: string;
  module: string;
  draft: PermissionMode;
  review: PermissionMode;
  approved: PermissionMode;
  archived: PermissionMode;
  lastUpdatedBy: string;
  updatedAt: string;
  inherited?: boolean;
}

interface ChangeLogEntry {
  id: string;
  user: string;
  field: string;
  status: StatusKey;
  from: PermissionMode;
  to: PermissionMode;
  timestamp: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ALL_ROLES = 'all';
const STATUS_COLUMNS: { key: StatusKey; label: string; color: 'warning' | 'info' | 'success' | 'default' }[] = [
  { key: 'draft', label: 'Draft', color: 'warning' },
  { key: 'review', label: 'In Review', color: 'info' },
  { key: 'approved', label: 'Approved', color: 'success' },
  { key: 'archived', label: 'Archived', color: 'default' },
];

const PERMISSION_COLOR: Record<PermissionMode, 'success' | 'warning' | 'default'> = {
  Edit: 'success',
  'Read-only': 'warning',
  Hidden: 'default',
};

const PERMISSION_ICON: Record<PermissionMode, typeof faPen> = {
  Edit: faPen,
  'Read-only': faEye,
  Hidden: faEyeSlash,
};

const ROLE_META: Record<RoleId, { label: string; color: string; avatar: string }> = {
  admin: { label: 'System Administrator', color: '#7C3AED', avatar: 'SA' },
  'ops-manager': { label: 'Operations Manager', color: '#0891B2', avatar: 'OM' },
  auditor: { label: 'Compliance Auditor', color: '#DC2626', avatar: 'CA' },
  'field-tech': { label: 'Field Technician', color: '#059669', avatar: 'FT' },
  'project-manager': { label: 'Project Manager', color: '#D97706', avatar: 'PM' },
  finance: { label: 'Finance Analyst', color: '#7C3AED', avatar: 'FA' },
  viewer: { label: 'Viewer (Guest)', color: '#6B7280', avatar: 'VG' },
};

// ---------------------------------------------------------------------------
// Seed data — 7 roles, 30+ field rows spanning all domain modules
// ---------------------------------------------------------------------------

const seedRows: FieldPermissionRow[] = [
  // ── System Administrator ──────────────────────────────────────────────
  {
    id: 'admin-summary', roleId: 'admin', roleName: 'System Administrator', rowType: 'summary',
    fieldName: 'System Administrator', module: 'All Modules',
    draft: 'Edit', review: 'Edit', approved: 'Edit', archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair', updatedAt: 'Apr 12, 2026 10:41 AM',
  },
  {
    id: 'admin-cost-center', roleId: 'admin', roleName: 'System Administrator', rowType: 'field',
    fieldName: 'Cost Center', module: 'Asset Registry',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair', updatedAt: 'Apr 12, 2026 10:41 AM',
  },
  {
    id: 'admin-vendor-contact', roleId: 'admin', roleName: 'System Administrator', rowType: 'field',
    fieldName: 'Vendor Contact Number', module: 'Procurement',
    draft: 'Edit', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair', updatedAt: 'Apr 10, 2026 04:02 PM',
  },
  {
    id: 'admin-serial-number', roleId: 'admin', roleName: 'System Administrator', rowType: 'field',
    fieldName: 'Serial Number', module: 'Asset Registry',
    draft: 'Edit', review: 'Edit', approved: 'Edit', archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair', updatedAt: 'Apr 12, 2026 09:15 AM',
  },
  {
    id: 'admin-api-key', roleId: 'admin', roleName: 'System Administrator', rowType: 'field',
    fieldName: 'API Key', module: 'Integrations',
    draft: 'Edit', review: 'Hidden', approved: 'Hidden', archived: 'Hidden',
    lastUpdatedBy: 'Priya Nair', updatedAt: 'Apr 11, 2026 11:30 AM',
  },
  {
    id: 'admin-role-assignment', roleId: 'admin', roleName: 'System Administrator', rowType: 'field',
    fieldName: 'Role Assignment', module: 'User Management',
    draft: 'Edit', review: 'Edit', approved: 'Edit', archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair', updatedAt: 'Apr 09, 2026 03:45 PM',
  },

  // ── Operations Manager ────────────────────────────────────────────────
  {
    id: 'ops-summary', roleId: 'ops-manager', roleName: 'Operations Manager', rowType: 'summary',
    fieldName: 'Operations Manager', module: 'Operational Scope',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'John Mendez', updatedAt: 'Apr 11, 2026 02:15 PM',
  },
  {
    id: 'ops-location-code', roleId: 'ops-manager', roleName: 'Operations Manager', rowType: 'field',
    fieldName: 'Location Code', module: 'Locations',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'John Mendez', updatedAt: 'Apr 11, 2026 02:15 PM',
  },
  {
    id: 'ops-maint-window', roleId: 'ops-manager', roleName: 'Operations Manager', rowType: 'field',
    fieldName: 'Maintenance Window', module: 'Work Orders',
    draft: 'Edit', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'John Mendez', updatedAt: 'Apr 09, 2026 09:34 AM',
  },
  {
    id: 'ops-priority-level', roleId: 'ops-manager', roleName: 'Operations Manager', rowType: 'field',
    fieldName: 'Priority Level', module: 'Tickets',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'John Mendez', updatedAt: 'Apr 10, 2026 04:50 PM',
  },
  {
    id: 'ops-crew-assignment', roleId: 'ops-manager', roleName: 'Operations Manager', rowType: 'field',
    fieldName: 'Crew Assignment', module: 'Work Orders',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'John Mendez', updatedAt: 'Apr 11, 2026 08:22 AM',
  },
  {
    id: 'ops-downtime-hours', roleId: 'ops-manager', roleName: 'Operations Manager', rowType: 'field',
    fieldName: 'Downtime Hours', module: 'Asset Registry',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'John Mendez', updatedAt: 'Apr 08, 2026 11:00 AM',
  },

  // ── Compliance Auditor ────────────────────────────────────────────────
  {
    id: 'auditor-summary', roleId: 'auditor', roleName: 'Compliance Auditor', rowType: 'summary',
    fieldName: 'Compliance Auditor', module: 'Compliance',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Sarah Lee', updatedAt: 'Apr 08, 2026 05:20 PM',
  },
  {
    id: 'auditor-audit-id', roleId: 'auditor', roleName: 'Compliance Auditor', rowType: 'field',
    fieldName: 'Audit Identifier', module: 'Audit Logs',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Sarah Lee', updatedAt: 'Apr 08, 2026 05:20 PM',
  },
  {
    id: 'auditor-compliance-flag', roleId: 'auditor', roleName: 'Compliance Auditor', rowType: 'field',
    fieldName: 'Compliance Flag', module: 'Audit Logs',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Sarah Lee', updatedAt: 'Apr 07, 2026 02:10 PM',
  },
  {
    id: 'auditor-risk-score', roleId: 'auditor', roleName: 'Compliance Auditor', rowType: 'field',
    fieldName: 'Risk Score', module: 'Compliance',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Sarah Lee', updatedAt: 'Apr 06, 2026 09:00 AM',
  },
  {
    id: 'auditor-certificate-expiry', roleId: 'auditor', roleName: 'Compliance Auditor', rowType: 'field',
    fieldName: 'Certificate Expiry', module: 'Asset Registry',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Sarah Lee', updatedAt: 'Apr 05, 2026 10:45 AM',
  },

  // ── Field Technician ──────────────────────────────────────────────────
  {
    id: 'ft-summary', roleId: 'field-tech', roleName: 'Field Technician', rowType: 'summary',
    fieldName: 'Field Technician', module: 'Field Ops',
    draft: 'Edit', review: 'Read-only', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'Carlos Rivera', updatedAt: 'Apr 11, 2026 07:30 AM',
  },
  {
    id: 'ft-work-log', roleId: 'field-tech', roleName: 'Field Technician', rowType: 'field',
    fieldName: 'Work Log Entry', module: 'Work Orders',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'Carlos Rivera', updatedAt: 'Apr 11, 2026 07:30 AM',
  },
  {
    id: 'ft-photo-evidence', roleId: 'field-tech', roleName: 'Field Technician', rowType: 'field',
    fieldName: 'Photo Evidence', module: 'Tickets',
    draft: 'Edit', review: 'Read-only', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'Carlos Rivera', updatedAt: 'Apr 10, 2026 06:15 PM',
  },
  {
    id: 'ft-gps-coordinates', roleId: 'field-tech', roleName: 'Field Technician', rowType: 'field',
    fieldName: 'GPS Coordinates', module: 'Locations',
    draft: 'Edit', review: 'Read-only', approved: 'Hidden', archived: 'Hidden',
    lastUpdatedBy: 'Carlos Rivera', updatedAt: 'Apr 09, 2026 11:20 AM',
  },
  {
    id: 'ft-equipment-condition', roleId: 'field-tech', roleName: 'Field Technician', rowType: 'field',
    fieldName: 'Equipment Condition', module: 'Asset Registry',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Carlos Rivera', updatedAt: 'Apr 08, 2026 02:00 PM',
  },
  {
    id: 'ft-safety-checklist', roleId: 'field-tech', roleName: 'Field Technician', rowType: 'field',
    fieldName: 'Safety Checklist', module: 'Compliance',
    draft: 'Edit', review: 'Read-only', approved: 'Hidden', archived: 'Hidden',
    lastUpdatedBy: 'Carlos Rivera', updatedAt: 'Apr 07, 2026 08:45 AM',
  },

  // ── Project Manager ───────────────────────────────────────────────────
  {
    id: 'pm-summary', roleId: 'project-manager', roleName: 'Project Manager', rowType: 'summary',
    fieldName: 'Project Manager', module: 'Projects',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Aisha Khan', updatedAt: 'Apr 12, 2026 01:00 PM',
  },
  {
    id: 'pm-budget', roleId: 'project-manager', roleName: 'Project Manager', rowType: 'field',
    fieldName: 'Budget Allocation', module: 'Projects',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Aisha Khan', updatedAt: 'Apr 12, 2026 01:00 PM',
  },
  {
    id: 'pm-milestone-date', roleId: 'project-manager', roleName: 'Project Manager', rowType: 'field',
    fieldName: 'Milestone Due Date', module: 'Projects',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'Aisha Khan', updatedAt: 'Apr 11, 2026 05:30 PM',
  },
  {
    id: 'pm-resource-plan', roleId: 'project-manager', roleName: 'Project Manager', rowType: 'field',
    fieldName: 'Resource Plan', module: 'Projects',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Aisha Khan', updatedAt: 'Apr 10, 2026 10:00 AM',
  },
  {
    id: 'pm-scope-description', roleId: 'project-manager', roleName: 'Project Manager', rowType: 'field',
    fieldName: 'Scope Description', module: 'Projects',
    draft: 'Edit', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Aisha Khan', updatedAt: 'Apr 09, 2026 12:30 PM',
  },
  {
    id: 'pm-risk-register', roleId: 'project-manager', roleName: 'Project Manager', rowType: 'field',
    fieldName: 'Risk Register', module: 'Compliance',
    draft: 'Edit', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Aisha Khan', updatedAt: 'Apr 08, 2026 04:15 PM',
  },

  // ── Finance Analyst ───────────────────────────────────────────────────
  {
    id: 'fin-summary', roleId: 'finance', roleName: 'Finance Analyst', rowType: 'summary',
    fieldName: 'Finance Analyst', module: 'Finance',
    draft: 'Read-only', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Tomoko Sato', updatedAt: 'Apr 11, 2026 03:45 PM',
  },
  {
    id: 'fin-po-amount', roleId: 'finance', roleName: 'Finance Analyst', rowType: 'field',
    fieldName: 'PO Amount', module: 'Procurement',
    draft: 'Read-only', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Tomoko Sato', updatedAt: 'Apr 11, 2026 03:45 PM',
  },
  {
    id: 'fin-invoice-number', roleId: 'finance', roleName: 'Finance Analyst', rowType: 'field',
    fieldName: 'Invoice Number', module: 'Procurement',
    draft: 'Read-only', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Tomoko Sato', updatedAt: 'Apr 10, 2026 09:30 AM',
  },
  {
    id: 'fin-depreciation', roleId: 'finance', roleName: 'Finance Analyst', rowType: 'field',
    fieldName: 'Depreciation Value', module: 'Asset Registry',
    draft: 'Hidden', review: 'Edit', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Tomoko Sato', updatedAt: 'Apr 09, 2026 01:20 PM',
  },
  {
    id: 'fin-tax-code', roleId: 'finance', roleName: 'Finance Analyst', rowType: 'field',
    fieldName: 'Tax Code', module: 'Finance',
    draft: 'Read-only', review: 'Edit', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'Tomoko Sato', updatedAt: 'Apr 08, 2026 11:10 AM',
  },
  {
    id: 'fin-budget-variance', roleId: 'finance', roleName: 'Finance Analyst', rowType: 'field',
    fieldName: 'Budget Variance', module: 'Projects',
    draft: 'Hidden', review: 'Read-only', approved: 'Read-only', archived: 'Read-only',
    lastUpdatedBy: 'Tomoko Sato', updatedAt: 'Apr 07, 2026 04:00 PM',
  },

  // ── Viewer (Guest) ────────────────────────────────────────────────────
  {
    id: 'viewer-summary', roleId: 'viewer', roleName: 'Viewer (Guest)', rowType: 'summary',
    fieldName: 'Viewer (Guest)', module: 'Read Access Only',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'System', updatedAt: 'Apr 01, 2026 12:00 AM',
  },
  {
    id: 'viewer-ticket-title', roleId: 'viewer', roleName: 'Viewer (Guest)', rowType: 'field',
    fieldName: 'Ticket Title', module: 'Tickets',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'System', updatedAt: 'Apr 01, 2026 12:00 AM',
  },
  {
    id: 'viewer-project-name', roleId: 'viewer', roleName: 'Viewer (Guest)', rowType: 'field',
    fieldName: 'Project Name', module: 'Projects',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'System', updatedAt: 'Apr 01, 2026 12:00 AM',
  },
  {
    id: 'viewer-location-name', roleId: 'viewer', roleName: 'Viewer (Guest)', rowType: 'field',
    fieldName: 'Location Name', module: 'Locations',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'System', updatedAt: 'Apr 01, 2026 12:00 AM',
  },
  {
    id: 'viewer-asset-tag', roleId: 'viewer', roleName: 'Viewer (Guest)', rowType: 'field',
    fieldName: 'Asset Tag', module: 'Asset Registry',
    draft: 'Read-only', review: 'Read-only', approved: 'Read-only', archived: 'Hidden',
    lastUpdatedBy: 'System', updatedAt: 'Apr 01, 2026 12:00 AM',
  },
];

// ---------------------------------------------------------------------------
// Change-history seed
// ---------------------------------------------------------------------------

const seedChangeLogs: ChangeLogEntry[] = [
  { id: 'cl-1', user: 'Priya Nair', field: 'Cost Center', status: 'approved', from: 'Edit', to: 'Read-only', timestamp: 'Apr 12, 2026 10:41 AM' },
  { id: 'cl-2', user: 'Priya Nair', field: 'API Key', status: 'review', from: 'Read-only', to: 'Hidden', timestamp: 'Apr 11, 2026 11:30 AM' },
  { id: 'cl-3', user: 'John Mendez', field: 'Priority Level', status: 'archived', from: 'Read-only', to: 'Hidden', timestamp: 'Apr 10, 2026 04:50 PM' },
  { id: 'cl-4', user: 'Carlos Rivera', field: 'GPS Coordinates', status: 'approved', from: 'Read-only', to: 'Hidden', timestamp: 'Apr 09, 2026 11:20 AM' },
  { id: 'cl-5', user: 'Aisha Khan', field: 'Milestone Due Date', status: 'archived', from: 'Read-only', to: 'Hidden', timestamp: 'Apr 11, 2026 05:30 PM' },
  { id: 'cl-6', user: 'Tomoko Sato', field: 'Depreciation Value', status: 'draft', from: 'Read-only', to: 'Hidden', timestamp: 'Apr 09, 2026 01:20 PM' },
  { id: 'cl-7', user: 'Sarah Lee', field: 'Compliance Flag', status: 'draft', from: 'Read-only', to: 'Edit', timestamp: 'Apr 07, 2026 02:10 PM' },
  { id: 'cl-8', user: 'System', field: 'All Viewer fields', status: 'archived', from: 'Read-only', to: 'Hidden', timestamp: 'Apr 01, 2026 12:00 AM' },
];

// ---------------------------------------------------------------------------
// Mock form fields for the preview panel
// ---------------------------------------------------------------------------

const PREVIEW_FIELDS = [
  { name: 'Ticket Title', module: 'Tickets' },
  { name: 'Priority Level', module: 'Tickets' },
  { name: 'Cost Center', module: 'Asset Registry' },
  { name: 'Serial Number', module: 'Asset Registry' },
  { name: 'Location Code', module: 'Locations' },
  { name: 'Budget Allocation', module: 'Projects' },
  { name: 'Vendor Contact Number', module: 'Procurement' },
  { name: 'API Key', module: 'Integrations' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getPermissionWeight(mode: PermissionMode): number {
  if (mode === 'Edit') return 2;
  if (mode === 'Read-only') return 1;
  return 0;
}

function hasConflict(field: FieldPermissionRow, summary: FieldPermissionRow | undefined): boolean {
  if (!summary || field.rowType === 'summary') return false;
  return STATUS_COLUMNS.some(
    ({ key }) => getPermissionWeight(field[key]) > getPermissionWeight(summary[key])
  );
}

function hasOverride(field: FieldPermissionRow, summary: FieldPermissionRow | undefined): boolean {
  if (!summary || field.rowType === 'summary') return false;
  return STATUS_COLUMNS.some(({ key }) => field[key] !== summary[key]);
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface RoleFilterToolbarProps {
  selectedRole: RoleId | typeof ALL_ROLES;
  onRoleChange: (value: RoleId | typeof ALL_ROLES) => void;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  onOpenDrawer: () => void;
  selectionCount: number;
  onBulkChange: (mode: PermissionMode, status: StatusKey) => void;
}

function RoleFilterToolbar({
  selectedRole,
  onRoleChange,
  searchTerm,
  onSearchTermChange,
  onOpenDrawer,
  selectionCount,
  onBulkChange,
}: RoleFilterToolbarProps) {
  const [bulkStatus, setBulkStatus] = useState<StatusKey>('draft');
  const [bulkMode, setBulkMode] = useState<PermissionMode>('Read-only');

  return (
    <GridToolbarContainer
      sx={{
        px: 3,
        py: 2,
        borderBottom: theme => `1px solid ${theme.palette.divider}`,
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
      }}
    >
      <Stack spacing={1.5} sx={{ width: '100%' }}>
        {/* Row 1 — search, role filter, actions */}
        <Stack direction='row' spacing={2} alignItems='center' sx={{ flexWrap: 'wrap' }}>
          <TextField
            size='small'
            variant='outlined'
            value={searchTerm}
            onChange={event => onSearchTermChange(event.target.value)}
            placeholder='Search fields, modules, or role names'
            sx={{
              width: { xs: '100%', md: 320 },
              '& .MuiInputBase-input': { py: 1.375 },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <FontAwesomeIcon icon={faMagnifyingGlass} />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size='small' sx={{ minWidth: 240 }}>
            <InputLabel id='field-role-filter-label'>Role Filter</InputLabel>
            <Select
              labelId='field-role-filter-label'
              value={selectedRole}
              label='Role Filter'
              onChange={(event: SelectChangeEvent<string>) =>
                onRoleChange(event.target.value as RoleId | typeof ALL_ROLES)
              }
            >
              <MenuItem value={ALL_ROLES}>All Roles</MenuItem>
              {(Object.keys(ROLE_META) as RoleId[]).map(roleId => (
                <MenuItem key={roleId} value={roleId}>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: ROLE_META[roleId].color }} />
                    <span>{ROLE_META[roleId].label}</span>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button variant='outlined' startIcon={<FontAwesomeIcon icon={faEye} />} onClick={onOpenDrawer}>
            View Role Matrix
          </Button>
          <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
            <GridToolbarColumnsButton
              slotProps={{ button: { startIcon: <FontAwesomeIcon icon={faTableColumns} />, sx: { fontSize: 14 } } }}
            />
            <GridToolbarDensitySelector
              slotProps={{ button: { startIcon: <FontAwesomeIcon icon={faBars} />, sx: { fontSize: 0, minWidth: 40 } } }}
            />
            <GridToolbarExport
              slotProps={{ button: { startIcon: <FontAwesomeIcon icon={faFileArrowUp} />, sx: { fontSize: 0, minWidth: 40 } } }}
            />
          </Box>
        </Stack>

        {/* Row 2 — bulk actions (visible when rows selected) */}
        <Collapse in={selectionCount > 0}>
          <Stack
            direction='row'
            spacing={2}
            alignItems='center'
            sx={{
              bgcolor: 'primary.50',
              border: theme => `1px solid ${theme.palette.primary.light}`,
              borderRadius: '12px',
              px: 2,
              py: 1,
            }}
          >
            <Chip
              label={`${selectionCount} field${selectionCount > 1 ? 's' : ''} selected`}
              color='primary'
              size='small'
              sx={{ fontWeight: 600 }}
            />
            <Typography variant='body2' color='text.secondary'>
              Bulk set:
            </Typography>
            <FormControl size='small' sx={{ minWidth: 130 }}>
              <Select value={bulkStatus} onChange={e => setBulkStatus(e.target.value as StatusKey)} variant='outlined'>
                {STATUS_COLUMNS.map(s => (
                  <MenuItem key={s.key} value={s.key}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant='body2' color='text.secondary'>
              to
            </Typography>
            <FormControl size='small' sx={{ minWidth: 130 }}>
              <Select value={bulkMode} onChange={e => setBulkMode(e.target.value as PermissionMode)} variant='outlined'>
                <MenuItem value='Edit'>Edit</MenuItem>
                <MenuItem value='Read-only'>Read-only</MenuItem>
                <MenuItem value='Hidden'>Hidden</MenuItem>
              </Select>
            </FormControl>
            <Button
              size='small'
              variant='contained'
              startIcon={<FontAwesomeIcon icon={faWandMagicSparkles} />}
              onClick={() => onBulkChange(bulkMode, bulkStatus)}
            >
              Apply
            </Button>
          </Stack>
        </Collapse>
      </Stack>
    </GridToolbarContainer>
  );
}

// ---------------------------------------------------------------------------
// Permission Stats
// ---------------------------------------------------------------------------

function PermissionStats({ rows, label }: { rows: FieldPermissionRow[]; label: string }) {
  const fieldRows = rows.filter(r => r.rowType === 'field');
  const total = fieldRows.length * STATUS_COLUMNS.length;

  const counts = useMemo(() => {
    const map: Record<PermissionMode, number> = { Edit: 0, 'Read-only': 0, Hidden: 0 };
    fieldRows.forEach(row => STATUS_COLUMNS.forEach(({ key }) => { map[row[key]] += 1; }));
    return map;
  }, [fieldRows]);

  if (total === 0) return null;

  return (
    <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap'>
      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
        {label}:
      </Typography>
      {(['Edit', 'Read-only', 'Hidden'] as PermissionMode[]).map(mode => {
        const pct = Math.round((counts[mode] / total) * 100);
        return (
          <Tooltip key={mode} title={`${counts[mode]} of ${total} field-status cells (${pct}%)`}>
            <Chip
              icon={<FontAwesomeIcon icon={PERMISSION_ICON[mode]} style={{ fontSize: 12 }} />}
              label={`${mode}: ${counts[mode]}`}
              size='small'
              color={PERMISSION_COLOR[mode]}
              variant='outlined'
              sx={{ fontWeight: 500 }}
            />
          </Tooltip>
        );
      })}
      <Box sx={{ width: 120 }}>
        <Tooltip title={`Edit ${Math.round((counts.Edit / total) * 100)}% · Read-only ${Math.round((counts['Read-only'] / total) * 100)}% · Hidden ${Math.round((counts.Hidden / total) * 100)}%`}>
          <LinearProgress
            variant='determinate'
            value={Math.round((counts.Edit / total) * 100)}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: 'grey.200',
              '& .MuiLinearProgress-bar': { bgcolor: 'success.main', borderRadius: 3 },
            }}
          />
        </Tooltip>
      </Box>
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// Permission Preview Dialog
// ---------------------------------------------------------------------------

function PermissionPreviewDialog({
  open,
  onClose,
  rows,
  roleId,
}: {
  open: boolean;
  onClose: () => void;
  rows: FieldPermissionRow[];
  roleId: RoleId | null;
}) {
  const [previewStatus, setPreviewStatus] = useState<StatusKey>('draft');

  if (!roleId) return null;

  const roleRows = rows.filter(r => r.roleId === roleId && r.rowType === 'field');
  const roleName = ROLE_META[roleId].label;

  const fieldPermissions: Record<string, PermissionMode> = {};
  roleRows.forEach(r => {
    fieldPermissions[r.fieldName] = r[previewStatus];
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth PaperProps={{ sx: { borderRadius: '20px' } }}>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction='row' justifyContent='space-between' alignItems='center'>
          <Stack direction='row' spacing={1.5} alignItems='center'>
            <Avatar sx={{ width: 32, height: 32, bgcolor: ROLE_META[roleId].color, fontSize: 13, fontWeight: 700 }}>
              {ROLE_META[roleId].avatar}
            </Avatar>
            <Box>
              <Typography variant='h6'>Field Preview — {roleName}</Typography>
              <Typography variant='caption' color='text.secondary'>
                How a form looks for this role in the selected status
              </Typography>
            </Box>
          </Stack>
          <FormControl size='small' sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={previewStatus}
              label='Status'
              onChange={e => setPreviewStatus(e.target.value as StatusKey)}
            >
              {STATUS_COLUMNS.map(s => (
                <MenuItem key={s.key} value={s.key}>{s.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 3 }}>
        <Stack spacing={2}>
          {PREVIEW_FIELDS.map(pf => {
            const perm = fieldPermissions[pf.name] ?? 'Read-only';
            const isHidden = perm === 'Hidden';
            const isReadOnly = perm === 'Read-only';

            return (
              <Fade in key={pf.name} timeout={300}>
                <Box
                  sx={{
                    opacity: isHidden ? 0.35 : 1,
                    transition: 'opacity 0.2s',
                    position: 'relative',
                  }}
                >
                  {isHidden && (
                    <Chip
                      icon={<FontAwesomeIcon icon={faEyeSlash} style={{ fontSize: 11 }} />}
                      label='Hidden from this role'
                      size='small'
                      sx={{ position: 'absolute', right: 0, top: 4, zIndex: 1 }}
                    />
                  )}
                  <TextField
                    fullWidth
                    label={pf.name}
                    helperText={pf.module}
                    disabled={isHidden || isReadOnly}
                    value={isHidden ? '' : `Sample ${pf.name}`}
                    InputProps={{
                      readOnly: isReadOnly,
                      endAdornment: !isHidden ? (
                        <InputAdornment position='end'>
                          <Chip
                            label={perm}
                            size='small'
                            color={PERMISSION_COLOR[perm]}
                            variant='outlined'
                            sx={{ fontSize: 11, height: 22 }}
                          />
                        </InputAdornment>
                      ) : undefined,
                    }}
                    sx={{
                      '& .MuiInputBase-root': {
                        bgcolor: isHidden ? 'action.disabledBackground' : isReadOnly ? 'grey.50' : 'background.paper',
                      },
                    }}
                  />
                </Box>
              </Fade>
            );
          })}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function FieldVisibilityRulesMockup() {
  const [rows, setRows] = useState<FieldPermissionRow[]>(seedRows);
  const [selectedRole, setSelectedRole] = useState<RoleId | typeof ALL_ROLES>('admin');
  const [searchTerm, setSearchTerm] = useState('');
  const [drawerRole, setDrawerRole] = useState<RoleId | null>(null);
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState(0);
  const [showConflictsOnly, setShowConflictsOnly] = useState(false);

  // Derived ----------------------------------------------------------------

  const roleSummaryMap = useMemo(
    () =>
      rows
        .filter(row => row.rowType === 'summary')
        .reduce<Record<RoleId, FieldPermissionRow>>((acc, row) => {
          acc[row.roleId] = row;
          return acc;
        }, {} as Record<RoleId, FieldPermissionRow>),
    [rows]
  );

  const visibleRows = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    let filtered: FieldPermissionRow[];

    if (selectedRole === ALL_ROLES) {
      filtered = rows.filter(row => {
        if (!normalizedSearch) return true;
        return (
          row.fieldName.toLowerCase().includes(normalizedSearch) ||
          row.module.toLowerCase().includes(normalizedSearch) ||
          row.roleName.toLowerCase().includes(normalizedSearch)
        );
      });
    } else {
      const summaryRow = rows.find(row => row.roleId === selectedRole && row.rowType === 'summary');
      const candidateFieldRows = rows.filter(row => row.roleId === selectedRole && row.rowType === 'field');
      const filteredFieldRows = candidateFieldRows.filter(row => {
        if (!normalizedSearch) return true;
        return (
          row.fieldName.toLowerCase().includes(normalizedSearch) ||
          row.module.toLowerCase().includes(normalizedSearch) ||
          row.roleName.toLowerCase().includes(normalizedSearch)
        );
      });
      filtered = summaryRow ? [summaryRow, ...filteredFieldRows] : filteredFieldRows;
    }

    if (showConflictsOnly) {
      filtered = filtered.filter(row => {
        if (row.rowType === 'summary') return true;
        return hasConflict(row, roleSummaryMap[row.roleId]);
      });
    }

    return filtered;
  }, [rows, searchTerm, selectedRole, showConflictsOnly, roleSummaryMap]);

  const selectedRoleSummary = selectedRole === ALL_ROLES ? null : roleSummaryMap[selectedRole];
  const drawerRows = rows.filter(row => row.roleId === drawerRole);

  const conflictCount = useMemo(
    () =>
      visibleRows.filter(row => row.rowType === 'field' && hasConflict(row, roleSummaryMap[row.roleId])).length,
    [visibleRows, roleSummaryMap]
  );

  // Handlers ---------------------------------------------------------------

  const handlePermissionChange = useCallback(
    (rowId: string, status: StatusKey, value: PermissionMode) => {
      setRows(currentRows => currentRows.map(row => (row.id === rowId ? { ...row, [status]: value } : row)));
    },
    []
  );

  const handleBulkChange = useCallback(
    (mode: PermissionMode, status: StatusKey) => {
      const selectedIds = new Set(rowSelectionModel.map(id => String(id)));
      setRows(currentRows =>
        currentRows.map(row =>
          selectedIds.has(row.id) && row.rowType === 'field' ? { ...row, [status]: mode } : row
        )
      );
      setRowSelectionModel([]);
    },
    [rowSelectionModel]
  );

  // Column defs ------------------------------------------------------------

  const statusCell = useCallback(
    (params: GridRenderCellParams<FieldPermissionRow>, status: StatusKey) => {
      const value = params.row[status];
      const disabled = params.row.rowType === 'summary';
      const summary = roleSummaryMap[params.row.roleId];
      const isConflict =
        params.row.rowType === 'field' &&
        summary &&
        getPermissionWeight(params.row[status]) > getPermissionWeight(summary[status]);
      const isOverride =
        params.row.rowType === 'field' && summary && params.row[status] !== summary[status] && !isConflict;

      return (
        <Stack direction='row' spacing={0.5} alignItems='center' sx={{ width: '100%' }}>
          <FormControl
            size='small'
            variant='filled'
            sx={{
              minWidth: 112,
              width: '100%',
              maxWidth: 128,
              '& .MuiFilledInput-root': {
                borderRadius: '8px',
                border: theme =>
                  `1px solid ${
                    isConflict
                      ? theme.palette.error.main
                      : isOverride
                        ? theme.palette.info.main
                        : theme.palette.divider
                  }`,
                backgroundColor: isConflict ? 'error.50' : 'background.paper',
                minHeight: 36,
              },
              '& .MuiSelect-select': {
                py: '6px',
                px: '12px',
                display: 'flex',
                alignItems: 'center',
                fontWeight: 500,
                fontSize: 13,
                color: value === 'Hidden' ? 'text.disabled' : 'text.primary',
              },
            }}
          >
            <Select
              value={value}
              disabled={disabled}
              onChange={event =>
                handlePermissionChange(params.row.id, status, event.target.value as PermissionMode)
              }
              disableUnderline
              renderValue={selected => (
                <Stack direction='row' spacing={0.75} alignItems='center'>
                  <FontAwesomeIcon icon={PERMISSION_ICON[selected as PermissionMode]} style={{ fontSize: 12 }} />
                  <span>{selected}</span>
                </Stack>
              )}
            >
              <MenuItem value='Edit'>
                <Stack direction='row' spacing={1} alignItems='center'>
                  <FontAwesomeIcon icon={faPen} style={{ fontSize: 12 }} />
                  <span>Edit</span>
                </Stack>
              </MenuItem>
              <MenuItem value='Read-only'>
                <Stack direction='row' spacing={1} alignItems='center'>
                  <FontAwesomeIcon icon={faEye} style={{ fontSize: 12 }} />
                  <span>Read-only</span>
                </Stack>
              </MenuItem>
              <MenuItem value='Hidden'>
                <Stack direction='row' spacing={1} alignItems='center'>
                  <FontAwesomeIcon icon={faEyeSlash} style={{ fontSize: 12 }} />
                  <span>Hidden</span>
                </Stack>
              </MenuItem>
            </Select>
          </FormControl>
          {isConflict && (
            <Tooltip title='Exceeds summary-level access — field grants more than the role default'>
              <Box sx={{ color: 'error.main', fontSize: 14, display: 'flex' }}>
                <FontAwesomeIcon icon={faTriangleExclamation} />
              </Box>
            </Tooltip>
          )}
          {isOverride && !isConflict && (
            <Tooltip title='Overrides summary default for this status'>
              <Box sx={{ color: 'info.main', fontSize: 12, display: 'flex' }}>
                <FontAwesomeIcon icon={faCodeMerge} />
              </Box>
            </Tooltip>
          )}
        </Stack>
      );
    },
    [roleSummaryMap, handlePermissionChange]
  );

  const showRoleColumn = selectedRole === ALL_ROLES;

  const columns = useMemo<GridColDef<FieldPermissionRow>[]>(
    () => {
      const cols: GridColDef<FieldPermissionRow>[] = [
        {
          field: 'fieldName',
          headerName: 'Field',
          minWidth: 220,
          flex: 1.4,
          headerAlign: 'left',
          align: 'left',
          cellClassName: params => (params.row.rowType === 'summary' ? 'field-summary-cell' : ''),
          renderCell: params => {
            const summary = roleSummaryMap[params.row.roleId];
            const conflict = hasConflict(params.row, summary);
            const override = hasOverride(params.row, summary);

            return (
              <Stack
                direction='row'
                spacing={1}
                alignItems='center'
                sx={{
                  width: '100%',
                  minHeight: 40,
                  px: params.row.rowType === 'summary' ? 1 : 0,
                  py: params.row.rowType === 'summary' ? 0.5 : 0,
                }}
              >
                {params.row.rowType === 'field' && (
                  <Box
                    sx={{
                      width: 4,
                      height: 24,
                      borderRadius: 2,
                      bgcolor: conflict ? 'error.main' : override ? 'info.main' : 'transparent',
                      flexShrink: 0,
                    }}
                  />
                )}
                <Typography
                  variant='subtitle2'
                  noWrap
                  sx={{
                    fontWeight: params.row.rowType === 'summary' ? 600 : 500,
                    maxWidth: params.row.rowType === 'summary' ? 'calc(100% - 92px)' : '100%',
                  }}
                >
                  {params.row.fieldName}
                </Typography>
                {params.row.rowType === 'summary' && (
                  <Chip
                    label='Summary'
                    size='small'
                    color='primary'
                    sx={{
                      height: 24,
                      borderRadius: '999px',
                      '& .MuiChip-label': { px: 1.25, fontSize: 11, fontWeight: 600, lineHeight: 1 },
                    }}
                  />
                )}
              </Stack>
            );
          },
        },
        {
          field: 'module',
          headerName: 'Module',
          minWidth: 140,
          flex: 0.55,
          headerAlign: 'left',
          align: 'left',
          renderCell: params => (
            <Chip
              icon={<FontAwesomeIcon icon={faLayerGroup} style={{ fontSize: 11 }} />}
              label={params.value as string}
              size='small'
              variant='outlined'
              sx={{ fontWeight: 500, fontSize: 12 }}
            />
          ),
        },
      ];

      // Only show Role column when "All Roles" is selected
      if (showRoleColumn) {
        cols.push({
          field: 'roleName',
          headerName: 'Role',
          minWidth: 160,
          flex: 0.6,
          headerAlign: 'left',
          align: 'left',
          renderCell: params => {
            const meta = ROLE_META[params.row.roleId];
            return (
              <Stack direction='row' spacing={1} alignItems='center'>
                <Avatar sx={{ width: 24, height: 24, bgcolor: meta.color, fontSize: 10, fontWeight: 700 }}>
                  {meta.avatar}
                </Avatar>
                <Typography variant='body2' noWrap sx={{ fontWeight: 500 }}>
                  {params.value as string}
                </Typography>
              </Stack>
            );
          },
        });
      }

      cols.push(
        {
          field: 'draft',
          headerName: 'Draft',
          minWidth: 140,
          flex: 0.45,
          headerAlign: 'left',
          align: 'left',
          sortable: false,
          renderCell: params => statusCell(params, 'draft'),
        },
        {
          field: 'review',
          headerName: 'In Review',
          minWidth: 140,
          flex: 0.45,
          headerAlign: 'left',
          align: 'left',
          sortable: false,
          renderCell: params => statusCell(params, 'review'),
        },
        {
          field: 'approved',
          headerName: 'Approved',
          minWidth: 140,
          flex: 0.45,
          headerAlign: 'left',
          align: 'left',
          sortable: false,
          renderCell: params => statusCell(params, 'approved'),
        },
        {
          field: 'archived',
          headerName: 'Archived',
          minWidth: 140,
          flex: 0.45,
          headerAlign: 'left',
          align: 'left',
          sortable: false,
          renderCell: params => statusCell(params, 'archived'),
        },
        {
          field: 'updatedAt',
          headerName: 'Last Updated',
          minWidth: 155,
          flex: 0.55,
          headerAlign: 'left',
          align: 'left',
          renderCell: params => (
            <Typography variant='body2' noWrap sx={{ width: '100%' }}>
              {params.value as string}
            </Typography>
          ),
        },
        {
          field: 'lastUpdatedBy',
          headerName: 'Updated By',
          minWidth: 130,
          flex: 0.5,
          headerAlign: 'left',
          align: 'left',
          renderCell: params => (
            <Typography variant='body2' noWrap sx={{ width: '100%', fontWeight: 500 }}>
              {params.value as string}
            </Typography>
          ),
        },
      );

      return cols;
    },
    [statusCell, roleSummaryMap, showRoleColumn]
  );

  // Drawer content — two tabs: fields & change history --------------------

  const drawerContent = useMemo(() => {
    const moduleGroups: Record<string, FieldPermissionRow[]> = {};
    drawerRows.forEach(row => {
      if (!moduleGroups[row.module]) moduleGroups[row.module] = [];
      moduleGroups[row.module].push(row);
    });

    return (
      <Box>
        <Tabs
          value={drawerTab}
          onChange={(_, v) => setDrawerTab(v)}
          sx={{ px: 3, borderBottom: theme => `1px solid ${theme.palette.divider}` }}
        >
          <Tab label='Fields by Module' icon={<FontAwesomeIcon icon={faLayerGroup} />} iconPosition='start' />
          <Tab
            label='Change History'
            icon={<FontAwesomeIcon icon={faClock} />}
            iconPosition='start'
          />
        </Tabs>

        {/* Tab 0 — grouped by module */}
        {drawerTab === 0 && (
          <Stack spacing={0} sx={{ p: 3 }}>
            {Object.entries(moduleGroups).map(([module, groupRows]) => (
              <Box key={module}>
                <Typography variant='overline' color='text.secondary' sx={{ px: 1, pt: 2, pb: 0.5, display: 'block' }}>
                  {module}
                </Typography>
                {groupRows.map(row => (
                  <Box
                    key={`${row.id}-drawer`}
                    sx={{ py: 1.5, px: 1, borderBottom: theme => `1px solid ${theme.palette.divider}` }}
                  >
                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent='space-between' alignItems={{ md: 'center' }}>
                      <Box>
                        <Stack direction='row' spacing={1} alignItems='center'>
                          <Typography variant='subtitle2'>{row.fieldName}</Typography>
                          {row.rowType === 'summary' && <Chip label='Summary' size='small' color='primary' sx={{ height: 20, fontSize: 10 }} />}
                          {hasConflict(row, roleSummaryMap[row.roleId]) && (
                            <Tooltip title='Exceeds summary access'>
                              <Chip
                                icon={<FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 10 }} />}
                                label='Conflict'
                                size='small'
                                color='error'
                                variant='outlined'
                                sx={{ height: 20, fontSize: 10 }}
                              />
                            </Tooltip>
                          )}
                        </Stack>
                      </Box>
                      <Stack direction='row' spacing={0.75} flexWrap='wrap'>
                        {STATUS_COLUMNS.map(status => (
                          <Chip
                            key={`${row.id}-${status.key}`}
                            icon={<FontAwesomeIcon icon={PERMISSION_ICON[row[status.key]]} style={{ fontSize: 10 }} />}
                            label={`${status.label}: ${row[status.key]}`}
                            color={PERMISSION_COLOR[row[status.key]]}
                            variant={row[status.key] === 'Edit' ? 'filled' : 'outlined'}
                            size='small'
                            sx={{ fontSize: 11 }}
                          />
                        ))}
                      </Stack>
                    </Stack>
                  </Box>
                ))}
              </Box>
            ))}
          </Stack>
        )}

        {/* Tab 1 — change history timeline */}
        {drawerTab === 1 && (
          <Box sx={{ p: 3 }}>
            <Stepper orientation='vertical' activeStep={-1}>
              {seedChangeLogs
                .filter(cl => !drawerRole || drawerRows.some(r => r.fieldName === cl.field) || cl.field.startsWith('All'))
                .map(cl => (
                  <Step key={cl.id} expanded>
                    <StepLabel
                      icon={
                        <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main', fontSize: 11 }}>
                          {cl.user.split(' ').map(w => w[0]).join('')}
                        </Avatar>
                      }
                    >
                      <Typography variant='subtitle2'>{cl.field}</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {cl.timestamp}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Stack direction='row' spacing={1} alignItems='center'>
                        <Chip label={cl.from} size='small' color={PERMISSION_COLOR[cl.from]} variant='outlined' sx={{ fontSize: 11, height: 22 }} />
                        <Typography variant='caption'>→</Typography>
                        <Chip label={cl.to} size='small' color={PERMISSION_COLOR[cl.to]} variant='filled' sx={{ fontSize: 11, height: 22 }} />
                        <Typography variant='caption' color='text.secondary'>
                          in {STATUS_COLUMNS.find(s => s.key === cl.status)?.label} by {cl.user}
                        </Typography>
                      </Stack>
                    </StepContent>
                  </Step>
                ))}
            </Stepper>
          </Box>
        )}
      </Box>
    );
  }, [drawerRows, drawerTab, drawerRole, roleSummaryMap]);

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <>
      <Box
        sx={{
          px: { xs: 2, sm: 3, md: 4 },
          pt: { xs: 10, md: 11 },
          pb: { xs: 4, md: 5 },
          maxWidth: '100%',
        }}
      >
        <Fade in timeout={400}>
          <Stack spacing={3}>
            {/* Header */}
            <Box sx={{ px: { xs: 1, md: 0.5 } }}>
              <Typography variant='h3' sx={{ mb: 1 }}>
                Field Visibility Rules
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                Configure role-level field access per lifecycle status. Supports Edit, Read-only, and Hidden modes with
                conflict detection and bulk actions.
              </Typography>
            </Box>

            {/* Role summary card */}
            <Grow in timeout={500}>
              <Card sx={{ borderRadius: '20px', p: '16px 24px', boxShadow: theme => theme.shadows[2] }}>
                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  spacing={2}
                  justifyContent='space-between'
                  alignItems={{ md: 'center' }}
                >
                  <Box>
                    <Stack direction='row' spacing={1.5} alignItems='center'>
                      {selectedRole !== ALL_ROLES && (
                        <Avatar
                          sx={{
                            width: 36,
                            height: 36,
                            bgcolor: ROLE_META[selectedRole].color,
                            fontSize: 14,
                            fontWeight: 700,
                          }}
                        >
                          {ROLE_META[selectedRole].avatar}
                        </Avatar>
                      )}
                      <Box>
                        <Typography variant='h6'>
                          {selectedRole === ALL_ROLES ? 'All Roles Overview' : selectedRoleSummary?.roleName ?? 'Role Overview'}
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                          {selectedRole === ALL_ROLES
                            ? `${Object.keys(ROLE_META).length} roles · ${rows.filter(r => r.rowType === 'field').length} field rules configured`
                            : 'Summary row is pinned first, followed by all fields in the selected role.'}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                  <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap'>
                    {selectedRoleSummary && (
                      <Chip
                        label={`Last Updated by ${selectedRoleSummary.lastUpdatedBy}`}
                        color='info'
                        variant='outlined'
                      />
                    )}
                    {selectedRole !== ALL_ROLES && (
                      <Button
                        size='small'
                        variant='outlined'
                        startIcon={<FontAwesomeIcon icon={faGear} />}
                        onClick={() => setPreviewOpen(true)}
                      >
                        Preview as Role
                      </Button>
                    )}
                    {selectedRole === ALL_ROLES && (
                      <AvatarGroup max={5} sx={{ '& .MuiAvatar-root': { width: 28, height: 28, fontSize: 10 } }}>
                        {(Object.keys(ROLE_META) as RoleId[]).map(rId => (
                          <Avatar key={rId} sx={{ bgcolor: ROLE_META[rId].color }}>
                            {ROLE_META[rId].avatar}
                          </Avatar>
                        ))}
                      </AvatarGroup>
                    )}
                  </Stack>
                </Stack>
              </Card>
            </Grow>

            {/* Stats + conflict toggle */}
            <Grow in timeout={575}>
              <Card sx={{ borderRadius: '16px', p: '12px 20px', boxShadow: theme => theme.shadows[1] }}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent='space-between' alignItems={{ md: 'center' }}>
                  <PermissionStats
                    rows={selectedRole === ALL_ROLES ? rows : rows.filter(r => r.roleId === selectedRole)}
                    label={selectedRole === ALL_ROLES ? 'All Roles' : ROLE_META[selectedRole].label}
                  />
                  <Stack direction='row' spacing={1.5} alignItems='center'>
                    {conflictCount > 0 && (
                      <Badge badgeContent={conflictCount} color='error'>
                        <Chip
                          icon={<FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 12 }} />}
                          label='Conflicts'
                          size='small'
                          color='error'
                          variant='outlined'
                        />
                      </Badge>
                    )}
                    <Tooltip title='Show only fields where permission exceeds the role summary'>
                      <Stack direction='row' spacing={0.5} alignItems='center'>
                        <Switch
                          size='small'
                          checked={showConflictsOnly}
                          onChange={(_, checked) => setShowConflictsOnly(checked)}
                        />
                        <Typography variant='caption' color='text.secondary'>
                          Conflicts only
                        </Typography>
                      </Stack>
                    </Tooltip>
                  </Stack>
                </Stack>
              </Card>
            </Grow>

            {/* Conflict alert */}
            <Collapse in={conflictCount > 0 && !showConflictsOnly}>
              <Alert
                severity='warning'
                icon={<FontAwesomeIcon icon={faCircleExclamation} />}
                sx={{ borderRadius: '12px' }}
              >
                <strong>{conflictCount} field{conflictCount > 1 ? 's' : ''}</strong> grant more access than the role
                summary allows. Toggle "Conflicts only" or look for the{' '}
                <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 12 }} /> icon in the grid.
              </Alert>
            </Collapse>

            {/* DataGrid */}
            <Grow in timeout={650}>
              <Card
                sx={{
                  borderRadius: '20px',
                  minHeight: 'calc(100dvh - 420px)',
                  boxShadow: theme => theme.shadows[3],
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ height: 'calc(100dvh - 420px)' }}>
                  <StyledDataGrid
                    rows={visibleRows}
                    columns={columns}
                    getRowId={(row: any) => row.id}
                    checkboxSelection
                    disableRowSelectionOnClick
                    isRowSelectable={(params: any) => params.row.rowType === 'field'}
                    rowSelectionModel={rowSelectionModel}
                    onRowSelectionModelChange={setRowSelectionModel}
                    getRowClassName={(params: any) =>
                      params.row.rowType === 'summary' ? 'super-app-theme--Inactive' : ''
                    }
                    slots={{
                      toolbar: RoleFilterToolbar,
                      noRowsOverlay: CustomNoRowsOverlay,
                    }}
                    slotProps={{
                      toolbar: {
                        selectedRole,
                        searchTerm,
                        onSearchTermChange: setSearchTerm,
                        selectionCount: rowSelectionModel.length,
                        onBulkChange: handleBulkChange,
                        onOpenDrawer: () => {
                          if (selectedRole !== ALL_ROLES) {
                            setDrawerRole(selectedRole);
                            setDrawerTab(0);
                          }
                        },
                        onRoleChange: (role: RoleId | typeof ALL_ROLES) => {
                          setSelectedRole(role);
                          setRowSelectionModel([]);
                          if (role !== ALL_ROLES) {
                            setDrawerRole(role);
                          }
                        },
                      },
                      noRowsOverlay: {
                        text: showConflictsOnly ? 'No conflicts detected' : 'No field permissions found',
                        description: showConflictsOnly
                          ? 'All fields conform to the role summary access levels.'
                          : 'Try a different role filter or search keyword.',
                      },
                    }}
                    initialState={{ sorting: { sortModel: [] } }}
                    sx={{
                      border: (theme: any) => `1px solid ${theme.palette.divider}`,
                      borderRadius: '20px',
                      '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeaderTitle': {
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      },
                      '& .MuiDataGrid-columnHeaders': {
                        minHeight: '52px !important',
                        maxHeight: '52px !important',
                        overflow: 'visible',
                      },
                      '& .MuiDataGrid-columnHeader': { py: 1 },
                      '& .MuiDataGrid-columnHeaderCheckbox, & .MuiDataGrid-cellCheckbox': {
                        minWidth: '56px !important',
                        maxWidth: '56px !important',
                        width: '56px !important',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        overflow: 'visible',
                        px: '0 !important',
                      },
                      '& .MuiDataGrid-row': {
                        maxHeight: '64px !important',
                        minHeight: '64px !important',
                        alignItems: 'center',
                        transition: (theme: any) => theme.transitions.create('background-color', { duration: 180 }),
                      },
                      '& .MuiDataGrid-cell': {
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                      },
                      '& .MuiDataGrid-row:hover': { backgroundColor: 'rgb(252, 232, 240)' },
                      '& .MuiDataGrid-cell, & .MuiDataGrid-columnHeader': { px: '12px' },
                      '& .field-summary-cell': { pl: '16px !important', pr: '12px !important' },
                    }}
                  />
                </Box>
              </Card>
            </Grow>
          </Stack>
        </Fade>
      </Box>

      {/* Role matrix drawer */}
      <CustomDrawer
        isOpen={Boolean(drawerRole)}
        onClose={() => setDrawerRole(null)}
        title='Role to Field Permissions'
        subTitle={drawerRole ? ROLE_META[drawerRole]?.label ?? '' : ''}
        drawerWidth={1000}
        contentPadding={0}
        content={drawerContent}
      />

      {/* Permission preview dialog */}
      <PermissionPreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        rows={rows}
        roleId={selectedRole === ALL_ROLES ? null : selectedRole}
      />
    </>
  );
}
