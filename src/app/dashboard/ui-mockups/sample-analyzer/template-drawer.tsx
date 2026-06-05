'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, IconButton, Stack, Tab, Tabs, Typography, Tooltip } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faDownload } from '@fortawesome/pro-light-svg-icons';
import { faPlus } from '@fortawesome/pro-regular-svg-icons';
import {
  GridColDef,
  GridDensity,
  GridCellEditStopParams,
  useGridApiRef,
} from '@mui/x-data-grid-pro';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { useAddColumnFeature } from 'src/app/dashboard/common/add-column-feature';
import {
  HeaderMenu,
  TYPE_OPTIONS,
  TYPE_ICONS,
} from 'src/app/dashboard/ai-agent/details/dataset/header-menu';
import { createRenderHeaderWithMenu } from 'src/app/dashboard/ai-agent/details/dataset/dataset-drawer';
import {
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
  ListItemIcon,
  Chip,
  Divider,
} from '@mui/material';
import StarsRoundedIcon from '@mui/icons-material/StarsRounded';
import SearchIcon from '@mui/icons-material/Search';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { antennaRowData } from './table-data/antenna';
import { colocationRowData } from './table-data/colocation';
import { towerRowData } from './table-data/tower';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

const TEMPLATE_DRAWER_TABS = [
  { value: 'colocation', label: 'Colocation Feasibility Analysis' },
  { value: 'tower', label: 'Tower Loading Analysis' },
  { value: 'antennas', label: 'Antenna Analysis' },
];

interface TemplateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  density: GridDensity;
  onDensityChange: (density: GridDensity) => void;
  onDownloadAll?: () => void;
}

