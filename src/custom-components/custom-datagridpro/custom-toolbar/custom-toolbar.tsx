/**
 * Module: CustomComponents/CustomDataGridPro/CustomToolbar
 *
 * Composable toolbar for MUI X DataGrid Premium grids across the platform.
 * Supports two distinct modes: a default toolbar with search/filter/export controls,
 * and a row-selection mode (activated via `RowSelectionModel`) that replaces standard
 * controls with bulk-action buttons (delete, download, status change, custom menus).
 *
 * Also doubles as a drawer-view header when `drawerViewTitle` is provided,
 * rendering title/subtitle instead of create buttons.
 *
 * Wrapped in React.memo — all callbacks and style objects are memoized to prevent
 * unnecessary re-renders in large data grids.
 */
import React, { ElementRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Stack, styled } from '@mui/system';
import {
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  GridToolbarProps,
  GridExceljsProcessInput,
  GridPrintExportOptions,
} from '@mui/x-data-grid-premium';
import {
  Button,
  Grid,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  SvgIcon,
  Typography,
  Switch,
  FormGroup,
  Skeleton,
  FormControlLabel,
  Tooltip,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faTableColumns,
  faTrash,
  faBars,
  faUser,
  faArrowDownToLine,
  faArrowRotateRight,
  faCircleMinus,
  faFileArrowDown,
  faFileArrowUp,
  faAngleDown,
  faTimes,
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass, faBarsFilter, faPlus } from '@fortawesome/pro-regular-svg-icons';
import { faCaretRight } from '@fortawesome/pro-solid-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import CustomMenuButton, { CustomMenuButtonProps } from '@/custom-components/custom-menu-button/custom-menu-button';
import CustomGroupButton, { CustomGroupButtonProps } from '@/custom-components/custom-group-button/custom-group-button';
import CustomChecklistButton, { CustomChecklistButtonProps } from '@/custom-components/custom-checklist-button/custom-checklist-button';
import { useTheme } from '@mui/material/styles';
import Badge from '@mui/material/Badge'; // Importing Badge from Material-UI
import useMediaQuery from '@mui/material/useMediaQuery';
import CloseIcon from '@mui/icons-material/Close';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import {
  EXECUTIVE_TOOLBAR_SEARCH_WIDTH,
  getExecutiveDataGridToolbarMenuSlotProps,
  getExecutiveHeaderSearchFieldSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';

const COMPACT_TOOLBAR_FONT_SIZE = '0.6875rem';

//import PropTypes from 'prop-types';

// ============= STATIC STYLES (outside component for referential stability) =============
const ICON_BUTTON_SX = { width: '34px' } as const;

const MENU_ITEM_TEXT_SX = {
  fontWeight: 500,
  fontSize: { xs: 14, lg: 16 },
} as const;

const TOOLBAR_CONTAINER_BASE_SX = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderTopLeftRadius: '20px',
  borderTopRightRadius: '20px',
  p: 0,
  pb: 0,
  gap: 0,
} as const;

const BUTTON_START_ICON_SX = {
  '& .MuiButton-startIcon': {
    '& .svg-inline--fa': {
      fontSize: '18px !important',
    },
  },
} as const;

// Icon-only toolbar buttons — hide MUI label text, show startIcon only
const ICON_ONLY_TOOLBAR_BUTTON_SX = {
  fontSize: 0,
  lineHeight: 0,
  maxWidth: 40,
  minWidth: 40,
  px: 1,
  '& .MuiButton-startIcon': {
    margin: 0,
  },
} as const;

const EXPORT_BUTTON_SX = {
  ...ICON_ONLY_TOOLBAR_BUTTON_SX,
} as const;

const DENSITY_BUTTON_SX = {
  ...ICON_ONLY_TOOLBAR_BUTTON_SX,
} as const;

const FILTER_BUTTON_SX = { fontSize: '14px', fontWeight: 500 } as const;

const COLUMNS_BUTTON_SX = { fontSize: '14px' } as const;

const COMPACT_TOOLBAR_BUTTON_SX = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: `${COMPACT_TOOLBAR_FONT_SIZE} !important`,
  fontWeight: '600 !important',
  lineHeight: '1.25 !important',
  height: 'auto !important',
  minHeight: '32px !important',
  padding: '6px 12px !important',
} as const;

/** Item descriptor for dynamic ellipsis/action dropdown menus */
interface MenuItemInfo {
  text?: string;
  onClick: () => void;
}

/**
 * Props for the CustomToolbar component.
 * Organized into logical groups: primary actions, search, filters,
 * row-selection actions, grid controls (columns/density/export),
 * and drawer-view overrides.
 */
