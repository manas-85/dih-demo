import React, {useState, ChangeEvent, useEffect, useCallback} from 'react';
import {Menu, MenuItem, Skeleton} from '@mui/material';
import {dataGridStylesListView} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {GridColDef, GridRowSelectionModel} from '@mui/x-data-grid-pro';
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
    Link,
    Card,
    Table,
    TableBody,
    TableRow,
    TableCell,
    Button,
    Autocomplete,
    TextField,
} from '@mui/material';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faEllipsisStrokeVertical, faPlus, faCirclePlus, faTrash} from '@fortawesome/pro-light-svg-icons';
import {CustomToolbar} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import {Scrollbar} from 'src/components/scrollbar';
import {useUI} from 'src/lib/hooks/use-ui';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import MuiPhoneNumber from 'mui-phone-number';
import {partDefinitionsApi} from '@/app/api/assets/asset-types/part-definitions';
import {manufacturersApi} from '@/app/api/assets/asset-types/manufacturers';
import {PartDefinition, CreatePartDefinitionRequest, UpdatePartDefinitionRequest} from '@/types/part-definitions';
import {CreateManufacturerRequest, Manufacturer} from '@/types/manufacturer-management';
import {ManufacturerSelector} from 'src/custom-components/manufacturer-management';

interface PartDefinationProps {
    assetTypeId: string;
}

