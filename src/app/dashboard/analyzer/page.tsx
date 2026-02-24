'use client';

import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Divider,
  Stack,
  Tab,
  Tabs,
  Stepper,
  Step,
  StepButton,
  SvgIcon,
  TextField,
  Skeleton,
  Tooltip,
  styled,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import React, { ElementRef, useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { alpha } from '@mui/system/colorManipulator';
import {
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  GridDensity,
  GridCellEditStopParams,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRowSelectionModel,
  GridRowModel,
  GridValidRowModel,
} from '@mui/x-data-grid-premium';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Grid from '@mui/material/Unstable_Grid2';

import { Scrollbar } from 'src/components/scrollbar';
import { useUI } from 'src/lib/hooks/use-ui';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faTableColumns,
  faBars,
  faMagnifyingGlass,
  faArrowsRotate,
  faUsersSlash,
  faUserSlash,
  faTrash,
  faHourglass,
  faClock,
  faVideo,
  faCheck,
  faFileExcel,
  faComment,
  faDownload,
  faCheckCircle,
} from '@fortawesome/pro-light-svg-icons';
import { faUsers, faUser, faPlus } from '@fortawesome/pro-light-svg-icons';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, { AccordionSummaryProps } from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { useRouter } from 'src/lib/hooks/use-router';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

import { Roles } from 'src/providers/auth/jwt/auth-context';
import { useAuth } from 'src/lib/hooks/use-auth';
import { getDynamicData } from 'src/lib/utils/get-dynamic-data';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
// TODO: Fix import path for NavInfo - module not found at 'src/sections/dashboard/analyzer/nav-info'
// import NavInfo from 'src/sections/dashboard/analyzer/nav-info';
import { AnalyzerCreationDrawer } from './analyzer-creation-drawer';
import { TemplateDrawer } from './template-drawer';
import { DatasetDrawer } from '../ai-agent/details/dataset/dataset-drawer';
import { HeaderMenu } from '../ai-agent/details/dataset/header-menu';
import {
  initialRows as datasetInitialRows,
  type RowData as DatasetRow,
} from '../ai-agent/details/table-data/dataset-rows';
import { getInitials } from 'src/lib/utils/get-initials';

const Role = [
  {
    id: 0,
    name: 'Field Operations Manager',
  },
  {
    id: 1,
    name: 'Field Operations Engineer',
  },
  {
    id: 2,
    name: 'Implementation Manager',
  },
  {
    id: 3,
    name: 'Logistics Coordinator',
  },
  {
    id: 4,
    name: 'Inventory Control Manager',
  },
  {
    id: 5,
    name: 'Construction Vendor',
  },
  {
    id: 6,
    name: 'Supply Chain Manager',
  },
  {
    id: 7,
    name: 'Location Manager',
  },
  {
    id: 8,
    name: 'System Admin',
  },
  {
    id: 9,
    name: 'CEO',
  },
  {
    id: 10,
    name: 'COO',
  },
  {
    id: 11,
    name: 'Project Manager',
  },
];

const License = [
  {
    id: 0,
    name: 'Standard',
  },
  {
    id: 1,
    name: 'Premium',
  },
  {
    id: 2,
    name: 'Enterprise',
  },
];

const analyzerRows = [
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
    ticketId: 'Equipment Compatibility Review',
    category: 'Equipment',
    status: 'Processing',
    statusColor: '#5d8fdf',
    statusBgOpacity: 0.2,
    createdBy: 'Olivia Thomas',
    createdOn: '1/5/2026',
    createdOnDate: new Date('2026-1-5'),
    locations: '2/5 ',
    hasChat: true,
    chatHighlighted: false,
    excelFiles: null,
  },
  {
    id: 2,
    index: 2,
    ticketId: 'Regulatory Compliance Review',
    category: 'Compliance',
    status: 'Processing',
    statusColor: '#5d8fdf',
    statusBgOpacity: 0.2,
    createdBy: 'David Taylor',
    createdOn: '1/5/2026',
    createdOnDate: new Date('2026-1-5'),
    locations: '3/4',
    hasChat: true,
    chatHighlighted: true,
    excelFiles: null,
  },
  {
    id: 3,
    index: 3,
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
    id: 4,
    index: 4,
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
    id: 5,
    index: 5,
    ticketId: 'Power & Grounding Review',
    category: 'Electrical',
    status: 'Ready',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    createdBy: 'Shane Butler',
    createdOn: '12/26/2025',
    createdOnDate: new Date('2025-12-26'),
    locations: '9',
    hasChat: true,
    chatHighlighted: false,
    excelFiles: 1,
  },
  {
    id: 6,
    index: 6,
    ticketId: 'Equipment Change Impact Study',
    category: 'Equipment',
    status: 'Ready',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    createdBy: 'David Taylor',
    createdOn: '12/26/2025',
    createdOnDate: new Date('2025-12-26'),
    locations: '11',
    hasChat: true,
    chatHighlighted: false,
    excelFiles: 5,
  },
  {
    id: 7,
    index: 7,
    ticketId: 'Lease & Contract Summary',
    category: 'Lease',
    status: 'Ready',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    createdBy: 'David Taylor',
    createdOn: '12/24/2025',
    createdOnDate: new Date('2025-12-24'),
    locations: '7',
    hasChat: true,
    chatHighlighted: false,
    excelFiles: 4,
  },
  {
    id: 8,
    index: 8,
    ticketId: 'Environmental Constraints Review',
    category: 'Environmental',
    status: 'Ready',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    createdBy: 'Jane Smith',
    createdOn: '12/17/2025',
    createdOnDate: new Date('2025-12-17'),
    locations: '5',
    hasChat: true,
    chatHighlighted: false,
    excelFiles: 4,
  },
  {
    id: 9,
    index: 9,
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
    id: 10,
    index: 10,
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
  {
    id: 11,
    index: 11,
    ticketId: 'Deployment Readiness Review',
    category: 'Deployment',
    status: 'Ready',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    createdBy: 'Michael Davis',
    createdOn: '11/6/2025',
    createdOnDate: new Date('2025-11-6'),
    locations: '6',
    hasChat: true,
    chatHighlighted: false,
    excelFiles: 4,
  },
];

