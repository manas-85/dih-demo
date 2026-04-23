'use client';

import { Component, type ErrorInfo, type ReactNode, useCallback, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';
import { faCheckCircle, faCloudArrowUp } from '@fortawesome/pro-solid-svg-icons';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-light-svg-icons';
import useMediaQuery from '@mui/material/useMediaQuery';
import { type Theme, useTheme, alpha } from '@mui/material/styles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import IconButton from '@mui/material/IconButton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import {
  type SectionAccessValue,
  type SectionGridRow,
  type AccessChipStyle,
  PUBLISH_DIALOG_PAPER_SX,
  PUBLISH_DIALOG_CONTENT_SX,
  PUBLISH_ICON_BOX_SX,
  getDataGridSx,
  buildAccessChipSx,
} from './helpers/TicketRulesSectionControlUtils';
import { useTicketRules } from './helpers/TicketRulesSectionControlHooks';

// ── Bulk-set chip with dropdown ──────────────────────────────────────

interface BulkSetChipProps {
  chipSx: Record<string, unknown>;
  icon: React.ElementType;
  label: string;
  onSetAll: (value: SectionAccessValue) => void;
}

const BulkSetChip: React.FC<BulkSetChipProps> = ({ chipSx, icon: ChipIcon, label, onSetAll }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <>
      <Box component='button' onClick={(e) => setAnchorEl(e.currentTarget)} sx={chipSx}>
        <ChipIcon sx={{ fontSize: 14 }} />
        {label}
      </Box>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180, mt: 0.5 } } }}
      >
        <MenuItem onClick={() => { onSetAll('edit'); setAnchorEl(null); }}>
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}>Set all Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { onSetAll('readOnly'); setAnchorEl(null); }}>
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}>Set all Read-Only</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { onSetAll('hidden'); setAnchorEl(null); }}>
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}>Set all Hidden</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

interface BulkSetBarsProps {
  segments: { count: number; color: string }[];
  onSetAll: (value: SectionAccessValue) => void;
}

