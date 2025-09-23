import React, { ElementRef, useEffect, useRef, useState } from 'react';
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
import CustomMenuButton, {
  CustomMenuButtonProps,
} from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomGroupButton, {
  CustomGroupButtonProps,
} from 'src/custom-components/custom-group-button/custom-group-button';
import CustomChecklistButton, {
  CustomChecklistButtonProps,
} from 'src/custom-components/custom-checklist-button/custom-checklist-button';
import { useTheme } from '@mui/material/styles';
import Badge from '@mui/material/Badge'; // Importing Badge from Material-UI
import useMediaQuery from '@mui/material/useMediaQuery';

//import PropTypes from 'prop-types';

interface MenuItemInfo {
  text?: string;
  onClick: () => void;
}

export interface CustomToolbarProps extends GridToolbarProps {
  loadingState?: boolean;
  showApproveButton?: boolean; // The first toolbar button
  approveButtonText?: string; // Button Text for the First toolbar button
  approveButtonColor?:
    | 'info'
    | 'warning'
    | 'primary'
    | 'inherit'
    | 'error'
    | 'secondary'
    | 'success'; // Button color
  onApproveButtonClick?: () => void; // Button onCLick function
  showRejectButton?: boolean; // The first toolbar button
  rejectButtonText?: string; // Button Text for the First toolbar button
  rejectButtonColor?:
    | 'info'
    | 'warning'
    | 'primary'
    | 'inherit'
    | 'error'
    | 'secondary'
    | 'success'; // Button color
  onRejectButtonClick?: () => void; // Button onCLick function
  showCreateButton?: boolean; // The first toolbar button
  buttonText?: string; // Button Text for the First toolbar button
  singleButtonIcon?: IconProp; // Button Icon
  onCreateButtonClick?: () => void; // Button onCLick function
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
  enableRealTimeFiltering?: boolean;
  onSearchSubmit?: (searchValue: string) => void;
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
  showCustomMenuButton2?: boolean;
  showCustomMenuAutoComplete?: boolean;
  customMenuButtonProps2?: CustomMenuButtonProps; // Props from the CustomMenuButton component for the above Menu Button
  customMenuButtonPropsAutoComplete?: any;
  showCustomIconButtons?: boolean;
  customIconButtons?: React.ReactElement<any> | React.ReactNode;
  showEllipsisButtonNoCheck?: boolean; // Generic Ellipsis icon button used to create menu while calling the props using menuItems
  menuItemsNoCheck?: MenuItemInfo[]; // This MenuItems is used to add menu items on the showEllipsisButton
  // ==========================================================================================-- RowSelectionModel
  RowSelectionModel?: boolean; // A value that enables the following features in the toolbar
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
  onSelectSingleButtonColor?:
    | 'info'
    | 'warning'
    | 'primary'
    | 'inherit'
    | 'error'
    | 'secondary'
    | 'success'; // On Select checkbox Button Color
  onSelectSingleButtonClick?: () => void; // On Select checkbox Button onCLick function
  // ==========================================================================================-- RowSelectionModel
  showColumnsButton?: boolean;
  onColumnsButtonClick?: () => void;
  showDensitySelector?: boolean;
  onDensitySelectorClick?: () => void;
  showExportButton?: boolean;
  onExportButtonClick?: () => void;
  // ==========================================================================================-- Drawer Toolbar Ad-ons
  drawerViewTitle?: string;
  drawerViewSubTitle?: string;
  drawerViewToolbarColor?: string;
  drawerViewToolbarPadding?: boolean;
  DrawerViewActionButtonProps?: React.ReactElement<any>;
  showAutoSaveButton?: boolean;
  setFilterButtonEl?: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  setFilterActive?: React.Dispatch<React.SetStateAction<boolean>>;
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
  printOptions?: GridPrintExportOptions;
  onCustomFilterButtonClick?: () => void;
  showCustomFilterButton?: boolean;
  appliedFilterCount?: number;
  resetFilters?: () => void;
  // =========================boolean=================================================================-- Drawer Toolbar Ad-ons
}

