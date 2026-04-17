'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  alpha,
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  Fade,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronRight,
  faPlus,
  faPen,
  faLock,
  faEyeSlash,
  faLocationDot,
  faBolt,
  faHardHat,
  faTowerBroadcast,
  faPlug,
  faFileSignature,
} from '@fortawesome/pro-light-svg-icons';
import { faCircle as faCircleSolid } from '@fortawesome/pro-solid-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import type { SeverityPillColor } from 'src/components/severity-pill';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SectionState = 'edit' | 'readonly' | 'hidden';

interface SectionField {
  name: string;
}

interface FormSection {
  id: string;
  name: string;
  icon: typeof faLocationDot;
  fields: SectionField[];
}

interface Role {
  id: string;
  name: string;
  short: string;
  color: string;
}

interface WorkflowStatus {
  id: string;
  name: string;
  color: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ROLES: Role[] = [
  { id: 'engineer', name: 'Engineer', short: 'ENG', color: '#4d8ce8' },
  { id: 'qc-reviewer', name: 'QC Reviewer', short: 'QC', color: '#34c77b' },
  { id: 'supervisor', name: 'Supervisor', short: 'SUP', color: '#8b6ce0' },
  { id: 'manager', name: 'Manager', short: 'MGR', color: '#e8a832' },
];

const STATUSES: WorkflowStatus[] = [
  { id: 'draft', name: 'Draft', color: '#9CA3AF' },
  { id: 'in-progress', name: 'In Progress', color: '#F59E0B' },
  { id: 'qc-review', name: 'QC Review', color: '#8B5CF6' },
  { id: 'correction', name: 'Correction', color: '#EF4444' },
  { id: 'approved', name: 'Approved', color: '#22C55E' },
  { id: 'completed', name: 'Completed', color: '#16A34A' },
];

const SECTIONS: FormSection[] = [
  {
    id: 'site-info',
    name: 'Site Information',
    icon: faLocationDot,
    fields: [{ name: 'Site ID' }, { name: 'Region' }, { name: 'GPS' }],
  },
  {
    id: 'commercial-power',
    name: 'Commercial Power',
    icon: faBolt,
    fields: [
      { name: 'Power Source' },
      { name: 'Meter Reading' },
      { name: 'Backup' },
      { name: 'Fuel Level' },
    ],
  },
  {
    id: 'site-civil',
    name: 'Site Civil',
    icon: faHardHat,
    fields: [
      { name: 'Foundation' },
      { name: 'Perimeter Wall' },
      { name: 'Access Road' },
      { name: 'Drainage' },
      { name: 'Fencing' },
    ],
  },
  {
    id: 'tower-leg',
    name: 'Tower Leg Assessment',
    icon: faTowerBroadcast,
    fields: [
      { name: 'Bolt Torque' },
      { name: 'Rust Level' },
      { name: 'Paint' },
      { name: 'Alignment' },
      { name: 'Base Plate' },
      { name: 'Photo' },
    ],
  },
  {
    id: 'electrical-infra',
    name: 'Electrical Infra',
    icon: faPlug,
    fields: [
      { name: 'Earthing' },
      { name: 'Cable Routing' },
      { name: 'Junction Box' },
      { name: 'Lightning' },
    ],
  },
  {
    id: 'summary-signoff',
    name: 'Summary & Sign-off',
    icon: faFileSignature,
    fields: [
      { name: 'Overall Score' },
      { name: 'Notes' },
      { name: 'Sign-off Photo' },
      { name: 'Date' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Initial State Matrix — secData[sectionIndex][roleIndex][statusIndex]
// ---------------------------------------------------------------------------

function buildInitialSecData(): SectionState[][][] {
  return SECTIONS.map((_, si) =>
    ROLES.map((_, ri) =>
      STATUSES.map((_, sti) => {
        if (si === 5) {
          if (ri === 0) return sti <= 1 ? 'edit' : 'hidden';
          if (ri === 1) return sti === 2 ? 'edit' : 'readonly';
          return 'readonly';
        }
        if (si === 3) {
          if (ri === 0) return sti <= 1 ? 'edit' : sti === 3 ? 'edit' : 'readonly';
          if (ri === 1) return sti === 2 ? 'edit' : 'readonly';
          return 'edit';
        }
        if (si === 0) {
          return sti === 0 ? 'edit' : 'readonly';
        }
        if (ri === 0) return sti <= 1 ? 'edit' : 'readonly';
        if (ri === 1) return sti === 2 ? 'edit' : 'readonly';
        if (ri === 3) return sti >= 4 ? 'edit' : 'hidden';
        return 'edit';
      })
    )
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STATE_CONFIG: Record<
  SectionState,
  {
    label: string;
    icon: typeof faPen;
    textColor: string;
    bgColor: string;
    borderColor: string;
    severityColor: SeverityPillColor;
  }
> = {
  edit: {
    label: 'Edit',
    icon: faPen,
    textColor: '#3CB179',
    bgColor: 'rgba(60,177,121,0.14)',
    borderColor: 'rgba(60,177,121,0.45)',
    severityColor: 'success',
  },
  readonly: {
    label: 'Read',
    icon: faLock,
    textColor: '#F79009',
    bgColor: 'rgba(247,144,9,0.14)',
    borderColor: 'rgba(247,144,9,0.45)',
    severityColor: 'warning',
  },
  hidden: {
    label: 'Hide',
    icon: faEyeSlash,
    textColor: '#ED4B5C',
    bgColor: 'rgba(237,75,92,0.14)',
    borderColor: 'rgba(237,75,92,0.45)',
    severityColor: 'error',
  },
};

function cycleState(current: SectionState): SectionState {
  if (current === 'edit') return 'readonly';
  if (current === 'readonly') return 'hidden';
  return 'edit';
}

// ---------------------------------------------------------------------------
// Sub-Components
// ---------------------------------------------------------------------------

/** Clickable state toggle badge */
function StateToggle({
  state,
  onClick,
  compact = false,
}: {
  state: SectionState;
  onClick: () => void;
  compact?: boolean;
}) {
  const cfg = STATE_CONFIG[state];
  return (
    <Tooltip
      title={`Click to change — currently "${cfg.label}"`}
      arrow
      placement="top"
      componentsProps={{
        tooltip: {
          sx: {
            bgcolor: '#FFFFFF',
            color: '#111927',
            fontSize: '0.75rem',
            px: 1.5,
            py: 1,
            boxShadow: '0 3px 14px rgba(0,0,0,0.08)',
            '& .MuiTooltip-arrow': { color: '#FFFFFF' },
          },
        },
      }}
    >
      <Box
        component="button"
        onClick={onClick}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          px: compact ? 1 : 1.5,
          py: 0.5,
          borderRadius: '8px',
          fontSize: compact ? '0.625rem' : '0.6875rem',
          fontWeight: 700,
          fontFamily: '"Roboto Mono", monospace',
          cursor: 'pointer',
          border: '1.5px solid',
          borderColor: cfg.borderColor,
          bgcolor: cfg.bgColor,
          color: cfg.textColor,
          minWidth: compact ? 56 : 72,
          transition: 'all 0.12s ease',
          outline: 'none',
          '&:hover': {
            transform: 'scale(1.06)',
            zIndex: 2,
          },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '&:hover': { transform: 'none' },
          },
        }}
      >
        <FontAwesomeIcon icon={cfg.icon} style={{ fontSize: compact ? 9 : 10 }} />
        {cfg.label}
      </Box>
    </Tooltip>
  );
}

/** Summary stat card */
function SummaryStatCard({
  label,
  value,
  dotColor,
}: {
  label: string;
  value: number;
  dotColor: string;
}) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        flex: 1,
        px: 2.5,
        py: 1.5,
        borderRight: (t) => `1px solid ${t.palette.divider}`,
        '&:last-of-type': { borderRight: 'none' },
      }}
    >
      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: '3px',
          bgcolor: dotColor,
          flexShrink: 0,
        }}
      />
      <Typography
        sx={{
          fontSize: '1.25rem',
          fontWeight: 800,
          fontFamily: '"Roboto Mono", monospace',
          color: dotColor,
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.625rem',
          color: theme.palette.text.secondary,
          lineHeight: 1.3,
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}

/** Role tag with colored dot */
function RoleTag({ role }: { role: Role }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600, fontSize: '0.75rem' }}>
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '3px',
          bgcolor: role.color,
          flexShrink: 0,
        }}
      />
      {role.name}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Drawer Content — replaces inline DetailPanel with CustomDrawer
