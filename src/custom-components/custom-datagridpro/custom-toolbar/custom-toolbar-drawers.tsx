import React, { ElementRef, useRef, useState } from 'react';
import { Box, Stack, styled } from '@mui/system';
import {
  DataGridPro,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  GridToolbarProps,
} from '@mui/x-data-grid-pro';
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
  FormControlLabel,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faMagnifyingGlass,
  faPlus,
  faTableColumns,
  faTrash,
  faBars,
  faChevronRight,
  faArrowDownToLine,
} from '@fortawesome/pro-light-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import CustomMenuButton, {
  CustomMenuButtonProps,
} from 'src/custom-components/custom-menu-button/custom-menu-button';

interface MenuItemInfo {
  text?: string;
  onClick: () => void;
}

export interface CustomToolbarProps extends GridToolbarProps {
  onClickCustomMenuButtonProps?: CustomMenuButtonProps;
  customMenuButtonProps?: CustomMenuButtonProps;
  DrawerViewActionButtonProps?: React.ReactElement<any>;
  onCreateButtonClick?: () => void;
  onTrashButtonClick?: () => void;
  onDownloadButtonClick?: () => void;
  onEllipsisButtonClick?: () => void;
  onStatusChangeClick?: () => void;
  onStartDateChangeClick?: () => void;
  onColumnsButtonClick?: () => void;
  onDensitySelectorClick?: () => void;
  onExportButtonClick?: React.MouseEventHandler<HTMLButtonElement>;
  menuItems?: MenuItemInfo[];
  showCustomMenuButton?: boolean;
  showCustomMenuButtonOnClick?: boolean;
  showCreateButton?: boolean;
  showFilterButton?: boolean;
  showSearch?: boolean;
  showViewButton?: boolean;
  showTrashButton?: boolean;
  showDownloadButton?: boolean;
  showEllipsisButton?: boolean;
  showEllipsisMenuButton?: boolean;
  showColumnsButton?: boolean;
  showDensitySelector?: boolean;
  showExportButton?: boolean;
  RowSelectionModel?: boolean;
  showAutoSaveButton?: boolean;
  buttonText?: string;
  singleButtonIcon?: IconProp;
  drawerViewTitle?: string;
  drawerViewToolbarColor?: string;

  onAllRowSelection?: boolean; // A value that enables on all item select
  allRowSelectionText?: string | React.ReactNode;
  allRowSelectionButtonText?: string;
  allRowSelectionButtonVarint?: 'text' | 'contained' | 'outlined';
  allRowSelectionButtonClick?: () => void; // Function for onClick Delete Icon Button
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
  setFilterButtonEl?: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  setColumnsButtonEl?: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  setFilterActive?: React.Dispatch<React.SetStateAction<boolean>>;
  setDrawerFilterButtonEl?: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  setDrawerColumnsButtonEl?: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
}