export const PartDefination = ({assetTypeId}: PartDefinationProps) => {
    const loading = useLoadingDelay(1000);
    const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
    const {showSnackbar} = useUI();
    const [partDefinitions, setPartDefinitions] = useState<PartDefinition[]>([]);
    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [selectedPartDefinition, setSelectedPartDefinition] = useState<PartDefinition | null>(null);
    const [searchValue, setSearchValue] = useState<string>('');
    const [isCreatingPartDefinition, setIsCreatingPartDefinition] = useState<boolean>(false);
    const [isCreatingManufacturer, setIsCreatingManufacturer] = useState<boolean>(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
    const [partToDelete, setPartToDelete] = useState<PartDefinition | null>(null);
    const [partsToDelete, setPartsToDelete] = useState<PartDefinition[]>([]);
    const [isDeletingPartDefinition, setIsDeletingPartDefinition] = useState<boolean>(false);
    const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
    const [isFilterActive, setIsFilterActive] = useState<boolean>(false);

    const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: string) => {
        setAnchorProjectBtn(event.currentTarget);
        const currentRow = document.querySelector('[data-id="' + rowId + '"]');
        setTimeout(() => {
            if (currentRow) {
                currentRow.classList.add('Mui-hovered');
            }
        }, 0);
        const partDef = partDefinitions.find((pd) => pd.id === rowId);
        setSelectedPartDefinition(partDef || null);
    };

    const handleClose = () => {
        setAnchorProjectBtn(null);
        const hoveredRow = document.querySelectorAll('.Mui-hovered');
        hoveredRow.forEach((row) => {
            row.classList.remove('Mui-hovered');
        });
        setSelectedPartDefinition(null);
    };

    const fetchPartDefinitions = useCallback(async () => {
        if (!assetTypeId) return;
        try {
            setIsLoading(true);
            const data = await partDefinitionsApi.getPartDefinitionsByAssetType(assetTypeId);
            setPartDefinitions(data);
        } catch (error) {
            console.error('Error fetching part definitions:', error);
            showSnackbar('error', 'Failed to load part definitions');
        } finally {
            setIsLoading(false);
        }
    }, [assetTypeId, showSnackbar]);

    const fetchManufacturers = useCallback(async () => {
        try {
            const data = await manufacturersApi.getAllManufacturers();
            setManufacturers(data);
        } catch (error) {
            console.error('Error fetching manufacturers:', error);
            showSnackbar('error', 'Failed to load manufacturers');
        }
    }, [showSnackbar]);

    useEffect(() => {
        if (assetTypeId) {
            fetchPartDefinitions();
            fetchManufacturers();
        }
    }, [assetTypeId, fetchPartDefinitions, fetchManufacturers]);

    const columns: GridColDef[] = [
        {
            field: 'partNumber',
            headerName: 'Part Number',
            minWidth: 240,
            flex: 0.4,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading || isLoading ? (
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
                                Part Number
                            </Typography>
                        )}
                    </>
                );
            },
            renderCell: (params: any) => (
                <>
                    {loading || isLoading ? (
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
                            <Link href={''}>{params.value || '-'}</Link>
                        </Box>
                    )}
                </>
            ),
        },
        {
            field: 'partName',
            headerName: 'Part Name',
            minWidth: 400,
            flex: 0.6,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading || isLoading ? (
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
            renderCell: (params: any) => <>{loading || isLoading ? <Skeleton width={170}/> : params.value}</>,
        },
        {
            field: 'manufacturerName',
            headerName: 'Manufacturer',
            minWidth: 150,
            flex: 0.3,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading || isLoading ? (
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
                                Manufacturer
                            </Typography>
                        )}
                    </>
                );
            },
            renderCell: (params: any) => (
                <>
                    {loading || isLoading ? (
                        <Skeleton width={170}/>
                    ) : (
                        <Box>
                            <Stack
                                direction="row"
                                gap={1}
                                alignItems="center"
                            >
                                {params.value || '-'}
                            </Stack>
                        </Box>
                    )}
                </>
            ),
        },
        {
            field: 'description',
            headerName: 'Description',
            minWidth: 150,
            flex: 0.3,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading || isLoading ? (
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
                );
            },
            renderCell: (params: any) => (
                <>
                    {loading || isLoading ? (
                        <Skeleton width={170}/>
                    ) : (
                        <Box>
                            <Stack
                                direction="row"
                                gap={1}
                                alignItems="center"
                            >
                                {params.value || '-'}
                            </Stack>
                        </Box>
                    )}
                </>
            ),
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
                    {loading || isLoading ? (
                        <Skeleton
                            width={30}
                            height={30}
                            animation="wave"
                            variant="rounded"
                        />
                    ) : (
                        <IconButton
                            aria-label="project-menu"
                            sx={{width: '34px'}}
                            onClick={(e) => {
                                handleProjectBtn(e, params.row.id);
                            }}
                            disabled={mainGridSelectedRows.length > 1}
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
    const showPagination = partDefinitions.length >= 100;
    const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
    const [createDrawer, setCreateDrawer] = React.useState(false);

    const createDrawerOpen = () => {
        setCreateDrawer(true);
        setPartNumber('');
        setPartName('');
        setDescription('');
        setManufacturerValue('');
        setSelectedPartDefinition(null);
        setFieldErrors({});
        setTouchedFields({name: false, partNumber: false, partName: false});
    };

    const createDrawerClose = () => {
        setCreateDrawer(false);
        setPartNumber('');
        setPartName('');
        setDescription('');
        setManufacturerValue('');
        setSelectedPartDefinition(null);
        setFieldErrors({});
        setTouchedFields({name: false, partNumber: false, partName: false});
    };

    const [openManufacturerDrawer, setOpenManufacturerDrawer] = React.useState(false);

    const manufacturerDrawerOpen = () => {
        setOpenManufacturerDrawer(true);
    };
    const manufacturerDrawerClose = () => {
        setOpenManufacturerDrawer(false);
        setNewManufacturerName('');
        setPhoneNumber('');
        setEmail('');
        setAddress('');
        setIdentifierNo('');
        setTouchedFields({name: false, partNumber: false, partName: false});
    };
    const handleManufacturerChange = (event: React.SyntheticEvent, newValue: any) => {
        setManufacturerValue(newValue);
    };

    const [partNumber, setPartNumber] = useState('');
    const [partName, setPartName] = useState('');
    const isManufacturerEnabled = Boolean(partNumber?.trim() && partName?.trim());
    const [description, setDescription] = useState('');
    const [address, setAddress] = useState('');
    const maxLength = 500;
    const partNameMaxLength = 70;
    const [manufacturerValue, setManufacturerValue] = useState('');
    const [newManufacturerName, setNewManufacturerName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [email, setEmail] = useState('');
    const [identifierNo, setIdentifierNo] = useState('');
    const [touchedFields, setTouchedFields] = useState({name: false, partNumber: false, partName: false});
    const [fieldErrors, setFieldErrors] = useState<{ partNumber?: string; partName?: string }>({});
    const isAddButtonDisabled = !newManufacturerName?.trim();
    const isCreateButtonDisabled = !partNumber?.trim() || !partName?.trim();

    const handleDescriptionChange = (event: any) => {
        setDescription(event.target.value.slice(0, maxLength));
    };

    const handlePartNameChange = (event: any) => {
        const value = event.target.value.slice(0, partNameMaxLength);
        setPartName(value);
        setTouchedFields({...touchedFields, partName: true});
        // Clear error when user starts typing
        if (fieldErrors.partName) {
            setFieldErrors({...fieldErrors, partName: undefined});
        }
    };

    const handlePartNumberChange = (event: any) => {
        const value = event.target.value;
        setPartNumber(value);
        setTouchedFields({...touchedFields, partNumber: true});
        // Clear error when user starts typing
        if (fieldErrors.partNumber) {
            setFieldErrors({...fieldErrors, partNumber: undefined});
        }
    };

    const handleAddressChange = (event: any) => {
        setAddress(event.target.value.slice(0, maxLength));
    };

    const handleOnChange = (value: string | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const phoneValue = typeof value === 'string' ? value : value.target.value;
        setPhoneNumber(phoneValue);
    };

    const handleAddManufacturer = async () => {
        if (!newManufacturerName?.trim() || isCreatingManufacturer) return;

        try {
            setIsCreatingManufacturer(true);
            const request: CreateManufacturerRequest = {
                manufacturerName: newManufacturerName?.trim() || '',
                phoneNo: phoneNumber || null,
                email: email || null,
                address: address || null,
                identifierNo: identifierNo || null,
            };

            const response = await manufacturersApi.createManufacturer(request);
            showSnackbar('success', 'Manufacturer created successfully');
            await fetchManufacturers();
            setManufacturerValue(response.manufacturerName);
            manufacturerDrawerClose();
        } catch (error) {
            console.error('Error creating manufacturer:', error);
            showSnackbar('error', 'Failed to create manufacturer');
        } finally {
            setIsCreatingManufacturer(false);
        }
    };

    const validatePartDefinition = (): boolean => {
        const errors: { partNumber?: string; partName?: string } = {};

        // Validate Part Number (mandatory)
        if (!partNumber?.trim()) {
            errors.partNumber = 'Part number is required';
        } else {
            // Check for duplicate part number
            const duplicate = partDefinitions.find(
                (pd) => pd.partNumber?.toLowerCase() === partNumber.trim().toLowerCase() && pd.id !== selectedPartDefinition?.id
            );
            if (duplicate) {
                errors.partNumber = 'Part number already exists';
            }
        }

        // Validate Part Name (mandatory, max 70 chars)
        if (!partName?.trim()) {
            errors.partName = 'Part name is required';
        } else if (partName.trim().length > partNameMaxLength) {
            errors.partName = `Part name must be ${partNameMaxLength} characters or less`;
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleCreatePartDefinition = async () => {
        if (!assetTypeId || isCreatingPartDefinition) return;

        // Validate fields
        if (!validatePartDefinition()) {
            showSnackbar('error', 'Please fill all required fields');
            return;
        }

        try {
            setIsCreatingPartDefinition(true);
            const selectedManufacturer = manufacturers.find((m) => m.manufacturerName === manufacturerValue);
            const request: CreatePartDefinitionRequest = {
                partName: partName.trim(),
                partNumber: partNumber.trim(),
                description: description?.trim() || null,
                manufacturerId: selectedManufacturer?.id || null,
            };

            await partDefinitionsApi.createPartDefinition(assetTypeId, request);

            // Close the drawer first before showing success message
            createDrawerClose();

            // Fetch the updated list
            await fetchPartDefinitions();

            // Show success message after list is updated
            showSnackbar('success', 'Part definition created successfully');
        } catch (error: any) {
            console.error('Error creating part definition:', error);
            const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create part definition';

            // Handle specific error cases
            if (errorMessage.toLowerCase().includes('duplicate') || errorMessage.toLowerCase().includes('already exists')) {
                setFieldErrors({partNumber: 'Part number already exists'});
                showSnackbar('error', 'Part number already exists');
            } else if (errorMessage.toLowerCase().includes('required') || errorMessage.toLowerCase().includes('mandatory')) {
                showSnackbar('error', 'Please fill all required fields');
            } else {
                showSnackbar('error', errorMessage);
            }
        } finally {
            setIsCreatingPartDefinition(false);
        }
    };

    const handleEditPartDefinition = () => {
        if (!selectedPartDefinition) return;
        // Store the selected part definition before closing the menu
        const partDefToEdit = selectedPartDefinition;
        handleClose();
        // Set form fields and open drawer after closing menu
        setPartNumber(partDefToEdit.partNumber || '');
        setPartName(partDefToEdit.partName);
        setDescription(partDefToEdit.description || '');
        setManufacturerValue(partDefToEdit.manufacturerName || '');
        setSelectedPartDefinition(partDefToEdit);
        setCreateDrawer(true);
    };

    const handleUpdatePartDefinition = async () => {
        if (!assetTypeId || !selectedPartDefinition || isCreatingPartDefinition) return;

        // Validate fields
        if (!validatePartDefinition()) {
            showSnackbar('error', 'Please fill all required fields');
            return;
        }

        try {
            setIsCreatingPartDefinition(true);
            const selectedManufacturer = manufacturers.find((m) => m.manufacturerName === manufacturerValue);
            const request: UpdatePartDefinitionRequest = {
                partName: partName.trim(),
                partNumber: partNumber.trim(),
                description: description?.trim() || null,
                manufacturerId: selectedManufacturer?.id || null,
            };

            await partDefinitionsApi.updatePartDefinition(assetTypeId, selectedPartDefinition.id, request);

            // Close the drawer and reset state first
            createDrawerClose();
            setSelectedPartDefinition(null);

            // Fetch the updated list
            await fetchPartDefinitions();

            // Show success message after list is updated
            showSnackbar('success', 'Part definition updated successfully');
        } catch (error: any) {
            console.error('Error updating part definition:', error);
            const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update part definition';

            // Handle specific error cases
            if (errorMessage.toLowerCase().includes('duplicate') || errorMessage.toLowerCase().includes('already exists')) {
                setFieldErrors({partNumber: 'Part number already exists'});
                showSnackbar('error', 'Part number already exists');
            } else if (errorMessage.toLowerCase().includes('required') || errorMessage.toLowerCase().includes('mandatory')) {
                showSnackbar('error', 'Please fill all required fields');
            } else {
                showSnackbar('error', errorMessage);
            }
        } finally {
            setIsCreatingPartDefinition(false);
        }
    };

    const handleDeleteClick = (isBulk: boolean = false) => {
        if (isBulk) {
            // Bulk delete - get all selected parts
            const selectedParts = partDefinitions.filter((pd) => mainGridSelectedRows.includes(pd.id));
            if (selectedParts.length === 0) return;
            setPartsToDelete(selectedParts);
            setPartToDelete(null);
            setIsDeleteDialogOpen(true);
        } else {
            // Single delete
            if (!selectedPartDefinition) return;
            setPartToDelete(selectedPartDefinition);
            setPartsToDelete([]);
            setIsDeleteDialogOpen(true);
            handleClose();
        }
    };

    const handleDeleteConfirm = async () => {
        if (!assetTypeId || isDeletingPartDefinition) return;

        const isBulkDelete = partsToDelete.length > 0;
        const partsToProcess = isBulkDelete ? partsToDelete : partToDelete ? [partToDelete] : [];

        if (partsToProcess.length === 0) return;

        try {
            setIsDeletingPartDefinition(true);
            const deletePromises = partsToProcess.map((part) =>
                partDefinitionsApi.deletePartDefinition(assetTypeId, part.id)
            );

            await Promise.all(deletePromises);

            if (isBulkDelete) {
                showSnackbar('success', `${partsToDelete.length} part definition(s) deleted successfully`);
            } else {
                showSnackbar('success', 'Part definition deleted successfully');
            }

            await fetchPartDefinitions();
            setIsDeleteDialogOpen(false);
            setPartToDelete(null);
            setPartsToDelete([]);
            setSelectedPartDefinition(null);
            setMainGridSelectedRows([]);
        } catch (error: any) {
            console.error('Error deleting part definition(s):', error);
            const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete part definition(s)';

            // Handle specific error cases
            if (errorMessage.toLowerCase().includes('linked') || errorMessage.toLowerCase().includes('in use')) {
                if (isBulkDelete) {
                    showSnackbar('error', 'Some parts cannot be deleted because they are currently linked to active assets');
                } else {
                    showSnackbar('error', 'This part cannot be deleted because it is currently linked to active assets');
                }
            } else {
                showSnackbar('error', 'Unable to delete the part definition(s). Please try again.');
            }
            setIsDeleteDialogOpen(false);
            setPartToDelete(null);
            setPartsToDelete([]);
        } finally {
            setIsDeletingPartDefinition(false);
        }
    };

    const handleDeleteCancel = () => {
        setIsDeleteDialogOpen(false);
        setPartToDelete(null);
        setPartsToDelete([]);
    };

    const handleSearchSubmit = (searchQuery: string) => {
        setSearchValue(searchQuery);
    };

    const filteredPartDefinitions = React.useMemo(() => {
        if (!searchValue.trim()) {
            return partDefinitions;
        }

        const searchTerm = searchValue.toLowerCase().trim();
        return partDefinitions.filter((partDef) => {
            const partNumber = (partDef.partNumber || '').toLowerCase();
            const partName = (partDef.partName || '').toLowerCase();
            const manufacturerName = (partDef.manufacturerName || '').toLowerCase();
            const description = (partDef.description || '').toLowerCase();

            return (
                partNumber.includes(searchTerm) ||
                partName.includes(searchTerm) ||
                manufacturerName.includes(searchTerm) ||
                description.includes(searchTerm)
            );
        });
    }, [partDefinitions, searchValue]);

    return (
        <>
            <Card
                sx={{
                    minHeight: 'calc(100vh - 126px)',
                    position: 'relative',
                    mt: 2,
                    marginLeft: 2,
                    marginRight: 2,
                }}
            >
                <div style={{height: 'calc(100vh - 126px)'}}>
                    <StyledDataGrid
                        rows={filteredPartDefinitions}
                        columns={columns}
                        className="editableDrawerTables"
                        density="standard"
                        sx={dataGridStylesListView}
                        pagination={showPagination}
                        loading={isLoading}
                        quickFilterValues={[]}
                        initialState={{
                            pagination: {
                                paginationModel: {
                                    pageSize: 50,
                                },
                            },
                            sorting: {
                                sortModel: [{field: 'partNumber', sort: 'asc'}],
                            },
                        }}
                        slots={{
                            toolbar: CustomToolbar,
                            noRowsOverlay: () =>
                                searchValue.trim() ? (
                                    <CustomNoResultOverlay/>
                                ) : (
                                    <CustomNoRowsOverlay
                                        text="No part definitions created yet"
                                        description="Use the + Add button to create the first part definition for this asset type"
                                    />
                                ),
                            noResultsOverlay: CustomNoResultOverlay,
                        }}
                        slotProps={{
                            panel: {
                                anchorEl: isFilterActive ? filterButtonEl : anchorProjectBtn,
                            },
                            toolbar: {
                                loadingState: loading || isLoading,
                                showCreateButton: true,
                                buttonText: 'Add',
                                singleButtonIcon: faPlus,
                                onCreateButtonClick: () => {
                                    createDrawerOpen();
                                },
                                RowSelectionModel: rowSelectionModel,
                                showCustomMenuButton: false,
                                showSearchBar: true,
                                searchPlaceholder: 'Search',
                                searchValue: searchValue,
                                enableRealTimeFiltering: false,
                                onSearchSubmit: handleSearchSubmit,
                                onTrashButtonClick: async () => {
                                    if (mainGridSelectedRows.length === 1) {
                                        const selectedId = mainGridSelectedRows[0] as string;
                                        const partDef = partDefinitions.find((pd) => pd.id === selectedId);
                                        if (partDef) {
                                            setSelectedPartDefinition(partDef);
                                            handleDeleteClick(false);
                                        }
                                    } else if (mainGridSelectedRows.length > 1) {
                                        handleDeleteClick(true);
                                    } else {
                                        showSnackbar('error', 'Please select a part definition to delete');
                                    }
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
                                showFilterButton: true,
                                setFilterButtonEl: setFilterButtonEl,
                                setFilterActive: setIsFilterActive,
                                showColumnsButton: false,
                                showDensitySelector: false,
                                showExportButton: false,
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
                        onRowSelectionModelChange={(newRowSelectionModel) => {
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
                <MenuItem
                    onClick={() => {
                        handleEditPartDefinition();
                    }}
                >
                    Edit
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        handleDeleteClick();
                    }}
                >
                    Delete
                </MenuItem>
            </Menu>

            <CustomDrawer
                isOpen={createDrawer}
                onClose={createDrawerClose}
                title={'Part Definition'}
                subTitle={selectedPartDefinition ? 'Edit Part Definition' : 'Create Part Definition'}
                drawerWidth={'50vw'}
                actionButton={
                    <>
                        <Button
                            onClick={() => {
                                createDrawerClose();
                                setSelectedPartDefinition(null);
                            }}
                            variant="text"
                            sx={{color: 'inherit'}}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                if (selectedPartDefinition) {
                                    handleUpdatePartDefinition();
                                } else {
                                    handleCreatePartDefinition();
                                }
                            }}
                            color="primary"
                            variant="contained"
                            disabled={isCreateButtonDisabled || isCreatingPartDefinition}
                        >
                            {isCreatingPartDefinition
                                ? 'Creating...'
                                : selectedPartDefinition
                                    ? 'Update'
                                    : 'Create'}
                        </Button>
                    </>
                }
                content={
                    <Scrollbar sx={{maxHeight: 'calc(100vh - 120px)'}}>
                        <Stack
                            mt={1}
                            pr={1}
                        >
                            <Table
                                className="editable-tasks-drawer noRowBorders standardPadding"
                                sx={{
                                    minWidth: 700,
                                    '& .MuiTableCell-body:first-child': {
                                        width: '226px',
                                        color: 'text.secondary',
                                    },
                                }}
                            >
                                <TableBody>
                                    <TableRow>
                                        <TableCell>
                                            Part # <sup className="required-asterisk">*</sup>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                placeholder="Part Number"
                                                fullWidth
                                                value={partNumber}
                                                onChange={handlePartNumberChange}
                                                error={touchedFields.partNumber && (!!fieldErrors.partNumber || !partNumber?.trim())}
                                                helperText={
                                                    touchedFields.partNumber && fieldErrors.partNumber
                                                        ? fieldErrors.partNumber
                                                        : touchedFields.partNumber && !partNumber?.trim()
                                                            ? 'Part number is required'
                                                            : ''
                                                }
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
                                            Part Name <sup className="required-asterisk">*</sup>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                placeholder="Part Name"
                                                fullWidth
                                                value={partName}
                                                onChange={handlePartNameChange}
                                                inputProps={{
                                                    maxLength: partNameMaxLength,
                                                }}
                                                error={touchedFields.partName && (!!fieldErrors.partName || !partName?.trim())}
                                                helperText={
                                                    touchedFields.partName && fieldErrors.partName
                                                        ? fieldErrors.partName
                                                        : touchedFields.partName && !partName?.trim()
                                                            ? 'Part name is required'
                                                            : `${partName.length}/${partNameMaxLength}`
                                                }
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
                                            Manufacturer
                                        </TableCell>
                                        <TableCell>
                                            <ManufacturerSelector
                                                value={manufacturerValue}
                                                onChange={(name) => setManufacturerValue(name)}
                                                onManufacturerCreated={(manufacturer) => {
                                                    // Refresh manufacturers list to ensure consistency
                                                    fetchManufacturers();
                                                }}
                                                disabled={!isManufacturerEnabled}
                                                placeholder="Manufacturer"
                                                drawerWidth="50vw"
                                                sx={{flexGrow: 1}}
                                            />
                                            {/* Old manufacturer management code - kept for reference */}
                                            <Stack
                                                direction="row"
                                                spacing={2}
                                                alignItems="center"
                                                sx={{
                                                    width: '100%',
                                                    display: 'none', // Hide old code but keep it
                                                }}
                                            >
                                                <Autocomplete
                                                    options={manufacturers.map((type) => type.manufacturerName)}
                                                    className="no-label-autocomplete-field"
                                                    value={manufacturerValue}
                                                    onChange={handleManufacturerChange}
                                                    disabled={!isManufacturerEnabled}
                                                    sx={{flexGrow: 1}}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            placeholder="Manufacturer"
                                                            sx={{flexGrow: 1}}
                                                        />
                                                    )}
                                                />

                                                <Link
                                                    color="primary"
                                                    sx={{cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '30px'}}
                                                    onClick={manufacturerDrawerOpen}
                                                >
                                                    <FontAwesomeIcon icon={faCirclePlus}/>
                                                </Link>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>Description</TableCell>
                                        <TableCell>
                                            <TextField
                                                fullWidth
                                                placeholder="Description"
                                                className="no-label-textarea-field"
                                                value={description}
                                                onChange={handleDescriptionChange}
                                                inputProps={{
                                                    maxLength: maxLength,
                                                }}
                                                multiline={true}
                                                rows={3}
                                                disabled={!isManufacturerEnabled}
                                                helperText={`${description.length}/${maxLength}`}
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
                                                }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </Stack>
                    </Scrollbar>
                }
            />
            <CustomDrawer
                isOpen={openManufacturerDrawer}
                onClose={manufacturerDrawerClose}
                title={'Manufacturer'}
                subTitle={'Add Manufacturer'}
                contentPadding={0}
                drawerWidth="50vw"
                actionButton={
                    <>
                        <Button
                            onClick={manufacturerDrawerClose}
                            variant="text"
                            sx={{color: 'inherit'}}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleAddManufacturer}
                            variant="contained"
                            disabled={isAddButtonDisabled || isCreatingManufacturer}
                        >
                            {isCreatingManufacturer ? 'Adding...' : 'Add'}
                        </Button>
                    </>
                }
                content={
                    <Stack
                        spacing={2}
                        sx={{p: 5}}
                    >
                        <TextField
                            label="Name"
                            required
                            fullWidth
                            value={newManufacturerName}
                            onChange={(e) => {
                                setNewManufacturerName(e.target.value);
                                setTouchedFields({...touchedFields, name: true});
                            }}
                            error={touchedFields.name && !newManufacturerName?.trim()}
                        />
                        <TextField
                            label="Identity #"
                            fullWidth
                            value={identifierNo}
                            onChange={(e) => setIdentifierNo(e.target.value)}
                        />
                        <MuiPhoneNumber
                            defaultCountry={'us'}
                            value={phoneNumber}
                            onChange={handleOnChange}
                            disableAreaCodes={true}
                            dropdownClass="phone-dropdown"
                            label="Phone Number"
                            variant="filled"
                            fullWidth
                        />
                        <TextField
                            label="Email"
                            fullWidth
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <TextField
                            label="Address"
                            value={address}
                            onChange={handleAddressChange}
                            multiline
                            rows={4}
                            fullWidth
                            helperText={`${address.length}/${maxLength}`}
                            inputProps={{
                                maxLength: maxLength,
                            }}
                        />
                    </Stack>
                }
            />

            <CustomDialog
                isOpen={isDeleteDialogOpen}
                onClose={handleDeleteCancel}
                icon={faTrash}
                iconBackgroundColor="#FF1100"
                title={partsToDelete.length > 0 ? 'Delete Part Definitions' : 'Delete Part Definition'}
                content={
                    partsToDelete.length > 0
                        ? `Are you sure you want to delete these ${partsToDelete.length} part definition(s)?`
                        : 'Are you sure you want to delete this part definition?'
                }
                button1Text="Cancel"
                button2Text={isDeletingPartDefinition ? 'Deleting...' : 'Delete'}
                button1Disabled={isDeletingPartDefinition}
                button2Disabled={isDeletingPartDefinition}
                Button1={handleDeleteCancel}
                Button2={handleDeleteConfirm}
            />
        </>
    );
};
