'use client';

import React, { useState, useEffect, ChangeEvent } from 'react';

import { Menu, MenuItem, Skeleton } from '@mui/material';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridRowSelectionModel } from '@mui/x-data-grid-pro';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
} from 'src/custom-components/reusable-functions/functions';
import {
  Box,
  Stack,
  Typography,
  Chip,
  IconButton,
  Card,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Autocomplete,
  Breadcrumbs,
  TextField,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical, faPlus, faCirclePlus, faArrowsRotate, faDownload, faTrash } from '@fortawesome/pro-light-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { useUI } from 'src/lib/hooks/use-ui';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/templates/nav-info';
import NextLink from 'next/link';
import { paths } from 'src/paths';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { useParams, useRouter } from 'next/navigation';
import { bomApi } from '@/app/api/assets/asset-types/bom';
import { locationsApi } from '@/app/api/locations';
import { AssetBOMUnitOfMeasure, AssetBOMStatus, BOMMaterial, BOMStatus, getStatusName, getAllowedStatusTransitions } from '@/types/bom';
import { hexToRgb, formatTimestampForExport } from '@/lib/utils/helpers';
import { createExcelPreProcess, createExcelPostProcess } from '@/lib/utils/excel-export-helpers';

// Types
interface LocationOption {
  id: string;
  name: string;
  address: string;
}

