'use client';

import React, { useEffect, useState, useRef, useMemo, MouseEvent, ElementRef } from 'react';
import Popover from '@mui/material/Popover';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Link from '@mui/material/Link';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { useRouter } from 'src/hooks/use-router';
import { useDialog } from 'src/hooks/use-dialog';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import {
  Box,
  Button,
  Card,
  IconButton,
  MenuItem,
  Stack,
  styled,
  Menu,
  InputAdornment,
  SvgIcon,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
  Divider,
  Skeleton,
  Checkbox,
  List,
  ListItem,
  Avatar,
  LinearProgress,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { yellow } from '@mui/material/colors';
import Grid from '@mui/material/Unstable_Grid2';
import { SeverityPill } from 'src/components/severity-pill';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import {
  faCartFlatbedBoxes,
  faEllipsisStrokeVertical,
  faListCheck,
  faTrash,
  faSquareCheck,
  faDoNotEnter,
  faSwapArrows,
  faClock,
  faTruckArrowRight,
  faBoxCheck,
  faShieldCheck,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { height } from '@mui/system';
import { AssetsDetailsDrawer } from './assets-details-drawer';
import AssetsAssignDrawer from './assets-assign-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import RecursiveMenuItem from 'src/custom-components/multilevel-menu/RecursiveMenuItem';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { assetsV2 } from 'src/app/dashboard/locations/table-data/assets-v2';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  partName: string[];
  'pARTNo.': string[];
  'serialNo.': string[];
  'in-Transit': string[],
  category: string[];
  manufacturer: string[];
  serialized: string[];
  assetId: string[];
};

const Page = () => {
  const router = useRouter();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const AssetDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const AssetAssignDialog = useDialog();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [anchorAssetBtn, setAnchorAssetBtn] = React.useState<null | HTMLElement>(null);
  const openAssetBtn = Boolean(anchorAssetBtn);
  const [isOpen, setOpen] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = React.useState(false);

  const anchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = assetsV2.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

  const [partName, setPartName] = useState<filterHeaderType[]>([]);
  const [partNumber, setPartNumber] = useState<filterHeaderType[]>([]);
  const [serialNumber, setSerialNumber] = useState<filterHeaderType[]>([]);
  const [category, setCategory] = useState<filterHeaderType[]>([]);
  const [manufacturer, setManufacturer] = useState<filterHeaderType[]>([]);
  const [serialized, setSerialized] = useState<filterHeaderType[]>([]);
  const [assetId, setAssetId] = useState<filterHeaderType[]>([]);
  const [inTransit, setInTransit] = useState<filterHeaderType[]>([]);

  const [initialPartName, setInitialPartName] = useState<filterHeaderType[]>([]);
  const [initialPartNumber, setInitialPartNumber] = useState<filterHeaderType[]>([]);
  const [initialSerialNumber, setInitialSerialNumber] = useState<filterHeaderType[]>([]);
  const [initialCategory, setInitialCategory] = useState<filterHeaderType[]>([]);
  const [initialManufacturer, setInitialManufacturer] = useState<filterHeaderType[]>([]);
  const [initialSerialized, setInitialSerialized] = useState<filterHeaderType[]>([]);
  const [initialAssetId, setInitialAssetId] = useState<filterHeaderType[]>([]);
  const [initialInTransit, setInitialInTransit] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    partName: [],
    'pARTNo.': [],
    'serialNo.': [],
    'in-Transit': [],
    category: [],
    manufacturer: [],
    serialized: [],
    assetId: [],
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    'PART No.': [], // Initially empty
    'Serial No.': [],
    'Category':[],
    'Manufacturer':[],
    'Part Name':[],
  });
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue((prevValues) => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };

  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Part Name': {
      name: 'Part Name',
      items: partName,
      onChange: setPartName,
      selectedDropdownValue: selectedDropdownValue['Part Name'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Part Name'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Text field for part name (free-form text)
    },
    'PART No.': {
      name: 'PART No.',
      items: partNumber,
      onChange: setPartNumber,
      isExpanded: true,
      selectedDropdownValue: selectedDropdownValue['PART No.'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('PART No.'), // Use the generic handler
      fieldType: 'dropdown', // Text field for part number (free-form text)
    },
    'Serial No.': {
      name: 'Serial No.',
      items: serialNumber,
      onChange: setSerialNumber,
      selectedDropdownValue: selectedDropdownValue['Serial No.'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Serial No.'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Text field for serial number (free-form text)
    },
    'Category': {
      name: 'Category',
      items: category,
      onChange: setCategory,
      selectedDropdownValue: selectedDropdownValue['Category'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Category'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Dropdown for category (predefined options)
    },
    'Manufacturer': {
      name: 'Manufacturer',
      items: manufacturer,
      onChange: setManufacturer,
      selectedDropdownValue: selectedDropdownValue['Manufacturer'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Manufacturer'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Dropdown for manufacturer (predefined options)
    },
    'Serialized': {
      name: 'Serialized',
      items: serialized,
      onChange: setSerialized,
      isExpanded: true,
      fieldType: 'text', // Dropdown for serialized (Yes/No or Auto-generated)
    },
    // 'Asset ID': {
    //   name: 'Asset ID',
    //   items: assetId,
    //   onChange: setAssetId,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for asset ID (free-form text)
    // },
    'In-Transit': {
      name: 'In-Transit',
      items: inTransit,
      onChange: setInTransit,
      isExpanded: true,
      fieldType: 'text', // Dropdown for in-transit (Yes/No options)
    },
  };

  const customFilteredRows = useMemo(() => {
    // console.log('appliedFilters', appliedFilters);

    return assetsV2.filter((row) => {
      let matches = true;

      // Apply partName filter
      if (appliedFilters?.partName?.length > 0) {
        matches = matches && appliedFilters.partName?.some((partName) => row.partName === partName);
      }

      // Apply partNumber filter
      if (appliedFilters?.['pARTNo.']?.length > 0) {
        matches =
          matches && appliedFilters?.['pARTNo.']?.some((partNumber) => row.partNumber === partNumber);
      }

      // Apply serialNumber filter
      if (appliedFilters?.['serialNo.']?.length > 0) {
        matches =
          matches &&
          appliedFilters?.['serialNo.']?.some((serialNumber) => row.serialNumber === serialNumber);
      }

      // Apply category filter
      if (appliedFilters?.category?.length > 0) {
        matches = matches && appliedFilters.category?.some((category) => row.category === category);
      }

      // Apply manufacturer filter
      if (appliedFilters?.manufacturer?.length > 0) {
        matches =
          matches &&
          appliedFilters.manufacturer?.some((manufacturer) => row.manufacturer === manufacturer);
      }

      // Apply serialized filter
      if (appliedFilters?.serialized?.length > 0) {
        matches =
          matches && appliedFilters.serialized?.some((serialized) => row.serialized === serialized);
      }
      // Apply assetId filter
      if (appliedFilters?.assetId?.length > 0) {
        matches = matches && appliedFilters.assetId?.some((assetId) => row.assetId === assetId);
      }
      // Apply inTransit filter
      if (appliedFilters?.['in-Transit']?.length > 0) {
        matches =
          matches && appliedFilters?.['in-Transit']?.some((inTransit) => row.inTransit === inTransit);
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');

    // Reset applied filters to their initial values (empty arrays for each filter)
    setAppliedFilters({
      partName: [],
      'pARTNo.': [],
      'serialNo.': [],
      'in-Transit': [],
      category: [],
      manufacturer: [],
      serialized: [],
      assetId: [],
    });

    // Reset each filter's state to its initial empty array state
    setPartName(initialPartName);
    setPartNumber(initialPartNumber);
    setSerialNumber(initialSerialNumber);
    setCategory(initialCategory);
    setManufacturer(initialManufacturer);
    setSerialized(initialSerialized);
    setAssetId(initialAssetId);
    setInTransit(initialInTransit);

    // If there's an advanced filters panel, clear all filters there as well
    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      advancedFiltersPanelRef.current.handleClearAll(); // Call handleClearAll from AdvancedFiltersPanel
    }
  };

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach((key) => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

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
    // setOnFilterClick(true);
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    //setOnFilterClick(false);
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

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  const handleOpen = () => {
    setOpen(true);
  };

  const handleDialogClose = () => {
    setOpen(false);
  };

  const handleAssetBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorAssetBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleClose = () => {
    setAnchorAssetBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'img',
      headerName: '',
      maxWidth: 60,
      flex: 0.1,
      hideable: true,
      type: 'string',
      editable: false,
      filterable: false,
      disableColumnMenu: true,
      sortable: false,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={60}
              height={30}
            />
          ) : (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              /* sx={{
                padding: '10px',
              }} */
            >
              <Stack
                sx={{
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                  padding: '5px',
                  borderRadius: '5px',
                  width: '45px',
                  height: '30px',
                  justifyContent: 'center',
                  justifyItems: 'center',
                }}
              >
                <img
                  src={params.row.img}
                  style={{ minHeight: '26px' }}
                  alt="Centered Image"
                />
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'partName',
      headerName: 'Part Name',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Part Name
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
              width={80}
            />
          ) : (
            <Box
              onClick={AssetDetailsDialog.handleOpen}
              sx={{
                cursor: 'pointer',
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}
            >
              {' '}
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'partNumber',
      headerName: 'PART No.',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Part No.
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
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'serialNumber',
      headerName: 'Serial No.',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Serial No.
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
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'category',
      headerName: 'Category',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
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
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'manufacturer',
      headerName: 'Manufacturer',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Manufacturer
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
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'serialized',
      headerName: 'Serialized',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Serialized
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
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'assetId',
      headerName: 'Asset ID',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Asset ID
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
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'inTransit',
      headerName: 'In-Transit',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                In-Transit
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
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'Actions',
      hideable: false,
      filterable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      maxWidth: 60,
      flex: 0.1,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={30}
              height={30}
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                handleAssetBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon
                icon={faEllipsisStrokeVertical}
                fontSize="18px"
              />
            </IconButton>
          )}
        </>
      ),
    },
  ];

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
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

  //   --------------------------------------------------------------------------------------------------------

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [isActivateDialogOpen, setActivateDialogOpen] = React.useState(false);
  const [isDeactivateDialogOpen, setDeactivateDialogOpen] = React.useState(false);
  const [isInventoryDialogOpen, setInventoryDialogOpen] = React.useState(false);
  const [isDeployedDialogOpen, setDeployedDialogOpen] = React.useState(false);
  const [isReturnDialogOpen, setReturnDialogOpen] = React.useState(false);
  const [isFaultDialogOpen, setFaultDialogOpen] = React.useState(false);
  const [isDismantledDialogOpen, setDismantledDialogOpen] = React.useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = React.useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);

  const menuData = [
    {
      label: 'Activate',
      onClick: () => {
        console.log('Activate clicked');
        setActivateDialogOpen(true);
      },
    },
    {
      label: 'De-activate',
      onClick: () => {
        console.log('De-activate clicked');
        setDeactivateDialogOpen(true);
      },
    },
    {
      label: 'Status',
      subMenu: [
        {
          label: 'Inventory',
          onClick: () => {
            console.log('Inventory clicked');
            setInventoryDialogOpen(true);
          },
        },
        {
          label: 'Deployed',
          onClick: () => {
            console.log('Deployed clicked');
            setDeployedDialogOpen(true);
          },
        },
        {
          label: 'Returns',
          onClick: () => {
            console.log('Returns clicked');
            setReturnDialogOpen(true);
          },
        },
        {
          label: 'Faulty',
          onClick: () => {
            console.log('Faulty clicked');
            setFaultDialogOpen(true);
          },
        },
        {
          label: 'Dismantled',
          onClick: () => {
            console.log('Dismantled clicked');
            setDismantledDialogOpen(true);
          },
        },
      ],
    },
    {
      label: 'Edit',
      onClick: () => {
        console.log('Edit clicked');
      },
    },
    {
      label: 'Delete',
      onClick: () => {
        console.log('Delete clicked');
        setDialogOpen(true);
      },
    },
  ];

  useEffect(() => {
    // Maps to count occurrences of each field
    const partNameCountMap: { [key: string]: number } = {};
    const partNumberCountMap: { [key: string]: number } = {};
    const serialNumberCountMap: { [key: string]: number } = {};
    const categoryCountMap: { [key: string]: number } = {};
    const manufacturerCountMap: { [key: string]: number } = {};
    const serializedCountMap: { [key: string]: number } = {};
    const assetIdCountMap: { [key: string]: number } = {};
    const inTransitCountMap: { [key: string]: number } = {};

    // Iterate over the project rows to count occurrences for each field
    assetsV2.forEach((row) => {
      const {
        partName,
        partNumber,
        serialNumber,
        category,
        manufacturer,
        serialized,
        assetId,
        inTransit,
      } = row;

      // Count partName
      partNameCountMap[partName] = (partNameCountMap[partName] || 0) + 1;

      // Count partNumber
      partNumberCountMap[partNumber] = (partNumberCountMap[partNumber] || 0) + 1;
      // Count serialNumber
      serialNumberCountMap[serialNumber] = (serialNumberCountMap[serialNumber] || 0) + 1;

      // Count category
      categoryCountMap[category] = (categoryCountMap[category] || 0) + 1;

      // Count manufacturer
      manufacturerCountMap[manufacturer] = (manufacturerCountMap[manufacturer] || 0) + 1;

      // Count serialized
      serializedCountMap[serialized] = (serializedCountMap[serialized] || 0) + 1;

      // Count assetId
      assetIdCountMap[assetId] = (assetIdCountMap[assetId] || 0) + 1;

      // Count inTransit
      inTransitCountMap[inTransit] = (inTransitCountMap[inTransit] || 0) + 1;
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

    // Convert maps to arrays and update state
    setPartName(mapToArray(partNameCountMap));
    setPartNumber(mapToArray(partNumberCountMap));
    setSerialNumber(mapToArray(serialNumberCountMap));
    setCategory(mapToArray(categoryCountMap));
    setManufacturer(mapToArray(manufacturerCountMap));
    setSerialized(mapToArray(serializedCountMap));
    setAssetId(mapToArray(assetIdCountMap));
    setInTransit(mapToArray(inTransitCountMap));

    // Store initial states
    setInitialPartName(mapToArray(partNameCountMap));
    setInitialPartNumber(mapToArray(partNumberCountMap));
    setInitialSerialNumber(mapToArray(serialNumberCountMap));
    setInitialCategory(mapToArray(categoryCountMap));
    setInitialManufacturer(mapToArray(manufacturerCountMap));
    setInitialSerialized(mapToArray(serializedCountMap));
    setInitialAssetId(mapToArray(assetIdCountMap));
    setInitialInTransit(mapToArray(inTransitCountMap));
  }, []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                justifyItems="center"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyItems="center"
                      alignItems="center"
                      gap={2}
                    >
                      <Typography sx={{ fontWeight: 500, fontSize: '20px' }}>FL04A</Typography>
                    </Stack>
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);
  return (
    <>
      <Stack mt={2}>
        <Grid
          container
          columnSpacing={2}
          rowSpacing={0}
        >
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            mb={tabletSize ? 2 : 0}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faBoxCheck}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="Active Assets"
              showAmount={true}
              amount="16"
            />
            {/* <Card>
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ p: 3 }}
              >
                <Stack
                  spacing={1}
                  sx={{ flexGrow: 1 }}
                >
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    Active Assets
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">16</Typography>
                  </Stack>
                </Stack>
                <Avatar
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    height: 48,
                    width: 48,
                  }}
                >
                  <SvgIcon>
                    <FontAwesomeIcon icon={faBoxCheck} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card> */}
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faTruckArrowRight}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="Assets In Transit"
              showAmount={true}
              amount="7"
            />
            {/* <Card>
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ p: 3 }}
              >
                <Stack
                  spacing={1}
                  sx={{ flexGrow: 1 }}
                >
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    Assets In Transit
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">7</Typography>
                  </Stack>
                </Stack>
                <Avatar
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    height: 48,
                    width: 48,
                  }}
                >
                  <SvgIcon>
                    <FontAwesomeIcon icon={faTruckArrowRight} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card> */}
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faShieldCheck}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="Deployed"
              showAmount={true}
              amount="7"
            />
            {/* <Card>
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ p: 3 }}
              >
                <Stack
                  spacing={1}
                  sx={{ flexGrow: 1 }}
                >
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    Deployed
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">7</Typography>
                  </Stack>
                </Stack>
                <Avatar
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    height: 48,
                    width: 48,
                  }}
                >
                  <SvgIcon>
                    <FontAwesomeIcon icon={faShieldCheck} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card> */}
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faTriangleExclamation}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="Faulty"
              showAmount={true}
              amount="2"
              spacingPadding={1}
            />
            {/* <Card>
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ p: 3 }}
              >
                <Stack
                  spacing={1}
                  sx={{ flexGrow: 1 }}
                >
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    Faulty
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">2</Typography>
                  </Stack>
                </Stack>
                <Avatar
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    height: 48,
                    width: 48,
                  }}
                >
                  <SvgIcon>
                    <FontAwesomeIcon icon={faTriangleExclamation} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card> */}
          </Grid>
        </Grid>
      </Stack>
      <Card
        sx={{
          marginTop: '16px',
        }}
      >
        <div
          style={{
            height: tabletSize
              ? 'calc(100vh - 410px)'
              : 'calc(100vh - 232px)' /* height: 'calc(100vh - 126px)' */,
          }}
        >
          <StyledDataGrid
            rows={customFilteredRows}
            columns={columns}
            density={density}
            onDensityChange={(newDensity) => setDensity(newDensity)}
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              sorting: { sortModel: [{ field: 'partName', sort: 'asc' }] },
            }}
            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            disableVirtualization
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                placement: 'bottom-end', // Set the placement property directly
              },
              toolbar: {
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                showCreateButton: true,
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                onCreateButtonClick: () => {
                  router.push(paths.dashboard.locations.locationAssets.createAsset.index);
                },
                buttonText: 'Create',
                showCustomMenuButton: true,
                customMenuButtonProps: {
                  buttonText: 'Asset Movement',
                  disabledButton: !rowSelectionModel,
                  endIcon: faChevronDown,
                  buttonVariant: 'outlined',
                  buttonColor: 'primary',
                  menuItems: [
                    {
                      icon: faCartFlatbedBoxes,
                      title: 'Create New Request',
                      text: 'Create a request to relocate an asset',
                      onClick: () => {
                        handleOpen();
                      },
                    },
                    {
                      icon: faListCheck,
                      title: 'Update to Existing',
                      text: 'Modify an existing asset relocation request',
                      onClick: () => {
                        AssetAssignDialog.handleOpen();
                      },
                    },
                  ],
                },
                RowSelectionModel: rowSelectionModel,
                showEllipsisButton: false,
                menuButton1: () => {
                  setActivateDialogOpen(true);
                },
                menuButton2: () => {
                  setDeactivateDialogOpen(true);
                },
                menuButton3: () => {
                  setInventoryDialogOpen(true);
                },
                menuButton4: () => {
                  setDeployedDialogOpen(true);
                },
                menuButton5: () => {
                  setReturnDialogOpen(true);
                },
                menuButton6: () => {
                  setFaultDialogOpen(true);
                },
                menuButton7: () => {
                  setDismantledDialogOpen(true);
                },
                menuButton8: () => {
                  setDialogOpen(true);
                },
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
            }}
            // slots={{
            //   toolbar: () => (
            //     <CustomToolbar
            //       loadingState={loading}
            //       showCreateButton={true}
            //       onCreateButtonClick={() => {
            //         router.push(paths.dashboard.locations.locationAssets.createAsset.index);
            //       }}
            //       buttonText="Create"
            //       showCustomMenuButton={true}
            //       customMenuButtonProps={{
            //         buttonText: 'Asset Movement',
            //         disabledButton: !rowSelectionModel,
            //         endIcon: faChevronDown,
            //         buttonVariant: 'outlined',
            //         buttonColor: 'primary',
            //         menuItems: [
            //           {
            //             icon: faCartFlatbedBoxes,
            //             title: 'Create New Request',
            //             text: 'Create a request to relocate an asset',
            //             onClick: () => {
            //               handleOpen();
            //             },
            //           },
            //           {
            //             icon: faListCheck,
            //             title: 'Update to Existing',
            //             text: 'Modify an existing asset relocation request',
            //             onClick: () => {
            //               AssetAssignDialog.handleOpen();
            //             },
            //           },
            //         ],
            //       }}
            //       RowSelectionModel={rowSelectionModel}
            //       showEllipsisButton={false}
            //       onTrashButtonClick={() => {
            //         setDialogOpen(true);
            //       }}
            //     />
            //   ),
            //   noRowsOverlay: CustomNoRowsOverlay,
            //   noResultsOverlay: CustomNoResultOverlay,
            // }}
            // slotProps={{
            // columnsPanel: {
            //   sx: {
            //     [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
            //       {
            //         display: 'none',
            //       },
            //   },
            // },
            // }}
            onRowSelectionModelChange={(newRowSelectionModel) => {
              {
                newRowSelectionModel.length > 0
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
              }
            }}
          />
        </div>
      </Card>
      <Menu
        id="asset-menu"
        anchorEl={anchorAssetBtn}
        open={openAssetBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'asset-menu',
        }}
      >
        {menuData.map((menuItem, index) => (
          <RecursiveMenuItem
            key={index}
            menuItem={menuItem}
            onClose={handleClose}
          />
        ))}
      </Menu>
      <AssetsDetailsDrawer
        onClose={AssetDetailsDialog.handleClose}
        open={AssetDetailsDialog.open}
      />
      <AssetsAssignDrawer
        onClose={AssetAssignDialog.handleClose}
        onUpdate={() => {
          AssetAssignDialog.handleClose();
          showSnackbar('success', 'The asset has been updated successfully.');
        }}
        open={AssetAssignDialog.open}
      />

      <CustomDialog
        isOpen={isOpen}
        onClose={handleDialogClose}
        icon={faCartFlatbedBoxes}
        iconBackgroundColor="#10b981"
        title={'Move Asset'}
        content={
          <>
            <Stack>
              <Typography variant="subtitle1">Instructions</Typography>
              <Stack pl={2.3}>
                <List sx={{ listStyleType: 'disc', pt: 0 }}>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    To move assets between locations, the assets selected should be from a single
                    source location
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    A maximum of 100 assets can be moved per single move request
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    Asset attributes, status and state cannot be edited if an asset is
                    &quot;In-Transit&quot; between locations
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    Move request cannot be created for assets already &quot;In-Transit&quot;
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    Move request cannot be created for non-serialized assets
                  </ListItem>
                </List>
              </Stack>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              px={0.5}
            >
              <Checkbox sx={{ margin: '0px !important' }} />
              <Typography variant="body2">Don&apos;t show this message again</Typography>
            </Stack>
          </>
        }
        button1Text={'Cancel'}
        button2Text={'Proceed'}
        Button1={() => {
          handleDialogClose();
        }}
        Button2={() => {
          router.push(paths.dashboard.locations.locationAssets.createMoveRequest.index);
          handleDialogClose();
        }}
      />

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Asset(s)'}
        content={'Are you sure you want to delete the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'Asset(s) deleted successfully.');
          setDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isActivateDialogOpen}
        onClose={handleDialogClose}
        icon={faSquareCheck}
        iconBackgroundColor="#17B365"
        title={'Activate Asset(s)'}
        content={'Are you sure you want to activate the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setActivateDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Asset(s) activated successfully.');
          setActivateDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isDeactivateDialogOpen}
        onClose={handleDialogClose}
        icon={faDoNotEnter}
        iconBackgroundColor="#F79009"
        title={'Deactivate Asset(s)'}
        content={'Are you sure you want to deactivate the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeactivateDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Asset(s) deactivated successfully.');
          setDeactivateDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isInventoryDialogOpen}
        onClose={handleDialogClose}
        icon={faSwapArrows}
        iconBackgroundColor="#37B7D9"
        title={'Confirm Status Change'}
        content={
          <>
            <Typography variant="body2">
              Are you sure you want to change the status to Inventory for the selected asset(s)?
            </Typography>
            <Typography variant="body2">
              Note: Asset(s) already in the intended status will not be updated.
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setInventoryDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Inventory successfully.');
          setInventoryDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isDeployedDialogOpen}
        onClose={handleDialogClose}
        icon={faSwapArrows}
        iconBackgroundColor="#37B7D9"
        title={'Confirm Status Change'}
        content={
          <>
            <Typography variant="body2">
              Are you sure you want to change the status to Deployed for the selected asset(s)?
            </Typography>
            <Typography variant="body2">
              Note: Asset(s) already in the intended status will not be updated.
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeployedDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Deployed successfully.');
          setDeployedDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isReturnDialogOpen}
        onClose={handleDialogClose}
        icon={faSwapArrows}
        iconBackgroundColor="#37B7D9"
        title={'Confirm Status Change'}
        content={
          <>
            <Typography variant="body2">
              Are you sure you want to change the status to Returns for the selected asset(s)?
            </Typography>
            <Typography variant="body2">
              Note: Asset(s) already in the intended status will not be updated.
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setReturnDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Returns successfully.');
          setReturnDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isFaultDialogOpen}
        onClose={handleDialogClose}
        icon={faSwapArrows}
        iconBackgroundColor="#37B7D9"
        title={'Confirm Status Change'}
        content={
          <>
            <Typography variant="body2">
              Are you sure you want to change the status to Faulty for the selected asset(s)?
            </Typography>
            <Typography variant="body2">
              Note: Asset(s) already in the intended status will not be updated.
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setFaultDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Faulty successfully.');
          setFaultDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isDismantledDialogOpen}
        onClose={handleDialogClose}
        icon={faSwapArrows}
        iconBackgroundColor="#37B7D9"
        title={'Confirm Status Change'}
        content={
          <>
            <Typography variant="body2">
              Are you sure you want to change the status to Dismantled for the selected asset(s)?
            </Typography>
            <Typography variant="body2">
              Note: Asset(s) already in the intended status will not be updated.
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDismantledDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Dismantled successfully.');
          setDismantledDialogOpen(false);
        }}
      />
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};

export default Page;