export interface CustomToolbarProps extends GridToolbarProps {
  loadingState?: boolean;
  showApproveButton?: boolean; // The first toolbar button
  approveButtonText?: string; // Button Text for the First toolbar button
  approveButtonColor?: 'info' | 'warning' | 'primary' | 'inherit' | 'error' | 'secondary' | 'success'; // Button color
  onApproveButtonClick?: () => void; // Button onCLick function
  showRejectButton?: boolean; // The first toolbar button
  rejectButtonText?: string; // Button Text for the First toolbar button
  rejectButtonColor?: 'info' | 'warning' | 'primary' | 'inherit' | 'error' | 'secondary' | 'success'; // Button color
  onRejectButtonClick?: () => void; // Button onCLick function
  showCreateButton?: boolean; // The first toolbar button
  buttonText?: string; // Button Text for the First toolbar button
  singleButtonIcon?: IconProp; // Button Icon
  onCreateButtonClick?: () => void; // Button onCLick function
  createButtonDisabled?: boolean; // Disable the create button
  createButtonTooltip?: string; // Tooltip text for disabled create button
  showCustomMenuButton?: boolean; // The First Custom menu button that can be used instead of showCreateButton
  customMenuButtonProps?: CustomMenuButtonProps; // Props from the CustomMenuButton component for the above Menu Button
  showCustomGroupButton?: boolean; // The First Custom group button that can be used instead of showCreateButton
  customGroupButtonProps?: CustomGroupButtonProps; // Props from the CustomGroupButton component for the above Menu Button
  showInviteButton?: boolean;
  inviteButtonText?: string; // Button Text for the First toolbar button
  inviteButtonIcon?: IconProp; // Button Icon
  onInviteButtonClick?: () => void;
  showSearchBar?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  /** When true (default), DataGrid filters on every keystroke; when false, only on Enter. */
  enableRealTimeFiltering?: boolean;
  /** Called with the search string on Enter (or each keystroke if enableRealTimeFiltering). */
  onSearchSubmit?: (searchValue: string) => void;
  /** Renders inline between the search field and filter/columns controls. */
  toolbarSlotAfterSearch?: React.ReactElement<any> | React.ReactNode;
  toolbarSwitchView?: React.ReactElement<any> | React.ReactNode;
  // ==========================================================================================-- Event Module
  showRefreshButton?: boolean;
  refreshButtonText?: string;
  refreshButtonIcon?: IconProp;
  onRefreshButtonClick?: () => void;
  // ==========================================================================================-- Event Module
  showFilterButton?: boolean;
  showBulkUpdate?: boolean;
  onBulkUpdateClick?: () => void;
  showBatchUpdate?: boolean;
  onBatchUpdateClick?: () => void;
  showCustomChecklistButton?: boolean;
  customChecklistButtonProps?: CustomChecklistButtonProps;
  showCustomChecklistButton2?: boolean;
  customChecklistButtonProps2?: CustomChecklistButtonProps;
  showCustomMenuButton2?: boolean;
  showCustomMenuAutoComplete?: boolean;
  customMenuButtonProps2?: CustomMenuButtonProps; // Props from the CustomMenuButton component for the above Menu Button
  customMenuButtonPropsAutoComplete?: any;
  showCustomIconButtons?: boolean;
  customIconButtons?: React.ReactElement<any> | React.ReactNode;
  showEllipsisButtonNoCheck?: boolean; // Generic Ellipsis icon button used to create menu while calling the props using menuItems
  menuItemsNoCheck?: MenuItemInfo[]; // This MenuItems is used to add menu items on the showEllipsisButton
  // ==========================================================================================-- RowSelectionModel
  /** When true, switches toolbar from standard mode to bulk-action mode. */
  RowSelectionModel?: boolean;
  onAllRowSelection?: boolean; // A value that enables on all item select
  allRowSelectionText?: string | React.ReactNode;
  allRowSelectionButtonText?: string;
  allRowSelectionButtonVarint?: 'text' | 'contained' | 'outlined';
  allRowSelectionButtonClick?: () => void; // Function for onClick Delete Icon Button
  showCustomMenuButtonOnClick?: boolean; // Appears Next to Create Button on Row Selection
  showActionMenuButtonOnClick?: boolean; // Appears Next to Filter Button on Row Selection
  onClickCustomMenuButtonProps?: CustomMenuButtonProps; // Props from the CustomMenuButton component for the above Menu Button
  onClickActionMenuButtonProps?: CustomMenuButtonProps; // Props from the CustomMenuButton component for the above Menu Button
  showTrashButton?: boolean; // Delete Icon Button on row selection
  showCustomButtonOnRowCheck?: boolean;
  buttonOnRowCheck?: React.ReactElement<any> | React.ReactNode;
  showButtonOnSelect?: boolean; // Custom Icon Button on row selection
  showButtonOnSelect1?: boolean; // Custom Icon Button on row selection
  customButtonIcon?: IconProp;
  customButtonIcon1?: IconProp;
  customButtonText?: string;
  customButtonText1?: string;
  onSelectShowExcludeButton?: boolean; // Exclude Icon Button on row selection
  onTrashButtonClick?: () => void; // Function for onClick Delete Icon Button
  onCustomButtonClick?: () => void; // Function for onClick Custom Icon Button
  onCustomButtonClick1?: () => void; // Function for onClick Custom Icon Button
  onExcludeButtonClick?: () => void; // Function for onClick Exclude Icon Button
  showDownloadButton?: boolean; // Download Icon Button on row selection
  onDownloadButtonClick?: () => void; // Function for onClick Download Icon Button
  showEllipsisButton?: boolean; // Generic Ellipsis icon button used to create menu while calling the props using menuItems
  menuItems?: MenuItemInfo[]; // This MenuItems is used to add menu items on the showEllipsisButton
  onEllipsisButtonClick?: (event: React.MouseEvent<HTMLButtonElement>) => void; // Function for onClick Ellipsis Button
  showEllipsisMenuButton?: boolean; // Hard coded Ellipsis icon button with multi level menu
  menuButton1?: () => void;
  menuButton2?: () => void;
  menuButton3?: () => void;
  menuButton4?: () => void;
  menuButton5?: () => void;
  menuButton6?: () => void;
  menuButton7?: () => void;
  menuButton8?: () => void;
  menuButton9?: () => void;
  showRowCount?: boolean;
  countButtonText?: string;
  onCountButtonClick?: () => void;
  showClearAll?: boolean;
  onCLearAllButtonClick?: () => void;
  onSelectSingleButtonText?: string; // On Select checkbox Button Text, Shows only if Text is not empty
  onSelectSingleButtonIcon?: IconProp; // On Select checkbox Button Icon
  onSelectSingleButtonVariant?: 'text' | 'contained' | 'outlined'; // On Select checkbox Button variant
  onSelectSingleButtonColor?: 'info' | 'warning' | 'primary' | 'inherit' | 'error' | 'secondary' | 'success'; // On Select checkbox Button Color
  onSelectSingleButtonClick?: () => void; // On Select checkbox Button onCLick function
  // ==========================================================================================-- RowSelectionModel
  showColumnsButton?: boolean;
  onColumnsButtonClick?: () => void;
  customColumnsButton?: React.ReactNode;
  showDensitySelector?: boolean;
  onDensitySelectorClick?: () => void;
  showExportButton?: boolean;
  onExportButtonClick?: React.MouseEventHandler<HTMLButtonElement>;
  printOptions?: GridPrintExportOptions;
  csvOptions?: {
    fileName?: string;
    delimiter?: string;
    utf8WithBom?: boolean;
  };
  exportMenuItems?: Array<{
    label: string;
    icon?: IconProp;
    onClick: () => void;
  }>;
  // ==========================================================================================-- Drawer Toolbar Ad-ons
  drawerViewTitle?: string;
  drawerViewSubTitle?: string;
  drawerViewToolbarColor?: string;
  drawerViewToolbarPadding?: boolean;
  DrawerViewActionButtonProps?: React.ReactElement<any>;
  showAutoSaveButton?: boolean;
  /** Ref callback — parent uses this to programmatically open the filter panel. */
  setFilterButtonEl?: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  /** Disambiguates filter vs columns when both share the DataGrid panel slot. */
  setFilterActive?: React.Dispatch<React.SetStateAction<boolean>>;
  /** Ref callback — parent uses this to programmatically open the columns panel. */
  setColumnsButtonEl?: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  excelOptions?: {
    // exceljsPreProcess: (input: GridExceljsProcessInput) => void;
    // exceljsPostProcess: (input: GridExceljsProcessInput) => void;
  };
  onToggleSelectAll?: () => void;
  isToggleSelectAll?: boolean;
  shouldShowSelectAllButton?: boolean;
  allSelectionButtonText?: string;
  showExpandAndCollapseActionButton?: boolean;
  onCustomFilterButtonClick?: () => void;
  showCustomFilterButton?: boolean;
  appliedFilterCount?: number;
  resetFilters?: () => void;
  compactTypography?: boolean;
  // =========================boolean=================================================================-- Drawer Toolbar Ad-ons
}