export const CustomToolbarDrawer: React.FC<CustomToolbarProps> = ({
  onClickCustomMenuButtonProps,
  customMenuButtonProps,
  onCreateButtonClick,
  onTrashButtonClick,
  onDownloadButtonClick,
  onEllipsisButtonClick,
  onStatusChangeClick,
  onStartDateChangeClick,
  onColumnsButtonClick,
  onDensitySelectorClick,
  onExportButtonClick,
  menuItems = [],
  showCustomMenuButton = false,
  showCustomMenuButtonOnClick = false,
  showCreateButton = false,
  showFilterButton = true,
  showSearch = true,
  showViewButton = false,
  showTrashButton = true,
  showDownloadButton = false,
  showEllipsisButton = true,
  showEllipsisMenuButton = true,
  showColumnsButton = true,
  showDensitySelector = true,
  showExportButton = true,
  RowSelectionModel = false,
  showAutoSaveButton = false,
  singleButtonIcon = faPlus,
  buttonText,
  drawerViewTitle,
  drawerViewToolbarColor,
  DrawerViewActionButtonProps,

  onAllRowSelection = false, // A value that enables on all item select
  allRowSelectionText = 'Select All Rows?',
  allRowSelectionButtonText = 'Undo Selection',
  allRowSelectionButtonVarint = 'text',
  allRowSelectionButtonClick,

  onSelectSingleButtonText = '', // On Select checkbox Button Text, Shows only if Text is not empty
  onSelectSingleButtonIcon, // On Select checkbox Button Icon
  onSelectSingleButtonVariant = 'text', // On Select checkbox Button variant
  onSelectSingleButtonColor = 'inherit', // On Select checkbox Button Color
  onSelectSingleButtonClick, // On Select checkbox Button onCLick function
  setColumnsButtonEl,
  setFilterButtonEl,
  setFilterActive,
  setDrawerFilterButtonEl,
  setDrawerColumnsButtonEl,
}) => {
  const anchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);
  const [openNestedOptions, setOpenNestedOptions] = React.useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClose = () => {
    setAnchorEl(null);
    setOpenNestedOptions(false);
  };

  const handleNestedClose = () => {
    setOpenNestedOptions(false);
  };

  return (
    <GridToolbarContainer>
      <Grid
        container
        spacing={0}
        pb={1.5}
        pt={0}
        alignItems={'center'}
      >
        <Grid
          lg={10}
          item
        >
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            spacing={2}
          >
            {showCreateButton && (
              <Button
                sx={{}}
                variant="contained"
                startIcon={<FontAwesomeIcon icon={singleButtonIcon} />}
                onClick={onCreateButtonClick}
              >
                {buttonText}
              </Button>
            )}
            {drawerViewTitle && !showCreateButton && (
              <Typography variant="h6">{drawerViewTitle}</Typography>
            )}
            {showCustomMenuButton && customMenuButtonProps && (
              <CustomMenuButton {...customMenuButtonProps} />
            )}
            {showSearch && (
              <Box
                component="form"
                sx={{ borderRadius: '8px' }}
              >
                <GridToolbarQuickFilter
                  placeholder="Search"
                  variant="outlined"
                  size="small"
                  sx={{
                    width: '100%',
                    maxWidth: '300px',
                    '& .MuiInputBase-input': {
                      py: 1.375,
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
                  }}
                />
              </Box>
            )}
            {/* {showFilterButton && <GridToolbarFilterButton />} */}
            {showFilterButton && (
              <GridToolbarFilterButton
                // ref={setFilterButtonEl}
                ref={setDrawerFilterButtonEl}
                slotProps={{
                  button: {
                    className: 'toolbar-filter-button',
                    // sx: { fontSize: '14px' },
                    onClick: () => {
                      setFilterActive?.(true);
                    },
                  },
                }}
              />
            )}
            {showAutoSaveButton && (
              <>
                <FormGroup>
                  <FormControlLabel
                    control={<Switch defaultChecked />}
                    label="Autosave"
                  />
                </FormGroup>
                <Typography
                  variant="caption"
                  sx={{ ml: '0 !important' }}
                >
                  5 min ago
                </Typography>
              </>
            )}

            {showViewButton && customMenuButtonProps && (
              <CustomMenuButton {...customMenuButtonProps} />
            )}

            {RowSelectionModel && (
              <Box sx={{ ml: '8px !important' }}>
                {showCustomMenuButtonOnClick && onClickCustomMenuButtonProps && (
                  <CustomMenuButton {...onClickCustomMenuButtonProps} />
                )}
                {onSelectSingleButtonText != '' && (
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
                {showTrashButton && (
                  <IconButton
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
                )}
                {showDownloadButton && (
                  <IconButton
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
                {showEllipsisButton && (
                  <>
                    <IconButton
                      aria-label="project-menu"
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
                  <IconButton
                    aria-label="project-menu"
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
                {showEllipsisMenuButton && (
                  <>
                    <Menu
                      anchorEl={anchorOptions.current}
                      open={openOptions}
                      onClose={() => setOpenOptions(false)}
                    >
                      <MenuItem onClick={() => setOpenOptions(false)}>Activate</MenuItem>
                      <MenuItem onClick={() => setOpenOptions(false)}>Deactivate</MenuItem>
                      <MenuItem
                        onMouseEnter={() => {
                          setOpenNestedOptions(true);
                        }}
                      >
                        <Stack
                          direction="row"
                          gap={2}
                          sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                        >
                          Status
                          <SvgIcon sx={{ height: '12px', width: '12px' }}>
                            <FontAwesomeIcon icon={faChevronRight} />
                          </SvgIcon>
                        </Stack>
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
                        onClick={() => {
                          handleNestedClose();
                          setOpenOptions(false);
                        }}
                      >
                        Inventory
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          handleNestedClose();
                          setOpenOptions(false);
                        }}
                      >
                        Deployed
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          handleNestedClose();
                          setOpenOptions(false);
                        }}
                      >
                        Returns
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          handleNestedClose();
                          setOpenOptions(false);
                        }}
                      >
                        Faulty
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          handleNestedClose();
                          setOpenOptions(false);
                        }}
                      >
                        Dismentled
                      </MenuItem>
                    </Menu>
                  </>
                )}
              </Box>
            )}
          </Stack>
        </Grid>
        <Grid
          xs={2}
          md={2}
          lg={2}
          sx={{ display: 'flex', justifyContent: 'flex-end' }}
        >
          <Stack
            direction="row"
            gap={0.5}
          >
            {showColumnsButton && (
              <GridToolbarColumnsButton
                //ref={setColumnsButtonEl}
                ref={setDrawerColumnsButtonEl}
                slotProps={{
                  button: {
                    className: 'toolbar-column-button',
                    startIcon: <FontAwesomeIcon icon={faTableColumns} />,
                    onClick: () => {
                      setFilterActive?.(false);
                    },
                    // onClick: onColumnsButtonClick,
                    sx: {
                      fontSize: '14px',
                    },
                  },
                  tooltip: { title: 'Columns' },
                }}
              />
            )}
            {showDensitySelector && (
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
            {showExportButton && (
              <GridToolbarExport
                slotProps={{
                  button: {
                    className: 'toolbar-export-button',
                    startIcon: <FontAwesomeIcon icon={faFileExport} />,
                    onClick: onExportButtonClick,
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
          </Stack>
          {DrawerViewActionButtonProps && DrawerViewActionButtonProps}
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
