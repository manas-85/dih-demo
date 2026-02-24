'use client';
import React, { ElementRef, useEffect, useState, useMemo, useRef } from 'react';
import {
  Box,
  Button,
  Card,
  IconButton,
  MenuItem,
  Stack,
  styled,
  TextField,
  Menu,
  InputAdornment,
  ToggleButtonGroup,
  Avatar,
  Skeleton,
  Typography,
  Chip,
  ListItemText,
  ListItemIcon,
  SvgIcon,
  Divider,
  Collapse,
  ToggleButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import SearchIcon from '@mui/icons-material/Search';
import StarsRoundedIcon from '@mui/icons-material/StarsRounded';
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import NumbersRoundedIcon from '@mui/icons-material/NumbersRounded';
import ViewModuleOutlinedIcon from '@mui/icons-material/ViewModuleOutlined';
import RadioButtonCheckedOutlinedIcon from '@mui/icons-material/RadioButtonCheckedOutlined';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import CallMadeOutlinedIcon from '@mui/icons-material/CallMadeOutlined';
import DataObjectOutlinedIcon from '@mui/icons-material/DataObjectOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import VerticalSplitOutlinedIcon from '@mui/icons-material/VerticalSplitOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBrainCircuit, faComment } from '@fortawesome/pro-light-svg-icons';
import { useRouter } from 'src/lib/hooks/use-router';
import { DataGridPro, GridColDef, GridRowSelectionModel, GridRowModel } from '@mui/x-data-grid-pro';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { initialRows, type RowData } from '../table-data/dataset-rows';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { alpha } from '@mui/system/colorManipulator';
import {
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridDensity,
} from '@mui/x-data-grid-premium';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  stringAvatar,
  StyledDataGrid,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import Link from 'next/link';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  DatasetDrawer,
  createRenderHeaderWithMenu,
  createProcessRowUpdate,
} from './dataset-drawer';
import { HeaderMenu, TYPE_OPTIONS, TYPE_ICONS } from './header-menu';
import { SeverityPill } from 'src/components/severity-pill';
import { getInitials } from 'src/lib/utils/get-initials';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  const router = useRouter();
  const [density, setDensity] = React.useState<GridDensity>('compact');
  const [datasetDrawer, setDatasetDrawer] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [rows, setRows] = React.useState<RowData[]>(initialRows);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [headerMenuAnchor, setHeaderMenuAnchor] = React.useState<{
    [key: string]: HTMLElement | null;
  }>({});
  const [typeMenuAnchorEl, setTypeMenuAnchorEl] = React.useState<HTMLElement | null>(null);
  const [typeMenuField, setTypeMenuField] = React.useState<string | null>(null);
  const [typeSearch, setTypeSearch] = React.useState<{ [key: string]: string }>({});
  const [columnTypeSelections, setColumnTypeSelections] = React.useState<{ [key: string]: string }>(
    {}
  );
  const activeTypeField = typeMenuField || '';
  const typeMenuSearchValue = activeTypeField ? typeSearch[activeTypeField] || '' : '';
  const filteredTypeOptionsForMenu = TYPE_OPTIONS.filter((option) =>
    option.value.toLowerCase().includes(typeMenuSearchValue.toLowerCase())
  );
  const [hoveredHeader, setHoveredHeader] = React.useState<string | null>(null);
  const [expandedAccordions, setExpandedAccordions] = React.useState<{ [key: string]: boolean }>(
    {}
  );
  const [openTemplateDrawer, setOpenTemplateDrawer] = React.useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [reasoningEffort, setReasoningEffort] = React.useState('min');
  const [lastSavedAt, setLastSavedAt] = React.useState<Date | null>(null);
  const [relativeTimeTick, setRelativeTimeTick] = React.useState(0);
  const relativeTimeFormatter = useMemo(
    () => new Intl.RelativeTimeFormat('en', { numeric: 'auto' }),
    []
  );

  useEffect(() => {
    const interval = setInterval(() => setRelativeTimeTick((tick) => tick + 1), 10000);
    return () => clearInterval(interval);
  }, []);

  const lastSavedLabel = useMemo(() => {
    if (!lastSavedAt) return '2 minutes ago';

    const now = Date.now();
    const diffMs = lastSavedAt.getTime() - now;
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.round(diffMs / (1000 * 60));
    const diffSeconds = Math.round(diffMs / 1000);

    if (Math.abs(diffDays) >= 1) return relativeTimeFormatter.format(diffDays, 'day');
    if (Math.abs(diffHours) >= 1) return relativeTimeFormatter.format(diffHours, 'hour');
    if (Math.abs(diffMinutes) >= 1) return relativeTimeFormatter.format(diffMinutes, 'minute');
    if (Math.abs(diffSeconds) >= 1) return relativeTimeFormatter.format(diffSeconds, 'second');
    return 'just now';
  }, [lastSavedAt, relativeTimeFormatter, relativeTimeTick]);

  useEffect(() => {
    if (!datasetDrawer) return;

    const handleSaveShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        setLastSavedAt(new Date());
        showSnackbar('success', 'Changes Saved', '0');
      }
    };

    window.addEventListener('keydown', handleSaveShortcut);
    return () => {
      window.removeEventListener('keydown', handleSaveShortcut);
    };
  }, [datasetDrawer]);

  const handleClose = () => {
    setColumnsButtonEl(null);
  };

  const datasetDrawerClose = () => {
    setDatasetDrawer(false);
  };

  const handleDatasetSave = () => {
    setLastSavedAt(new Date());
    showSnackbar('success', 'Changes Saved', '0');
  };

  const handleTemplateDrawerClose = () => {
    setOpenTemplateDrawer(false);
  };

  const handleTemplateCellClick = (params: any) => {
    const hasTemplateData = Boolean(params?.value || params?.row?.excelFiles);
    if (!hasTemplateData) return;
    setOpenTemplateDrawer(true);
  };

  const handleTypeMenuClose = () => {
    if (typeMenuField) {
      setTypeSearch((prev) => ({ ...prev, [typeMenuField]: '' }));
    }
    setTypeMenuAnchorEl(null);
    setTypeMenuField(null);
  };

  const handleHeaderMenuOpen = (field: string, event: React.MouseEvent<HTMLElement>) => {
    setHeaderMenuAnchor((prev) => ({ ...prev, [field]: event.currentTarget }));
  };

  const handleHeaderMenuClose = (field: string) => {
    setHeaderMenuAnchor((prev) => ({ ...prev, [field]: null }));
    if (typeMenuField === field) {
      handleTypeMenuClose();
    } else {
      setTypeSearch((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleAccordionChange = (accordionId: string) => {
    setExpandedAccordions((prev) => ({
      ...prev,
      [accordionId]: !prev[accordionId],
    }));
  };

  const renderHeaderWithMenu = createRenderHeaderWithMenu(
    hoveredHeader,
    columnTypeSelections,
    loading,
    headerMenuAnchor,
    reasoningEffort as 'min' | 'low' | 'mid' | 'high',
    handleHeaderMenuOpen,
    handleHeaderMenuClose,
    (f, e) => {
      setTypeMenuAnchorEl(e.currentTarget);
      setTypeMenuField(f);
    },
    (val) => setReasoningEffort(val),
    (f) => setHoveredHeader(f)
  );

  const processRowUpdate = createProcessRowUpdate(setRows, setLastSavedAt);

  /* const mainRows: any[] = [
    {
      id: 1,
      name: 'Network Infrastructure Dataset',
      createdBy: 'David Taylor',
      createdAt: new Date('May 21, 2025'),
    },
    {
      id: 2,
      name: 'Tower Asset Repository',
      createdBy: 'David Taylor',
      createdAt: new Date('May 20, 2025'),
    },
    {
      id: 3,
      name: 'Site Configuration Dataset',
      createdBy: 'David Taylor',
      createdAt: new Date('May 19, 2025'),
    },
    {
      id: 4,
      name: 'Telecom Equipment Knowledge Base',
      createdBy: 'David Taylor',
      createdAt: new Date('May 18, 2025'),
    },
    {
      id: 5,
      name: 'RAN & Power Systems Dataset',
      createdBy: 'David Taylor',
      createdAt: new Date('May 17, 2025'),
    },
  ]; */

  const mainRows = [
    {
      id: 0,
      index: 0,
      ticketId: 'Structural Feasibility Review',
      category: 'Structural',
      status: 'Processing',
      statusColor: '#5d8fdf',
      statusBgOpacity: 0.2,
      createdBy: 'Jane Smith',
      createdOn: '1/6/2026',
      createdOnDate: new Date('2026-1-6'),
      locations: '5/6',
      hasChat: true,
      chatHighlighted: false,
      excelFiles: null,
    },

    {
      id: 1,
      index: 1,
      ticketId: 'Risk Exposure Assessment',
      category: 'Risk',
      status: 'Ready',
      statusColor: '#15B79E',
      statusBgOpacity: 0.2,
      createdBy: 'Shane Butler',
      createdOn: '12/31/2025',
      createdOnDate: new Date('2025-12-31'),
      locations: '10',
      hasChat: true,
      chatHighlighted: false,
      excelFiles: 3,
    },
    {
      id: 2,
      index: 2,
      ticketId: 'Asset Documentation Audit',
      category: 'Asset',
      status: 'Failed',
      statusColor: '#f04438',
      statusBgOpacity: 0.2,
      createdBy: 'Olivia Thomas',
      createdOn: '12/29/2025',
      createdOnDate: new Date('2025-12-29'),
      locations: '6',
      hasChat: true,
      chatHighlighted: false,
      excelFiles: 2,
    },

    {
      id: 3,
      index: 3,
      ticketId: 'Upgrade Readiness Assessment',
      category: 'Planning',
      status: 'Failed',
      statusColor: '#f04438',
      statusBgOpacity: 0.2,
      createdBy: 'David Taylor',
      createdOn: '11/28/2025',
      createdOnDate: new Date('2025-11-28'),
      locations: '14',
      hasChat: true,
      chatHighlighted: false,
      excelFiles: 4,
    },
    {
      id: 4,
      index: 4,
      ticketId: 'Documentation Completeness Check',
      category: 'QA',
      status: 'Ready',
      statusColor: '#15B79E',
      statusBgOpacity: 0.2,
      createdBy: 'Emily Johnson',
      createdOn: '11/18/2025',
      createdOnDate: new Date('2025-11-18'),
      locations: '4',
      hasChat: true,
      chatHighlighted: false,
      excelFiles: 4,
    },
  ];

  const columns: GridColDef[] = [
    {
      field: 'id',
      headerName: '',
      width: 70,
      align: 'center',
      headerAlign: 'center',
      filterable: false,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => (
        <Typography
          variant="body2"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            textAlign: 'center',
          }}
        >
          {params.row.id}
        </Typography>
      ),
    },
    {
      field: 'siteName',
      headerName: 'SITE NAME',
      minWidth: 180,
      flex: 0.2,
      display: 'flex',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
      renderHeader: () => renderHeaderWithMenu('siteName', 'SITE NAME'),
      renderCell: (params: any) => <Typography variant="body2">{params.value}</Typography>,
    },
    {
      field: 'structureType',
      headerName: 'STRUCTURE TYPE',
      minWidth: 200,
      flex: 0.25,
      display: 'flex',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
      renderHeader: () => renderHeaderWithMenu('structureType', 'STRUCTURE TYPE'),
      renderCell: (params: any) => (
        <Typography
          variant="body2"
          sx={{
            color: params.value === 'Not Found' ? 'text.secondary' : undefined,
            fontStyle: params.value === 'Not Found' ? 'italic' : undefined,
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'towerHeight',
      headerName: 'TOWER HEIGHT (ft)',
      minWidth: 200,
      flex: 0.25,
      display: 'flex',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
      renderHeader: () => renderHeaderWithMenu('towerHeight', 'TOWER HEIGHT (ft)'),
      renderCell: (params: any) => (
        <Typography
          variant="body2"
          sx={{
            color: params.value === 'Not Found' ? 'text.secondary' : undefined,
            fontStyle: params.value === 'Not Found' ? 'italic' : undefined,
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'currentLoad',
      headerName: 'CURRENT LOAD (%)',
      minWidth: 200,
      flex: 0.25,
      display: 'flex',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
      renderHeader: () => renderHeaderWithMenu('currentLoad', 'CURRENT LOAD (%)'),
      renderCell: (params: any) => (
        <Typography
          variant="body2"
          sx={{
            color: params.value === 'Not Found' ? 'text.secondary' : undefined,
            fontStyle: params.value === 'Not Found' ? 'italic' : undefined,
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'availableCapacity',
      headerName: 'AVAILABLE CAPACITY (%)',
      minWidth: 250,
      flex: 0.3,
      display: 'flex',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
      renderHeader: () => renderHeaderWithMenu('availableCapacity', 'AVAILABLE CAPACITY (%)'),
      renderCell: (params: any) => (
        <Typography
          variant="body2"
          sx={{
            color: params.value === 'Not Found' ? 'text.secondary' : undefined,
            fontStyle: params.value === 'Not Found' ? 'italic' : undefined,
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'lastStructuralReportDate',
      headerName: 'LAST STRUCTURAL REPORT DATE',
      minWidth: 330,
      flex: 0.35,
      display: 'flex',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
      renderHeader: () =>
        renderHeaderWithMenu('lastStructuralReportDate', 'LAST STRUCTURAL REPORT DATE'),
      renderCell: (params: any) => (
        <Typography
          variant="body2"
          sx={{
            color: params.value === 'Not Found' ? 'text.secondary' : undefined,
            fontStyle: params.value === 'Not Found' ? 'italic' : undefined,
          }}
        >
          {params.value}
        </Typography>
      ),
      renderEditCell: (params: any) => (
        <DatePicker
          value={params.value && params.value !== 'Not Found' ? new Date(params.value) : null}
          onChange={(newValue: any) => {
            if (newValue) {
              // Convert Date object to M/D/YYYY format string
              const month = newValue.getMonth() + 1; // getMonth() returns 0-11
              const day = newValue.getDate();
              const year = newValue.getFullYear();
              const formattedDate = `${month}/${day}/${year}`;

              // Update the date (value field) with formatted string
              params.api.setEditCellValue({
                id: params.id,
                field: 'lastStructuralReportDate',
                value: formattedDate,
              });
            } else {
              // Handle null case - set to 'Not Found' or empty string
              params.api.setEditCellValue({
                id: params.id,
                field: 'lastStructuralReportDate',
                value: 'Not Found',
              });
            }
          }}
          slots={{ textField: TextField }} // Use slots instead of renderInput
          sx={{
            '& .MuiInputBase-input': {
              paddingTop: '8px',
            },
          }}
          slotProps={{
            textField: {
              fullWidth: true,
              autoFocus: true, // Ensure focus when editing starts
              placeholder: !params.value || params.value === 'Not Found' ? 'Not Found' : '', // Set 'Not Found' when no date is selected
            },
          }}
          //open // Ensures the picker opens automatically when editing starts
        />
      ),
    },
    {
      field: 'reinforcementRequired',
      headerName: 'REINFORCEMENT REQUIRED',
      minWidth: 280,
      flex: 0.35,
      display: 'flex',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
      renderHeader: () => renderHeaderWithMenu('reinforcementRequired', 'REINFORCEMENT REQUIRED'),
      renderCell: (params: any) => (
        <Typography
          variant="body2"
          sx={{
            color: params.value === 'Not Found' ? 'text.secondary' : undefined,
            fontStyle: params.value === 'Not Found' ? 'italic' : undefined,
          }}
        >
          {params.value}
        </Typography>
      ),
    },
  ];

  const mainColumns: GridColDef[] = [
    {
      field: 'ticketId',
      headerName: 'Title',
      minWidth: 300,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Analysis
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Tooltip title={params.value}>
              <span
                className="table-cell-trucate"
                onClick={() => {
                  setDatasetDrawer(true);
                }}
                style={{
                  cursor: 'pointer',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {params.value}
              </span>
            </Tooltip>
          )}
        </>
      ),
    },
    {
      field: 'category',
      headerName: 'Category',
      minWidth: 250,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Category
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Typography>{params.value}</Typography>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      type: 'string',
      editable: false,
      minWidth: 200,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <SeverityPill
              sx={(theme) => ({
                color: params.row.statusColor,
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? 'transparent'
                    : alpha(params.row.statusColor, params.row.statusBgOpacity),
                borderColor: params.row.statusColor,
                borderStyle: 'solid',
                borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
              })}
            >
              {params.value === 'Processing' ? (
                <>
                  {params.value}
                  <CircularProgress
                    variant="indeterminate"
                    size={16}
                    thickness={4}
                    sx={{
                      ml: 1,
                      color: '#5d8fdf',
                      '& .MuiCircularProgress-circle': {
                        animationDuration: '5s', // slow down the spin
                      },
                    }}
                  />
                </>
              ) : (
                params.value
              )}
            </SeverityPill>
          )}
        </>
      ),
    },
    {
      field: 'createdBy',
      headerName: 'Initiated By',
      type: 'string',
      editable: false,
      minWidth: 250,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Initiated By
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              gap={1}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  fontSize: '0.875rem',
                  backgroundColor:
                    avatarBackgroundColors[params.row.index]?.color || 'primary.main',
                }}
              >
                {getInitials(params.row.createdBy || '')}
              </Avatar>
              <Typography variant="body2">{params.value}</Typography>
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'createdOn',
      headerName: 'Initiated On',
      type: 'string',
      editable: false,
      minWidth: 240,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Initiated On
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {typeof params.row.createdOn === 'string' && params.row.createdOn.includes('ago')
                ? params.row.createdOn
                : formatCustomCompleteDate(params.row.createdOnDate, storedDateFormat)}
            </span>
          )}
        </>
      ),
    },
    {
      field: 'locations',
      headerName: 'Documents Analyzed',
      type: 'string',
      editable: false,
      minWidth: 220,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Documents Analyzed
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <Tooltip title={params.value}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{params.value}</span>
            </Tooltip>
          )}
        </>
      ),
    },
    /* {
      field: 'chat',
      filterable: false,
      headerName: 'Chat',
      hideable: false,
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      width: 80,
      align: 'center',
      headerAlign: 'center',
      display: 'flex',
      renderCell: (params: any) => (
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
          }}
        >
          {loading ? (
            <Skeleton
              width={36}
              height={36}
              animation="wave"
              variant="circular"
            />
          ) : params.row.status === 'Processing' ? (
            <></>
          ) : (
            <>
              {params.row.locations && params.row.locations.includes('/') ? (
                // Show progress when locations contains "/"
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    color: params.row.chatHighlighted ? 'primary.main' : 'text.secondary',
                    textAlign: 'center',
                  }}
                >
                  {params.row.locations}
                </Typography>
              ) : params.row.hasChat ? (
                // Show chat icon only when there's no progress
                <IconButton
                  aria-label="chat"
                  size="small"
                  sx={{
                    width: '32px',
                    height: '32px',
                    color: 'text.secondary',
                    opacity: '1 !important',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                  onClick={() => {
                    // Handle chat click
                  }}
                >
                  <FontAwesomeIcon
                    icon={faComment}
                    fontSize="16px"
                  />
                </IconButton>
              ) : null}
            </>
          )}
        </Box>
      ),
    }, */
  ];

  /* const mainColumns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      minWidth: 200,
      flex: 0.2,
      display: 'flex',
      editable: false,
      renderHeader: () => {
        return (
          <Box>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Name
              </Typography>
            )}
          </Box>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={60}
              animation="wave"
              variant="rounded"
            />
          ) : (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
              }}
              onClick={() => {
                setDatasetDrawer(true);
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
      minWidth: 200,
      flex: 0.2,
      display: 'flex',
      editable: false,
      renderHeader: () => {
        return (
          <Box>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Created By
              </Typography>
            )}
          </Box>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={60}
              animation="wave"
              variant="rounded"
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={0.5}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#FFFFFF',
                  }}
                  {...stringAvatar(params.value)}
                />
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Created At',
      minWidth: 200,
      flex: 0.2,
      display: 'flex',
      editable: false,
      renderHeader: () => {
        return (
          <Box>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Created At
              </Typography>
            )}
          </Box>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={60}
              animation="wave"
              variant="rounded"
            />
          ) : (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
              }}
            >
              {formatCustomCompleteDate(params.value, storedDateFormat)}
            </Box>
          )}
        </>
      ),
    },
  ]; */

  useEffect(() => {
    const initialColors = mainRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  return (
    <>
      <Stack mt={0}>
        <Card
          sx={{
            position: 'relative',
          }}
        >
          <div style={{ height: 'calc(100vh - 164px)' }}>
            <StyledDataGrid
              {...({
                rows: mainRows,
                columns: mainColumns,
                density: 'standard' as GridDensity,
                disableVirtualization: true,
                cellSelection: true,
                sx: {
                  ...dataGridStylesListView,
                  '& .MuiDataGrid-columnHeader': {
                    position: 'relative',
                    '&:hover .header-menu-button': {
                      opacity: '1 !important',
                    },
                  },
                },
                pagination: showPagination,
                initialState: {
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  pinnedColumns: {
                    left: ['ticketId'],
                  },
                },
                slots: {
                  toolbar: CustomToolbar,
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                },
                slotProps: {
                  panel: {
                    anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                    ...(isFilterActive === false && {
                      placement: 'bottom-end',
                    }),
                  },
                  toolbar: {
                    setFilterButtonEl,
                    setColumnsButtonEl,
                    setFilterActive,
                    loadingState: loading,
                    showCreateButton: false,
                    RowSelectionModel: rowSelectionModel,
                    showCustomMenuButton: false,
                    showEllipsisButton: false,
                    showEllipsisMenuButton: false,
                    showTrashButton: false,
                  },
                  columnsPanel: {
                    sx: {
                      [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                        {
                          display: 'none',
                        },
                    },
                  },
                },
                pageSizeOptions: [25, 50, 100],
                disableAggregation: true,
                disableRowGrouping: true,
                onCellEditStop: (params: GridCellEditStopParams, event: MuiEvent) => {
                  if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                    event.defaultMuiPrevented = true;
                  }
                },
                processRowUpdate,
                onRowSelectionModelChange: (newRowSelectionModel: GridRowSelectionModel) => {
                  if (newRowSelectionModel.length > 0) {
                    setRowSelectionModel(true);
                  } else {
                    setRowSelectionModel(false);
                  }
                  setMainGridSelectedRows(newRowSelectionModel);
                },
              } as any)}
            />
          </div>
        </Card>
      </Stack>
      <Menu
        anchorEl={typeMenuAnchorEl}
        open={Boolean(typeMenuAnchorEl)}
        onClose={handleTypeMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        PaperProps={{
          sx: {
            minWidth: '250px !important',
            maxWidth: '400px !important',
            maxHeight: '400px !important',
            overflow: 'auto',
            p: 1,
          },
        }}
        MenuListProps={{
          dense: true,
          sx: { p: 0 },
          onClick: (e) => e.stopPropagation(),
        }}
      >
        <Box sx={{ px: 1, pb: 1 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search"
            value={typeMenuSearchValue}
            onChange={(e) => {
              if (!activeTypeField) return;
              setTypeSearch((prev) => ({ ...prev, [activeTypeField]: e.target.value }));
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{
              flexGrow: 1,
              '& .MuiInputBase-root': {
                overflow: 'hidden', // Prevent scrollbar from appearing
              },
              '& .MuiFilledInput-input': {
                paddingTop: '8px !important',
                paddingBottom: '8px !important',
              },
              '& .MuiInputAdornment-root': {
                marginTop: '3px !important',
              },
            }}
          />
        </Box>
        <Divider />
        <Box sx={{ maxHeight: 280, overflowY: 'auto' }}>
          {filteredTypeOptionsForMenu.map((option) => (
            <MenuItem
              key={option.value}
              onClick={(e) => {
                e.stopPropagation();
                if (activeTypeField) {
                  setColumnTypeSelections((prev) => ({
                    ...prev,
                    [activeTypeField]: option.value,
                  }));
                }
                handleTypeMenuClose();
              }}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ListItemIcon sx={{ minWidth: 'auto !important', marginRight: '0' }}>
                  {TYPE_ICONS[option.value] ?? <StarsRoundedIcon fontSize="small" />}
                </ListItemIcon>
                <Typography
                  variant="body2"
                  color="text.primary"
                >
                  {option.value}
                </Typography>
              </Box>
              {option.badge ? (
                <Chip
                  label={option.badge}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ fontSize: '10px', height: 18 }}
                />
              ) : null}
            </MenuItem>
          ))}
        </Box>
      </Menu>
      <DatasetDrawer
        isOpen={datasetDrawer}
        onClose={datasetDrawerClose}
        onSave={handleDatasetSave}
        rows={rows}
        columns={columns}
        density={density}
        onDensityChange={setDensity}
        showPagination={showPagination}
        filterButtonEl={filterButtonEl}
        columnsButtonEl={columnsButtonEl}
        isFilterActive={isFilterActive}
        setFilterActive={setFilterActive}
        setFilterButtonEl={setFilterButtonEl}
        setColumnsButtonEl={setColumnsButtonEl}
        loading={loading}
        rowSelectionModel={rowSelectionModel}
        setRowSelectionModel={setRowSelectionModel}
        setMainGridSelectedRows={setMainGridSelectedRows}
        setRows={setRows}
        setLastSavedAt={setLastSavedAt}
        hoveredHeader={hoveredHeader}
        columnTypeSelections={columnTypeSelections}
        headerMenuAnchor={headerMenuAnchor}
        reasoningEffort={reasoningEffort as 'min' | 'low' | 'mid' | 'high'}
        onHeaderMenuOpen={handleHeaderMenuOpen}
        onHeaderMenuClose={handleHeaderMenuClose}
        onTypeClick={(f, e) => {
          setTypeMenuAnchorEl(e.currentTarget);
          setTypeMenuField(f);
        }}
        onReasoningChange={(val) => setReasoningEffort(val)}
        onHover={(f) => setHoveredHeader(f)}
        lastSavedLabel={lastSavedLabel}
      />
    </>
  );
};

export default Page;