/**
 * Renders a responsive toolbar above MUI X DataGrid Premium grids.
 * When `RowSelectionModel` is true the toolbar switches from standard
 * search/filter/export controls to bulk-action controls (delete, download,
 * status transitions, custom menus). All buttons show Skeleton placeholders
 * while `loadingState` is true.
 */
const CustomToolbarComponent: React.FC<CustomToolbarProps> = ({
  loadingState = true,
  showApproveButton = false, // The first toolbar button
  approveButtonText, // Button Text for the First toolbar button
  approveButtonColor = 'success', // Button Icon
  onApproveButtonClick, // Button onCLick function
  showRejectButton = false, // The first toolbar button
  rejectButtonText, // Button Text for the First toolbar button
  rejectButtonColor = 'error', // Button Icon
  onRejectButtonClick, // Button onCLick function
  showCreateButton = false, // The first toolbar button
  buttonText, // Button Text for the First toolbar button
  singleButtonIcon = faPlus, // Button Icon
  onCreateButtonClick, // Button onCLick function
  createButtonDisabled = false, // Disable the create button
  createButtonTooltip, // Tooltip text for disabled create button
  showCustomMenuButton = false, // The First Custom menu button that can be used instead of showCreateButton
  customMenuButtonProps, // Props from the CustomMenuButton component for the above Menu Button
  showCustomGroupButton = false, // The First Custom menu button that can be used instead of showCreateButton
  customGroupButtonProps, // Props from the CustomMenuButton component for the above Menu Button
  showInviteButton = false, // The first toolbar button
  inviteButtonText, // Button Text for the First toolbar button
  inviteButtonIcon = faUser, // Button Icon
  onInviteButtonClick,
  showSearchBar = true,
  searchPlaceholder = 'Search',
  searchValue: controlledSearchValue,
  enableRealTimeFiltering = true,
  onSearchSubmit,
  toolbarSlotAfterSearch,
  toolbarSwitchView,
  // ==========================================================================================-- Event Module
  showRefreshButton = false,
  refreshButtonText,
  refreshButtonIcon = faArrowRotateRight,
  onRefreshButtonClick,
  // ==========================================================================================-- Event Module
  showFilterButton = true,
  showBulkUpdate = false,
  onBulkUpdateClick,
  showBatchUpdate = false,
  onBatchUpdateClick,
  showCustomChecklistButton = false,
  customChecklistButtonProps,
  showCustomChecklistButton2 = false,
  customChecklistButtonProps2,
  showCustomMenuAutoComplete = false,
  customMenuButtonPropsAutoComplete,
  showCustomMenuButton2 = false,
  customMenuButtonProps2, // Props from the CustomMenuButton component for the above Menu Button
  showCustomIconButtons = false,
  customIconButtons,
  showEllipsisButtonNoCheck = false, // Generic Ellipsis icon button used to create menu while calling the props using menuItems
  menuItemsNoCheck = [], // This MenuItems is used to add menu items on the showEllipsisButton
  // ==========================================================================================-- RowSelectionModel
  RowSelectionModel = false, // A value that enables the following features in the toolbar
  onAllRowSelection = false, // A value that enables on all item select
  allRowSelectionText = 'Select All Rows?',
  allRowSelectionButtonText = 'Undo Selection',
  allRowSelectionButtonVarint = 'text',
  allRowSelectionButtonClick,
  showCustomMenuButtonOnClick = false, // Appears Next to Filter Button on Row Selection
  onClickCustomMenuButtonProps, // Props from the CustomMenuButton component for the above Menu Button
  showActionMenuButtonOnClick = false, // Appears Next to Create Button on Row Selection
  onClickActionMenuButtonProps, // Props from the CustomMenuButton component for the above Menu Button
  showTrashButton = true, // Delete Icon Button on row selection
  showCustomButtonOnRowCheck = false,
  buttonOnRowCheck,
  showButtonOnSelect = false, // Delete Icon Button on row selection
  showButtonOnSelect1 = false, // Delete Icon Button on row selection
  onSelectShowExcludeButton = false, // Exclude Icon Button on row selection
  onTrashButtonClick, // Function for onClick Delete Icon Button
  onCustomButtonClick, // Function for onClick Custom Icon Button
  onCustomButtonClick1, // Function for onClick Custom Icon Button
  customButtonIcon = faArrowRotateRight,
  customButtonIcon1 = faArrowRotateRight,
  customButtonText = 'tooltip',
  customButtonText1 = 'tooltip',
  onExcludeButtonClick, // Function for onClick Exclude Icon Button
  showDownloadButton = false, // Download Icon Button on row selection
  onDownloadButtonClick, // Function for onClick Download Icon Button
  showEllipsisButton = true, // Generic Ellipsis icon button used to create menu while calling the props using menuItems
  menuItems = [], // This MenuItems is used to add menu items on the showEllipsisButton
  onEllipsisButtonClick, // Function for onClick Ellipsis Button
  showEllipsisMenuButton = true, // Hard coded Ellipsis icon button with multi level menu
  menuButton1,
  menuButton2,
  menuButton3,
  menuButton4,
  menuButton5,
  menuButton6,
  menuButton7,
  menuButton8,
  menuButton9,
  showRowCount = false,
  countButtonText = '',
  showClearAll = false,
  onCountButtonClick,
  onCLearAllButtonClick,
  onSelectSingleButtonText = '', // On Select checkbox Button Text, Shows only if Text is not empty
  onSelectSingleButtonIcon, // On Select checkbox Button Icon
  onSelectSingleButtonVariant = 'text', // On Select checkbox Button variant
  onSelectSingleButtonColor = 'inherit', // On Select checkbox Button Color
  onSelectSingleButtonClick, // On Select checkbox Button onCLick function
  // ==========================================================================================-- RowSelectionModel
  showColumnsButton = true,
  onColumnsButtonClick,
  customColumnsButton,
  showDensitySelector = true,
  onDensitySelectorClick,
  showExportButton = true,
  onExportButtonClick,
  printOptions,
  csvOptions,
  exportMenuItems = [],
  // ==========================================================================================-- Drawer Toolbar Ad-ons
  drawerViewTitle,
  drawerViewSubTitle,
  drawerViewToolbarColor,
  DrawerViewActionButtonProps,
  showAutoSaveButton = false,
  drawerViewToolbarPadding = false,
  setColumnsButtonEl,
  setFilterButtonEl,
  setFilterActive,
  excelOptions,
  onToggleSelectAll,
  isToggleSelectAll,
  shouldShowSelectAllButton = false,
  allSelectionButtonText = 'Undo Selection',
  showExpandAndCollapseActionButton = false,
  onCustomFilterButtonClick, // Custom button click handler
  showCustomFilterButton = false,
  appliedFilterCount = 0, // Default to 0 if not passed
  resetFilters,
  compactTypography = true,
  // ==========================================================================================-- Drawer Toolbar Ad-ons
}) => {
  // ── State & Refs ──────────────────────────────────────────
  // Each menu gets its own anchor ref + open state to prevent cross-menu collisions
  const anchorExpandAction = useRef<HTMLButtonElement>(null);
  const anchorEllipsisNoCheck = useRef<HTMLButtonElement>(null);
  const anchorEllipsisSelect = useRef<HTMLButtonElement>(null);
  const anchorEllipsisMenu = useRef<HTMLButtonElement>(null);
  const [openExpandAction, setOpenExpandAction] = useState(false);
  const [openEllipsisNoCheck, setOpenEllipsisNoCheck] = useState(false);
  const [openEllipsisSelect, setOpenEllipsisSelect] = useState(false);
  const [openEllipsisMenu, setOpenEllipsisMenu] = useState(false);
  const [openNestedOptions, setOpenNestedOptions] = React.useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchValue, setSearchValue] = useState<string>('');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down(1025));
  const isCompact = useMediaQuery(theme.breakpoints.down('lg'));
  const filterButtonSx = compactTypography ? COMPACT_TOOLBAR_BUTTON_SX : FILTER_BUTTON_SX;
  const columnsButtonSx = compactTypography ? COMPACT_TOOLBAR_BUTTON_SX : COLUMNS_BUTTON_SX;
  const iconOnlyToolbarButtonSx = compactTypography ? ICON_ONLY_TOOLBAR_BUTTON_SX : DENSITY_BUTTON_SX;
  const toolbarMenuSlotProps = useMemo(() => getExecutiveDataGridToolbarMenuSlotProps(), []);
  const menuItemTextSx = useMemo(
    () =>
      compactTypography
        ? {
            fontFamily: DIH_FONT_FAMILY,
            fontSize: COMPACT_TOOLBAR_FONT_SIZE,
            fontWeight: 500,
            lineHeight: 1.25,
          }
        : MENU_ITEM_TEXT_SX,
    [compactTypography]
  );
  // SSR-safe localStorage access
  const [isFeatureEnabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('openDrawer') === 'true';
  });

  // Sync internal state with controlled value
  useEffect(() => {
    if (controlledSearchValue !== undefined) {
      setSearchValue(controlledSearchValue);
    }
  }, [controlledSearchValue]);

  // ── Event Handlers ────────────────────────────────────────
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
    setOpenNestedOptions(false);
  };

  const handleNestedClose = () => {
    setOpenNestedOptions(false);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    // Custom search handlers filter outside DataGrid quick filter — fire on each keystroke when enabled.
    if (onSearchSubmit && enableRealTimeFiltering) {
      onSearchSubmit(value);
    }
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (onSearchSubmit) {
        // Read directly from the DOM element — React state may lag behind on rapid typing
        const currentValue = (event.currentTarget as HTMLInputElement).value || searchValue;
        onSearchSubmit(currentValue);
      }
    }
  };

  const handleClearSearch = () => {
    setSearchValue('');
    if (onSearchSubmit) {
      onSearchSubmit(''); // Trigger search with empty value to clear results
    }
  };

  // ============= MEMOIZED CALLBACKS =============

  // Filter and columns panels share the same panel slot in DataGrid —
  // setFilterActive disambiguates which panel content to show
  const handleFilterButtonClick = useCallback(() => {
    setFilterActive?.(true);
  }, [setFilterActive]);

  const handleColumnsButtonClick = useCallback(() => {
    setFilterActive?.(false);
  }, [setFilterActive]);

  const handleOpenNestedOptions = useCallback(() => {
    setOpenNestedOptions(true);
  }, []);

  // If a custom handler is provided, delegate entirely; otherwise fall back
  // to the built-in options menu toggle
  const handleEllipsisClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (onEllipsisButtonClick) {
        onEllipsisButtonClick(event);
      } else {
        setOpenEllipsisSelect(x => !x);
      }
    },
    [onEllipsisButtonClick]
  );

  // Factory that wraps each menu item's onClick to also close the owning menu,
  // avoiding inline arrow functions in the render loop
  const createMenuItemHandler = useCallback((itemOnClick: () => void, setOpen: React.Dispatch<React.SetStateAction<boolean>>) => {
    return () => {
      itemOnClick();
      setOpen(false);
    };
  }, []);

  // ============= MEMOIZED STYLES =============
  const toolbarContainerSx = useMemo(
    () => ({
      ...TOOLBAR_CONTAINER_BASE_SX,
      height: 'auto',
      minHeight: 48,
      backgroundColor: drawerViewToolbarColor,
      borderBottom: `1px solid ${theme.palette.divider}`,
    }),
    [drawerViewToolbarColor, theme.palette.divider]
  );

  const executiveHeaderSearchFieldSx = useMemo(() => (compactTypography ? getExecutiveHeaderSearchFieldSx(theme) : {}), [compactTypography, theme]);

  const allRowSelectionSx = useMemo(
    () => ({
      backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'primary.lightest',
      padding: 2,
      width: '100%',
    }),
    [theme.palette.mode]
  );

  const iconButtonDarkModeSx = useMemo(
    () => ({
      color: theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
    }),
    [theme.palette.mode]
  );

  const ellipsisIconButtonSx = useMemo(
    () => ({
      ...ICON_BUTTON_SX,
      color: theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
    }),
    [theme.palette.mode]
  );

  const exportIconButtonSx = useMemo(
    () => ({
      ...EXPORT_BUTTON_SX,
      color: theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
    }),
    [theme.palette.mode]
  );

  // ── Render ────────────────────────────────────────────────
  return (
    <GridToolbarContainer sx={toolbarContainerSx}>
      <Grid container spacing={0} alignItems={'center'} padding={drawerViewToolbarPadding || compactTypography ? 0 : 1} direction='row' sx={{ width: '100%' }}>
        {/* ── Left panel: primary actions, search, filters, row-selection actions ── */}
        <Grid item xs={isTablet ? 12 : 9} sx={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Stack
            alignItems='center'
            direction='row'
            flexWrap='wrap'
            justifyContent='flex-start'
            sx={{ width: '100%' }}
            spacing={isTablet ? 0 : 1}
            gap={isTablet ? (isMobile ? 0.75 : 1.5) : 0}
          >
            {/* Approvals buttons */}

            {showApproveButton && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                ) : (
                  <Button sx={BUTTON_START_ICON_SX} disabled={!RowSelectionModel} variant='contained' color={approveButtonColor} onClick={onApproveButtonClick}>
                    {approveButtonText}
                  </Button>
                )}
              </>
            )}

            {showRejectButton && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                ) : (
                  <Button sx={BUTTON_START_ICON_SX} disabled={!RowSelectionModel} variant='contained' color={rejectButtonColor} onClick={onRejectButtonClick}>
                    {rejectButtonText}
                  </Button>
                )}
              </>
            )}

            {/* End of approval buttons */}

            {showCreateButton && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                ) : (
                  <Tooltip title={createButtonDisabled && createButtonTooltip ? createButtonTooltip : ''}>
                    {/* MUI Tooltip requires a non-disabled wrapper to receive pointer events */}
                    <span>
                      <Button
                        sx={{
                          ...BUTTON_START_ICON_SX,
                          ...(compactTypography
                            ? {
                                ...COMPACT_TOOLBAR_BUTTON_SX,
                                borderRadius: '8px !important',
                                minHeight: '36px !important',
                                px: '14px !important',
                              }
                            : {}),
                        }}
                        variant='contained'
                        startIcon={<FontAwesomeIcon icon={singleButtonIcon} />}
                        onClick={onCreateButtonClick}
                        disabled={createButtonDisabled}
                      >
                        {buttonText}
                      </Button>
                    </span>
                  </Tooltip>
                )}
              </>
            )}
            {showRefreshButton && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                ) : (
                  <Button variant='outlined' startIcon={<FontAwesomeIcon icon={refreshButtonIcon} />} onClick={onRefreshButtonClick}>
                    {refreshButtonText}
                  </Button>
                )}
              </>
            )}
            {drawerViewTitle && !showCreateButton && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                ) : (
                  <Box>
                    {drawerViewSubTitle && (
                      <Typography variant='body1' color='text.secondary'>
                        {drawerViewSubTitle}
                      </Typography>
                    )}
                    <Typography variant='subtitle1' color='text.primary'>
                      {drawerViewTitle}
                    </Typography>
                  </Box>
                )}
              </>
            )}
            {/* {showCustomMenuButton && customMenuButtonProps && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <CustomMenuButton {...customMenuButtonProps} />
                )}
              </>
            )} */}
            {showCustomGroupButton && customGroupButtonProps && (
              <>{loadingState ? <Skeleton animation='wave' variant='rounded' width={108} height={40} /> : <CustomGroupButton {...customGroupButtonProps} />}</>
            )}
            {showCustomMenuButton && customMenuButtonProps && (
              <>{loadingState ? <Skeleton animation='wave' variant='rounded' width={108} height={40} /> : <CustomMenuButton {...customMenuButtonProps} />}</>
            )}
            {showInviteButton && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                ) : (
                  <Button variant='outlined' startIcon={<FontAwesomeIcon icon={inviteButtonIcon} />} onClick={onInviteButtonClick}>
                    {inviteButtonText}
                  </Button>
                )}
              </>
            )}
            {showActionMenuButtonOnClick && onClickActionMenuButtonProps && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                ) : (
                  <CustomMenuButton {...onClickActionMenuButtonProps} />
                )}
              </>
            )}
            {/* When onSearchSubmit is provided, control the input locally and delegate
               filtering to the parent. Otherwise, uncontrolled quick filter lets DataGrid
               filter internally when enableRealTimeFiltering is on. */}
            {showSearchBar && (
              <Box
                component='form'
                className={compactTypography ? 'executive-toolbar-search-form' : undefined}
                sx={{
                  borderRadius: '8px',
                  flex: isTablet ? 1 : compactTypography ? '0 0 auto' : 0,
                  flexShrink: compactTypography ? 0 : undefined,
                  minWidth: compactTypography ? (isTablet ? 0 : EXECUTIVE_TOOLBAR_SEARCH_WIDTH) : isMobile ? 0 : 'auto',
                  width: compactTypography && !isTablet ? EXECUTIVE_TOOLBAR_SEARCH_WIDTH : undefined,
                }}
              >
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={EXECUTIVE_TOOLBAR_SEARCH_WIDTH} height={compactTypography ? 36 : 40} />
                ) : (
                  <GridToolbarQuickFilter
                    placeholder={searchPlaceholder}
                    variant='outlined'
                    size='small'
                    value={onSearchSubmit || !enableRealTimeFiltering ? searchValue : undefined}
                    onChange={onSearchSubmit || !enableRealTimeFiltering ? handleSearchChange : undefined}
                    onKeyDown={handleSearchKeyDown}
                    sx={{
                      width: '100%',
                      minWidth: compactTypography && !isTablet ? EXECUTIVE_TOOLBAR_SEARCH_WIDTH : undefined,
                      maxWidth: isTablet ? '100%' : compactTypography ? EXECUTIVE_TOOLBAR_SEARCH_WIDTH : '300px',
                      flexShrink: 0,
                      ...executiveHeaderSearchFieldSx,
                      '& .MuiInputBase-input': {
                        py: compactTypography ? 0.75 : 1.375,
                        minWidth: isMobile ? 0 : '210px',
                      },
                      '&.MuiFormControl-root': {
                        pb: 0,
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start' sx={{ color: compactTypography ? 'text.secondary' : 'neutral.500' }}>
                          <FontAwesomeIcon icon={faMagnifyingGlass} style={compactTypography ? { fontSize: 12 } : undefined} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position='end' sx={{ ml: 0, width: 28, justifyContent: 'center' }}>
                          <IconButton
                            onClick={handleClearSearch}
                            edge='end'
                            size='small'
                            sx={{
                              padding: '4px',
                              // Use visibility instead of conditional rendering to prevent input width shift
                              visibility: searchValue ? 'visible' : 'hidden',
                              pointerEvents: searchValue ? 'auto' : 'none',
                              '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                              },
                            }}
                          >
                            <CloseIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              </Box>
            )}
            {toolbarSlotAfterSearch ? <Box sx={{ display: 'flex', alignItems: 'center' }}>{toolbarSlotAfterSearch}</Box> : null}
            <Stack alignItems='center' direction='row' gap={1} sx={{ ...(RowSelectionModel && { width: { xs: '100%', sm: 'auto' } }) }}>
              {showFilterButton && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={40} height={40} sx={{ display: { xs: 'block', sm: 'none' } }} />
                  ) : (
                    <IconButton
                      className='toolbar-filter-button'
                      onClick={handleFilterButtonClick}
                      sx={{
                        display: { xs: 'flex', sm: 'none' },
                        color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                      }}
                    >
                      <FontAwesomeIcon icon={faBarsFilter} fontSize='16px' />
                    </IconButton>
                  )}
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={108} height={40} sx={{ display: { xs: 'none', sm: 'block' } }} />
                  ) : (
                    <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
                      <GridToolbarFilterButton
                        ref={setFilterButtonEl}
                        slotProps={{
                          button: {
                            sx: filterButtonSx,
                            className: 'toolbar-filter-button',
                            startIcon: <FontAwesomeIcon icon={faBarsFilter} />,
                            onClick: handleFilterButtonClick,
                          },
                        }}
                      />
                    </Box>
                  )}
                </>
              )}
              {showCustomFilterButton && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={40} height={40} sx={{ display: { xs: 'block', sm: 'none' } }} />
                  ) : (
                    <Badge
                      color='primary'
                      badgeContent={appliedFilterCount > 0 ? appliedFilterCount : null}
                      sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
                    >
                      <IconButton
                        className='toolbar-filter-button'
                        onClick={onCustomFilterButtonClick}
                        sx={{
                          color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                        }}
                      >
                        <FontAwesomeIcon icon={faBarsFilter} fontSize='16px' />
                      </IconButton>
                    </Badge>
                  )}
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={108} height={40} sx={{ display: { xs: 'none', sm: 'block' } }} />
                  ) : (
                    <Button
                      sx={{
                        ...(compactTypography ? COMPACT_TOOLBAR_BUTTON_SX : { fontSize: '14px', fontWeight: 500 }),
                        marginLeft: 1,
                        display: { xs: 'none', sm: 'inline-flex' },
                      }}
                      color='inherit'
                      className='toolbar-filter-button'
                      startIcon={<FontAwesomeIcon icon={faBarsFilter} />}
                      onClick={onCustomFilterButtonClick}
                    >
                      <Badge
                        color='primary'
                        badgeContent={appliedFilterCount > 0 ? appliedFilterCount : null}
                        anchorOrigin={{
                          vertical: 'top',
                          horizontal: 'left',
                        }}
                      >
                        Filters
                      </Badge>
                      {appliedFilterCount > 0 && (
                        <FontAwesomeIcon
                          icon={faTimes}
                          style={{ marginLeft: '8px', cursor: 'pointer' }}
                          onClick={e => {
                            e.stopPropagation();
                            resetFilters?.();
                          }}
                        />
                      )}
                    </Button>
                  )}
                </>
              )}
              {shouldShowSelectAllButton && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                  ) : (
                    <Button onClick={onToggleSelectAll} variant='contained' color='primary'>
                      {allSelectionButtonText}
                      {/* {isToggleSelectAll ? 'Select All' : 'Unselect All'} */}
                    </Button>
                  )}
                </>
              )}
              {showExpandAndCollapseActionButton && (
                <>
                  {loadingState ? (
                    <Skeleton width={105} height={42} animation='wave' variant='rounded' />
                  ) : (
                    <Button
                      aria-controls='simple-menu'
                      aria-haspopup='true'
                      onClick={() => setOpenExpandAction(x => !x)}
                      variant='outlined'
                      sx={{ position: 'relative' }}
                      endIcon={
                        <SvgIcon sx={{ height: '15px', width: '15px' }}>
                          <FontAwesomeIcon icon={faAngleDown} />
                        </SvgIcon>
                      }
                      ref={anchorExpandAction}
                    >
                      Action
                    </Button>
                  )}
                  <Menu anchorEl={anchorExpandAction.current} open={openExpandAction} onClose={() => setOpenExpandAction(false)}>
                    {menuItems.map((item, index) => (
                      <MenuItem key={item.text ?? `expand-item-${index}`} onClick={createMenuItemHandler(item.onClick, setOpenExpandAction)}>
                        <Typography variant='body2' sx={menuItemTextSx}>
                          {item.text}
                        </Typography>
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
              {showBulkUpdate && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                  ) : (
                    <Button
                      sx={{}}
                      variant='text'
                      color='inherit'
                      // startIcon={<FontAwesomeIcon icon={singleButtonIcon} />}
                      onClick={onBulkUpdateClick}
                    >
                      Bulk Update
                    </Button>
                  )}
                </>
              )}
              {showBatchUpdate && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                  ) : (
                    <Button
                      sx={{}}
                      variant='text'
                      color='inherit'
                      // startIcon={<FontAwesomeIcon icon={singleButtonIcon} />}
                      onClick={onBatchUpdateClick}
                    >
                      Batch Update
                    </Button>
                  )}
                </>
              )}
              {showCustomChecklistButton && customChecklistButtonProps && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                  ) : (
                    <CustomChecklistButton {...customChecklistButtonProps} />
                  )}
                </>
              )}
              {showCustomChecklistButton2 && customChecklistButtonProps2 && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                  ) : (
                    <CustomChecklistButton {...customChecklistButtonProps2} />
                  )}
                </>
              )}
              {showCustomMenuButton2 && customMenuButtonProps2 && (
                <>{loadingState ? <Skeleton animation='wave' variant='rounded' width={108} height={40} /> : <CustomMenuButton {...customMenuButtonProps2} />}</>
              )}
              {showCustomMenuAutoComplete && customMenuButtonPropsAutoComplete && (
                <>
                  {loadingState ? <Skeleton animation='wave' variant='rounded' width={108} height={40} /> : customMenuButtonPropsAutoComplete.customComponent}
                </>
              )}
              {showEllipsisButtonNoCheck && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                  ) : (
                    <IconButton
                      aria-label='project-menu'
                      className='toolbar-icon-buttons'
                      sx={{
                        width: '34px',
                        color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                      }}
                      ref={anchorEllipsisNoCheck}
                      onClick={() => setOpenEllipsisNoCheck(x => !x)}
                    >
                      <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
                    </IconButton>
                  )}
                  <Menu anchorEl={anchorEllipsisNoCheck.current} open={openEllipsisNoCheck} onClose={() => setOpenEllipsisNoCheck(false)}>
                    {menuItemsNoCheck.map((item, index) => (
                      <MenuItem key={item.text ?? `nocheck-item-${index}`} onClick={createMenuItemHandler(item.onClick, setOpenEllipsisNoCheck)}>
                        <Typography variant='body2' sx={menuItemTextSx}>
                          {item.text}
                        </Typography>
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
              {showCustomIconButtons && (
                <>
                  <Stack alignItems='center'>{customIconButtons}</Stack>
                </>
              )}
              {/* Row-selection bulk actions — only visible when RowSelectionModel is true */}
              {RowSelectionModel && (
                <Box>
                  <Stack alignItems='center' direction='row' gap={0.5}>
                    {showCustomMenuButtonOnClick && onClickCustomMenuButtonProps && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                        ) : (
                          <CustomMenuButton {...onClickCustomMenuButtonProps} />
                        )}
                      </>
                    )}
                    {onSelectSingleButtonText != '' && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={108} height={40} />
                        ) : (
                          <Button
                            color={onSelectSingleButtonColor}
                            variant={onSelectSingleButtonVariant}
                            startIcon={onSelectSingleButtonIcon && <FontAwesomeIcon icon={onSelectSingleButtonIcon} />}
                            onClick={onSelectSingleButtonClick}
                          >
                            {onSelectSingleButtonText}
                          </Button>
                        )}
                      </>
                    )}

                    {showCustomButtonOnRowCheck && <>{buttonOnRowCheck}</>}

                    {showTrashButton && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                        ) : (
                          <Tooltip title='Delete'>
                            <IconButton className='toolbar-icon-buttons' sx={iconButtonDarkModeSx} onClick={onTrashButtonClick}>
                              <FontAwesomeIcon icon={faTrash} fontSize='18px' />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    )}

                    {showButtonOnSelect && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                        ) : (
                          <Tooltip title={customButtonText}>
                            <IconButton className='toolbar-icon-buttons' sx={iconButtonDarkModeSx} onClick={onCustomButtonClick}>
                              <FontAwesomeIcon icon={customButtonIcon} fontSize='18px' />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    )}
                    {showButtonOnSelect1 && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                        ) : (
                          <Tooltip title={customButtonText1}>
                            <IconButton className='toolbar-icon-buttons' sx={iconButtonDarkModeSx} onClick={onCustomButtonClick1}>
                              <FontAwesomeIcon icon={customButtonIcon1} fontSize='18px' />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    )}
                    {showDownloadButton && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                        ) : (
                          <IconButton className='toolbar-icon-buttons' sx={iconButtonDarkModeSx} onClick={onDownloadButtonClick}>
                            <FontAwesomeIcon icon={faArrowDownToLine} fontSize='18px' />
                          </IconButton>
                        )}
                      </>
                    )}
                    {showEllipsisButton && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                        ) : (
                          <IconButton
                            aria-label='project-menu'
                            className='toolbar-icon-buttons'
                            ref={anchorEllipsisSelect}
                            sx={{
                              width: '34px',
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                            onClick={handleEllipsisClick}
                          >
                            <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
                          </IconButton>
                        )}
                        {/* Only render the built-in menu when no custom handler overrides the click */}
                        {!onEllipsisButtonClick && (
                          <Menu anchorEl={anchorEllipsisSelect.current} open={openEllipsisSelect} onClose={() => setOpenEllipsisSelect(false)}>
                            {menuItems.map((item, index) => (
                              <MenuItem key={item.text ?? `select-item-${index}`} onClick={createMenuItemHandler(item.onClick, setOpenEllipsisSelect)}>
                                <Typography variant='body2' sx={menuItemTextSx}>
                                  {item.text}
                                </Typography>
                              </MenuItem>
                            ))}
                          </Menu>
                        )}
                      </>
                    )}
                    {showEllipsisMenuButton && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                        ) : (
                          <IconButton
                            aria-label='project-menu'
                            className='toolbar-icon-buttons'
                            sx={{
                              width: '34px',
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                            ref={anchorEllipsisMenu}
                            onClick={() => setOpenEllipsisMenu(x => !x)}
                          >
                            <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
                          </IconButton>
                        )}
                        <Menu
                          anchorEl={anchorEllipsisMenu.current}
                          open={openEllipsisMenu}
                          onClose={() => {
                            setOpenEllipsisMenu(false);
                            setOpenNestedOptions(false);
                          }}
                        >
                          <MenuItem
                            // onClick={() => {
                            //   setOpenOptions(false);
                            //   setActivateDialogOpen(true);
                            // }}
                            onClick={menuButton1}
                          >
                            Activate
                          </MenuItem>
                          <MenuItem
                            // onClick={() => {
                            //   setOpenOptions(false);
                            //   setDeactivateDialogOpen(true);
                            // }}
                            onClick={menuButton2}
                          >
                            De-activate
                          </MenuItem>
                          <MenuItem sx={{ justifyContent: 'space-between', alignItems: 'center' }} onMouseEnter={handleOpenNestedOptions}>
                            <Stack
                              direction='row'
                              gap={2}
                              sx={{
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                width: '100%',
                              }}
                            >
                              <span>Status</span>
                              <SvgIcon sx={{ height: '12px', width: '12px' }}>
                                <FontAwesomeIcon icon={faCaretRight} />
                              </SvgIcon>
                            </Stack>
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setOpenEllipsisMenu(false);
                            }}
                          >
                            Edit
                          </MenuItem>
                          <MenuItem
                            // onClick={() => {
                            //   setOpenOptions(false);
                            //   setDeleteDialogOpen(true);
                            // }}
                            onClick={menuButton8}
                          >
                            Delete
                          </MenuItem>
                        </Menu>
                        <Menu
                          id='nested-menu'
                          anchorEl={anchorEllipsisMenu.current}
                          open={openNestedOptions}
                          onClose={handleNestedClose}
                          anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                          }}
                          transformOrigin={{
                            vertical: 'top',
                            horizontal: 'left',
                          }}
                          // HACK: Hard-coded offsets to position the nested submenu beside its parent.
                          // Proper fix: use anchorEl from the "Status" MenuItem instead of the button ref.
                          sx={{ marginTop: '90px', marginLeft: '75px' }}
                        >
                          <MenuItem
                            // onClick={() => {
                            //   handleNestedClose();
                            //   setOpenOptions(false);
                            //   setInventoryDialogOpen(true);
                            // }}
                            onClick={menuButton3}
                          >
                            Inventory
                          </MenuItem>
                          <MenuItem
                            // onClick={() => {
                            //   handleNestedClose();
                            //   setOpenOptions(false);
                            //   setDeployedDialogOpen(true);
                            // }}
                            onClick={menuButton4}
                          >
                            Deployed
                          </MenuItem>
                          <MenuItem
                            // onClick={() => {
                            //   handleNestedClose();
                            //   setOpenOptions(false);
                            //   setReturnDialogOpen(true);
                            // }}
                            onClick={menuButton5}
                          >
                            Returns
                          </MenuItem>
                          <MenuItem
                            // onClick={() => {
                            //   handleNestedClose();
                            //   setOpenOptions(false);
                            //   setFaultDialogOpen(true);
                            // }}
                            onClick={menuButton6}
                          >
                            Faulty
                          </MenuItem>
                          <MenuItem
                            // onClick={() => {
                            //   handleNestedClose();
                            //   setOpenOptions(false);
                            //   setDismantledDialogOpen(true);
                            // }}
                            onClick={menuButton7}
                          >
                            Dismentled
                          </MenuItem>
                        </Menu>
                      </>
                    )}
                    {onSelectShowExcludeButton && (
                      <>
                        {loadingState ? (
                          <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                        ) : (
                          <IconButton
                            className='toolbar-icon-buttons'
                            sx={{
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'primary.main'),
                            }}
                            onClick={onExcludeButtonClick}
                          >
                            <FontAwesomeIcon icon={faCircleMinus} fontSize='18px' />
                          </IconButton>
                        )}
                      </>
                    )}
                  </Stack>
                </Box>
              )}
              {RowSelectionModel && showExportButton && (
                <>
                  <Box sx={{ flex: 1, display: { xs: 'block', sm: 'none' } }} />
                  <Box sx={{ display: { xs: 'flex', sm: 'none' } }}>
                    {exportMenuItems && exportMenuItems.length > 0 ? (
                      <IconButton className='toolbar-export-button' sx={exportIconButtonSx} onClick={onExportButtonClick}>
                        <FontAwesomeIcon icon={faFileArrowUp} fontSize='18px' />
                      </IconButton>
                    ) : (
                      <GridToolbarExport
                        excelOptions={excelOptions}
                        printOptions={printOptions}
                        csvOptions={csvOptions}
                        slotProps={{
                          button: {
                            className: 'toolbar-export-button',
                            startIcon: <FontAwesomeIcon icon={faFileArrowUp} />,
                            sx: iconOnlyToolbarButtonSx,
                          },
                          tooltip: { title: 'Export' },
                          ...(toolbarMenuSlotProps ?? {}),
                        }}
                      />
                    )}
                  </Box>
                </>
              )}
            </Stack>
          </Stack>
        </Grid>
        {/* ── Right panel: columns, density, export controls ── */}
        <Grid
          item
          xs={isTablet ? 12 : 3}
          sx={{
            display: RowSelectionModel && isMobile ? 'none' : 'flex',
            justifyContent: isTablet ? 'flex-start' : 'flex-end',
            mt: isTablet ? 1 : 0,
          }}
        >
          <Stack alignItems='center' direction='row' flexWrap='wrap' spacing={2}>
            {showAutoSaveButton && (
              <>
                {loadingState ? (
                  <Skeleton animation='wave' variant='rounded' width={130} height={40} />
                ) : (
                  <Stack alignItems='center' direction='row' flexWrap='wrap' spacing={2}>
                    <Typography variant='caption' sx={{ ml: '0 !important' }}>
                      5 min ago
                    </Typography>
                    <FormGroup>
                      <FormControlLabel control={<Switch defaultChecked />} label='Autosave' />
                    </FormGroup>
                  </Stack>
                )}
              </>
            )}

            <Stack direction='row' gap={1}>
              {(showColumnsButton || customColumnsButton) && (
                <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={115} height={40} />
                  ) : customColumnsButton ? (
                    customColumnsButton
                  ) : (
                    <GridToolbarColumnsButton
                      ref={setColumnsButtonEl}
                      slotProps={{
                        button: {
                          className: 'toolbar-column-button',
                          startIcon: <FontAwesomeIcon icon={faTableColumns} />,
                          onClick: handleColumnsButtonClick,
                          sx: columnsButtonSx,
                        },
                        tooltip: { title: 'Columns' },
                      }}
                    />
                  )}
                </Box>
              )}
              {showDensitySelector && (
                <Box sx={{ display: { xs: 'none', lg: 'flex' } }}>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                  ) : (
                    <GridToolbarDensitySelector
                      slotProps={{
                        button: {
                          className: 'toolbar-density-button',
                          startIcon: <FontAwesomeIcon icon={faBars} />,
                          onClick: onDensitySelectorClick,
                          sx: iconOnlyToolbarButtonSx,
                        },
                        tooltip: { title: 'Density' },
                        ...(toolbarMenuSlotProps ?? {}),
                      }}
                    />
                  )}
                </Box>
              )}
              {showExportButton && (
                <>
                  {loadingState ? (
                    <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                  ) : exportMenuItems.length > 0 ? (
                    // Custom export menu with passed menu items
                    <IconButton className='toolbar-export-button' sx={exportIconButtonSx} onClick={onExportButtonClick}>
                      <FontAwesomeIcon icon={faFileArrowUp} fontSize='18px' />
                    </IconButton>
                  ) : (
                    // Default GridToolbarExport with passed options
                    <GridToolbarExport
                      excelOptions={excelOptions}
                      printOptions={printOptions}
                      csvOptions={csvOptions}
                      slotProps={{
                        button: {
                          className: 'toolbar-export-button',
                          startIcon: <FontAwesomeIcon icon={faFileArrowUp} />,
                          sx: iconOnlyToolbarButtonSx,
                        },
                        tooltip: { title: 'Export' },
                        ...(toolbarMenuSlotProps ?? {}),
                      }}
                    />
                  )}
                </>
              )}
              {toolbarSwitchView && <>{loadingState ? <Skeleton animation='wave' variant='rounded' width={40} height={40} /> : <>{toolbarSwitchView}</>}</>}
            </Stack>
            {DrawerViewActionButtonProps && DrawerViewActionButtonProps}
          </Stack>
        </Grid>
      </Grid>
      {/* ── "Select All" banner — appears below the toolbar when bulk selection is active ── */}
      {onAllRowSelection && (
        <Stack sx={allRowSelectionSx} flexDirection='row' alignItems='center' justifyContent='center' gap={2}>
          <Typography variant='body1'>{allRowSelectionText}</Typography>
          <Button onClick={allRowSelectionButtonClick} variant={allRowSelectionButtonVarint}>
            {allRowSelectionButtonText}
          </Button>
        </Stack>
      )}
    </GridToolbarContainer>
  );
};

// Export with React.memo for performance optimization
export const CustomToolbar = React.memo(CustomToolbarComponent);
CustomToolbar.displayName = 'CustomToolbar';