export const TemplateDrawer: React.FC<TemplateDrawerProps> = ({
  isOpen,
  onClose,
  loading,
  density,
  onDensityChange,
  onDownloadAll,
}) => {
  const [selectedTemplateTab, setSelectedTemplateTab] = useState<string>(
    TEMPLATE_DRAWER_TABS[0].value
  );
  const [editedTemplateCells, setEditedTemplateCells] = useState<Set<string>>(new Set());

  // Header menu state
  const [hoveredHeader, setHoveredHeader] = useState<string | null>(null);
  const [headerMenuAnchor, setHeaderMenuAnchor] = useState<{ [key: string]: HTMLElement | null }>(
    {}
  );
  const [typeMenuAnchorEl, setTypeMenuAnchorEl] = useState<HTMLElement | null>(null);
  const [typeMenuField, setTypeMenuField] = useState<string | null>(null);
  const [columnTypeSelections, setColumnTypeSelections] = useState<{ [key: string]: string }>({});
  const [reasoningEffort, setReasoningEffort] = useState<'min' | 'low' | 'mid' | 'high'>('min');
  const [typeSearch, setTypeSearch] = useState<{ [key: string]: string }>({});

  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [useCustomFilters, setUseCustomFilters] = useState(false); // Default to using default filters (filteredRows)

  // Filter state variables
  const [siteId, setSiteId] = useState<filterHeaderType[]>([]);
  const [siteName, setSiteName] = useState<filterHeaderType[]>([]);
  const [manufacturer, setManufacturer] = useState<filterHeaderType[]>([]);
  const [azimuth, setAzimuth] = useState<filterHeaderType[]>([]);
  const [mountingHeight, setMountingHeight] = useState<filterHeaderType[]>([]);
  const [tilt, setTilt] = useState<filterHeaderType[]>([]);
  const [radCenter, setRadCenter] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState({
    siteId: [],
    siteName: [],
    manufacturer: [],
    azimuth: [],
    mountingHeight: [],
    tilt: [],
    radCenter: [],
  });

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({});

  // Template DataGrid sample data
  /* const templateRows = useMemo(() => {
    const baseRows = Array.from({ length: 500 }, (_, i) => ({
      id: i + 1,
      siteId: 'F2_Combined Drawings',
      siteName: 'FF23434',
      siteAddress: '6430 Shier Rings Road, Dublin, OH 3984',
      structureType: 'Monopole',
      maximumStructuralLoading: 'Not Found',
      maximumStructuralCapacity: 'Not Found',
      structuralReportDate: 'Not Found',
    }));
    return baseRows;
  }, []); */

  // Template rows - no need for manual filtering as GridToolbarQuickFilter handles it
  const filteredTemplateRows = antennaRowData;

  // Header menu handlers
  const handleHeaderMenuOpen = useCallback(
    (field: string, event: React.MouseEvent<HTMLElement>) => {
      setHeaderMenuAnchor((prev) => ({
        ...prev,
        [field]: event.currentTarget,
      }));
    },
    []
  );

  const handleHeaderMenuClose = useCallback((field: string) => {
    setHeaderMenuAnchor((prev) => ({
      ...prev,
      [field]: null,
    }));
  }, []);

  const handleTypeClick = useCallback((field: string, event: React.MouseEvent<HTMLElement>) => {
    setTypeMenuAnchorEl(event.currentTarget);
    setTypeMenuField(field);
  }, []);

  const handleReasoningChange = useCallback((val: 'min' | 'low' | 'mid' | 'high') => {
    setReasoningEffort(val);
  }, []);

  const handleHover = useCallback((field: string | null) => {
    setHoveredHeader(field);
  }, []);

  const handleTypeMenuClose = useCallback(() => {
    setTypeMenuAnchorEl(null);
    setTypeMenuField(null);
  }, []);

  // This function updates the specific date filter in the state
  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };

  const activeTypeField = typeMenuField || '';
  const typeMenuSearchValue = activeTypeField ? typeSearch[activeTypeField] || '' : '';
  const filteredTypeOptionsForMenu = TYPE_OPTIONS.filter((option) =>
    option.value.toLowerCase().includes(typeMenuSearchValue.toLowerCase())
  );

  // Create renderHeaderWithMenu function
  const renderHeaderWithMenu = useMemo(
    () =>
      createRenderHeaderWithMenu(
        hoveredHeader,
        columnTypeSelections,
        loading,
        headerMenuAnchor,
        reasoningEffort,
        handleHeaderMenuOpen,
        handleHeaderMenuClose,
        handleTypeClick,
        handleReasoningChange,
        handleHover
      ),
    [
      hoveredHeader,
      columnTypeSelections,
      loading,
      headerMenuAnchor,
      reasoningEffort,
      handleHeaderMenuOpen,
      handleHeaderMenuClose,
      handleTypeClick,
      handleReasoningChange,
      handleHover,
    ]
  );

  // Template DataGrid columns for antennas
  const templateColumns: GridColDef[] = useMemo(
    () => [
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
        field: 'siteId',
        headerName: 'ANTENNA ID',
        minWidth: 200,
        flex: 0.25,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => (
          <Typography
            variant="subtitle2"
            fontWeight={600}
          >
            ANTENNA ID
          </Typography>
        ),
        renderCell: (params: any) => <Typography variant="body2">{params.value}</Typography>,
      },
      {
        field: 'manufacturer',
        headerName: 'MANUFACTURER / MODEL',
        minWidth: 350,
        flex: 0.4,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('manufacturer', 'MANUFACTURER / MODEL'),
        renderCell: (params: any) => (
          <Tooltip title={params.value}>
            <Typography
              variant="body2"
              sx={{
                width: '100%',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              {params.value}
            </Typography>
          </Tooltip>
        ),
      },
      {
        field: 'azimuth',
        headerName: 'AZIMUTH (°)',
        minWidth: 200,
        flex: 0.25,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('azimuth', 'AZIMUTH (°)'),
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
        field: 'mountingHeight',
        headerName: 'MOUNTING HEIGHT (ft)',
        minWidth: 300,
        flex: 0.3,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('mountingHeight', 'MOUNTING HEIGHT (ft)'),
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
        field: 'tilt',
        headerName: 'TILT (°)',
        minWidth: 300,
        flex: 0.3,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('tilt', 'TILT (°)'),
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
        field: 'radCenter',
        headerName: 'RAD CENTER (ft AGL)',
        minWidth: 250,
        flex: 0.25,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('radCenter', 'RAD CENTER (ft AGL)'),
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
    ],
    [renderHeaderWithMenu]
  );

  // Colocation DataGrid columns
  const colocationColumns: GridColDef[] = useMemo(
    () => [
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
        field: 'feasibilityStatus',
        headerName: 'FEASIBILITY STATUS',
        minWidth: 230,
        flex: 0.3,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('feasibilityStatus', 'FEASIBILITY STATUS'),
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
        headerName: 'AVAILABLE CAPACITY (sq ft)',
        minWidth: 300,
        flex: 0.35,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('availableCapacity', 'AVAILABLE CAPACITY (sq ft)'),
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
        field: 'structuralClearance',
        headerName: 'STRUCTURAL CLEARANCE',
        minWidth: 280,
        flex: 0.3,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('structuralClearance', 'STRUCTURAL CLEARANCE'),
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
        field: 'leaseExpirationDate',
        headerName: 'LEASE EXPIRATION DATE',
        minWidth: 250,
        flex: 0.3,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('leaseExpirationDate', 'LEASE EXPIRATION DATE'),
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
                  field: 'leaseExpirationDate',
                  value: formattedDate,
                });
              } else {
                // Handle null case - set to 'Not Found' or empty string
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'leaseExpirationDate',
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
        field: 'zoningCompliance',
        headerName: 'ZONING COMPLIANCE',
        minWidth: 250,
        flex: 0.3,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () => renderHeaderWithMenu('zoningCompliance', 'ZONING COMPLIANCE'),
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
        field: 'estimatedMonthlyRent',
        headerName: 'ESTIMATED MONTHLY RENT ($)',
        minWidth: 300,
        flex: 0.4,
        display: 'flex',
        editable: true,
        sortable: false,
        disableColumnMenu: true,
        renderHeader: () =>
          renderHeaderWithMenu('estimatedMonthlyRent', 'ESTIMATED MONTHLY RENT ($)'),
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
    ],
    [renderHeaderWithMenu]
  );

  const {
    allColumns,
    rowsWithCustomFields,
    addColumnMenu,
    openAddColumnMenu,
    lastAddedColumnField,
  } = useAddColumnFeature(templateColumns, antennaRowData);

  const {
    allColumns: colocationAllColumns,
    rowsWithCustomFields: colocationRowsWithCustomFields,
    addColumnMenu: colocationAddColumnMenu,
    openAddColumnMenu: colocationOpenAddColumnMenu,
    lastAddedColumnField: colocationLastAddedColumnField,
  } = useAddColumnFeature(colocationColumns, colocationRowData);

  // Tower DataGrid columns
  const towerColumns: GridColDef[] = useMemo(
    () => [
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
    ],
    [renderHeaderWithMenu]
  );

  const {
    allColumns: towerAllColumns,
    rowsWithCustomFields: towerRowsWithCustomFields,
    addColumnMenu: towerAddColumnMenu,
    openAddColumnMenu: towerOpenAddColumnMenu,
    lastAddedColumnField: towerLastAddedColumnField,
  } = useAddColumnFeature(towerColumns, towerRowData);

  // API ref for DataGrid to enable scrolling
  const apiRef = useGridApiRef();

  // Anchor element for the DataGrid columns panel (Columns button in toolbar)
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  // Anchor element for the DataGrid filter panel (Filter button in toolbar)
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  // Filter active state (not used but required by CustomToolbar)
  const [isFilterActive, setFilterActive] = useState<boolean>(false);

  // Template Drawer Toolbar Props - simplified version matching main toolbar pattern
  const templateToolbarProps = useMemo(
    () => ({
      loadingState: loading,
      showSearchBar: true,
      showFilterButton: true,
      showCustomFilterButton: false,
      showColumnsButton: true,
      showDensitySelector: true,
      showCustomMenuButton: false,
      showEllipsisButton: false,
      showEllipsisMenuButton: false,
      showCreateButton: true,
      buttonText: 'Add Column',
      singleButtonIcon: faPlus,
      onCreateButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.currentTarget) {
          if (selectedTemplateTab === 'colocation') {
            colocationOpenAddColumnMenu(event.currentTarget);
          } else if (selectedTemplateTab === 'tower') {
            towerOpenAddColumnMenu(event.currentTarget);
          } else {
            openAddColumnMenu(event.currentTarget);
          }
        }
      },
      setFilterActive,
      setFilterButtonEl,
    }),
    [
      loading,
      openAddColumnMenu,
      colocationOpenAddColumnMenu,
      towerOpenAddColumnMenu,
      selectedTemplateTab,
    ]
  );

  // Template Drawer DataGrid Slots
  const templateDataGridSlots = useMemo(
    () => ({
      toolbar: CustomToolbar,
      noRowsOverlay: CustomNoRowsOverlay,
      noResultsOverlay: CustomNoResultOverlay,
    }),
    []
  );

  const preventPanelOpenRef = useRef(false); // Use ref to track the state across clicks

  const onCustomFilterButtonClick = useCallback(() => {
    // Only open the filter panel if the close button wasn't clicked
    if (!preventPanelOpenRef.current) {
      console.log('Custom button clicked');
      setUseCustomFilters(true);
      setOpenAdvanceFilters(true); // Open the advanced filters panel
    }
    preventPanelOpenRef.current = false; // Reset the flag after the click
  }, []);

  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'SITE NAME': {
      name: 'Site Name',
      items: siteName,
      onChange: setSiteName,
      isExpanded: true,
      fieldType: 'text',
    },
    'ANTENNA ID': {
      name: 'Antenna ID',
      items: siteId,
      onChange: setSiteId,
      isExpanded: true,
      fieldType: 'text',
    },
    'MANUFACTURER / MODEL': {
      name: 'Manufacturer / Model',
      items: manufacturer,
      onChange: setManufacturer,
      isExpanded: true,
      fieldType: 'text',
    },
    'AZIMUTH (°)': {
      name: 'Azimuth (°)',
      items: azimuth,
      onChange: setAzimuth,
      isExpanded: true,
      fieldType: 'text',
    },
    'MOUNTING HEIGHT (ft)': {
      name: 'Mounting Height (ft)',
      items: mountingHeight,
      onChange: setMountingHeight,
      isExpanded: true,
      fieldType: 'text',
    },
    'TILT (°)': {
      name: 'Tilt (°)',
      items: tilt,
      onChange: setTilt,
      isExpanded: true,
      fieldType: 'text',
    },
    'RAD CENTER (ft AGL)': {
      name: 'Rad Center (ft AGL)',
      items: radCenter,
      onChange: setRadCenter,
      isExpanded: true,
      fieldType: 'text',
    },
  };

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = useMemo(
    () =>
      templateColumns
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
        .filter(Boolean) as FilterCategoryMapping[], // Filter out null values
    [templateColumns]
  );

  // Template Drawer DataGrid Slot Props
  const templateDataGridSlotProps = useMemo(
    () => ({
      toolbar: {
        ...templateToolbarProps,
        setColumnsButtonEl,
        /* showFilterButton: false,
        showCustomFilterButton: true,
        onCustomFilterButtonClick, */
      },
      panel: {
        anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
        placement: isFilterActive ? 'bottom' : 'bottom-start',
      },
      columnsPanel: {
        sx: {
          [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
          {
            display: 'none',
          },
        },
      },
    }),
    [
      templateToolbarProps,
      columnsButtonEl,
      filterButtonEl,
      isFilterActive,
      onCustomFilterButtonClick,
    ]
  );

  const handleTemplateTabChange = (event: React.SyntheticEvent, newValue: string) => {
    event.stopPropagation();
    setSelectedTemplateTab(newValue);
  };

  const handleTemplateCellEditStop = useCallback((params: GridCellEditStopParams) => {
    const cellKey = `${params.id}-${params.field}`;
    setEditedTemplateCells((prev) => {
      const next = new Set(prev);
      next.add(cellKey);
      return next;
    });
  }, []);

  const handleDownloadAll = () => {
    if (onDownloadAll) {
      onDownloadAll();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    console.log('advancedFiltersPanelRef ', advancedFiltersPanelRef.current);

    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  // Scroll to newly added column for antennas
  useEffect(() => {
    if (lastAddedColumnField && apiRef.current && selectedTemplateTab === 'antennas') {
      // Use setTimeout to ensure the column is rendered before scrolling
      setTimeout(() => {
        try {
          // Find the column header element by data-field attribute
          // Try both the header and cell to find the element
          const columnHeader = document.querySelector(
            `.MuiDataGrid-columnHeader[data-field="${lastAddedColumnField}"]`
          ) as HTMLElement;

          if (!columnHeader) {
            // Fallback: try finding a cell with this field
            const columnCell = document.querySelector(
              `.MuiDataGrid-cell[data-field="${lastAddedColumnField}"]`
            ) as HTMLElement;

            if (columnCell) {
              // Find the scrollable container
              const scrollContainer =
                (columnCell.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
                (columnCell.closest('.MuiDataGrid-main') as HTMLElement);

              if (scrollContainer) {
                const containerRect = scrollContainer.getBoundingClientRect();
                const elementRect = columnCell.getBoundingClientRect();

                // Calculate scroll position to bring column into view
                const scrollLeft =
                  scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100; // Offset by 100px from left

                scrollContainer.scrollTo({
                  left: Math.max(0, scrollLeft),
                  behavior: 'smooth',
                });
              }
            }
            return;
          }

          // Find the scrollable container (try virtualScroller first, then main)
          const scrollContainer =
            (columnHeader.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
            (columnHeader.closest('.MuiDataGrid-main') as HTMLElement);

          if (scrollContainer) {
            const containerRect = scrollContainer.getBoundingClientRect();
            const elementRect = columnHeader.getBoundingClientRect();

            // Calculate scroll position to bring column into view (offset by 100px from left edge)
            const scrollLeft =
              scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100;

            scrollContainer.scrollTo({
              left: Math.max(0, scrollLeft),
              behavior: 'smooth',
            });
          }
        } catch (error) {
          console.error('Error scrolling to column:', error);
        }
      }, 150); // Increased timeout to ensure DOM is fully updated
    }
  }, [lastAddedColumnField, apiRef, selectedTemplateTab]);

  // Scroll to newly added column for tower
  useEffect(() => {
    if (towerLastAddedColumnField && apiRef.current && selectedTemplateTab === 'tower') {
      // Use setTimeout to ensure the column is rendered before scrolling
      setTimeout(() => {
        try {
          // Find the column header element by data-field attribute
          // Try both the header and cell to find the element
          const columnHeader = document.querySelector(
            `.MuiDataGrid-columnHeader[data-field="${towerLastAddedColumnField}"]`
          ) as HTMLElement;

          if (!columnHeader) {
            // Fallback: try finding a cell with this field
            const columnCell = document.querySelector(
              `.MuiDataGrid-cell[data-field="${towerLastAddedColumnField}"]`
            ) as HTMLElement;

            if (columnCell) {
              // Find the scrollable container
              const scrollContainer =
                (columnCell.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
                (columnCell.closest('.MuiDataGrid-main') as HTMLElement);

              if (scrollContainer) {
                const containerRect = scrollContainer.getBoundingClientRect();
                const elementRect = columnCell.getBoundingClientRect();

                // Calculate scroll position to bring column into view
                const scrollLeft =
                  scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100; // Offset by 100px from left

                scrollContainer.scrollTo({
                  left: Math.max(0, scrollLeft),
                  behavior: 'smooth',
                });
              }
            }
            return;
          }

          // Find the scrollable container (try virtualScroller first, then main)
          const scrollContainer =
            (columnHeader.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
            (columnHeader.closest('.MuiDataGrid-main') as HTMLElement);

          if (scrollContainer) {
            const containerRect = scrollContainer.getBoundingClientRect();
            const elementRect = columnHeader.getBoundingClientRect();

            // Calculate scroll position to bring column into view (offset by 100px from left edge)
            const scrollLeft =
              scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100;

            scrollContainer.scrollTo({
              left: Math.max(0, scrollLeft),
              behavior: 'smooth',
            });
          }
        } catch (error) {
          console.error('Error scrolling to column:', error);
        }
      }, 150); // Increased timeout to ensure DOM is fully updated
    }
  }, [towerLastAddedColumnField, apiRef, selectedTemplateTab]);

  // Scroll to newly added column for colocation
  useEffect(() => {
    if (colocationLastAddedColumnField && apiRef.current && selectedTemplateTab === 'colocation') {
      // Use setTimeout to ensure the column is rendered before scrolling
      setTimeout(() => {
        try {
          // Find the column header element by data-field attribute
          // Try both the header and cell to find the element
          const columnHeader = document.querySelector(
            `.MuiDataGrid-columnHeader[data-field="${colocationLastAddedColumnField}"]`
          ) as HTMLElement;

          if (!columnHeader) {
            // Fallback: try finding a cell with this field
            const columnCell = document.querySelector(
              `.MuiDataGrid-cell[data-field="${colocationLastAddedColumnField}"]`
            ) as HTMLElement;

            if (columnCell) {
              // Find the scrollable container
              const scrollContainer =
                (columnCell.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
                (columnCell.closest('.MuiDataGrid-main') as HTMLElement);

              if (scrollContainer) {
                const containerRect = scrollContainer.getBoundingClientRect();
                const elementRect = columnCell.getBoundingClientRect();

                // Calculate scroll position to bring column into view
                const scrollLeft =
                  scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100; // Offset by 100px from left

                scrollContainer.scrollTo({
                  left: Math.max(0, scrollLeft),
                  behavior: 'smooth',
                });
              }
            }
            return;
          }

          // Find the scrollable container (try virtualScroller first, then main)
          const scrollContainer =
            (columnHeader.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
            (columnHeader.closest('.MuiDataGrid-main') as HTMLElement);

          if (scrollContainer) {
            const containerRect = scrollContainer.getBoundingClientRect();
            const elementRect = columnHeader.getBoundingClientRect();

            // Calculate scroll position to bring column into view (offset by 100px from left edge)
            const scrollLeft =
              scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100;

            scrollContainer.scrollTo({
              left: Math.max(0, scrollLeft),
              behavior: 'smooth',
            });
          }
        } catch (error) {
          console.error('Error scrolling to column:', error);
        }
      }, 150); // Increased timeout to ensure DOM is fully updated
    }
  }, [colocationLastAddedColumnField, apiRef, selectedTemplateTab]);

  return (
    <>
      <CustomDrawer
        isOpen={isOpen}
        onClose={onClose}
        hideHeader
        fullWidthDrawer
        contentPadding={0}
        headerContent={
          <Box sx={{ width: '100%' }}>
            <Tabs
              value={selectedTemplateTab}
              onChange={handleTemplateTabChange}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                minHeight: 48,
                borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
                px: 2.5,
                pt: 2,
              }}
            >
              {TEMPLATE_DRAWER_TABS.map((tab) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  label={tab.label}
                  sx={{
                    textTransform: 'none',
                    alignItems: 'flex-start',
                    fontWeight: 600,
                    minHeight: 48,
                  }}
                />
              ))}
            </Tabs>
          </Box>
        }
        actionButton={
          <>
            <Stack
              direction="row"
              gap={2}
              sx={{ marginTop: -2 }}
            >
              <Button
                variant="contained"
                size="small"
                startIcon={<FontAwesomeIcon icon={faDownload} />}
                onClick={handleDownloadAll}
                sx={{
                  backgroundColor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                  },
                }}
              >
                Download All
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={onClose}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                }}
              >
                Close
              </Button>
            </Stack>
          </>
        }
        content={
          <Box
            sx={{
              height: 'calc(100dvh - 76px)',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {selectedTemplateTab === 'antennas' && (
              <StyledDataGrid
                apiRef={apiRef}
                rows={rowsWithCustomFields}
                columns={allColumns}
                density={density}
                className="editableDrawerTables"
                onDensityChange={onDensityChange}
                sx={(theme: Theme) => ({
                  ...dataGridStylesListView,
                  '& .MuiDataGrid-columnHeaderTitleContainerContent': {
                    width: '100%',
                  },
                  /* height: '100%',
                width: '100%',
                flex: 1,
                '& .template-cell-edited': {
                  backgroundColor: '#e8f5e9 !important',
                },
                '& .MuiDataGrid-cell--pinnedLeft': {
                  backgroundColor:
                    theme.palette.mode === 'dark' ? 'neutral.900' : '#fff !important',
                  outline: 'transparent',
                },                
                '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedLeft': {
                  backgroundColor: theme.palette.mode === 'dark' ? '#0b0f19' : '#f3f4f6',
                  outline: 'transparent',
                },
                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor:
                    theme.palette.mode === 'dark' ? 'neutral.900' : '#fff !important',
                  outline: 'transparent',
                },
                '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? '#0b0f19' : '#f3f4f6',
                  outline: 'transparent',
                },
                '& .MuiDataGrid-row:hover': {
                  '& .MuiDataGrid-cell--pinnedLeft': {
                    backgroundColor:
                      theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
                  },
                  '& .MuiDataGrid-cell--pinnedRight': {
                    backgroundColor:
                      theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
                  },
                },
                // Keep header menu hover effect
                '& .MuiDataGrid-columnHeader': {
                  '&:hover .header-menu-button': {
                    opacity: '1 !important',
                  },
                }, */
                })}
                pagination
                paginationModel={{
                  page: 0,
                  pageSize: 100,
                }}
                pageSizeOptions={[25, 50, 100]}
                hideFooterRowCount={false}
                hideFooterSelectedRowCount
                disableVirtualization={false}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  pinnedColumns: {
                    left: ['id'],
                  },
                }}
                slots={templateDataGridSlots}
                slotProps={templateDataGridSlotProps}
                onCellEditStop={handleTemplateCellEditStop}
                getCellClassName={(params: any) =>
                  editedTemplateCells.has(`${params.id}-${params.field}`)
                    ? 'template-cell-edited'
                    : ''
                }
              />
            )}
            {selectedTemplateTab === 'colocation' && (
              <StyledDataGrid
                apiRef={apiRef}
                rows={colocationRowsWithCustomFields}
                columns={colocationAllColumns}
                density={density}
                className="editableDrawerTables"
                onDensityChange={onDensityChange}
                sx={(theme: Theme) => ({
                  ...dataGridStylesListView,
                  '& .MuiDataGrid-columnHeaderTitleContainerContent': {
                    width: '100%',
                  },
                })}
                pagination
                paginationModel={{
                  page: 0,
                  pageSize: 100,
                }}
                pageSizeOptions={[25, 50, 100]}
                hideFooterRowCount={false}
                hideFooterSelectedRowCount
                disableVirtualization={false}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  pinnedColumns: {
                    left: ['id'],
                  },
                }}
                slots={templateDataGridSlots}
                slotProps={templateDataGridSlotProps}
                onCellEditStop={handleTemplateCellEditStop}
                getCellClassName={(params: any) =>
                  editedTemplateCells.has(`${params.id}-${params.field}`)
                    ? 'template-cell-edited'
                    : ''
                }
              />
            )}
            {selectedTemplateTab === 'tower' && (
              <StyledDataGrid
                apiRef={apiRef}
                rows={towerRowsWithCustomFields}
                columns={towerAllColumns}
                density={density}
                className="editableDrawerTables"
                onDensityChange={onDensityChange}
                sx={(theme: Theme) => ({
                  ...dataGridStylesListView,
                  '& .MuiDataGrid-columnHeaderTitleContainerContent': {
                    width: '100%',
                  },
                })}
                pagination
                paginationModel={{
                  page: 0,
                  pageSize: 100,
                }}
                pageSizeOptions={[25, 50, 100]}
                hideFooterRowCount={false}
                hideFooterSelectedRowCount
                disableVirtualization={false}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  pinnedColumns: {
                    left: ['id'],
                  },
                }}
                slots={templateDataGridSlots}
                slotProps={templateDataGridSlotProps}
                onCellEditStop={handleTemplateCellEditStop}
                getCellClassName={(params: any) =>
                  editedTemplateCells.has(`${params.id}-${params.field}`)
                    ? 'template-cell-edited'
                    : ''
                }
              />
            )}
          </Box>
        }
      />
      {selectedTemplateTab === 'colocation'
        ? colocationAddColumnMenu
        : selectedTemplateTab === 'tower'
          ? towerAddColumnMenu
          : addColumnMenu}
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
          horizontal: 'right',
        }}
        PaperProps={{
          sx: { minWidth: 300, maxWidth: 400 },
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <TextField
            size="small"
            fullWidth
            variant="filled"
            placeholder="Search types..."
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
                overflow: 'hidden',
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