interface CustomAccordionProps {
  expanded: boolean;
}

const Accordion = styled((props: AccordionProps) => (
  <MuiAccordion
    disableGutters
    elevation={0}
    square
    {...props}
  />
))(() => ({
  overflow: 'hidden',
  '&:not(:last-child)': {
    borderBottom: 2,
  },
  '&::before': {
    display: 'none',
  },
}));

const AccordionSummary = styled((props: AccordionSummaryProps & CustomAccordionProps) => (
  <MuiAccordionSummary {...props}>
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
      }}
    >
      {props.children}
      <ExpandMoreIcon
        sx={{
          fontSize: '1.5rem',
          transform: props.expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s ease',
          marginLeft: 'auto',
        }}
      />
    </div>
  </MuiAccordionSummary>
))(({ theme }) => ({}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
}));

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const { showSnackbar } = useUI();
  const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [isRestoreDialogOpen, setRestoreDialogOpen] = React.useState(false);
  const [isDisableDialogOpen, setDisableDialogOpen] = React.useState(false);
  const [Filteropen, setFilteropen] = useState<boolean>(false);
  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [expanded, setExpanded] = React.useState<string | false>(false);
  const { role } = useAuth();
  const isManager = useMemo(() => role === Roles.MANAGER, [role]);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';

  const [isRowLevelAction, setRowLevelAction] = React.useState<boolean>(false);

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = analyzerRows.length >= 100; // Determine if pagination should be shown

  interface StyledBadgeProps {
    bgColor?: string;
  }

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [status, setStatus] = useState<filterHeaderType[]>([]);

  // Analyzer Creation Drawer State
  const [openAnalyzerCreationDrawer, setOpenAnalyzerCreationDrawer] = React.useState(false);
  const [activeStep, setActiveStep] = React.useState(0);
  const [completed, setCompleted] = React.useState<{
    [k: number]: boolean;
  }>({});
  const steps = ['Get Started', 'Template Configuration', 'Upload Documents'];

  // Template Drawer State
  const [openTemplateDrawer, setOpenTemplateDrawer] = React.useState(false);

  // Dataset Drawer State
  const [openDatasetDrawer, setOpenDatasetDrawer] = React.useState(false);
  const [datasetRows, setDatasetRows] = React.useState<DatasetRow[]>(datasetInitialRows);
  const [datasetDensity, setDatasetDensity] = React.useState<GridDensity>('compact');
  const [templateDensity, setTemplateDensity] = React.useState<GridDensity>('compact');
  const [datasetFilterButtonEl, setDatasetFilterButtonEl] =
    React.useState<HTMLButtonElement | null>(null);
  const [datasetColumnsButtonEl, setDatasetColumnsButtonEl] = React.useState<HTMLElement | null>(
    null
  );
  const [datasetFilterActive, setDatasetFilterActive] = React.useState(true);
  const [datasetRowSelectionModel, setDatasetRowSelectionModel] = React.useState<boolean>(false);
  const [datasetSelectedRows, setDatasetSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const datasetShowPagination = datasetRows.length >= 100;
  const [datasetLastSavedAt, setDatasetLastSavedAt] = React.useState<Date | null>(null);
  const [datasetHeaderMenuAnchor, setDatasetHeaderMenuAnchor] = React.useState<{
    [key: string]: HTMLElement | null;
  }>({});
  const [datasetReasoningEffort, setDatasetReasoningEffort] = React.useState<
    'min' | 'low' | 'mid' | 'high'
  >('min');
  const [datasetActiveMenuField, setDatasetActiveMenuField] = React.useState<string | null>(null);
  const [datasetHoveredHeader, setDatasetHoveredHeader] = React.useState<string | null>(null);
  const [datasetColumnTypeSelections, setDatasetColumnTypeSelections] = React.useState<{
    [key: string]: string;
  }>({});
  const [datasetTypeMenuAnchorEl, setDatasetTypeMenuAnchorEl] = React.useState<HTMLElement | null>(
    null
  );
  const handleDatasetHeaderMenuOpen = (field: string, event: React.MouseEvent<HTMLElement>) => {
    setDatasetHeaderMenuAnchor((prev) => ({ ...prev, [field]: event.currentTarget }));
    setDatasetActiveMenuField(field);
  };
  const handleDatasetHeaderMenuClose = (field: string) => {
    setDatasetHeaderMenuAnchor((prev) => ({ ...prev, [field]: null }));
    if (datasetActiveMenuField === field) {
      setDatasetActiveMenuField(null);
    }
  };

  const renderDatasetHeaderWithMenu = useCallback(
    (field: string, headerName: string) => (
      <HeaderMenu
        field={field}
        headerName={headerName}
        loading={loading}
        isHovered={datasetHoveredHeader === field}
        menuAnchor={datasetHeaderMenuAnchor[field]}
        selectedType="Text"
        reasoningEffort={datasetReasoningEffort}
        onOpen={handleDatasetHeaderMenuOpen}
        onClose={handleDatasetHeaderMenuClose}
        onTypeClick={() => {}}
        onReasoningChange={(val) => setDatasetReasoningEffort(val)}
        onHover={(f) => setDatasetHoveredHeader(f)}
      />
    ),
    [
      datasetHeaderMenuAnchor,
      datasetHoveredHeader,
      datasetReasoningEffort,
      handleDatasetHeaderMenuClose,
      handleDatasetHeaderMenuOpen,
      loading,
    ]
  );
  const datasetColumns: GridColDef<DatasetRow>[] = useMemo(
    () => [
      {
        field: 'id',
        headerName: '',
        minWidth: 40,
        align: 'center',
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        editable: false,
        renderHeader: () => {
          return (
            <Box sx={{ display: 'none' }}>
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
                  ml={2}
                >
                  ID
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
                  justifyContent: 'center',
                  width: '100%',
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'siteId',
        headerName: 'SITE ID',
        minWidth: 200,
        flex: 0.25,
        display: 'flex',
        editable: true,
        renderHeader: () => renderDatasetHeaderWithMenu('siteId', 'SITE ID'),
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton
                width={170}
                animation="wave"
                variant="rounded"
              />
            ) : (
              <Box
                sx={{
                  color: ['Waiting for Configuration...', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'text.secondary'
                    : undefined,
                  fontStyle: [
                    'Waiting for Configuration...',
                    'Not Found',
                    'Calculating...',
                  ].includes(params.value)
                    ? 'italic'
                    : undefined,
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'siteName',
        headerName: 'SITE NAME',
        minWidth: 180,
        flex: 0.2,
        display: 'flex',
        editable: true,
        renderHeader: () => renderDatasetHeaderWithMenu('siteName', 'SITE NAME'),
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Box
                sx={{
                  color: ['Waiting for Configuration...', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'text.secondary'
                    : undefined,
                  fontStyle: [
                    'Waiting for Configuration...',
                    'Not Found',
                    'Calculating...',
                  ].includes(params.value)
                    ? 'italic'
                    : undefined,
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'siteAddress',
        headerName: 'SITE ADDRESS',
        minWidth: 350,
        flex: 0.4,
        display: 'flex',
        editable: true,
        renderHeader: () => renderDatasetHeaderWithMenu('siteAddress', 'SITE ADDRESS'),
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Box
                sx={{
                  width: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  color: ['Waiting for Configuration...', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'text.secondary'
                    : undefined,
                  fontStyle: [
                    'Waiting for Configuration...',
                    'Not Found',
                    'Calculating...',
                  ].includes(params.value)
                    ? 'italic'
                    : undefined,
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'structureType',
        headerName: 'STRUCTURE TYPE',
        minWidth: 280,
        flex: 0.5,
        display: 'flex',
        editable: true,
        renderHeader: () => renderDatasetHeaderWithMenu('structureType', 'STRUCTURE TYPE'),
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Box
                sx={{
                  color: ['Waiting for Configuration...', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'text.secondary'
                    : undefined,
                  fontStyle: [
                    'Waiting for Configuration...',
                    'Not Found',
                    'Calculating...',
                  ].includes(params.value)
                    ? 'italic'
                    : undefined,
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'maximumStructuralLoading',
        headerName: 'MAXIMUM STRUCTURAL LOADING',
        minWidth: 400,
        flex: 0.5,
        display: 'flex',
        editable: true,
        renderHeader: () =>
          renderDatasetHeaderWithMenu('maximumStructuralLoading', 'MAXIMUM STRUCTURAL LOADING'),
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Box
                sx={{
                  width: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  color: ['Waiting for Configuration', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'text.secondary'
                    : undefined,
                  fontStyle: ['Waiting for Configuration', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'italic'
                    : undefined,
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'maximumStructuralCapacity',
        headerName: 'MAXIMUM STRUCTURAL CAPACITY',
        minWidth: 400,
        flex: 0.5,
        display: 'flex',
        editable: true,
        renderHeader: () =>
          renderDatasetHeaderWithMenu('maximumStructuralCapacity', 'MAXIMUM STRUCTURAL CAPACITY'),
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Box
                sx={{
                  width: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  color: ['Waiting for Configuration...', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'text.secondary'
                    : undefined,
                  fontStyle: ['Waiting for Configuration', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'italic'
                    : undefined,
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'structuralReportDate',
        headerName: 'STRUCTURAL REPORT DATE',
        minWidth: 400,
        flex: 0.5,
        display: 'flex',
        editable: true,
        renderHeader: () =>
          renderDatasetHeaderWithMenu('structuralReportDate', 'STRUCTURAL REPORT DATE'),
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Box
                sx={{
                  color: ['Waiting for Configuration', 'Not Found', 'Calculating...'].includes(
                    params.value
                  )
                    ? 'text.secondary'
                    : undefined,
                  fontStyle: [
                    'Waiting for Configuration...',
                    'Not Found',
                    'Calculating...',
                  ].includes(params.value)
                    ? 'italic'
                    : undefined,
                }}
              >
                {params.value}
              </Box>
            )}
          </>
        ),
      },
    ],
    [loading, renderDatasetHeaderWithMenu]
  );

  const processDatasetRowUpdate = useCallback(
    (newRow: GridRowModel): DatasetRow => {
      const updatedRow: DatasetRow = {
        id: newRow.id as number,
        siteName: newRow.siteName as string,
        structureType: newRow.structureType as string,
        towerHeight: newRow.towerHeight as string,
        currentLoad: newRow.currentLoad as string,
        availableCapacity: newRow.availableCapacity as string,
        lastStructuralReportDate: newRow.lastStructuralReportDate as string,
        reinforcementRequired: newRow.reinforcementRequired as string,
      };
      setDatasetRows((prevRows) =>
        prevRows.map((row) => (row.id === newRow.id ? updatedRow : row))
      );
      setDatasetLastSavedAt(new Date());
      return updatedRow;
    },
    [setDatasetRows, setDatasetLastSavedAt]
  );

  const datasetLastSavedLabel = useMemo(
    () =>
      datasetLastSavedAt
        ? formatCustomCompleteDate(datasetLastSavedAt, storedDateFormat)
        : 'just now',
    [datasetLastSavedAt, storedDateFormat]
  );

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Created On': null,
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[];
  }>({});

  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);

  interface AppliedFiltersType {
    ticketId: string[];
    template: string[];
    status: string[];
    createdBy: string[];
    createdOn: string | null;
    locations: string[];
  }

  const [appliedFilters, setAppliedFilters] = useState<AppliedFiltersType>({
    ticketId: [],
    template: [],
    status: [],
    createdBy: [],
    createdOn: null,
    locations: [],
  });

  // State for status card selection
  const [selectedStatusCard, setSelectedStatusCard] = useState<string | null>(null);

  // Handle status card click
  const handleStatusCardClick = (status: string) => {
    if (selectedStatusCard === status) {
      // If clicking the same card, deselect it
      setSelectedStatusCard(null);
      setAppliedFilters((prev: AppliedFiltersType) => ({
        ...prev,
        status: [],
      }));
    } else {
      // Select the new card and filter by status
      setSelectedStatusCard(status);
      if (status === 'all') {
        // If "all" is selected, clear status filter to show all users
        setAppliedFilters((prev: AppliedFiltersType) => ({
          ...prev,
          status: [],
        }));
      } else {
        // Filter by specific status
        setAppliedFilters((prev: AppliedFiltersType) => ({
          ...prev,
          status: [status],
        }));
      }
    }
  };

  // This function updates the specific date filter in the state
  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue((prevValues) => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };
  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Ticket ID': {
      name: 'Ticket ID',
      items: [],
      onChange: () => {},
      isExpanded: true,
      fieldType: 'text',
    },
    'Templates (Excel)': {
      name: 'Templates (Excel)',
      items: [],
      onChange: () => {},
      isExpanded: true,
      fieldType: 'text',
    },
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text',
    },
    'Created By': {
      name: 'Created By',
      items: [],
      onChange: () => {},
      isExpanded: true,
      fieldType: 'text',
    },
    'Created On': {
      name: 'Created On',
      value: dateFilters['Created On'], // Use dateFilters for this field
      onChange: handleDateChange('Created On'), // Use generic date change handler
      fieldType: 'dateTime', // Date field
    },
    Locations: {
      name: 'Locations',
      items: [],
      onChange: () => {},
      isExpanded: true,
      fieldType: 'text',
    },
  };

  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return analyzerRows.filter((row) => {
      let matches = true;

      if (appliedFilters?.ticketId?.length > 0) {
        matches = matches && appliedFilters.ticketId?.some((ticketId) => row.ticketId === ticketId);
      }

      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.status === status);
      }

      if (appliedFilters?.createdBy?.length > 0) {
        matches =
          matches && appliedFilters.createdBy?.some((createdBy) => row.createdBy === createdBy);
      }

      if (appliedFilters?.createdOn) {
        const rowDate = row?.createdOnDate || row?.createdOn;
        if (rowDate) {
          const selectedDateTime = new Date(appliedFilters?.createdOn);
          const rowDateTime = new Date(rowDate);

          if (!isNaN(selectedDateTime.getTime()) && !isNaN(rowDateTime.getTime())) {
            matches =
              matches &&
              rowDateTime.getFullYear() === selectedDateTime.getFullYear() &&
              rowDateTime.getMonth() === selectedDateTime.getMonth() &&
              rowDateTime.getDate() === selectedDateTime.getDate();
          }
        }
      }

      if (appliedFilters?.locations?.length > 0) {
        matches =
          matches && appliedFilters.locations?.some((locations) => row.locations === locations);
      }

      return matches;
    });
  }, [appliedFilters]);

  const handleDialogClose = () => {
    setDeleteDialogOpen(false);
    setRestoreDialogOpen(false);
    setDisableDialogOpen(false);
    setTimeout(() => {
      setRowLevelAction(false);
    }, 1000);
  };

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      ticketId: [],
      template: [],
      status: [],
      createdBy: [],
      createdOn: null,
      locations: [],
    });
    setStatus(initialStatus);
    setSelectedStatusCard(null);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
    }
  };

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach((key) => {
      const filterValue = appliedFilters[key as keyof AppliedFiltersType];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length; // Count each individual filter in the array
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1; // Count date or other non-array filters as 1
      }
    });
    return count;
  }, [appliedFilters]);

  const onCustomFilterButtonClick = () => {
    console.log('Custom button clicked');
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };

  const handleApplyFilters = (filters: AppliedFiltersType) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [anchorActiveBtn, setAnchorActiveBtn] = React.useState<null | HTMLElement>(null);
  const openActiveBtn = Boolean(anchorActiveBtn);

  const [anchorDisabledBtn, setAnchorDisabledBtn] = React.useState<null | HTMLElement>(null);
  const openDisabledBtn = Boolean(anchorDisabledBtn);

  const [anchorPendingBtn, setAnchorPendingBtn] = React.useState<null | HTMLElement>(null);
  const openPendingBtn = Boolean(anchorPendingBtn);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const handleActiveBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorActiveBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const handleDisabledBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorDisabledBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const handlePendingBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorPendingBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleClose = () => {
    setAnchorActiveBtn(null);
    setAnchorDisabledBtn(null);
    setAnchorPendingBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const StyledBadge = styled(Badge)<StyledBadgeProps>(({ theme, bgColor }) => ({
    '& .MuiBadge-badge': {
      backgroundColor: bgColor || theme.palette.primary.main,
      color: bgColor || theme.palette.primary.contrastText,
      boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    },
    '@keyframes ripple': {
      '0%': {
        transform: 'scale(.8)',
        opacity: 1,
      },
      '100%': {
        transform: 'scale(2.4)',
        opacity: 0,
      },
    },
  }));

  const handleChange = (panel: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
    setExpanded(newExpanded ? panel : false);
  };

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  const handleTemplateDrawerClose = () => {
    setOpenTemplateDrawer(false);
  };

  const handleTemplateCellClick = (params: any) => {
    const hasTemplateData = Boolean(params?.value || params?.row?.excelFiles);
    if (!hasTemplateData) return;
    setOpenTemplateDrawer(true);
  };

  const filterDrawerOpen = () => {
    setFilteropen(true);
  };

  const managerColumns: GridColDef[] = [
    {
      field: 'ticketId',
      headerName: 'Title',
      minWidth: 250,
      flex: 1,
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
                onClick={(event) => {
                  event.stopPropagation();
                  handleTemplateCellClick(params);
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
    /* {
      field: 'template',
      headerName: 'Templates (Excel)',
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
                width={170}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                TEMPLATES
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
              onClick={(event) => {
                event.stopPropagation();
                handleTemplateCellClick(params);
              }}
              sx={{
                cursor: params.value || params.row.excelFiles ? 'pointer' : 'default',
              }}
            >
              <Typography variant="body2">{params.value}</Typography>
              {params.row.excelFiles && (
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={0.5}
                  sx={{ color: 'text.secondary' }}
                >
                  <FontAwesomeIcon
                    icon={faDownload}
                    fontSize="12px"
                  />
                  <Typography variant="caption">{params.row.excelFiles} Files</Typography>
                </Stack>
              )}
            </Stack>
          )}
        </>
      ),
    }, */
    {
      field: 'category',
      headerName: 'Category',
      minWidth: 150,
      flex: 0.7,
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
      minWidth: 150,
      flex: 0.7,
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
      minWidth: 180,
      flex: 0.8,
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
      minWidth: 150,
      flex: 0.8,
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
      /* renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : params.row.status === 'Processing' ? (
            <></>
          ) : (
            <Tooltip
              title={
                typeof params.row.createdOn === 'string' && params.row.createdOn.includes('ago')
                  ? params.row.createdOn
                  : formatCustomCompleteDate(params.row.createdOnDate, storedDateFormat)
              }
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {typeof params.row.createdOn === 'string' && params.row.createdOn.includes('ago')
                  ? params.row.createdOn
                  : formatCustomCompleteDate(params.row.createdOnDate, storedDateFormat)}
              </span>
            </Tooltip>
          )}
        </>
      ), */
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
      minWidth: 200,
      flex: 1,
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
    {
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
    },
  ];

  const technicianColumns: GridColDef[] = managerColumns;
  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = (isManager ? managerColumns : technicianColumns)
    .map((column) => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      if (category) {
        return {
          name: category.name,
          items: category.items || [], // For checkbox-based categories
          value: category.value || null, // For date-based categories
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          selectedDropdownValue: category.selectedDropdownValue || [],
          setSelectedDropdownValue: category.setSelectedDropdownValue,
          fieldType: category.fieldType,
        };
      }
      return null; // Skip columns that don't have a matching category
    })
    .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

  //   ----------------------------------------------------------------------------------------------------------------

  useEffect(() => {
    const statusCountMap: { [key: string]: number } = {};

    // Iterate over the analyzerRows to count occurrences of statuses
    analyzerRows.forEach((row) => {
      const { status } = row;
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;
    });

    // Helper function to convert count map to array of objects and sort alphabetically
    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1, // Assign a unique id based on the index
          label: key,
          count: countMap[key],
          checked: false, // Default value for checked
        }))
        .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label

    setStatus(mapToArray(statusCountMap));

    // Store initial states
    setInitialStatus(mapToArray(statusCountMap));
  }, []);

  useEffect(() => {
    const initialColors = analyzerRows.map((row, index) => ({
      id: index,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isMounted()) {
      // TODO: Fix NavInfo usage once import path is resolved
      // setComponent(
      //   <NavInfo
      //     title={'Analyzer'}
      //     showProjectInfo={true}
      //     subTitle="Analyze and structure complex documentation using AI-powered extraction templates"
      //   />
      // );
    }
  }, [isMounted, setComponent]);
  //const columns = useMemo(() => getDynamicData(role, managerColumns, technicianColumns), [role]);
  const theme = useTheme();
  const macUp = useMediaQuery((theme: Theme) => theme.breakpoints.down(1400));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const smallLaptopSize = useMediaQuery(theme.breakpoints.down(1367));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));

  // Memoize toolbar props to reduce TypeScript complexity
  const toolbarProps = useMemo(
    () => ({
      setFilterButtonEl,
      setColumnsButtonEl,
      setFilterActive,
      showCreateButton: true,
      onCreateButtonClick: () => {
        setOpenAnalyzerCreationDrawer(true);
      },
      buttonText: 'Create',
      singleButtonIcon: faPlus,
      showInviteButton: false,
      inviteButtonText: 'Add Column',
      inviteButtonIcon: faPlus,
      onInviteButtonClick: () => {
        setOpenDatasetDrawer(true);
      },
      loadingState: loading,
      showCustomMenuButton: true,
      showFilterButton: false,
      onCustomFilterButtonClick,
      showCustomFilterButton: true,
      appliedFilterCount,
      resetFilters,
      RowSelectionModel: rowSelectionModel,
      onTrashButtonClick: () => {
        setDeleteDialogOpen(true);
      },
      showEllipsisButton: true,
      menuItems: [
        {
          text: 'Disable',
          onClick: () => {
            handleClose();
            setDisableDialogOpen(true);
          },
        },
        {
          text: 'Restore',
          onClick: () => {
            handleClose();
            setRestoreDialogOpen(true);
          },
        },
      ],
      showEllipsisMenuButton: false,
    }),
    [
      setFilterButtonEl,
      setColumnsButtonEl,
      setFilterActive,
      loading,
      onCustomFilterButtonClick,
      appliedFilterCount,
      resetFilters,
      userDrawerOpen,
      router,
      rowSelectionModel,
    ]
  );

  // Memoize slots to reduce TypeScript complexity
  const dataGridSlots = useMemo(
    () => ({
      toolbar: CustomToolbar,
      noRowsOverlay: CustomNoRowsOverlay,
      noResultsOverlay: CustomNoResultOverlay,
    }),
    []
  );

  // Memoize slotProps to reduce TypeScript complexity
  const dataGridSlotProps = useMemo(
    () => ({
      panel: {
        anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
        placement: 'bottom-end' as const,
        ...(isFilterActive === false && {
          placement: 'bottom-end' as const,
        }),
      },
      toolbar: toolbarProps,
      columnsPanel: {
        sx: {
          [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
            {
              display: 'none',
            },
        },
      },
    }),
    [isFilterActive, filterButtonEl, columnsButtonEl, toolbarProps]
  );

  // Extract handlers to reduce TypeScript complexity
  const handleRowClassName = useCallback(
    (params: any) => `super-app-theme--${params.row.status}`,
    []
  );

  const handleRowSelectionModelChange = useCallback((newRowSelectionModel: any) => {
    setRowSelectionModel(newRowSelectionModel.length > 0);
  }, []);

  const handleDensityChange = useCallback((newDensity: GridDensity) => {
    setDensity(newDensity);
  }, []);

  // Analyzer Creation Drawer Handlers
  const totalSteps = () => {
    return steps.length;
  };

  const completedSteps = () => {
    return Object.keys(completed).length;
  };

  const handleStep = (step: number) => () => {
    setActiveStep(step);
  };

  const isLastStep = () => {
    return activeStep === totalSteps() - 1;
  };

  const allStepsCompleted = () => {
    return completedSteps() === totalSteps();
  };

  const handleNext = () => {
    const newActiveStep =
      isLastStep() && !allStepsCompleted()
        ? steps.findIndex((_step: string, i: number) => !(i in completed))
        : activeStep + 1;

    setActiveStep(newActiveStep);
  };

  const AnalyzerCreationDrawerOpen = () => {
    setOpenAnalyzerCreationDrawer(true);
  };

  const AnalyzerCreationDrawerClose = () => {
    setOpenAnalyzerCreationDrawer(false);
    setActiveStep(0);
    setCompleted({});
  };

  // Memoize all DataGrid props to reduce TypeScript complexity
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dataGridProps: any = useMemo(
    () => ({
      rows: customFilteredRows,
      columns: isManager ? managerColumns : technicianColumns,
      density,
      onDensityChange: handleDensityChange,
      sx: {
        ...dataGridStylesListView,
        '& .MuiDataGrid-main': {
          overflowX: 'hidden',
        },
        '& .MuiDataGrid-virtualScroller': {
          overflowX: 'hidden !important',
        },
        '& .MuiDataGrid-virtualScrollerContent': {
          width: '100% !important',
          maxWidth: '100% !important',
        },
        /* '& .MuiDataGrid-columnHeaders': {
          width: '100% !important',
        }, */
        '& .MuiDataGrid-row': {
          width: '100% !important',
        },
      },
      pagination: showPagination,
      hideFooterRowCount: true,
      hideFooter: true,
      hideFooterSelectedRowCount: true,
      initialState: {
        pagination: {
          paginationModel: {
            pageSize: 100,
          },
        },
        pinnedColumns: {
          left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticketId'],
          right: ['chat'],
        },
      },
      disableVirtualization: true,
      getRowClassName: handleRowClassName,
      pageSizeOptions: [25, 50, 100],
      checkboxSelection: true,
      disableRowSelectionOnClick: true,
      disableAggregation: true,
      disableRowGrouping: true,
      slots: dataGridSlots,
      slotProps: dataGridSlotProps,
      onRowSelectionModelChange: handleRowSelectionModelChange,
    }),
    [
      customFilteredRows,
      isManager,
      managerColumns,
      technicianColumns,
      density,
      handleDensityChange,
      showPagination,
      handleRowClassName,
      dataGridSlots,
      dataGridSlotProps,
      handleRowSelectionModelChange,
    ]
  );

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
          marginBottom: '16px',
        })}
      />
      <Stack
        mx={2}
        gap={2}
      >
        <Stack>
          <Grid
            container
            disableEqualOverflow
            spacing={2}
          >
            <Grid
              xs={12}
              md={6}
              lg={3}
            >
              <CustomWidgetCard
                widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                showTitleAndValue={true}
                showAmount={true}
                title="Total Analyses"
                amount="12"
                avatarIcon={faBars}
                showAvatarLeft={true}
                cardHeight="88px"
                avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                avatarIconHeight={30}
                avatarIconWidth={30}
                iconColor="primary.main"
                showCardContent={false}
                onClick={() => handleStatusCardClick('all')}
                selected={selectedStatusCard === 'all'}
                borderColor="primary.main"
              />
            </Grid>
            <Grid
              xs={12}
              md={6}
              lg={3}
            >
              <CustomWidgetCard
                widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                showTitleAndValue={true}
                showAmount={true}
                title="Ready"
                amount="7"
                avatarIcon={faCheckCircle}
                showAvatarLeft={true}
                cardHeight="88px"
                avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                avatarIconHeight={30}
                avatarIconWidth={30}
                iconColor="primary.main"
                showCardContent={false}
                onClick={() => handleStatusCardClick('Ready')}
                selected={selectedStatusCard === 'Ready'}
                borderColor="primary.main"
              />
            </Grid>
            <Grid
              xs={12}
              md={6}
              lg={3}
            >
              <CustomWidgetCard
                widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                showTitleAndValue={true}
                showAmount={true}
                title="Processing"
                amount="3"
                avatarIcon={faHourglass}
                showAvatarLeft={true}
                cardHeight="88px"
                avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                avatarIconHeight={30}
                avatarIconWidth={30}
                iconColor="primary.main"
                showCardContent={false}
                onClick={() => handleStatusCardClick('Processing')}
                selected={selectedStatusCard === 'Processing'}
                borderColor="primary.main"
              />
            </Grid>
            <Grid
              xs={12}
              md={6}
              lg={3}
            >
              <CustomWidgetCard
                widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                showTitleAndValue={true}
                showAmount={true}
                title="Failed"
                amount="2"
                avatarIcon={faFileExcel}
                showAvatarLeft={true}
                cardHeight="88px"
                avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                avatarIconHeight={30}
                avatarIconWidth={30}
                iconColor="primary.main"
                showCardContent={false}
                onClick={() => handleStatusCardClick('Failed')}
                selected={selectedStatusCard === 'Failed'}
                borderColor="primary.main"
              />
            </Grid>
          </Grid>
        </Stack>
        <Card
          sx={{
            minHeight: 'calc(100vh - 220px)',
          }}
        >
          {/* <Box
          sx={{
            py: 2,
            px: 2,
          }}
        >
          <UserFilterBar
            placeHolderText="Search Users"
            openDrawer={userDrawerOpen}
          /> 
        </Box> */}
          <div style={{ height: 'calc(100vh - 220px)' }}>
            <StyledDataGrid {...dataGridProps} />
          </div>
        </Card>
      </Stack>

      <Menu
        id="project-menu"
        anchorEl={anchorActiveBtn}
        open={openActiveBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            handleClose();
            router.push(paths.dashboard.users.userDetails.index);
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDisableDialogOpen(true);
            handleClose();
          }}
        >
          Disable
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDeleteDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            showSnackbar('success', 'Password reset email sent successfully');
          }}
        >
          Send Reset Password Email
        </MenuItem>
      </Menu>

      <Menu
        id="project-menu"
        anchorEl={anchorDisabledBtn}
        open={openDisabledBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setRestoreDialogOpen(true);
            handleClose();
          }}
        >
          Restore
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDeleteDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <Menu
        id="project-menu"
        anchorEl={anchorPendingBtn}
        open={openPendingBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            handleClose();
            router.push(paths.dashboard.users.userDetails.index);
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDisableDialogOpen(true);
            handleClose();
          }}
        >
          Disable
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDeleteDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            showSnackbar('success', 'Activation email resent successfully');
          }}
        >
          Resend Activation Email
        </MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="error.main"
        title={isRowLevelAction ? 'Delete User' : 'Delete User(s)'}
        content={
          isRowLevelAction
            ? 'Are you sure you want to delete this user?'
            : 'Are you sure you want to delete the selected user(s)?'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'User deleted successfully	' : 'User(s) deleted successfully	'
          );
          setDeleteDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
      <CustomDialog
        isOpen={isDisableDialogOpen}
        onClose={handleDialogClose}
        icon={isRowLevelAction ? faUserSlash : faUsersSlash}
        iconBackgroundColor="warning.main"
        title={isRowLevelAction ? 'Disable User' : 'Disable User(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to disable this user?'
                  : 'Are you sure you want to disable the selected user(s)?'}
              </Typography>
              {!isRowLevelAction && (
                <Typography variant="body2">
                  <strong>Note:</strong> {'Only active user(s) will be disabled.'}
                </Typography>
              )}
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDisableDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'User disabled successfully' : 'User(s) disabled successfully'
          );
          setDisableDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
      <CustomDialog
        isOpen={isRestoreDialogOpen}
        onClose={handleDialogClose}
        icon={faArrowsRotate}
        iconBackgroundColor="info.main"
        title={isRowLevelAction ? 'Restore User' : 'Restore User(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to restore this user?'
                  : 'Are you sure you want to restore the selected user(s)?'}
              </Typography>
              {!isRowLevelAction && (
                <Typography variant="body2">
                  <strong>Note:</strong> {'Only disabled user(s) will be restored.'}
                </Typography>
              )}
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setRestoreDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'User restored successfully' : 'User(s) restored successfully'
          );
          setRestoreDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
      {/* Dataset Drawer opened from toolbar Add Column */}
      <DatasetDrawer
        isOpen={openDatasetDrawer}
        onClose={() => setOpenDatasetDrawer(false)}
        rows={datasetRows}
        columns={datasetColumns}
        density={datasetDensity}
        onDensityChange={setDatasetDensity}
        showPagination={datasetShowPagination}
        filterButtonEl={datasetFilterButtonEl}
        columnsButtonEl={datasetColumnsButtonEl}
        isFilterActive={datasetFilterActive}
        setFilterActive={setDatasetFilterActive}
        setFilterButtonEl={setDatasetFilterButtonEl}
        setColumnsButtonEl={setDatasetColumnsButtonEl}
        loading={loading}
        rowSelectionModel={datasetRowSelectionModel}
        setRowSelectionModel={setDatasetRowSelectionModel}
        setMainGridSelectedRows={setDatasetSelectedRows}
        setRows={setDatasetRows}
        setLastSavedAt={setDatasetLastSavedAt}
        hoveredHeader={datasetHoveredHeader}
        columnTypeSelections={datasetColumnTypeSelections}
        headerMenuAnchor={datasetHeaderMenuAnchor}
        reasoningEffort={datasetReasoningEffort}
        onHeaderMenuOpen={handleDatasetHeaderMenuOpen}
        onHeaderMenuClose={handleDatasetHeaderMenuClose}
        onTypeClick={(f, e) => {
          setDatasetTypeMenuAnchorEl(e.currentTarget);
          setDatasetActiveMenuField(f);
        }}
        onReasoningChange={(val) => setDatasetReasoningEffort(val)}
        onHover={(f) => setDatasetHoveredHeader(f)}
        lastSavedLabel={datasetLastSavedLabel}
      />
      {/* Templates Drawer */}
      <TemplateDrawer
        isOpen={openTemplateDrawer}
        onClose={handleTemplateDrawerClose}
        loading={loading}
        density={templateDensity}
        onDensityChange={handleDensityChange}
        onDownloadAll={() => {
          showSnackbar('success', 'Downloading all templates...');
        }}
      />
      {/* Analyzer Creation Drawer */}
      <CustomDrawer
        isOpen={openAnalyzerCreationDrawer}
        onClose={AnalyzerCreationDrawerClose}
        title={'Analyzer'}
        subTitle={
          activeStep === 0
            ? 'Create'
            : activeStep === 1
            ? 'Extraction Template Configuration'
            : 'Upload Documents'
        }
        showComponent={true}
        fullWidthDrawer={true}
        contentPadding={0}
        component={
          <>
            <Stepper
              sx={{ minWidth: '750px' }}
              nonLinear
              activeStep={activeStep}
            >
              {steps.map((label, index) => (
                <Step
                  key={label}
                  completed={completed[index]}
                >
                  <StepButton
                    color="inherit"
                    onClick={handleStep(index)}
                  >
                    {label}
                  </StepButton>
                </Step>
              ))}
            </Stepper>
          </>
        }
        actionButton={
          <>
            <Button
              onClick={AnalyzerCreationDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            {activeStep !== steps.length - 1 && (
              <Button
                onClick={handleNext}
                variant="contained"
              >
                Next
              </Button>
            )}
          </>
        }
        content={
          <>
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 90px)' }}>
              <AnalyzerCreationDrawer
                currentStep={activeStep}
                onNext={handleNext}
                closeDrawer={AnalyzerCreationDrawerClose}
                onUpdateStepper={(step: number) => setActiveStep(step)}
              />
            </Scrollbar>
          </>
        }
      />

      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        handleDateChange={handleDateChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};

export default Page;
