'use client';

import {
  Box,
  Button,
  Card,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  styled,
  Menu,
  InputAdornment,
  Avatar,
  Skeleton,
  Typography,
} from '@mui/material';
import React, { ElementRef, useEffect, useState, useMemo, useRef } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'next/navigation';
import {
  DataGridPro,
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  GridDensity,
} from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faMagnifyingGlass,
  faTableColumns,
  faBars,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import NextLink from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  formatCustomCompleteDate,
  formatCustomTime,
  replaceWithAnchorTag,
  StyledDataGrid,
  stringAvatar,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { rows } from 'src/app/dashboard/assets/asset-listing/material-request-details/table-data/material-request';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import BannerComponent from 'src/components/bannercomponent/banner-component';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  category: string[];
  action: string[];
  performedBy: string[];
  'date&Time': Date | null;
};

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [category, setCategory] = useState<filterHeaderType[]>([]); // Specify the type here
  const [action, setAction] = useState<filterHeaderType[]>([]);
  const [createdBy, setCreatedBy] = useState<filterHeaderType[]>([]);
  const [dateTime, setDateTime] = useState<Date | null>(null);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Date & Time': null, // Can handle both single date or date range
  });

  const [initialCategory, setInitialCategory] = useState<filterHeaderType[]>([]);
  const [initialAction, setInitialAction] = useState<filterHeaderType[]>([]);
  const [initialPerformedBy, setInitialPerformedBy] = useState<filterHeaderType[]>([]);

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'category',
      headerName: 'Asset Category',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Asset Category
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={100}
          />
        ) : (
          params.value
        ),
    },

    {
      field: 'partNumber',
      headerName: 'Part Number',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Part Number
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={100}
          />
        ) : (
          params.value
        ),
    },
    {
      field: 'partName',
      headerName: 'Part Name',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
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
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={100}
          />
        ) : (
          params.value
        ),
    },
    {
      field: 'manufacturer',
      headerName: 'Manufacturer',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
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
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={100}
          />
        ) : (
          params.value
        ),
    },
    {
      field: 'description',
      headerName: 'Description',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={200}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Description
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={200}
          />
        ) : (
          params.value
        ),
    },
    {
      field: 'requiredQuantity',
      headerName: 'Required Quantity',
      minWidth: 100,
      flex: 0.1,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Required Quantity
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={100}
          />
        ) : (
          params.value
        ),
    },
    {
      field: 'issuedQuantity',
      headerName: 'Issued Quantity',
      minWidth: 100,
      flex: 0.1,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Issued Quantity
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={100}
          />
        ) : (
          params.value
        ),
    },
    {
      field: 'deliveredQuantity',
      headerName: 'Delivered Quantity',
      minWidth: 100,
      flex: 0.1,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Delivered Quantity
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton
            animation="wave"
            width={100}
          />
        ) : (
          params.value
        ),
    },
  ];

  const [storedBannerState, setStoredBannerState] = useState<boolean>(false);
  const [bannerState, setBannerState] = useState<boolean>(false);

  const handleBannerStateChange = (state: boolean) => {
    setBannerState(state);
  };

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const initialColors = rows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    const storedState = localStorage.getItem('Banner') === 'true';
    setStoredBannerState(storedState);
    setBannerState(storedState);

    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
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
                    href={paths.dashboard.assets.materialRequest.index}
                    variant="h2"
                  >
                    Material Request
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    SMR00002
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
      <Stack>
        <Card>
          <div
            style={{
              height:
                storedBannerState || bannerState
                  ? tabletSize
                    ? 'calc(100vh - 221px)'
                    : 'calc(100vh - 132px)'
                  : tabletSize
                  ? 'calc(100vh - 345px)'
                  : 'calc(100vh - 238px)',
            }}
          >
            <StyledDataGrid
              rows={rows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity) => setDensity(newDensity)}
              sx={dataGridStylesListView}
              pagination
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 500,
                  },
                },
                //sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
              }}
              getRowClassName={(params) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100, 500]}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                panel: {
                  anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                  ...(isFilterActive === false && {
                    placement: 'bottom-end',
                  }),
                },
                toolbar: {
                  // setFilterButtonEl,
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  showFilterButton: false,
                  // onCustomFilterButtonClick,
                  // showCustomFilterButton: false,
                  // appliedFilterCount, // Use memoized filter count here
                  // resetFilters,
                },
              }}
              // slots={{
              //   toolbar: () => <CustomToolbar loadingState={loading} />,
              //   noRowsOverlay: CustomNoRowsOverlay,
              //   noResultsOverlay: CustomNoResultOverlay,
              // }}
              /* 
            slotProps={{
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
            }} */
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
      </Stack>
      <Menu
        id="project-menu"
        anchorEl={anchorProjectBtn}
        open={openProjectBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem onClick={handleClose}>Edit</MenuItem>
        <MenuItem onClick={handleClose}>Delete</MenuItem>
      </Menu>
      {/* Use the AdvancedFiltersPanel component */}
      {/* <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        handleDateChange={handleDateChange} // Pass the date change handler
        appliedFilters={appliedFilters}
      /> */}
    </>
  );
};

export default Page;