const BulkSetBars: React.FC<BulkSetBarsProps> = ({ segments, onSetAll }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <>
      <Box
        component='button'
        onClick={(evt) => setAnchorEl(evt.currentTarget)}
        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'inherit', borderRadius: 1, px: 0.5, py: 0.25, '&:hover': { backgroundColor: 'action.hover' } }}
      >
        <Box sx={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
          {segments.map((seg, si) =>
            Array.from({ length: seg.count }).map((_, bi) => (
              <Box key={`${si}-${bi}`} sx={{ width: 8, height: 20, borderRadius: '3px', backgroundColor: seg.color }} />
            ))
          )}
        </Box>
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.secondary' }}>mixed</Typography>
      </Box>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180, mt: 0.5 } } }}
      >
        <MenuItem onClick={() => { onSetAll('edit'); setAnchorEl(null); }}>
          <ListItemIcon><EditOutlinedIcon sx={{ fontSize: 16, color: 'success.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }}>Set all Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { onSetAll('readOnly'); setAnchorEl(null); }}>
          <ListItemIcon><LockOutlinedIcon sx={{ fontSize: 16, color: 'warning.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }}>Set all Read-Only</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { onSetAll('hidden'); setAnchorEl(null); }}>
          <ListItemIcon><VisibilityOffOutlinedIcon sx={{ fontSize: 16, color: 'error.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }}>Set all Hidden</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

interface RowActionsMenuProps {
  onSetAll: (value: SectionAccessValue) => void;
}

const RowActionsMenu: React.FC<RowActionsMenuProps> = ({ onSetAll }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <>
      <IconButton size='small' onClick={(e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); }}>
        <MoreVertIcon sx={{ fontSize: 18 }} />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180, mt: 0.5 } } }}
      >
        <MenuItem onClick={() => { onSetAll('edit'); setAnchorEl(null); }}>
          <ListItemIcon><EditOutlinedIcon sx={{ fontSize: 16, color: 'success.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }}>Set all Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { onSetAll('readOnly'); setAnchorEl(null); }}>
          <ListItemIcon><LockOutlinedIcon sx={{ fontSize: 16, color: 'warning.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }}>Set all Read-Only</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { onSetAll('hidden'); setAnchorEl(null); }}>
          <ListItemIcon><VisibilityOffOutlinedIcon sx={{ fontSize: 16, color: 'error.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }}>Set all Hidden</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

// ── Error Boundary ───────────────────────────────────────────────────

class LocalErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  override state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  override componentDidCatch(error: Error, errorInfo: ErrorInfo) { console.error('SectionControl crashed:', error, errorInfo); }
  private readonly handleRetry = () => { this.setState({ hasError: false }); };
  override render() {
    if (this.state.hasError) {
      return (
        <Card sx={{ mt: 2, p: 2 }}>
          <Typography variant='body1' color='error.main' sx={{ mb: 1 }}>Something went wrong while rendering section control rules.</Typography>
          <Button variant='contained' onClick={this.handleRetry}>Retry</Button>
        </Card>
      );
    }
    return this.props.children;
  }
}

interface TicketRulesSectionControlProps {
  ticketTypeId: string;
  onDirtyChange?: (dirty: boolean) => void;
}

// ── Component ────────────────────────────────────────────────────────

export const TicketRulesSectionControl = ({ ticketTypeId, onDirtyChange }: TicketRulesSectionControlProps) => {
  const theme = useTheme();
  const {
    rules,
    rulesRef,
    isSaving,
    saveProgress,
    allForms,
    selectedFormId,
    isDirty,
    expandedRoles,
    statusMeta,
    sectionNames,
    cycleSectionAccess,
    bulkSetAll,
    toggleRole,
    expandAll,
    collapseAll,
    handleFormChange,
    setRowAll,
    handleSave,
    handleDiscard,
    setFetchError,
  } = useTicketRules({ ticketTypeId, onDirtyChange });

  const [density, setDensity] = useState<GridDensity>('standard');
  const [isSaveConfirmOpen, setIsSaveConfirmOpen] = useState(false);
  const [isSaveSuccessOpen, setIsSaveSuccessOpen] = useState(false);
  const [savedCount, setSavedCount] = useState({ added: 0, updated: 0 });

  const isDark = theme.palette.mode === 'dark';
  const progressBarSx = useMemo(() => ({
    height: 8, borderRadius: 4, backgroundColor: isDark ? 'grey.800' : 'grey.200',
    '& .MuiLinearProgress-bar': { borderRadius: 4 },
  }), [isDark]);

  const loading = useLoadingDelay(1000);
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));

  const formFilterSelect = useMemo(() => {
    if (loading) {
      return <Skeleton animation='wave' variant='rounded' width={180} height={40} />;
    }
    return (
      <FormControl size='small' sx={{ minWidth: 180 }}>
        <Select
          value={selectedFormId}
          onChange={e => handleFormChange(e.target.value)}
          displayEmpty
          variant='outlined'
          sx={{
            borderRadius: '8px',
            backgroundColor: (t: Theme) => (t.palette.mode === 'dark' ? 'transparent' : t.palette.background.paper),
            '& .MuiOutlinedInput-notchedOutline': { borderColor: (t: Theme) => t.palette.divider },
            '& .MuiSelect-select': { py: 1.125, fontSize: '0.875rem', fontWeight: 600 },
          }}
        >
          {allForms.map(form => (
            <MenuItem key={form.id} value={form.id}>{form.name}</MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }, [loading, selectedFormId, allForms, handleFormChange]);

  const wrapperStyle = useMemo(() => ({
    height: tabletSize ? 'calc(100vh - 342px)' : 'calc(100vh - 240px)', width: '100%' as const,
  }), [tabletSize]);

  const dataGridSx = useMemo(() => getDataGridSx(theme), [theme]);

  const getAccessChipStyles = useCallback((value: SectionAccessValue): AccessChipStyle => {
    if (value === 'edit') return { label: 'Edit', icon: EditOutlinedIcon, color: theme.palette.success.dark, borderColor: alpha(theme.palette.success.main, 0.35), backgroundColor: alpha(theme.palette.success.main, 0.12) };
    if (value === 'hidden') return { label: 'Hidden', icon: VisibilityOffOutlinedIcon, color: theme.palette.error.main, borderColor: alpha(theme.palette.error.main, 0.35), backgroundColor: alpha(theme.palette.error.main, 0.12) };
    return { label: 'Read-Only', icon: LockOutlinedIcon, color: theme.palette.warning.main, borderColor: alpha(theme.palette.warning.main, 0.38), backgroundColor: alpha(theme.palette.warning.main, 0.12) };
  }, [theme]);

  const accessChipSxByValue = useMemo(() => ({
    edit: buildAccessChipSx(getAccessChipStyles('edit')),
    readOnly: buildAccessChipSx(getAccessChipStyles('readOnly')),
    hidden: buildAccessChipSx(getAccessChipStyles('hidden')),
  }), [getAccessChipStyles]);

  const isAllExpanded = useMemo(() => rules.length > 0 && expandedRoles.size === rules.length, [rules.length, expandedRoles.size]);

  const toolbarSlotContent = useMemo(() => (
    <Stack direction='row' gap={1} alignItems='center'>
      <Button
        variant='outlined'
        size='small'
        onClick={isAllExpanded ? collapseAll : expandAll}
        startIcon={<FontAwesomeIcon icon={isAllExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 16 }} />}
        sx={{
          textTransform: 'none',
          fontSize: '14px',
          fontWeight: 600,
          borderColor: (t: Theme) => t.palette.divider,
          px: 1.5,
          height: 36,
          whiteSpace: 'nowrap',
          '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
        }}
      >
        {isAllExpanded ? 'Collapse All' : 'Expand All'}
      </Button>
      {formFilterSelect}
    </Stack>
  ), [isAllExpanded, collapseAll, expandAll, formFilterSelect]);

  // ── Optimized Grid Rows ───────────────────────────────────────────

  const gridRows = useMemo<SectionGridRow[]>(() => {
    const rows: SectionGridRow[] = [];
    // We can pre-calculate some common data to avoid doing it inside the loop
    const sectionList = sectionNames;
    const meta = statusMeta;
    
    for (const rule of rules) {
      const isExpanded = expandedRoles.has(rule.id);
      
      // Group header
      rows.push({
        id: `group__${rule.id}`,
        displayName: rule.role,
        kind: 'group',
        roleId: rule.id
      });
      
      // Children — only if expanded
      if (isExpanded) {
        for (const sectionName of sectionList) {
          const childRow: SectionGridRow = {
            id: `${rule.id}__${sectionName}`,
            displayName: sectionName,
            kind: 'child',
            roleId: rule.id
          };
          
          for (let i = 0; i < meta.length; i++) {
            const s = meta[i];
            childRow[s.key] = rule.statusSections[s.key]?.[sectionName] ?? 'readOnly';
          }
          rows.push(childRow);
        }
      }
    }
    return rows;
  }, [rules, expandedRoles, sectionNames, statusMeta]);

  // ── Columns ────────────────────────────────────────────────────────

  const columns = useMemo<GridColDef<SectionGridRow>[]>(() => [
    {
      field: 'displayName',
      headerName: 'ROLE / SECTION',
      minWidth: 280,
      flex: 2,
      sortable: false,
      filterable: false,
      pinnable: false,
      renderCell: (params: GridRenderCellParams<SectionGridRow>) => {
        if (!params.row) return null;
        if (params.row.kind === 'group') {
          const isExpanded = expandedRoles.has(params.row.roleId);
          const role = rulesRef.current.find(r => r.id === params.row.roleId);
          let totalE = 0, totalR = 0, totalH = 0;
          if (role) {
            for (const sk of Object.keys(role.statusSections)) {
              for (const val of Object.values(role.statusSections[sk])) {
                if (val === 'edit') totalE++;
                else if (val === 'readOnly') totalR++;
                else totalH++;
              }
            }
          }
          const total = totalE + totalR + totalH;
          const pctE = total > 0 ? (totalE / total) * 100 : 0;
          const pctR = total > 0 ? (totalR / total) * 100 : 0;

          return (
            <Box sx={{ display: 'flex', alignItems: 'center', height: '100%', width: '100%', gap: 1.5 }}>
              <IconButton onClick={() => toggleRole(params.row.roleId)} tabIndex={-1} size='small'>
                <ExpandMoreIcon sx={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
              </IconButton>
              <Typography variant='subtitle2' sx={{ fontWeight: 600, color: 'primary.main', whiteSpace: 'nowrap' }}>
                {params.row.displayName}
              </Typography>
              {total > 0 && (
                <Tooltip
                  title={
                    <Box sx={{ fontSize: 12, lineHeight: 1.8, py: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981', flexShrink: 0 }} />
                        <span>{totalE} Edits</span>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#F59E0B', flexShrink: 0 }} />
                        <span>{totalR} Read Only</span>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444', flexShrink: 0 }} />
                        <span>{totalH} Hidden</span>
                      </Box>
                    </Box>
                  }
                  arrow
                  placement='top'
                >
                  <Box sx={{ flex: 1, minWidth: 60, maxWidth: 140, height: 6, borderRadius: 3, overflow: 'hidden', display: 'flex', backgroundColor: theme.palette.error.main }}>
                    {pctE > 0 && <Box sx={{ width: `${pctE}%`, height: '100%', backgroundColor: theme.palette.success.main, transition: 'width 0.3s ease' }} />}
                    {pctR > 0 && <Box sx={{ width: `${pctR}%`, height: '100%', backgroundColor: theme.palette.warning.main, transition: 'width 0.3s ease' }} />}
                  </Box>
                </Tooltip>
              )}
            </Box>
          );
        }
        return (
          <Typography variant='body2' sx={{ ml: 5, fontWeight: 500, color: 'text.primary' }}>
            {params.row.displayName}
          </Typography>
        );
      },
    },
    ...statusMeta.map(status => ({
      field: status.key,
      headerName: status.label.toUpperCase(),
      minWidth: 130,
      flex: 1,
      align: 'center' as const,
      headerAlign: 'center' as const,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams<SectionGridRow>) => {
        if (!params.row) return null;

        if (params.row.kind === 'group') {
          const role = rulesRef.current.find(r => r.id === params.row.roleId);
          if (!role) return null;
          const vals = Object.values(role.statusSections[status.key] ?? {});
          const e = vals.filter(v => v === 'edit').length;
          const ro = vals.filter(v => v === 'readOnly').length;
          const h = vals.filter(v => v === 'hidden').length;
          const isExpanded = expandedRoles.has(params.row.roleId);

          if (!isExpanded) {
            return (
              <Tooltip
                title={
                  <Box sx={{ fontSize: 12, lineHeight: 1.8, py: 0.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981', flexShrink: 0 }} />
                      <span>{e} Edits</span>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#F59E0B', flexShrink: 0 }} />
                      <span>{ro} Read Only</span>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444', flexShrink: 0 }} />
                      <span>{h} Hidden</span>
                    </Box>
                  </Box>
                }
                arrow
                placement='top'
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', gap: 0.75 }}>
                  <Typography component='span' sx={{ fontSize: 13, fontWeight: 600, color: 'success.main' }}>{e}E</Typography>
                  <Typography component='span' sx={{ fontSize: 13, fontWeight: 600, color: 'warning.main' }}>{ro}R</Typography>
                  <Typography component='span' sx={{ fontSize: 13, fontWeight: 600, color: 'error.main' }}>{h}H</Typography>
                </Box>
              </Tooltip>
            );
          }

          const total = e + ro + h;
          const isUniform = total > 0 && (e === total || ro === total || h === total);
          const uniformValue: SectionAccessValue = e === total ? 'edit' : ro === total ? 'readOnly' : 'hidden';
          const onSetAll = (value: SectionAccessValue) => bulkSetAll(role.id, status.key, value);

          if (isUniform) {
            const cs = getAccessChipStyles(uniformValue);
            return <BulkSetChip chipSx={accessChipSxByValue[uniformValue]} icon={cs.icon} label={cs.label} onSetAll={onSetAll} />;
          }

          const segments: { count: number; color: string }[] = [];
          if (e > 0) segments.push({ count: e, color: theme.palette.success.main });
          if (ro > 0) segments.push({ count: ro, color: theme.palette.warning.main });
          if (h > 0) segments.push({ count: h, color: theme.palette.error.main });
          return <BulkSetBars segments={segments} onSetAll={onSetAll} />;
        }

        const value = params.value as SectionAccessValue;
        const chipStyles = getAccessChipStyles(value);
        const ChipIcon = chipStyles.icon;
        return (
          <Box
            component='button'
            onClick={() => cycleSectionAccess(params.row.roleId, status.key, params.row.displayName)}
            sx={accessChipSxByValue[value]}
          >
            <ChipIcon sx={{ fontSize: 14 }} />
            {chipStyles.label}
          </Box>
        );
      },
    })),
    {
      field: 'actions',
      headerName: '',
      width: 50,
      minWidth: 50,
      maxWidth: 50,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: 'center' as const,
      renderCell: (params: GridRenderCellParams<SectionGridRow>) => {
        if (!params.row) return null;
        const isGroup = params.row.kind === 'group';
        return (
          <RowActionsMenu
            onSetAll={(value) => setRowAll(params.row.roleId, isGroup ? null : params.row.displayName, value)}
          />
        );
      },
    },
  ], [statusMeta, getAccessChipStyles, accessChipSxByValue, cycleSectionAccess, bulkSetAll, theme, expandedRoles, toggleRole, setRowAll]);

  const onSaveClick = async () => {
    setIsSaveConfirmOpen(false);
    try {
      const result = await handleSave();
      if (result) {
        setSavedCount({ added: result.addedCount, updated: result.updatedCount });
        setIsSaveSuccessOpen(true);
      }
    } catch (err) {
      setFetchError('Unable to save section control rules. Please try again.');
    }
  };

  const dataGridSlots = useMemo(() => ({ toolbar: CustomToolbar, noRowsOverlay: CustomNoRowsOverlay, noResultsOverlay: CustomNoResultOverlay }), []);
  const panelSlotProps = useMemo(() => ({ anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl, ...(!isFilterActive ? { placement: 'bottom-end' as const } : {}) }), [columnsButtonEl, filterButtonEl, isFilterActive]);
  const toolbarSlotProps = useMemo(() => ({
    showCreateButton: false, loadingState: loading, showSearchBar: true, searchPlaceholder: 'Search sections',
    showFilterButton: false, showColumnsButton: true, showDensitySelector: true,
    setFilterButtonEl, setColumnsButtonEl, setFilterActive, showCustomFilterButton: false,
    toolbarSlotAfterSearch: toolbarSlotContent,
  }), [loading, setColumnsButtonEl, setFilterActive, setFilterButtonEl, toolbarSlotContent]);
  const dataGridSlotProps = useMemo(() => ({ panel: panelSlotProps, toolbar: toolbarSlotProps }), [panelSlotProps, toolbarSlotProps]);
  const dataGridInitialState = useMemo(() => ({
    pagination: { paginationModel: { pageSize: 100 } },
    pinnedColumns: { left: ['displayName'] },
  }), []);

  return (
    <LocalErrorBoundary>
      <Card sx={{ mt: 2 }}>
        <div style={wrapperStyle}>
          <StyledDataGrid
            rows={gridRows}
            getRowId={(row: SectionGridRow) => row.id}
            columns={columns}
            density={density}
            onDensityChange={(d: GridDensity) => setDensity(d)}
            sx={dataGridSx}
            pagination
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            disableColumnFilter
            initialState={dataGridInitialState}
            slots={dataGridSlots}
            slotProps={dataGridSlotProps}
          />
        </div>
      </Card>

      <Grid container spacing={0} mt={2}>
        <Grid item xl={12} md={12} sx={{ margin: '0 auto' }}>
          <Stack display='flex' flexDirection='row' justifyContent='flex-end' gap={2}>
            <Button variant='text' color='inherit' onClick={handleDiscard} disabled={!isDirty}>Discard</Button>
            <Button variant='contained' color='primary' onClick={() => setIsSaveConfirmOpen(true)} disabled={isSaving || !isDirty}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <Dialog open={isSaving} PaperProps={{ sx: PUBLISH_DIALOG_PAPER_SX }}>
        <DialogContent sx={PUBLISH_DIALOG_CONTENT_SX}>
          <Box sx={PUBLISH_ICON_BOX_SX}><FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 32, color: 'white' }} /></Box>
          <Typography variant='h6' fontWeight={700}>Publishing Rules</Typography>
          <Box sx={{ width: '100%' }}><LinearProgress variant='determinate' value={saveProgress.total > 0 ? (saveProgress.current / saveProgress.total) * 100 : 0} sx={progressBarSx} /></Box>
          <Typography variant='body2' color='text.secondary'>{saveProgress.currentRoleName || 'Preparing...'}</Typography>
          <Typography variant='caption' color='text.disabled'>{saveProgress.current} of {saveProgress.total} rule(s) processed</Typography>
        </DialogContent>
      </Dialog>

      <CustomDialog isOpen={isSaveConfirmOpen} onClose={() => setIsSaveConfirmOpen(false)} icon={faCloudArrowUp} iconBackgroundColor='primary.main' title='Publish Rules' content='Are you sure you want to update section control rules? This action will create/update the rules in the system.' button1Text='Cancel' button2Text='Publish' Button1={() => setIsSaveConfirmOpen(false)} Button2={onSaveClick} />
      <CustomDialog isOpen={isSaveSuccessOpen} onClose={() => setIsSaveSuccessOpen(false)} icon={faCheckCircle} iconBackgroundColor='success.main' title='Rules Published' content={`${savedCount.added === 0 && savedCount.updated === 0 ? 'No changes were detected.' : `${savedCount.added > 0 ? `${savedCount.added} added` : ''}${savedCount.added > 0 && savedCount.updated > 0 ? ' and ' : ''}${savedCount.updated > 0 ? `${savedCount.updated} updated` : ''} section control rule(s) have been successfully published.`}`} button1Text='OK' Button1={() => setIsSaveSuccessOpen(false)} />
    </LocalErrorBoundary>
  );
};