const Page = () => {
  const { bomId, bomName, bomStatus } = useParams();
  const decodedBomName = bomName ? decodeURIComponent(bomName as string) : '';
  const decodedBomId = bomId as string;
  const decodedStatusId = bomStatus ? parseInt(bomStatus as string, 10) : null;
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const apiRef = useGridApiRef();
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const loading = useLoadingDelay(1000);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [selectedMaterial, setSelectedMaterial] = React.useState<BOMMaterial | null>(null);
  const { showSnackbar } = useUI();
  const [searchValue, setSearchValue] = useState<string>('');
  const [exportAnchorEl, setExportAnchorEl] = React.useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);
  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: string | number) => {
    setAnchorProjectBtn(event.currentTarget);
    const material = bomMaterials.find(m => m.id === rowId);
    if (material) {
      setSelectedMaterial(material);
    }
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setSelectedMaterial(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };


  const columns: GridColDef[] = [
    {
      field: 'partName',
      headerName: 'Part Name',
      minWidth: 250,
      flex: 0.3,
      display: 'flex',
      hideable: false, // Fixed column
      renderHeader: () => {
        return (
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
                Part Name
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'partNumber',
      headerName: 'Part #',
      minWidth: 200,
      flex: 0.3,
      display: 'flex',
      hideable: false, // Fixed column
      renderHeader: () => {
        return (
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
                Part #
              </Typography>
            )}
          </>
        );
      },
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
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                },
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'specifications',
      headerName: 'Specifications',
      minWidth: 200,
      flex: 0.3,
      display: 'flex',
      hideable: true, // Optional column
      renderHeader: () => {
        return (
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
                Specifications
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'quantity',
      headerName: 'Quantity',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      hideable: false, // Fixed column
      renderHeader: () => {
        return (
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
                Quantity
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'unitOfMeasure',
      headerName: 'Unit of Measure',
      minWidth: 180,
      flex: 0.3,
      display: 'flex',
      hideable: false, // Fixed column
      renderHeader: () => {
        return (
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
                Unit of Measure
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'unitPrice',
      headerName: 'Unit Price (USD)',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      hideable: false, // Fixed column
      renderHeader: () => {
        return (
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
                Unit Price (USD)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'cost',
      headerName: 'Cost (USD)',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      hideable: false, // Fixed column
      renderHeader: () => {
        return (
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
                Cost (USD)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationName',
      headerName: 'Location',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      hideable: true, // Optional column
      renderHeader: () => {
        return (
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
                Location
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'sortOrder',
      headerName: 'Sort Order',
      type: 'number',
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      hideable: false,
      width: 0,
      minWidth: 0,
    },
    {
      field: 'Action',
      hideable: false,
      filterable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      minWidth: 60,
      flex: 0.1,
      align: 'right',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={30}
              height={30}
              animation="wave"
              variant="rounded"
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                handleProjectBtn(e, params.row.id);
              }}
              disabled={mainGridSelectedRows.length > 0 || (statusId !== AssetBOMStatus.Draft && statusId !== AssetBOMStatus.Rejected)}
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
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const [bomMaterials, setBomMaterials] = React.useState<BOMMaterial[]>([]);
  const [filteredBomMaterials, setFilteredBomMaterials] = React.useState<BOMMaterial[]>([]);
  const [showPagination, setShowPagination] = React.useState<boolean>(false);
  const [status, setStatus] = React.useState<string>(getStatusName(AssetBOMStatus.Draft));
  const [statusId, setStatusId] = React.useState<number>(AssetBOMStatus.Draft);
  const [bomStatuses, setBomStatuses] = React.useState<BOMStatus[]>([]);
  const [isChangingStatus, setIsChangingStatus] = React.useState<boolean>(false);

  useEffect(() => {
    if (isMounted()) {
      getBOMMaterials(decodedBomId);
      loadBOMStatuses();
    }
  }, [isMounted]);

  // Set status from URL parameter once statuses are loaded
  useEffect(() => {
    if (bomStatuses.length > 0 && decodedStatusId !== null) {
      const statusObj = bomStatuses.find(s => s.id === decodedStatusId);
      if (statusObj) {
        setStatus(statusObj.name);
        setStatusId(statusObj.id);
      }
    }
  }, [bomStatuses, decodedStatusId]);

  const loadBOMStatuses = async () => {
    try {
      const statuses = await bomApi.getBOMStatuses();
      setBomStatuses(statuses);
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || 'Failed to load BOM statuses');
      console.error('Error loading BOM statuses:', error);
    }
  };

  const handleStatusChange = async (newStatusId: number, newStatusName: string) => {
    if (newStatusId === statusId) {
      return; // Already at this status
    }

    // Map the actual status ID to the transition ID for validation
    // RequestForReview (display) maps to UnderReview (actual)
    // So we need to check if the original transition is allowed
    let transitionIdForValidation = newStatusId;
    if (statusId === AssetBOMStatus.Draft && newStatusId === AssetBOMStatus.UnderReview) {
      // Draft → UnderReview means user selected "Request for Review", so check RequestForReview transition
      transitionIdForValidation = AssetBOMStatus.RequestForReview;
    } else if (statusId === AssetBOMStatus.Rejected && newStatusId === AssetBOMStatus.UnderReview) {
      // Rejected → UnderReview means user selected "Request for Review", so check RequestForReview transition
      transitionIdForValidation = AssetBOMStatus.RequestForReview;
    }

    // Validate transition rules
    const allowedTransitions = getAllowedStatusTransitions(statusId);
    if (!allowedTransitions.includes(transitionIdForValidation)) {
      showSnackbar('error', 'This status transition is not allowed.');
      return;
    }

    // Special validation: Draft → Request for Review (which transitions to UnderReview) requires at least one material
    if (statusId === AssetBOMStatus.Draft && newStatusId === AssetBOMStatus.UnderReview) {
      if (bomMaterials.length === 0) {
        showSnackbar('error', 'Cannot submit for review. At least one material must be added to the BOM.');
        return;
      }
    }

    try {
      setIsChangingStatus(true);
      const response = await bomApi.changeBOMStatus(decodedBomId, newStatusId);
      setStatus(response.newStatus);
      setStatusId(response.newStatusId);
      
      // Set appropriate success message based on transition
      let successMessage = response.message || 'BOM status changed successfully';
      if (statusId === AssetBOMStatus.Draft && newStatusId === AssetBOMStatus.UnderReview) {
        successMessage = 'BOM submitted for review.';
      } else if (statusId === AssetBOMStatus.UnderReview && newStatusId === AssetBOMStatus.Approved) {
        successMessage = 'BOM approved successfully.';
      } else if (statusId === AssetBOMStatus.UnderReview && newStatusId === AssetBOMStatus.Rejected) {
        successMessage = 'BOM has been rejected.';
      } else if (statusId === AssetBOMStatus.Approved && newStatusId === AssetBOMStatus.Active) {
        successMessage = 'BOM is now Active.';
      } else if (statusId === AssetBOMStatus.Active && newStatusId === AssetBOMStatus.Obsolete) {
        successMessage = 'BOM marked as Obsolete.';
      }
      
      showSnackbar('success', successMessage);
      
      // Update URL with new statusId
      const newUrl = paths.dashboard.assetTypes.bom.bomFlow.index
        .replace(':bomId', decodedBomId)
        .replace(':bomName', bomName as string)
        .replace(':bomStatus', response.newStatusId.toString());
      router.replace(newUrl);
      
      // Refresh materials list in case status change affects data
      await getBOMMaterials(decodedBomId);
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || error?.error?.error || 'Failed to change BOM status');
      console.error('Error changing BOM status:', error);
    } finally {
      setIsChangingStatus(false);
    }
  };

  const getBOMMaterials = async (bomId: string) => {
    try {
      const materials = await bomApi.getBOMMaterials(bomId);
      setBomMaterials(materials);
      setFilteredBomMaterials(materials);
      setShowPagination(materials.length >= 100);
      return materials;
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || 'Failed to get BOM materials');
      console.error('Error getting BOM materials:', error);
      return [];
    }
  };

  const handleSearchFilter = (searchTerm: string) => {
    setSearchValue(searchTerm);

    if (!searchTerm.trim()) {
      setFilteredBomMaterials(bomMaterials);
      return;
    }

    const searchLower = searchTerm.toLowerCase();

    const filtered = bomMaterials.filter(material => {
      const partName = (material.partName || '').toLowerCase();
      const partNumber = (material.partNumber || '').toLowerCase();
      const specifications = (material.specifications || '').toLowerCase();
      const unitOfMeasure = (material.unitOfMeasure || '').toLowerCase();
      const locationName = (material.locationName || '').toLowerCase();

      return (
        partName.includes(searchLower) ||
        partNumber.includes(searchLower) ||
        specifications.includes(searchLower) ||
        unitOfMeasure.includes(searchLower) ||
        locationName.includes(searchLower)
      );
    });

    setFilteredBomMaterials(filtered);
  };

  const exceljsPreProcess = createExcelPreProcess('BOM Materials');
  const exceljsPostProcess = createExcelPostProcess();

  const handleExport = async (format: 'Excel' | 'Print' = 'Excel') => {
    try {
      const timestamp = formatTimestampForExport();
      const fileName = `BOM Materials - ${decodedBomName} - ${timestamp}`;

      const exportFields = ['partName', 'partNumber', 'specifications', 'quantity', 'unitOfMeasure', 'unitPrice', 'cost', 'locationName'];

      if (format === 'Print') {
        apiRef.current.exportDataAsPrint({
          fileName,
          allColumns: false,
          fields: exportFields,
        });
        showSnackbar('success', 'Print preview opened successfully');
      } else if (format === 'Excel') {
        apiRef.current.exportDataAsExcel({
          fileName,
          includeHeaders: true,
          includeColumnGroupsHeaders: false,
          allColumns: false,
          fields: exportFields,
          exceljsPreProcess,
          exceljsPostProcess,
        });
        showSnackbar('success', 'BOM materials exported successfully');
      }
    } catch (error) {
      console.error(`Error exporting ${format} file:`, error);
      showSnackbar('error', `Failed to export ${format} file`);
    }
  };

  const handleExportButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportMenuClose = () => {
    setExportAnchorEl(null);
  };

  const createDrawerOpen = async () => {
    resetForm(); // Reset form before opening in create mode
    setFormType('create');
    setEditingMaterialId(null);
    setCreateDrawer(true);
    // Load initial locations when drawer opens
    if (locationOptions.length === 0) {
      setLocationLoading(true);
      try {
        const response = await locationsApi.FetchLocationBySearch();
        if (response && Array.isArray(response)) {
          const mappedLocations: LocationOption[] = response
            .filter((loc: any) => loc && loc.locationId)
            .map((loc: any) => ({
              id: loc.locationId || '',
              name: loc.name || '',
              address: loc.address || '',
            }));
          setLocationOptions(mappedLocations);
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
        setLocationOptions([]);
      } finally {
        setLocationLoading(false);
      }
    }
  };

  const createDrawerClose = () => {
    setCreateDrawer(false);
    resetForm();
    setFormType('create');
    setEditingMaterialId(null);
  };

  const editDrawerOpen = (material: BOMMaterial) => {
    setFormType('edit');
    setEditingMaterialId(material.id);
    setPartName(material.partName);
    setPartNumber(material.partNumber);
    setSpecifications(material.specifications || '');
    setQuantity(material.quantity);
    setQuantityInput(material.quantity?.toString() || '');
    setUnitOfMeasure(material.unitOfMeasureId);
    setUnitPrice(material.unitPrice);
    setUnitPriceInput(material.unitPrice?.toString() || '');
    setLocationId(material.locationId || null);
    // Set selected location if locationId exists
    if (material.locationId && material.locationName) {
      setSelectedLocation({
        id: material.locationId,
        name: material.locationName,
        address: '',
      });
    } else {
      setSelectedLocation(null);
    }
    setLocationInputValue('');
    // Clear error messages when opening edit drawer
    setUnitPriceError('');
    setQuantityError('');
    setPartNumberError('');
    setCreateDrawer(true);
  };

  const resetForm = () => {
    setPartName('');
    setPartNumber('');
    setSpecifications('');
    setQuantity('');
    setQuantityInput('');
    setUnitOfMeasure(null);
    setUnitPrice('');
    setUnitPriceInput('');
    setLocationId(null);
    setSelectedLocation(null);
    setLocationInputValue('');
    // Clear error messages
    setUnitPriceError('');
    setQuantityError('');
    setPartNumberError('');
  };

  // Validation functions for inline validation
  const validateUnitPrice = (value: number | '', inputValue?: string): boolean => {
    if (value === '' || value === null || value === undefined) {
      setUnitPriceError('');
      return false; // Don't show error on empty, required validation happens on submit
    }

    if (isNaN(Number(value))) {
      setUnitPriceError('Invalid Unit Price. Enter up to 7 digits and 2 decimal places.');
      return false;
    }

    const numValue = Number(value);
    if (numValue < 0) {
      setUnitPriceError('Invalid Unit Price. Enter up to 7 digits and 2 decimal places.');
      return false;
    }

    // Check if value exceeds maximum (7 digits, 2 decimal places = 9999999.99)
    if (numValue > 9999999.99) {
      setUnitPriceError('Invalid Unit Price. Enter up to 7 digits and 2 decimal places.');
      return false;
    }

    // Use raw input string if available to check decimal places precisely
    const strValue = inputValue !== undefined ? inputValue : numValue.toString();
    const parts = strValue.split('.');
    const integerPart = parts[0].replace(/^-/, ''); // Remove negative sign if present
    const decimalPart = parts[1] || '';

    // Check integer part length (7 digits max)
    if (integerPart.length > 7) {
      setUnitPriceError('Invalid Unit Price. Enter up to 7 digits and 2 decimal places.');
      return false;
    }

    // Check decimal part length (2 digits max)
    if (decimalPart.length > 2) {
      setUnitPriceError('Invalid Unit Price. Enter up to 7 digits and 2 decimal places.');
      return false;
    }

    setUnitPriceError('');
    return true;
  };

  const validateQuantity = (value: number | '', inputValue?: string): boolean => {
    if (value === '' || value === null || value === undefined) {
      setQuantityError('');
      return false; // Don't show error on empty, required validation happens on submit
    }

    if (isNaN(Number(value))) {
      setQuantityError('Invalid Quantity. Enter up to 5 digits and 2 decimal places.');
      return false;
    }

    const numValue = Number(value);
    if (numValue <= 0) {
      setQuantityError('Invalid Quantity. Enter up to 5 digits and 2 decimal places.');
      return false;
    }

    // Check if value exceeds maximum (5 digits, 2 decimal places = 99999.99)
    if (numValue > 99999.99) {
      setQuantityError('Invalid Quantity. Enter up to 5 digits and 2 decimal places.');
      return false;
    }

    // Use raw input string if available to check decimal places precisely
    const strValue = inputValue !== undefined ? inputValue : numValue.toString();
    const parts = strValue.split('.');
    const integerPart = parts[0].replace(/^-/, ''); // Remove negative sign if present
    const decimalPart = parts[1] || '';

    // Check integer part length (5 digits max)
    if (integerPart.length > 5) {
      setQuantityError('Invalid Quantity. Enter up to 5 digits and 2 decimal places.');
      return false;
    }

    // Check decimal part length (2 digits max)
    if (decimalPart.length > 2) {
      setQuantityError('Invalid Quantity. Enter up to 5 digits and 2 decimal places.');
      return false;
    }

    setQuantityError('');
    return true;
  };

  const validatePartNumber = (value: string): boolean => {
    if (!value.trim()) {
      setPartNumberError('');
      return false; // Don't show error on empty, required validation happens on submit
    }

    // Check for duplicates (case-insensitive, excluding current editing material)
    const duplicateMaterial = bomMaterials.find(
      material => 
        material.partNumber.toLowerCase().trim() === value.toLowerCase().trim() &&
        material.id !== editingMaterialId
    );

    if (duplicateMaterial) {
      setPartNumberError('Part # already exists. Please enter a unique Part #.');
      return false;
    }

    setPartNumberError('');
    return true;
  };

  const validateMaterialForm = (): boolean => {
    if (!partName.trim()) {
      showSnackbar('error', 'Part Name is required');
      return false;
    }

    if (partName.length > 70) {
      showSnackbar('error', 'Part Name must not exceed 70 characters');
      return false;
    }

    if (!partNumber.trim()) {
      showSnackbar('error', 'Part Number is required');
      return false;
    }

    if (partNumber.length > 70) {
      showSnackbar('error', 'Part Number must not exceed 70 characters');
      return false;
    }

    if (specifications.length > 500) {
      showSnackbar('error', 'Specifications must not exceed 500 characters');
      return false;
    }

    if (quantity === '' || quantity === null || quantity === undefined) {
      showSnackbar('error', 'Quantity must be a valid number.');
      return false;
    }

    if (isNaN(Number(quantity))) {
      showSnackbar('error', 'Quantity must be a valid number.');
      return false;
    }

    if (Number(quantity) <= 0) {
      showSnackbar('error', 'Quantity must be greater than 0.');
      return false;
    }

    if (Number(quantity) > 99999.99) {
      showSnackbar('error', 'Quantity must not exceed 99999.99');
      return false;
    }

    if (!unitOfMeasure) {
      showSnackbar('error', 'Unit of Measure is required');
      return false;
    }

    if (unitPrice === '' || unitPrice === null || unitPrice === undefined) {
      showSnackbar('error', 'Unit Price must be a valid number.');
      return false;
    }

    if (isNaN(Number(unitPrice))) {
      showSnackbar('error', 'Unit Price must be a valid number.');
      return false;
    }

    if (Number(unitPrice) < 0) {
      showSnackbar('error', 'Unit Price cannot be negative.');
      return false;
    }

    if (Number(unitPrice) > 9900090.99) {
      showSnackbar('error', 'Unit Price must not exceed 9900090.99');
      return false;
    }

    return true;
  };

  const handleCreateMaterial = async () => {
    if (!validateMaterialForm()) {
      return;
    }

    try {
      setIsCreating(true);

      const request = {
        partName: partName.trim(),
        partNumber: partNumber.trim(),
        specifications: specifications.trim() || null,
        quantity: Number(quantity),
        unitOfMeasure: unitOfMeasure as number,
        unitPrice: Number(unitPrice),
        locationId: locationId || null,
      };

      await bomApi.createBOMMaterial(decodedBomId, request);
      showSnackbar('success', 'Material added successfully.');
      setCreateDrawer(false);
      resetForm();
      await getBOMMaterials(decodedBomId);
    } catch (error: any) {
      showSnackbar('error', error?.error?.error || error?.error?.message || 'Unable to add the material. Please try again.');
      console.error('Error creating BOM material:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateMaterial = async () => {
    if (!validateMaterialForm() || !editingMaterialId) {
      return;
    }

    try {
      setIsCreating(true);

      const request = {
        id: editingMaterialId,
        partName: partName.trim(),
        partNumber: partNumber.trim(),
        specifications: specifications.trim() || null,
        quantity: Number(quantity),
        unitOfMeasure: unitOfMeasure as number,
        unitPrice: Number(unitPrice),
        locationId: locationId || null,
      };

      await bomApi.updateBOMMaterial(decodedBomId, editingMaterialId, request);
      showSnackbar('success', 'Material details edited successfully.');
      setCreateDrawer(false);
      resetForm();
      await getBOMMaterials(decodedBomId);
    } catch (error: any) {
      showSnackbar('error', error?.error?.error || error?.error?.message || 'Failed to update material');
      console.error('Error updating BOM material:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteMaterial = async () => {
    if (!materialToDeleteId) {
      return;
    }

    try {
      await bomApi.deleteBOMMaterial(decodedBomId, materialToDeleteId);
      showSnackbar('success', 'Material deleted successfully.');
      setMaterialToDeleteId(null);
      await getBOMMaterials(decodedBomId);
    } catch (error: any) {
      showSnackbar('error', error?.error?.error || error?.error?.message || 'Failed to delete material');
      console.error('Error deleting BOM material:', error);
    }
  };

  const handleBulkDeleteMaterials = async () => {
    if (mainGridSelectedRows.length === 0) {
      return;
    }

    // Only allow deletion if BOM is in Draft status
    if (statusId !== AssetBOMStatus.Draft) {
      showSnackbar('error', 'Materials can only be deleted when BOM is in Draft status');
      return;
    }

    try {
      const deletePromises = mainGridSelectedRows.map((materialId) =>
        bomApi.deleteBOMMaterial(decodedBomId, materialId as string)
      );
      await Promise.all(deletePromises);

      showSnackbar('success', 'Materials deleted successfully.');
      setMainGridSelectedRows([]);
      setRowSelectionModel(false);
      setIsBulkDelete(false);
      await getBOMMaterials(decodedBomId);
    } catch (error: any) {
      showSnackbar('error', error?.error?.error || error?.error?.message || 'Failed to delete materials');
      console.error('Error deleting BOM materials:', error);
    }
  };

  const [partNumber, setPartNumber] = useState('');
  const [partName, setPartName] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [quantityInput, setQuantityInput] = useState<string>(''); // Track raw input for validation
  const [unitOfMeasure, setUnitOfMeasure] = useState<number | null>(null);
  const [unitPrice, setUnitPrice] = useState<number | ''>('');
  const [unitPriceInput, setUnitPriceInput] = useState<string>(''); // Track raw input for validation
  const [locationId, setLocationId] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationOption | null>(null);
  const [locationOptions, setLocationOptions] = useState<LocationOption[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [formType, setFormType] = useState<'create' | 'edit'>('create');
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [materialToDeleteId, setMaterialToDeleteId] = useState<string | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);
  
  // Error state for inline validation
  const [unitPriceError, setUnitPriceError] = useState<string>('');
  const [quantityError, setQuantityError] = useState<string>('');
  const [partNumberError, setPartNumberError] = useState<string>('');

  // Unit of measure mapping (in a real app, this would come from an API)

  const unitOfMeasureOptions = [
    { id: AssetBOMUnitOfMeasure.Unit, name: 'Unit' },
    { id: AssetBOMUnitOfMeasure.Each, name: 'Each' },
    { id: AssetBOMUnitOfMeasure.Pcs, name: 'Pcs' },
    { id: AssetBOMUnitOfMeasure.Meter, name: 'Meter' },
  ];

  // Location handlers
  const handleLocationInputChange = React.useCallback(async (event: React.SyntheticEvent, value: string, reason: string) => {
    setLocationInputValue(value);

    if (reason === 'input') {
      if (value.trim().length >= 2) {
        // User is typing - fetch with search query
        setLocationLoading(true);
        try {
          const response = await locationsApi.FetchLocationBySearch(value.trim());
          if (response && Array.isArray(response)) {
            const mappedLocations: LocationOption[] = response
              .filter((loc: any) => loc && loc.locationId)
              .map((loc: any) => ({
                id: loc.locationId || '',
                name: loc.name || '',
                address: loc.address || '',
              }));
            setLocationOptions(mappedLocations);
          }
        } catch (error) {
          console.error('Error fetching locations:', error);
          setLocationOptions([]);
        } finally {
          setLocationLoading(false);
        }
      } else if (value.trim().length === 0) {
        // User cleared the input - fetch top 10 locations again
        setLocationLoading(true);
        try {
          const response = await locationsApi.FetchLocationBySearch();
          if (response && Array.isArray(response)) {
            const mappedLocations: LocationOption[] = response
              .filter((loc: any) => loc && loc.locationId)
              .map((loc: any) => ({
                id: loc.locationId || '',
                name: loc.name || '',
                address: loc.address || '',
              }));
            setLocationOptions(mappedLocations);
          }
        } catch (error) {
          console.error('Error fetching locations:', error);
          setLocationOptions([]);
        } finally {
          setLocationLoading(false);
        }
      } else {
        // Input length is 1 - clear options
        setLocationOptions([]);
      }
    }
  }, []);

  const handleLocationChange = (event: React.SyntheticEvent, newValue: LocationOption | null) => {
    setSelectedLocation(newValue);
    setLocationId(newValue?.id || null);
  };

  const renderLocationOption = (props: React.HTMLAttributes<HTMLLIElement>, option: LocationOption) => {
    const { key, ...otherProps } = props as any;
    return (
      <li key={key} {...otherProps}>
        {option.name}
        {option.address && (
          <em
            style={{
              color: theme.palette.text.secondary,
              marginLeft: '4px',
              fontSize: '14px',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
            }}
          >
            {' - '}
            {option.address}
          </em>
        )}
      </li>
    );
  };

  const getStatusColors = (statusValue: string, statusColor?: string) => {
    // If we have a status color from the API, use it
    if (statusColor) {
      const rgb = hexToRgb(statusColor);
      return {
        backgroundColor: `rgba(${rgb}, 0.1)`,
        color: statusColor,
      };
    }

    // Fallback to hardcoded colors based on status name
    const statusName = statusValue;
    if (statusName === getStatusName(AssetBOMStatus.Draft)) {
      return {
        backgroundColor: 'rgba(0, 0, 0, 0.08)', // light gray
        color: 'rgba(0, 0, 0, 0.6)', // dark gray text
      };
    } else if (statusName === getStatusName(AssetBOMStatus.UnderReview) || statusName === getStatusName(AssetBOMStatus.RequestForReview)) {
      return {
        backgroundColor: 'rgba(247, 144, 9, 0.1)', // light orange
        color: '#F79009', // orange text
      };
    } else if (statusName === getStatusName(AssetBOMStatus.Approved)) {
      return {
        backgroundColor: 'rgba(6, 174, 212, 0.1)', // light blue/cyan
        color: '#06AED4', // blue text
      };
    } else if (statusName === getStatusName(AssetBOMStatus.Active)) {
      return {
        backgroundColor: 'rgba(16, 185, 129, 0.1)', // light green
        color: '#10B981', // green text
      };
    } else if (statusName === getStatusName(AssetBOMStatus.Obsolete)) {
      return {
        backgroundColor: 'rgba(0, 0, 0, 0.08)', // light gray
        color: 'rgba(0, 0, 0, 0.6)', // dark gray text
      };
    }
    return {
      backgroundColor: 'rgba(220, 0, 105, 0.1)',
      color: 'primary',
    };
  };

  const getCurrentStatusColor = (): string | undefined => {
    const currentStatusObj = bomStatuses.find(s => s.id === statusId);
    return currentStatusObj?.color;
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                  sx={{
                    '& .MuiBreadcrumbs-li': {
                      '& a': {
                        textDecoration: 'none',
                        fontWeight: 'normal',
                        color: 'text.primary',
                        fontSize: '20px',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      },
                      '&:last-child': {
                        '& a': {
                          fontWeight: '700',
                          cursor: 'default',
                          '&:hover': {
                            textDecoration: 'none',
                          },
                        },
                      },
                    },
                  }}
                >
                  <NextLink href={paths.dashboard.assetTypes.bom.index}>BOM</NextLink>
                  <NextLink href={paths.dashboard.assetTypes.bom.bomFlow.index.replace(':bomId', decodedBomId).replace(':bomName', bomName as string).replace(':bomStatus', bomStatus as string)}>{decodedBomName}</NextLink>
                </Breadcrumbs>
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
      <Card
        sx={{
          minHeight: 'calc(100dvh - 80px)',
          position: 'relative',
          mt: 1,
          mx: { xs: 1, sm: 2 },
        }}
      >
        <div style={{ height: 'calc(100dvh - 80px)' }}>
          <StyledDataGrid
            apiRef={apiRef}
            rows={filteredBomMaterials}
            columns={columns}
            className="editableDrawerTables"
            density="standard"
            loading={loading}
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              columns: {
                columnVisibilityModel: {
                  locationName: false,
                  sortOrder: false, // Hide sortOrder column but keep it sortable
                },
              },
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              sorting: {
                sortModel: [{ field: 'sortOrder', sort: 'desc' }], // Default sort by material added
              },
            }}
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: () =>
                searchValue.trim() ? (
                  <CustomNoResultOverlay />
                ) : (
                  <CustomNoRowsOverlay
                    text='No materials have been added to this BOM yet.'
                    description='Use the + Add button to include materials.'
                  />
                ),
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                placement: 'bottom-end',
              },
              toolbar: {
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                showSearchBar: true,
                searchPlaceholder: 'Search',
                enableRealTimeFiltering: false,
                onSearchSubmit: (value: string) => {
                  handleSearchFilter(value);
                },
                showExportButton: true,
                onExportButtonClick: handleExportButtonClick,
                exportButtonText: 'Export',
                exportButtonIcon: faDownload,
                exportMenuItems: [
                  {
                    label: 'Export',
                    icon: faDownload,
                    onClick: () => {
                      handleExport('Excel');
                      handleExportMenuClose();
                    },
                  },
                  {
                    label: 'Print',
                    icon: faArrowsRotate,
                    onClick: () => {
                      handleExport('Print');
                      handleExportMenuClose();
                    },
                  },
                ],
                showCreateButton: true,
                buttonText: 'Add',
                singleButtonIcon: faPlus,
                onCreateButtonClick: () => {
                  createDrawerOpen();
                },
                createButtonDisabled: statusId !== AssetBOMStatus.Draft && statusId !== AssetBOMStatus.Rejected,
                createButtonTooltip: statusId !== AssetBOMStatus.Draft && statusId !== AssetBOMStatus.Rejected 
                  ? 'This BOM is locked in its current status.' 
                  : undefined,
                RowSelectionModel: rowSelectionModel,
                showCustomMenuButton: mainGridSelectedRows.length > 0 && statusId === AssetBOMStatus.Draft,
                onTrashButtonClick: () => {
                  setIsBulkDelete(true);
                },
                showEllipsisButton: false,
                menuItems: [
                  {
                    text: 'Change Description',
                    onClick: () => {
                      handleClose();
                    },
                  },
                ],
                showEllipsisMenuButton: false,
                showFilterButton: false,
                showColumnsButton: true,
                showDensitySelector: false,
                toolbarSwitchView: (
                  <CustomMenuButton
                    buttonText={
                      <>
                        <Chip
                          sx={{
                            ...getStatusColors(status, getCurrentStatusColor()),
                          }}
                          size="small"
                          label={
                            <Typography
                              variant="caption"
                              sx={{
                                color: getStatusColors(status, getCurrentStatusColor()).color,
                              }}
                            >
                              {status}
                            </Typography>
                          }
                        />
                      </>
                    }
                    buttonVariant="text"
                    endIcon={faChevronDown}
                    menuItems={(() => {
                      // Get allowed transitions
                      const allowedTransitions = getAllowedStatusTransitions(statusId);
                      
                      // Map display names to actual status IDs based on current status
                      const getStatusDisplayInfo = (currentStatus: number, transitionId: number): { displayName: string; actualStatusId: number } => {
                        // Draft → Request for Review (displays "Request for Review", saves as UnderReview)
                        if (currentStatus === AssetBOMStatus.Draft && transitionId === AssetBOMStatus.RequestForReview) {
                          return { displayName: 'Request for Review', actualStatusId: AssetBOMStatus.UnderReview };
                        }
                        // UnderReview → Approve (displays "Approve", saves as Approved)
                        if (currentStatus === AssetBOMStatus.UnderReview && transitionId === AssetBOMStatus.Approved) {
                          return { displayName: 'Approve', actualStatusId: AssetBOMStatus.Approved };
                        }
                        // UnderReview → Reject (displays "Reject", saves as Rejected)
                        if (currentStatus === AssetBOMStatus.UnderReview && transitionId === AssetBOMStatus.Rejected) {
                          return { displayName: 'Reject', actualStatusId: AssetBOMStatus.Rejected };
                        }
                        // Rejected → Request for Review (displays "Request for Review", saves as UnderReview)
                        if (currentStatus === AssetBOMStatus.Rejected && transitionId === AssetBOMStatus.RequestForReview) {
                          return { displayName: 'Request for Review', actualStatusId: AssetBOMStatus.UnderReview };
                        }
                        // For other transitions, use the status name from API or fallback
                        const statusObj = bomStatuses.find(s => s.id === transitionId);
                        return {
                          displayName: statusObj?.name || getStatusName(transitionId),
                          actualStatusId: transitionId,
                        };
                      };
                      
                      return allowedTransitions
                        .map(transitionId => getStatusDisplayInfo(statusId, transitionId))
                        .map(({ displayName, actualStatusId }) => ({
                          title: displayName,
                          onClick: () => {
                            if (!isChangingStatus) {
                              handleStatusChange(actualStatusId, displayName);
                            }
                          },
                        }));
                    })()}
                  />
                ),
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
            }}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            disableVirtualization
            onRowSelectionModelChange={(newRowSelectionModel: any) => {
              {
                newRowSelectionModel.length > 0
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
                setMainGridSelectedRows(newRowSelectionModel);
              }
            }}
          />
        </div>
      </Card>

      <Menu
        id='export-options-menu'
        anchorEl={exportAnchorEl}
        open={openExportMenu}
        onClose={handleExportMenuClose}
        MenuListProps={{
          'aria-labelledby': 'export-options-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            handleExport('Excel');
            handleExportMenuClose();
          }}
        >
          <FontAwesomeIcon icon={faDownload} style={{ marginRight: '8px' }} />
          Export
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleExport('Print');
            handleExportMenuClose();
          }}
        >
          <FontAwesomeIcon icon={faArrowsRotate} style={{ marginRight: '8px' }} />
          Print
        </MenuItem>
      </Menu>

      <Menu
        id="project-menu"
        anchorEl={anchorProjectBtn}
        open={Boolean(anchorProjectBtn)}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        {(statusId === AssetBOMStatus.Draft || statusId === AssetBOMStatus.Rejected) && (
          <MenuItem
            onClick={() => {
              if (selectedMaterial) {
                editDrawerOpen(selectedMaterial);
              }
              handleClose();
            }}
          >
            Edit
          </MenuItem>
        )}
        {statusId === AssetBOMStatus.Draft && (
          <MenuItem
            onClick={() => {
              if (selectedMaterial) {
                setMaterialToDeleteId(selectedMaterial.id);
              }
              handleClose();
            }}
          >
            Delete
          </MenuItem>
        )}
      </Menu>

      <CustomDialog
        isOpen={materialToDeleteId !== null}
        onClose={() => setMaterialToDeleteId(null)}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title='Delete Material?'
        content='Are you sure you want to delete this material?'
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setMaterialToDeleteId(null);
        }}
        Button2={async () => {
          await handleDeleteMaterial();
        }}
      />

      <CustomDialog
        isOpen={isBulkDelete}
        onClose={() => {
          setIsBulkDelete(false);
        }}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title='Delete Materials?'
        content='Are you sure you want to delete the selected materials?'
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setIsBulkDelete(false);
        }}
        Button2={async () => {
          await handleBulkDeleteMaterials();
        }}
      />

      <CustomDrawer
        isOpen={createDrawer}
        onClose={createDrawerClose}
        title={formType === 'edit' ? decodedBomName : 'BOM'}
        subTitle={formType === 'edit' ? 'Edit Material' : 'Add Material'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setCreateDrawer(false);
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={formType === 'edit' ? handleUpdateMaterial : handleCreateMaterial}
              color="primary"
              variant="contained"
              disabled={
                !partName.trim() ||
                !partNumber.trim() ||
                !quantity ||
                !unitOfMeasure ||
                !unitPrice ||
                isCreating
              }
            >
              {isCreating ? (formType === 'edit' ? 'Saving...' : 'Adding...') : (formType === 'edit' ? 'Save' : 'Add')}
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 120px)' }}>
            <Stack
              mt={1}
              pr={1}
            >
              <Table
                className="editable-tasks-drawer noRowBorders standardPadding"
                sx={{
                  minWidth: { xs: 'auto', sm: 700 },
                  '& .MuiTableCell-body:first-child': {
                    width: { xs: 'auto', sm: '226px' },
                    color: 'text.secondary',
                  },
                }}
              >
                <TableBody>
                  <TableRow>
                    <TableCell>
                      Part Name <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        placeholder="Part Name"
                        fullWidth
                        value={partName}
                        onChange={(e) => setPartName(e.target.value)}
                        inputProps={{
                          maxLength: 70,
                        }}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            overflow: 'hidden',
                          },
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Part # <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        placeholder="Part Number"
                        fullWidth
                        value={partNumber}
                        onChange={(e) => {
                          setPartNumber(e.target.value);
                          // Clear error when user starts typing
                          if (partNumberError) {
                            setPartNumberError('');
                          }
                        }}
                        onBlur={() => validatePartNumber(partNumber)}
                        error={!!partNumberError}
                        helperText={partNumberError}
                        inputProps={{
                          maxLength: 70,
                        }}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            overflow: 'hidden',
                          },
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Specifications</TableCell>
                    <TableCell>
                      <TextField
                        className="no-label-textarea-field"
                        placeholder="Add Specifications"
                        fullWidth
                        multiline={true}
                        rows={3}
                        value={specifications}
                        onChange={(e) => setSpecifications(e.target.value)}
                        inputProps={{
                          maxLength: 500,
                        }}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            overflow: 'hidden', // Prevent scrollbar from appearing
                          },
                        }}
                      />
                      <div
                        style={{
                          textAlign: 'right',
                          margin: '5px 10px -10px auto',
                          fontSize: '0.75em',
                          fontWeight: 300,
                        }}
                      >{`${specifications.length}/500`}</div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Quantity <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Quantity"
                        type="number"
                        value={quantity}
                        onChange={(e) => {
                          const value = e.target.value;
                          setQuantityInput(value); // Track raw input
                          setQuantity(value === '' ? '' : parseFloat(value) || '');
                          // Clear error when user starts typing
                          if (quantityError) {
                            setQuantityError('');
                          }
                        }}
                        onBlur={() => validateQuantity(quantity, quantityInput)}
                        error={!!quantityError}
                        helperText={quantityError}
                        inputProps={{
                          min: 0.01,
                          max: 99999.99,
                          step: 0.01,
                        }}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            overflow: 'hidden',
                          },
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Unit of Measure <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        options={unitOfMeasureOptions}
                        getOptionLabel={(option) => (typeof option === 'string' ? option : option.name)}
                        value={unitOfMeasureOptions.find((uom) => uom.id === unitOfMeasure) || null}
                        onChange={(_, newValue) => {
                          setUnitOfMeasure(newValue ? newValue.id : null);
                        }}
                        fullWidth
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Unit of Measure"
                            sx={{ flexGrow: 1 }}
                            className="no-label-autocomplete-field"
                          />
                        )}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            paddingBottom: '8px',
                            paddingTop: '8px',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Unit Price (USD) <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Unit Price"
                        type="number"
                        value={unitPrice}
                        onChange={(e) => {
                          const value = e.target.value;
                          setUnitPriceInput(value); // Track raw input
                          setUnitPrice(value === '' ? '' : parseFloat(value) || '');
                          // Clear error when user starts typing
                          if (unitPriceError) {
                            setUnitPriceError('');
                          }
                        }}
                        onBlur={() => validateUnitPrice(unitPrice, unitPriceInput)}
                        error={!!unitPriceError}
                        helperText={unitPriceError}
                        inputProps={{
                          min: 0,
                          max: 9900090.99,
                          step: 0.01,
                        }}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            overflow: 'hidden',
                          },
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Cost (USD)</TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Cost"
                        type="number"
                        value={
                          quantity && unitPrice
                            ? (Number(quantity) * Number(unitPrice)).toFixed(2)
                            : ''
                        }
                        disabled
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            overflow: 'hidden',
                          },
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Location</TableCell>
                    <TableCell>
                      <Autocomplete
                        id='Location'
                        className='no-label-autocomplete-field'
                        fullWidth
                        options={locationOptions}
                        getOptionLabel={option => (typeof option === 'object' && option?.name ? option.name : '')}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        renderOption={renderLocationOption}
                        onChange={handleLocationChange}
                        onInputChange={handleLocationInputChange}
                        inputValue={locationInputValue}
                        value={selectedLocation}
                        loading={locationLoading}
                        filterSelectedOptions
                        noOptionsText={locationInputValue.length < 2 ? 'Type at least 2 characters to search' : 'No locations found'}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiFilledInput-root': {
                            pt: 1,
                            pb: 0,
                          },
                          '& .MuiInputBase-input': { marginTop: '8px' },
                          '& .MuiInputBase-root': {
                            paddingBottom: '8px',
                            paddingTop: '8px',
                          },
                          mb: 1,
                        }}
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            placeholder='Select Location'
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {locationLoading ? <CircularProgress color='inherit' size={20} /> : null}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>

                  {/* <TableRow>
                    <TableCell>
                      Manufacturer <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                        sx={{
                          width: '100%',
                        }}
                      >
                        <Autocomplete
                          options={manufacturerList.map((type) => type.name)}
                          className="no-label-autocomplete-field"
                          value={manufacturerValue}
                          onChange={handleManufacturerChange}
                          disabled={!isManufacturerEnabled}
                          sx={{ flexGrow: 1 }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              placeholder="Manufacturer"
                              sx={{ flexGrow: 1 }}
                            />
                          )}
                        />

                        <Link
                          color="primary"
                          sx={{ cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '30px' }}
                          onClick={manufacturerDrawerOpen}
                        >
                          <FontAwesomeIcon icon={faCirclePlus} />
                        </Link>
                      </Stack>
                    </TableCell>
                  </TableRow> */}
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
    </>
  );
};

export default Page;