export const CustomToolbar: React.FC<CustomToolbarProps> = ({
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
  showCustomMenuButton = false, // The First Custom menu button that can be used instead of showCreateButton
  customMenuButtonProps, // Props from the CustomMenuButton component for the above Menu Button
  showCustomGroupButton = false, // The First Custom menu button that can be used instead of showCreateButton
  customGroupButtonProps, // Props from the CustomMenuButton component for the above Menu Button
  showInviteButton = false, // The first toolbar button
  inviteButtonText, // Button Text for the First toolbar button
  inviteButtonIcon = faUser, // Button Icon
  onInviteButtonClick,
  showSearchBar = true,
  searchPlaceholder = "Search",
  enableRealTimeFiltering = true,
  onSearchSubmit,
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
  showDensitySelector = true,
  onDensitySelectorClick,
  showExportButton = true,
  onExportButtonClick,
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
  printOptions,
  onCustomFilterButtonClick, // Custom button click handler
  showCustomFilterButton = false,
  appliedFilterCount = 0, // Default to 0 if not passed
  resetFilters,
  // ==========================================================================================-- Drawer Toolbar Ad-ons
}) => {
  const anchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);
  const [openNestedOptions, setOpenNestedOptions] = React.useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchValue, setSearchValue] = useState<string>('');
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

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
    
    // If real-time filtering is enabled, let the default behavior handle it
    if (enableRealTimeFiltering) {
      return;
    }
    
    // If real-time filtering is disabled, prevent the default filtering
    event.preventDefault();
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (onSearchSubmit) {
        onSearchSubmit(searchValue);
      }
    }
  };

  const handleClearSearch = () => {
    setSearchValue('');
    if (onSearchSubmit) {
      onSearchSubmit(''); // Trigger search with empty value to clear results
    }
  };
  useEffect(() => {
    console.log('RowSelectionModel', RowSelectionModel);
    console.log('onAllRowSelection', onAllRowSelection);
  }, [RowSelectionModel, onAllRowSelection]);
  return (
    <GridToolbarContainer
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: isFeatureEnabled && laptopSize ? '128px' : '70px',
        backgroundColor: drawerViewToolbarColor,
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        p: 0,
        pb: isFeatureEnabled && laptopSize ? 1.5 : 0,
        gap: 0,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Grid
        container
        spacing={0}
        alignItems={'center'}
        padding={drawerViewToolbarPadding ? 0 : 2}
        direction="row"
        sx={{ width: '100%' }}
      >
        <Grid
          xs={isFeatureEnabled && laptopSize ? 12 : 9}
          md={isFeatureEnabled && laptopSize ? 12 : 9}
          lg={isFeatureEnabled && laptopSize ? 12 : 9}
          xl={isFeatureEnabled && laptopSize ? 12 : 9}
          sx={{ display: 'flex', justifyContent: 'flex-start' }}
        >
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            justifyContent="flex-start"
            sx={{ width: '100%' }}
            spacing={1}
          >
            {/* Approvals buttons */}

            {showApproveButton && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <Button
                    sx={{
                      '& .MuiButton-startIcon': {
                        '& .svg-inline--fa': {
                          fontSize: '18px !important',
                        },
                      },
                    }}
                    disabled={!RowSelectionModel}
                    variant="contained"
                    color={approveButtonColor}
                    onClick={onApproveButtonClick}
                  >
                    {approveButtonText}
                  </Button>
                )}
              </>
            )}

            {showRejectButton && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <Button
                    sx={{
                      '& .MuiButton-startIcon': {
                        '& .svg-inline--fa': {
                          fontSize: '18px !important',
                        },
                      },
                    }}
                    disabled={!RowSelectionModel}
                    variant="contained"
                    color={rejectButtonColor}
                    onClick={onRejectButtonClick}
                  >
                    {rejectButtonText}
                  </Button>
                )}
              </>
            )}

            {/* End of approval buttons */}

            {showCreateButton && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <Button
                    sx={{
                      '& .MuiButton-startIcon': {
                        '& .svg-inline--fa': {
                          fontSize: '18px !important',
                        },
                      },
                    }}
                    variant="contained"
                    startIcon={<FontAwesomeIcon icon={singleButtonIcon} />}
                    onClick={onCreateButtonClick}
                  >
                    {buttonText}
                  </Button>
                )}
              </>
            )}
            {showRefreshButton && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <Button
                    variant="outlined"
                    startIcon={<FontAwesomeIcon icon={refreshButtonIcon} />}
                    onClick={onRefreshButtonClick}
                  >
                    {refreshButtonText}
                  </Button>
                )}
              </>
            )}
            {drawerViewTitle && !showCreateButton && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <Box>
                    {drawerViewSubTitle && (
                      <Typography
                        variant="body1"
                        color="text.secondary"
                      >
                        {drawerViewSubTitle}
                      </Typography>
                    )}
                    <Typography
                      variant="subtitle1"
                      color="text.primary"
                    >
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
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <CustomGroupButton {...customGroupButtonProps} />
                )}
              </>
            )}
            {showCustomMenuButton && customMenuButtonProps && (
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
            )}
            {showInviteButton && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <Button
                    variant="outlined"
                    startIcon={<FontAwesomeIcon icon={inviteButtonIcon} />}
                    onClick={onInviteButtonClick}
                  >
                    {inviteButtonText}
                  </Button>
                )}
              </>
            )}
            {showActionMenuButtonOnClick && onClickActionMenuButtonProps && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={108}
                    height={40}
                  />
                ) : (
                  <CustomMenuButton {...onClickActionMenuButtonProps} />
                )}
              </>
            )}
            {showSearchBar && (
              <Box
                component="form"
                sx={{ borderRadius: '8px' }}
              >
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={285}
                    height={40}
                  />
                ) : (
                  <GridToolbarQuickFilter
                    placeholder={searchPlaceholder}
                    variant="outlined"
                    size="small"
                    value={enableRealTimeFiltering ? undefined : searchValue}
                    onChange={enableRealTimeFiltering ? undefined : handleSearchChange}
                    onKeyDown={handleSearchKeyDown}
                    sx={{
                      width: '100%',
                      maxWidth: '300px',
                      '& .MuiInputBase-input': {
                        py: 1.375,
                        minWidth: '210px',
                      },
                      '&.MuiFormControl-root': {
                        pb: 0,
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            color="palette.neutral[500]"
                          />
                        </InputAdornment>
                      ),
                      endAdornment: searchValue && (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={handleClearSearch}
                            edge="end"
                            size="small"
                            sx={{
                              padding: '4px',
                              '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                              },
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faTimes}
                              fontSize="14px"
                              color="palette.neutral[500]"
                            />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              </Box>
            )}
            <Stack
              alignItems="center"
              direction="row"
              gap={1}
            >
              {showFilterButton && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <GridToolbarFilterButton
                      ref={setFilterButtonEl}
                      slotProps={{
                        button: {
                          sx: { fontSize: '14px', fontWeight: 500 },
                          className: 'toolbar-filter-button',
                          startIcon: <FontAwesomeIcon icon={faBarsFilter} />,
                          onClick: () => {
                            setFilterActive(true);
                          },
                        },
                      }}
                    />
                  )}
                </>
              )}
              {showCustomFilterButton && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <Button
                      sx={{
                        fontSize: '14px',
                        fontWeight: 500,
                        marginLeft: 1,
                        // color: 'black',
                      }}
                      color="inherit"
                      className="toolbar-filter-button"
                      startIcon={<FontAwesomeIcon icon={faBarsFilter} />}
                      onClick={onCustomFilterButtonClick}
                    >
                      <Badge
                        color="primary"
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
                          onClick={resetFilters} // Call the resetFilters function here
                        />
                      )}
                      {/* {`Filters${appliedFilterCount > 0 ? `: ${appliedFilterCount}` : ''}`}
                      {appliedFilterCount > 0 && (
                        <FontAwesomeIcon
                          icon={faTimes}
                          style={{ marginLeft: '8px', cursor: 'pointer' }}
                          onClick={resetFilters} // Call the resetFilters function here
                        />
                      )} */}
                    </Button>
                  )}
                </>
              )}
              {shouldShowSelectAllButton && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <Button
                      onClick={onToggleSelectAll}
                      variant="contained"
                      color="primary"
                    >
                      {allSelectionButtonText}
                      {/* {isToggleSelectAll ? 'Select All' : 'Unselect All'} */}
                    </Button>
                  )}
                </>
              )}
              {showExpandAndCollapseActionButton && (
                <>
                  {loadingState ? (
                    <Skeleton
                      width={105}
                      height={42}
                      animation="wave"
                      variant="rounded"
                    />
                  ) : (
                    <Button
                      aria-controls="simple-menu"
                      aria-haspopup="true"
                      onClick={() => {
                        setOpenOptions((x) => !x);
                      }}
                      variant="outlined"
                      sx={{ position: 'relative' }}
                      endIcon={
                        <SvgIcon sx={{ height: '15px', width: '15px' }}>
                          <FontAwesomeIcon icon={faAngleDown} />
                        </SvgIcon>
                      }
                      ref={anchorOptions}
                    >
                      Action
                    </Button>
                  )}
                  <Menu
                    anchorEl={anchorOptions.current}
                    open={openOptions}
                    onClose={() => setOpenOptions(false)}
                  >
                    {menuItems.map((item) => (
                      <MenuItem
                        key={item.text}
                        onClick={(event) => {
                          item.onClick();
                          setOpenOptions(false);
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, fontSize: { xs: 14, lg: 16 } }}
                        >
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
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <Button
                      sx={{}}
                      variant="text"
                      color="inherit"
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
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <Button
                      sx={{}}
                      variant="text"
                      color="inherit"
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
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <CustomChecklistButton {...customChecklistButtonProps} />
                  )}
                </>
              )}
              {showCustomMenuButton2 && customMenuButtonProps2 && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <CustomMenuButton {...customMenuButtonProps2} />
                  )}
                </>
              )}
              {showCustomMenuAutoComplete && customMenuButtonPropsAutoComplete && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    customMenuButtonPropsAutoComplete.customComponent
                  )}
                </>
              )}
              {showEllipsisButtonNoCheck && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={40}
                      height={40}
                    />
                  ) : (
                    <IconButton
                      aria-label="project-menu"
                      className="toolbar-icon-buttons"
                      sx={{
                        width: '34px',
                        color: (theme) =>
                          theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                      }}
                      ref={anchorOptions}
                      onClick={() => {
                        setOpenOptions((x) => !x);
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faEllipsisStrokeVertical}
                        fontSize="18px"
                      />
                    </IconButton>
                  )}
                  <Menu
                    anchorEl={anchorOptions.current}
                    open={openOptions}
                    onClose={() => setOpenOptions(false)}
                  >
                    {menuItemsNoCheck.map((item) => (
                      <MenuItem
                        key={item.text}
                        onClick={(event) => {
                          item.onClick();
                          setOpenOptions(false);
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, fontSize: { xs: 14, lg: 16 } }}
                        >
                          {item.text}
                        </Typography>
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
              {showCustomIconButtons && (
                <>
                  <Stack alignItems="center">{customIconButtons}</Stack>
                </>
              )}
              {RowSelectionModel && (
                <Box>
                  <Stack
                    alignItems="center"
                    direction="row"
                    gap={0.5}
                  >
                    {showCustomMenuButtonOnClick && onClickCustomMenuButtonProps && (
                      <>
                        {loadingState ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={108}
                            height={40}
                          />
                        ) : (
                          <CustomMenuButton {...onClickCustomMenuButtonProps} />
                        )}
                      </>
                    )}
                    {onSelectSingleButtonText != '' && (
                      <>
                        {loadingState ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={108}
                            height={40}
                          />
                        ) : (
                          <Button
                            color={onSelectSingleButtonColor}
                            variant={onSelectSingleButtonVariant}
                            startIcon={
                              onSelectSingleButtonIcon && (
                                <FontAwesomeIcon icon={onSelectSingleButtonIcon} />
                              )
                            }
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
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={40}
                            height={40}
                          />
                        ) : (
                          <Tooltip title="Delete">
                            <IconButton
                              className="toolbar-icon-buttons"
                              sx={{
                                color: (theme) =>
                                  theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                              }}
                              onClick={onTrashButtonClick}
                            >
                              <FontAwesomeIcon
                                icon={faTrash}
                                fontSize="18px"
                              />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    )}

                    {showButtonOnSelect && (
                      <>
                        {loadingState ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={40}
                            height={40}
                          />
                        ) : (
                          <Tooltip title={customButtonText}>
                            <IconButton
                              className="toolbar-icon-buttons"
                              sx={{
                                color: (theme) =>
                                  theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                              }}
                              onClick={onCustomButtonClick}
                            >
                              <FontAwesomeIcon
                                icon={customButtonIcon}
                                fontSize="18px"
                              />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    )}
                    {showButtonOnSelect1 && (
                      <>
                        {loadingState ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={40}
                            height={40}
                          />
                        ) : (
                          <Tooltip title={customButtonText1}>
                            <IconButton
                              className="toolbar-icon-buttons"
                              sx={{
                                color: (theme) =>
                                  theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                              }}
                              onClick={onCustomButtonClick1}
                            >
                              <FontAwesomeIcon
                                icon={customButtonIcon1}
                                fontSize="18px"
                              />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    )}
                    {showDownloadButton && (
                      <>
                        {loadingState ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={40}
                            height={40}
                          />
                        ) : (
                          <IconButton
                            className="toolbar-icon-buttons"
                            sx={{
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                            onClick={onDownloadButtonClick}
                          >
                            <FontAwesomeIcon
                              icon={faArrowDownToLine}
                              fontSize="18px"
                            />
                          </IconButton>
                        )}
                      </>
                    )}
                    {showEllipsisButton && (
                      <>
                        {loadingState ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={40}
                            height={40}
                          />
                        ) : (
                          <IconButton
                            aria-label="project-menu"
                            className="toolbar-icon-buttons"
                            sx={{
                              width: '34px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                            ref={anchorOptions}
                            onClick={() => {
                              setOpenOptions((x) => !x);
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faEllipsisStrokeVertical}
                              fontSize="18px"
                            />
                          </IconButton>
                        )}
                        <Menu
                          anchorEl={anchorOptions.current}
                          open={openOptions}
                          onClose={() => setOpenOptions(false)}
                        >
                          {menuItems.map((item) => (
                            <MenuItem
                              key={item.text}
                              onClick={(event) => {
                                item.onClick();
                                setOpenOptions(false);
                              }}
                            >
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 500, fontSize: { xs: 14, lg: 16 } }}
                              >
                                {item.text}
                              </Typography>
                            </MenuItem>
                          ))}
                        </Menu>
                      </>
                    )}
                    {showEllipsisMenuButton && (
                      <>
                        {loadingState ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={40}
                            height={40}
                          />
                        ) : (
                          <IconButton
                            aria-label="project-menu"
                            className="toolbar-icon-buttons"
                            sx={{
                              width: '34px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                            ref={anchorOptions}
                            onClick={() => {
                              setOpenOptions((x) => !x);
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faEllipsisStrokeVertical}
                              fontSize="18px"
                            />
                          </IconButton>
                        )}
                        <Menu
                          anchorEl={anchorOptions.current}
                          open={openOptions}
                          onClose={() => setOpenOptions(false)}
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
                          <MenuItem
                            sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                            onMouseEnter={() => {
                              setOpenNestedOptions(true);
                            }}
                          >
                            <Stack
                              direction="row"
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
                              setOpenOptions(false);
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
                          id="nested-menu"
                          anchorEl={anchorOptions.current}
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
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={40}
                            height={40}
                          />
                        ) : (
                          <IconButton
                            className="toolbar-icon-buttons"
                            sx={{
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'priamry.main',
                            }}
                            onClick={onExcludeButtonClick}
                          >
                            <FontAwesomeIcon
                              icon={faCircleMinus}
                              fontSize="18px"
                            />
                          </IconButton>
                        )}
                      </>
                    )}
                  </Stack>
                </Box>
              )}
            </Stack>
          </Stack>
        </Grid>
        <Grid
          xs={isFeatureEnabled && laptopSize ? 12 : 3}
          md={isFeatureEnabled && laptopSize ? 12 : 3}
          lg={isFeatureEnabled && laptopSize ? 12 : 3}
          xl={isFeatureEnabled && laptopSize ? 12 : 3}
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: isFeatureEnabled && laptopSize ? '16px' : '0px',
          }}
        >
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            spacing={2}
          >
            {showAutoSaveButton && (
              <>
                {loadingState ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    width={130}
                    height={40}
                  />
                ) : (
                  <Stack
                    alignItems="center"
                    direction="row"
                    flexWrap="wrap"
                    spacing={2}
                  >
                    <Typography
                      variant="caption"
                      sx={{ ml: '0 !important' }}
                    >
                      5 min ago
                    </Typography>
                    <FormGroup>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Autosave"
                      />
                    </FormGroup>
                  </Stack>
                )}
              </>
            )}

            <Stack
              direction="row"
              gap={1}
            >
              {showColumnsButton && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={115}
                      height={40}
                    />
                  ) : (
                    <GridToolbarColumnsButton
                      ref={setColumnsButtonEl}
                      slotProps={{
                        button: {
                          className: 'toolbar-column-button',
                          startIcon: <FontAwesomeIcon icon={faTableColumns} />,
                          onClick: () => {
                            setFilterActive(false);
                          },
                          //onClick: onColumnsButtonClick,
                          sx: {
                            fontSize: '14px',
                          },
                        },
                        tooltip: { title: 'Columns' },
                      }}
                    />
                  )}
                </>
              )}
              {showDensitySelector && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={40}
                      height={40}
                    />
                  ) : (
                    <GridToolbarDensitySelector
                      slotProps={{
                        button: {
                          className: 'toolbar-density-button',
                          startIcon: <FontAwesomeIcon icon={faBars} />,
                          onClick: onDensitySelectorClick,
                          sx: {
                            fontSize: '0px',
                            minWidth: 40,
                            '& .MuiButton-startIcon': {
                              mr: 0,
                            },
                          },
                        },
                        tooltip: { title: 'Density' },
                      }}
                    />
                  )}
                </>
              )}
              {showExportButton && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={40}
                      height={40}
                    />
                  ) : (
                    <GridToolbarExport
                      excelOptions={excelOptions}
                      // printOptions={{
                      //    // includeCheckboxes: true,
                      //     allColumns: true,
                      //     //hideToolbar: true,
                      //   }}
                      // csvOptions={{
                      //   fileName: 'customerDataBase',
                      //   delimiter: ';',
                      //   utf8WithBom: true,
                      // }}
                      slotProps={{
                        button: {
                          className: 'toolbar-export-button',
                          startIcon: <FontAwesomeIcon icon={faFileArrowUp} />,
                          onClick: onExportButtonClick,
                          sx: {
                            fontSize: '0px',
                            minWidth: 40,
                            '& .MuiButton-startIcon': {
                              mr: 0,
                            },
                          },
                        },
                        tooltip: { title: 'Export' },
                      }}
                    />
                  )}
                </>
              )}
              {toolbarSwitchView && (
                <>
                  {loadingState ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={40}
                      height={40}
                    />
                  ) : (
                    <>{toolbarSwitchView}</>
                  )}
                </>
              )}
            </Stack>
            {DrawerViewActionButtonProps && DrawerViewActionButtonProps}
          </Stack>
        </Grid>
      </Grid>
      {onAllRowSelection && (
        <Stack
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'neutral.700' : 'primary.lightest',
            padding: 2,
            width: '100%',
          }}
          flexDirection="row"
          alignItems="center"
          justifyContent="center"
          gap={2}
        >
          <Typography variant="body1">{allRowSelectionText}</Typography>
          <Button
            onClick={allRowSelectionButtonClick}
            variant={allRowSelectionButtonVarint}
          >
            {allRowSelectionButtonText}
          </Button>
        </Stack>
      )}
    </GridToolbarContainer>
  );
};