// ---------------------------------------------------------------------------

function DrawerContent({
  section,
  secData,
  onCycle,
}: {
  section: FormSection;
  secData: SectionState[][][];
  onCycle: (si: number, ri: number, sti: number) => void;
}) {
  const theme = useTheme();
  const si = SECTIONS.findIndex((s) => s.id === section.id);

  return (
    <Box>
      {STATUSES.map((status, sti) => (
        <Box
          key={status.id}
          sx={{
            px: 0,
            py: 2,
            borderBottom: (t) => `1px solid ${t.palette.divider}`,
            '&:last-of-type': { borderBottom: 'none' },
          }}
        >
          {/* Status label */}
          <Typography
            sx={{
              fontSize: '0.625rem',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              color: 'primary.main',
              fontWeight: 700,
              mb: 1.25,
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
            }}
          >
            <FontAwesomeIcon
              icon={faCircleSolid}
              style={{ fontSize: 6, color: status.color }}
            />
            {status.name}
          </Typography>

          {/* Role rows */}
          <Stack spacing={0.5}>
            {ROLES.map((role, ri) => (
              <Box
                key={role.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 1.5,
                  py: 1,
                  borderRadius: '8px',
                  border: (t) => `1px solid ${t.palette.divider}`,
                  bgcolor: (t) =>
                    t.palette.mode === 'light'
                      ? 'neutral.50'
                      : alpha(theme.palette.neutral[800], 0.5),
                }}
              >
                <RoleTag role={role} />
                <StateToggle
                  state={secData[si][ri][sti]}
                  onClick={() => onCycle(si, ri, sti)}
                  compact
                />
              </Box>
            ))}
          </Stack>
        </Box>
      ))}

      {/* Fields list */}
      <Box sx={{ pt: 2 }}>
        <Typography
          sx={{
            fontSize: '0.625rem',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            color: 'primary.main',
            fontWeight: 700,
            mb: 1,
          }}
        >
          Fields ({section.fields.length})
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {section.fields.map((f) => (
            <Chip
              key={f.name}
              label={f.name}
              size="small"
              variant="outlined"
              sx={{
                fontSize: '0.625rem',
                fontWeight: 500,
                height: 24,
                borderRadius: '6px',
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Section Card
// ---------------------------------------------------------------------------

function SectionCard({
  section,
  sectionIndex,
  expanded,
  onToggleExpand,
  roleFilter,
  secData,
  onCycle,
}: {
  section: FormSection;
  sectionIndex: number;
  expanded: boolean;
  onToggleExpand: () => void;
  roleFilter: string;
  secData: SectionState[][][];
  onCycle: (si: number, ri: number, sti: number) => void;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const pillRoleIdx = roleFilter === 'all' ? 0 : parseInt(roleFilter, 10);
  const visibleRoles =
    roleFilter === 'all' ? ROLES.map((_, i) => i) : [parseInt(roleFilter, 10)];

  return (
    <Card
      sx={{
        borderRadius: '20px',
        border: (t) => `1px solid ${t.palette.divider}`,
        boxShadow: 'none',
        overflow: 'hidden',
        transition: 'all 0.2s ease',
        ...(expanded && {
          borderColor: 'primary.main',
          boxShadow: (t) =>
            `0 0 0 1px ${alpha(t.palette.primary.main, 0.12)}`,
        }),
        '&:hover': {
          borderColor: isDark ? 'neutral.600' : 'neutral.300',
          transform: 'translateY(-2px)',
          boxShadow: isDark
            ? '0 12px 40px rgba(0,0,0,0.32)'
            : '0 12px 40px rgba(0,0,0,0.08)',
        },
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          '&:hover': { transform: 'none' },
        },
      }}
    >
      {/* Card Header — padding per §7.3: 32px 24px 16px (top inline bottom) */}
      <Box
        onClick={onToggleExpand}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.75,
          px: 3,
          pt: 2.5,
          pb: 2,
          cursor: 'pointer',
          transition: 'background 0.15s ease',
          '&:hover': {
            bgcolor: isDark ? alpha(theme.palette.neutral[800], 0.4) : 'neutral.50',
          },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
          },
        }}
      >
        {/* Expand arrow */}
        <Box
          sx={{
            width: 24,
            height: 24,
            borderRadius: '6px',
            bgcolor: expanded
              ? (t: any) => alpha(t.palette.primary.main, 0.12)
              : isDark
                ? 'neutral.800'
                : 'neutral.100',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 11,
            color: expanded ? 'primary.main' : 'text.secondary',
            transition: 'all 0.2s ease',
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            flexShrink: 0,
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
            },
          }}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </Box>

        {/* Section icon */}
        <Box sx={{ fontSize: 20, flexShrink: 0, opacity: 0.85 }}>
          <FontAwesomeIcon icon={section.icon} />
        </Box>

        {/* Section info */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 700, mb: 0.25 }}>
            {section.name}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.6875rem',
              fontFamily: '"Roboto Mono", monospace',
              color: 'text.secondary',
            }}
          >
            {section.fields.length} fields
          </Typography>
        </Box>

        {/* Status pills — using SeverityPill from codebase */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            gap: 0.5,
            flexWrap: 'wrap',
            ml: 'auto',
            flexShrink: 0,
          }}
        >
          {STATUSES.map((status, sti) => {
            const state = secData[sectionIndex][pillRoleIdx][sti];
            const cfg = STATE_CONFIG[state];
            return (
              <SeverityPill
                key={status.id}
                color={cfg.severityColor}
                sx={{
                  fontSize: '0.625rem',
                  px: 1,
                  py: 0.25,
                  gap: 0.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <FontAwesomeIcon
                  icon={faCircleSolid}
                  style={{ fontSize: 6, color: status.color }}
                />
                {status.name}
              </SeverityPill>
            );
          })}
        </Box>
      </Box>

      {/* Expanded Body */}
      <Collapse in={expanded} timeout={250}>
        <Box
          sx={{
            borderTop: (t) => `1px solid ${t.palette.divider}`,
            bgcolor: isDark
              ? alpha(theme.palette.background.default, 0.5)
              : theme.palette.background.default,
          }}
        >
          {/* Matrix Table */}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      color: 'text.secondary',
                      minWidth: 180,
                      padding: '13.5px 16px',
                      borderBottom: (t) => `1px solid ${t.palette.divider}`,
                      bgcolor: (t) => t.palette.background.paper,
                    }}
                  >
                    Role
                  </TableCell>
                  {STATUSES.map((status) => (
                    <TableCell
                      key={status.id}
                      align="center"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        color: 'text.secondary',
                        padding: '13.5px 16px',
                        borderBottom: (t) => `1px solid ${t.palette.divider}`,
                        bgcolor: (t) => t.palette.background.paper,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 0.5,
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faCircleSolid}
                          style={{ fontSize: 6, color: status.color }}
                        />
                        {status.name}
                      </Box>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleRoles.map((ri) => (
                  <TableRow
                    key={ROLES[ri].id}
                    sx={{
                      '&:hover': {
                        bgcolor: isDark
                          ? alpha(theme.palette.neutral[800], 0.3)
                          : 'rgb(252, 232, 240)',
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        borderBottom: (t) => `1px solid ${t.palette.divider}`,
                        padding: '11px 16px',
                      }}
                    >
                      <RoleTag role={ROLES[ri]} />
                    </TableCell>
                    {STATUSES.map((_, sti) => (
                      <TableCell
                        key={sti}
                        align="center"
                        sx={{
                          borderBottom: (t) => `1px solid ${t.palette.divider}`,
                          padding: '11px 16px',
                        }}
                      >
                        <StateToggle
                          state={secData[sectionIndex][ri][sti]}
                          onClick={() => onCycle(sectionIndex, ri, sti)}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Fields preview */}
          <Box
            sx={{
              px: 2.5,
              py: 1.5,
              borderTop: (t) => `1px solid ${t.palette.divider}`,
              bgcolor: (t) => t.palette.background.paper,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.625rem',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                color: 'primary.main',
                fontWeight: 700,
                mb: 1,
              }}
            >
              Fields in this section
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {section.fields.map((f) => (
                <Chip
                  key={f.name}
                  label={f.name}
                  size="small"
                  variant="outlined"
                  sx={{
                    fontSize: '0.625rem',
                    fontWeight: 500,
                    height: 24,
                    borderRadius: '6px',
                  }}
                />
              ))}
            </Box>
          </Box>
        </Box>
      </Collapse>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function SectionEditControlArchitect() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [secData, setSecData] = useState<SectionState[][][]>(buildInitialSecData);
  const [expandedSec, setExpandedSec] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSecIdx, setDrawerSecIdx] = useState<number | null>(null);
  const [roleFilter, setRoleFilter] = useState('all');

  const handleCycle = useCallback(
    (si: number, ri: number, sti: number) => {
      setSecData((prev) => {
        const next = prev.map((s) => s.map((r) => [...r]));
        next[si][ri][sti] = cycleState(next[si][ri][sti]);
        return next;
      });
    },
    []
  );

  const handleToggleExpand = useCallback(
    (si: number) => {
      const newExpanded = expandedSec === si ? null : si;
      setExpandedSec(newExpanded);
      if (newExpanded !== null) {
        setDrawerSecIdx(newExpanded);
        setDrawerOpen(true);
      }
    },
    [expandedSec]
  );

  const handleRoleFilterChange = useCallback((e: SelectChangeEvent<string>) => {
    setRoleFilter(e.target.value);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const counts = useMemo(() => {
    let edit = 0;
    let readonly = 0;
    let hidden = 0;
    secData.forEach((s) =>
      s.forEach((r) =>
        r.forEach((v) => {
          if (v === 'edit') edit++;
          else if (v === 'readonly') readonly++;
          else hidden++;
        })
      )
    );
    return { edit, readonly, hidden, sections: SECTIONS.length };
  }, [secData]);

  const drawerSection = drawerSecIdx !== null ? SECTIONS[drawerSecIdx] : null;

  return (
    <Box sx={{ px: 3, pt: 2, pb: 3 }}>
      {/* Page container */}
      <Card
        sx={{
          borderRadius: '20px',
          boxShadow: 0,
          border: (t) => `1px solid ${t.palette.divider}`,
          overflow: 'hidden',
          minHeight: 'calc(100vh - 200px)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Toolbar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 3,
            py: 2,
            borderBottom: (t) => `1px solid ${t.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6">
              Section Edit Control
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Control form section behavior per workflow status and user role
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Select
              size="small"
              value={roleFilter}
              onChange={handleRoleFilterChange}
              sx={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                borderRadius: '12px',
                minWidth: 120,
                '& .MuiSelect-select': { py: 0.75, px: 1.25 },
              }}
            >
              <MenuItem value="all" sx={{ fontSize: '0.75rem' }}>
                All Roles
              </MenuItem>
              {ROLES.map((r, i) => (
                <MenuItem key={r.id} value={String(i)} sx={{ fontSize: '0.75rem' }}>
                  {r.name}
                </MenuItem>
              ))}
            </Select>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
              sx={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: '12px',
                px: 1.5,
                whiteSpace: 'nowrap',
              }}
            >
              Add Rule
            </Button>
          </Box>
        </Box>

        {/* Summary Strip */}
        <Box
          sx={{
            display: 'flex',
            borderBottom: (t) => `1px solid ${t.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <SummaryStatCard label="Editable" value={counts.edit} dotColor="#3CB179" />
          <SummaryStatCard label="Read-only" value={counts.readonly} dotColor="#F79009" />
          <SummaryStatCard label="Hidden" value={counts.hidden} dotColor="#ED4B5C" />
          <SummaryStatCard label="Sections" value={counts.sections} dotColor={theme.palette.text.secondary} />
        </Box>

        {/* Section Cards */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {SECTIONS.length === 0 ? (
            <Box sx={{ py: 8 }}>
              <CustomNoRowsOverlay
                text="No sections configured"
                description="Add a section to start configuring edit control rules."
              />
            </Box>
          ) : (
            SECTIONS.map((section, si) => (
              <Fade in key={section.id} timeout={300 + si * 80}>
                <Box>
                  <SectionCard
                    section={section}
                    sectionIndex={si}
                    expanded={expandedSec === si}
                    onToggleExpand={() => handleToggleExpand(si)}
                    roleFilter={roleFilter}
                    secData={secData}
                    onCycle={handleCycle}
                  />
                </Box>
              </Fade>
            ))
          )}
        </Box>
      </Card>

      {/* Detail Drawer — using CustomDrawer from codebase */}
      {drawerSection && (
        <CustomDrawer
          isOpen={drawerOpen}
          onClose={handleCloseDrawer}
          drawerWidth={420}
          title={drawerSection.name}
          titleVariant="h6"
          titleColor="text.primary"
          subTitle="Section behavior across statuses"
          subTitleVariant="body2"
          subTitleColor="text.secondary"
          content={
            <DrawerContent
              section={drawerSection}
              secData={secData}
              onCycle={handleCycle}
            />
          }
        />
      )}
    </Box>
  );
}
