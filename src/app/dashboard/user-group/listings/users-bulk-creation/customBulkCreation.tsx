'use client';

import React, {FC, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useRouter} from 'src/lib/hooks/use-router';
import {useMounted} from 'src/lib/hooks/use-mounted';
import {useUI} from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';


import {UiContextType} from 'src/providers/ui';
import type {File} from 'src/components/file-dropzone';
import {FileDropzone} from 'src/components/file-dropzone';
import {
    Avatar,
    AvatarGroup,
    Box,
    Button,
    MenuItem,
    Select,
    Skeleton,
    Stack,
    SvgIcon,

    TextField,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme
} from '@mui/material';
import {locationRows} from 'src/app/dashboard/my-projects/table-data/project-locations';
import {bulkUploadRows, defaultTicketRows,} from 'src/app/dashboard/tickets/table-data/ticket-table';

import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faFileArrowDown, faPlus, faTrash,} from '@fortawesome/pro-light-svg-icons';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import {
    CustomNoResultOverlay,
    CustomNoRowsOverlay,
    formatCustomCompleteDate,
    StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import {
    GRID_CHECKBOX_SELECTION_COL_DEF,
    GridCellEditStopParams,
    GridCellEditStopReasons,
    GridColDef,
    GridDensity,
    GridFilterModel,
    GridPaginationModel,
    GridRowSelectionModel,
    MuiEvent,
} from '@mui/x-data-grid-premium';
import {dataGridStylesListView} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
    AvatarBackgroundColor,
    getColorByIndex,
    getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {faFlagPennant} from '@fortawesome/pro-solid-svg-icons';

import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';
import {
    AdvancedFiltersPanelRef,
    filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import {GridCellParams} from "@mui/x-data-grid";
import {CheckCircle as CheckCircleIcon, Error as ErrorIcon, Refresh as RefreshIcon} from "@mui/icons-material";
import {Workspace} from "@/types/workspaces";
import {WorkspacesApiInstance} from "@/app/api/workspaces";
import { userApi } from "@/app/api/Users";


export interface TaskRow {
    id: number;
    ticket: string;
    streetAddress?: string;
    assigne1?: string[];
    assigne2?: string[];
    assigne3?: string[];
    assigne4?: string[];
    plannedDate?: string;
    comments?: string;
    description?: string;
}


// Generate 10 empty rows by default
const generateEmptyRows = (): UsersRowType[] => {
    return Array.from({length: 10}, (_, index) => ({
        id: index,
        firstName: '',
        lastName: '',
        email: '',
        workspace: '',
        systemAdmin: '',
        isSystemAdmin: false,
        workspaces: []
    }));
};

export const tempRowsAssetDecom: UsersRowType[] = generateEmptyRows();

interface UsersRowType {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    workspace: string;
    systemAdmin: string;
    isSystemAdmin?: boolean;
    workspaces?: any[];
    saveStatus?: 'pending' | 'loading' | 'saved' | 'error';
    saveError?: string;
    validationErrors?: {
        email?: string;
        firstName?: string;
        lastName?: string;
        systemAdmin?: string;
    };
}

interface EditedCells {
    [key: string]: {
        [field: string]: boolean;
    };
}

interface TouchedCells {
    [key: string]: {
        [field: string]: boolean;
    };
}


interface BulkUpdateDrawerProps {
    onNext?: () => void | any;
    closeDrawer?: () => void | any;
    currentStep?: number;
    formNextEnable?: boolean;
    setUploadDone?: React.Dispatch<React.SetStateAction<boolean>>;
    setImportDone?: React.Dispatch<React.SetStateAction<boolean>>;
    setImportSuccessful?: React.Dispatch<React.SetStateAction<boolean>>;
    isValidateDone?: boolean;
    isReviewDone?: boolean;
    setReviewDone?: React.Dispatch<React.SetStateAction<boolean>>;
    resetForm?: boolean;
    onUpdateStepper?: (type: string, workflow: string) => void;
    isErrorEditable?: boolean;
    setErrorEditable?: (editable: boolean) => void;
    setRowWithErrors?: (errors: TaskRow[]) => void;
}

export const BulkCreationDrawer: FC<BulkUpdateDrawerProps> = ({
                                                                  onNext,
                                                                  closeDrawer,
                                                                  currentStep = 0,
                                                                  onUpdateStepper,
                                                                  setUploadDone,
                                                                  setImportSuccessful,
                                                                  setImportDone,
                                                                  isValidateDone,
                                                                  isReviewDone,
                                                                  setReviewDone,
                                                                  formNextEnable = false,
                                                                  resetForm = false,
                                                                  isErrorEditable = false,
                                                                  setErrorEditable,
                                                                  setRowWithErrors,
                                                              }) => {
    const loading = useLoadingDelay(1000);
    const router = useRouter();
    const theme = useTheme();
    const isMounted = useMounted();
    const queryRef = useRef<HTMLInputElement | null>(null);
    const {setComponent} = useUI<UiContextType>();
    const {showSnackbar} = useUI();
    const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);

    const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
        AvatarBackgroundColor[]
    >([]);


    const [files, setFiles] = useState<File[]>([]);
    const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
    const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
    const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
    const [assigneeCount, setAssigneeCount] = React.useState<any | null>(null);
    const [progress, setProgress] = React.useState(0);
    const [progressDownload, setProgressDownload] = React.useState(0);
    const [showDownloadProgress, setShowDownloadProgress] = useState(false);
    const [isDownloadRunning, setDownloadRunning] = useState(false);
    const [allFieldsSelected, setAllFieldsSelected] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [showProgress, setShowProgress] = useState(false);
    const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);

    const [locationTaskAssign, setLocationTaskAssign] = React.useState<TaskRow[]>(bulkUploadRows);
    const [errorRows, setErrorRows] = React.useState<TaskRow[]>([]);
    const totalRows = locationTaskAssign.length + 42;
    const successfulRows = totalRows - errorRows.length;
    const maxRowCount = 50;

    const [allWorkSpacesList, setAllWorkSpacesList] = useState<Workspace[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    // const [saveButtonDisabled, setSaveButtonDisabled] = useState(true);
    // const [touchedCells, setTouchedCells] = useState<TouchedCells>({});


    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = '/assets/template-file.xlsx';
        link.download = 'template-file.xlsx';
        link.click();
    };

    // Validation functions - COMMENTED OUT
    // const validateEmail = (email: string): string | null => {
    //     if (!email.trim()) return 'Input required';
    //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    //     if (!emailRegex.test(email)) return 'Enter a valid email address';
    //     return null;
    // };

    // const validateRequired = (value: string, fieldName: string): string | null => {
    //     if (!value.trim()) return 'Input required';
    //     return null;
    // };

    // const validateMaxLength = (value: string, maxLength: number): string | null => {
    //     if (value.length > maxLength) return `Maximum ${maxLength} characters allowed`;
    //     return null;
    // };

    // const validateName = (value: string, fieldName: string): string | null => {
    //     if (!value.trim()) return 'Input required';
    //     if (value.length > 50) return 'Maximum 50 characters allowed';
    //     const nameRegex = /^[a-zA-Z\s'-]+$/;
    //     if (!nameRegex.test(value)) return 'Only letters, spaces, hyphens, and apostrophes are allowed';
    //     return null;
    // };

    // const validateRow = (row: UsersRowType, allRows: UsersRowType[]): UsersRowType => {
    //     const errors: any = {};
    //     const rowTouchedCells = touchedCells[row.id] || {};

    //     // Validate email only if touched
    //     if (rowTouchedCells.email) {
    //         if (!row.email.trim()) {
    //             errors.email = 'Input required';
    //         } else {
    //             const emailError = validateEmail(row.email);
    //             if (emailError) {
    //                 errors.email = emailError;
    //             } else {
    //                 // Check for duplicate emails
    //                 const duplicateEmails = allRows.filter(r => r.id !== row.id && r.email.toLowerCase() === row.email.toLowerCase());
    //                 if (duplicateEmails.length > 0) {
    //                     errors.email = 'This user already exists';
    //                 }
    //             }
    //         }
    //     }

    //     // Validate system admin only if touched
    //     if (rowTouchedCells.systemAdmin) {
    //         if (!row.systemAdmin.trim()) {
    //             errors.systemAdmin = 'Input required';
    //         } else {
    //             const systemAdminError = validateRequired(row.systemAdmin, 'System Admin');
    //             if (systemAdminError) {
    //                 errors.systemAdmin = systemAdminError;
    //             }
    //         }
    //     }

    //     // Validate first name only if touched
    //     if (rowTouchedCells.firstName) {
    //         if (!row.firstName.trim()) {
    //             errors.firstName = 'Input required';
    //         } else {
    //             const firstNameError = validateName(row.firstName, 'First Name');
    //             if (firstNameError) {
    //                 errors.firstName = firstNameError;
    //             }
    //         }
    //     }

    //     // Validate last name only if touched
    //     if (rowTouchedCells.lastName) {
    //         if (!row.lastName.trim()) {
    //             errors.lastName = 'Input required';
    //         } else {
    //             const lastNameError = validateName(row.lastName, 'Last Name');
    //             if (lastNameError) {
    //                 errors.lastName = lastNameError;
    //             }
    //         }
    //     }

    //     return {
    //         ...row,
    //         validationErrors: Object.keys(errors).length > 0 ? errors : undefined
    //     };
    // };

    // const validateAllRows = (rows: UsersRowType[]): UsersRowType[] => {
    //     return rows.map(row => validateRow(row, rows));
    // };

    // const isRowValid = (row: UsersRowType): boolean => {
    //     return !row.validationErrors || Object.keys(row.validationErrors).length === 0;
    // };

    // const areAllRowsValid = (rows: UsersRowType[]): boolean => {
    //     return rows.every(row => {
    //         const rowTouchedCells = touchedCells[row.id] || {};
    //         const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
    //         const hasBeenTouched = Object.values(rowTouchedCells).some(touched => touched);

    //         // If row has no content and hasn't been touched, consider it valid
    //         if (!hasContent && !hasBeenTouched) {
    //             return true;
    //         }

    //         // If row has content or has been touched, validate it
    //         if (hasContent || hasBeenTouched) {
    //             return isRowValid(row);
    //         }

    //         return true;
    //     });
    // };

    // Helper function to get validation errors for a specific row


    // Function to mark a cell as touched - COMMENTED OUT
    // const markCellAsTouched = (rowId: number | string, field: string) => {
    //     debugger;
    //     // setTouchedCells(prev => ({
    //     //     ...prev,
    //     //     [rowId]: {
    //     //         ...prev[rowId],
    //     //         [field]: true
    //     //     }
    //     // }));
    // };

    // Save functionality
    const saveRowToAPI = async (row: UsersRowType): Promise<{ success: boolean; error?: string }> => {
        try {
            // Convert workspace names to workspace IDs
            let selectedWorkspaceIds = Array.isArray(row.workspace)
                ? row.workspace.map(workspaceName => {
                    const workspace = allWorkSpacesList.find(w => w.name === workspaceName);
                    return workspace ? {id: workspace.id} : null;
                }).filter(Boolean)
                : [];

            const userData = {
                firstName: row.firstName,
                lastName: row.lastName,
                email: row.email,
                isSystemAdmin: row.systemAdmin == 'Yes',
                workspace: row.workspace || '',
                shouldInvite: true,
                workspaces: selectedWorkspaceIds
            };

            // Import the userApi
            
            await userApi.CreateUsersQueue(userData);

            return {success: true};
        } catch (error: any) {
            console.error('Error saving user:', error);
            return {
                success: false,
                error: error?.message || 'Failed to save user'
            };
        }
    };

    const handleSaveAll = async () => {

        setIsSaving(true);

        // Only save rows that have content
        let rowsWithContent = rowsAssetDecom.filter(row => {
            const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
            return hasContent;
        });

        // const validRows = rowsWithContent.filter(row => isRowValid(row));

        for (const row of rowsWithContent) {
            // Update row status to loading
            setRowsAssetDecom(prev =>
                prev.map(r =>
                    r.id === row.id
                        ? {...r, saveStatus: 'loading' as const}
                        : r
                )
            );

            const result = await saveRowToAPI(row);

            if (result.success) {
                // Remove successful row
                setRowsAssetDecom(prev => prev.filter(r => r.id !== row.id));
            } else {
                // Update row with error
                setRowsAssetDecom(prev =>
                    prev.map(r =>
                        r.id === row.id
                            ? {
                                ...r,
                                saveStatus: 'error' as const,
                                saveError: result.error
                            }
                            : r
                    )
                );
            }
        }

        setIsSaving(false);
    };

    React.useEffect(() => {
        const loadWorkspaces = async () => {
            try {

                const response = await WorkspacesApiInstance.GetAllWorkspacesAsync();
                if (response?.data && response?.data?.workspaces) {
                    setAllWorkSpacesList(response?.data?.workspaces);
                }
                return response?.data?.workspaces;
            } catch (error: any) {
                console.error('Failed to load workspaces:', error);
                showSnackbar('error', 'Failed to load workspaces. Please try again.');
            }
        };

        loadWorkspaces().then(r => console.log(r));
    }, [showSnackbar]);

    const generateAvatarInitials = (name: any): string => {
        if (Array.isArray(name)) {
            return name
                .map((item: any) => {
                    if (Array.isArray(item)) {
                        return generateAvatarInitials(item);
                    } else if (typeof item === 'string') {
                        const nameParts = item.split(' ');
                        return nameParts
                            .map((part: any) => (part.trim() ? part[0].toUpperCase() : ''))
                            .join('');
                    }
                    return '';
                })
                .join('');
        } else if (typeof name === 'string') {
            const nameParts = name.split(' ');
            return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
        } else {
            return '';
        }
    };

    const [drawerOpen, setDraweropen] = useState<boolean>(false);

    const [selectedTicketTypeDownload, setSelectedTicketTypeDownload] = useState<string[]>([]);
    const [selectedTicketFormDownload, setSelectedTicketFormDownload] = useState<string[]>([]);
    const [selectedProjectDownload, setSelectedProjectDownload] = useState<string[]>([]);


    const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';

    // ---------------------------------------------------------------------------------------------------------------------------
    const [navMenu, setNavMenu] = useState<Boolean>(false);

    const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
        [key: string]: filterHeaderType[];
    }>({
        State: [],
        City: [],
    });
    // const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    //     setSelectedDropdownValue((prevValues) => ({
    //         ...prevValues,
    //         [categoryName]: newValue,
    //     }));
    // };
    // const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    //
    //     'Location Type': {
    //         name: 'Location Type',
    //         items: locationType,
    //         onChange: setLocationType,
    //         isExpanded: true,
    //         fieldType: 'text',
    //     },
    //     City: {
    //         name: 'City',
    //         items: city,
    //         onChange: setCity,
    //         selectedDropdownValue: selectedDropdownValue['City'],
    //         setSelectedDropdownValue: handleDropdownValueChange('City'),
    //         isExpanded: true,
    //         fieldType: 'dropdown',
    //     },
    //     State: {
    //         name: 'State',
    //         items: state,
    //         onChange: setState,
    //         selectedDropdownValue: selectedDropdownValue['State'],
    //         setSelectedDropdownValue: handleDropdownValueChange('State'),
    //         isExpanded: true,
    //         fieldType: 'dropdown',
    //     },
    //     Region: {
    //         name: 'Region',
    //         items: region,
    //         onChange: setRegion,
    //         isExpanded: true,
    //         fieldType: 'text',
    //     },
    // };


    //   ------------------------------------------------------ Functions ------------------------------------------------


    // const clearSelectionClose = () => {
    //     setSelectedRows([]);
    //     setSelectedLocationRows([]);
    //     setShowAllRows(true);
    //     setRowDrawerSelectionModel(false);
    //     setAllRowDrawerSelection(false);
    //     setClearSelectionWarning(false);
    // };


    //   --------------------------------------------------- Datagrid Columns --------------------------------------------

    // const assignLocationColumns: GridColDef[] = [
    //     {
    //         field: 'locationId',
    //         headerName: 'Location ID',
    //         minWidth: 120,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={100}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             Location ID
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={100}
    //                     />
    //                 ) : (
    //                     <Box
    //                         sx={{
    //                             '& a': {
    //                                 color: 'text.primary',
    //                                 textDecoration: 'none',
    //                                 fontWeight: '500',
    //                                 '&:hover': {
    //                                     textDecoration: 'underline',
    //                                 },
    //                             },
    //                         }}
    //                     >
    //                         <NextLink href={paths.dashboard.locations.summary.index}>{params.value}</NextLink>
    //                     </Box>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'locationType',
    //         headerName: 'Location Type',
    //         minWidth: 150,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={100}
    //                     />
    //                 ) : (
    //                     params.value
    //                 )}
    //             </>
    //         ),
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={100}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             Location Type
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //     },
    //     {
    //         field: 'city',
    //         headerName: 'City',
    //         minWidth: 120,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={100}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             City
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={100}
    //                     />
    //                 ) : (
    //                     params.value
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'state',
    //         headerName: 'State',
    //         minWidth: 120,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={100}
    //                     />
    //                 ) : (
    //                     params.value
    //                 )}
    //             </>
    //         ),
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={100}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             State
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //     },
    //     {
    //         field: 'region',
    //         headerName: 'Region',
    //         minWidth: 120,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={100}
    //                     />
    //                 ) : (
    //                     params.value
    //                 )}
    //             </>
    //         ),
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={100}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             Region
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //     },
    // ];

    //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

    // Function to create filterCategories based on columns order
    // const filterCategories: FilterCategoryMapping[] = assignLocationColumns
    //     .map((column) => {
    //         const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
    //         if (category) {
    //             return {
    //                 name: category.name,
    //                 items: category.items || [],
    //                 value: category.value || null,
    //                 onChange: category.onChange,
    //                 isExpanded: category.isExpanded,
    //                 selectedDropdownValue: category.selectedDropdownValue || [],
    //                 setSelectedDropdownValue: category.setSelectedDropdownValue,
    //                 fieldType: category.fieldType,
    //             };
    //         }
    //         return null;
    //     })
    //     .filter(Boolean) as FilterCategoryMapping[];

    //   ------------------------------------------------------ useEffect ------------------------------------------------

    useEffect(() => {

    }, []);

    useEffect(() => {
        const initialColors = defaultTicketRows.map((row, index) => ({
            id: row.id,
            color: getColorByIndex(index),
            lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);
        if (isRunning) {
            const uploadTimer = setInterval(() => {
                setProgress((prevProgress) => {
                    if (prevProgress >= 100) {
                        showSnackbar('success', 'File uploaded successfully');
                        if (setUploadDone) {
                            setUploadDone(true);
                        }
                        setShowProgress(false);
                        setUploadDocumentComplete(true);
                        clearInterval(uploadTimer);
                        setIsRunning(false);
                        return prevProgress;
                    }
                    return prevProgress + 50;
                });
            }, 500);

            return () => clearInterval(uploadTimer);
        }
    }, [isRunning]);

    // ---------------------------------------------------------------------------------------------------------------------------

    const handleDrawerClose = () => {
        setDraweropen(false);
    };
// ------- Data grid Rows -------


    // ---------------------------------------------------- Travel Expense -------------------------------------------


    // ---------------------------------------------------- Asset Decommissioning -------------------------------------------

    const [rowsAssetDecom, setRowsAssetDecom] = useState<UsersRowType[]>(tempRowsAssetDecom);

    const [newAssetDecomRowsCount, setNewAssetDecomRowsCount] = useState<number | string>(
        maxRowCount - tempRowsAssetDecom.length
    );

    // Update row count when rows change
    useEffect(() => {
        setNewAssetDecomRowsCount(maxRowCount - rowsAssetDecom.length);
    }, [rowsAssetDecom.length]);

    // Update save button state based on validation - COMMENTED OUT
    // useEffect(() => {
    //     // const validatedRows = validateAllRows(rowsAssetDecom);
    //     // const hasRowsWithContent = rowsAssetDecom.some(row => {
    //     //     const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
    //     //     return hasContent;
    //     // });
    //     //
    //     // // Only enable save button if there are rows with content and all are valid
    //     // setSaveButtonDisabled(!hasRowsWithContent || !areAllRowsValid(validatedRows));
    // }, [rowsAssetDecom, touchedCells]);

    const handleAddAssetDecomRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter') {
            const numberOfRows = Number(newAssetDecomRowsCount);

            if (isNaN(numberOfRows) || numberOfRows <= 0) {
                return;
            }

            // Get the highest existing ID to avoid conflicts
            const maxId = Math.max(...rowsAssetDecom.map(row => row.id), -1);
            
            const newAssetDecomRows = Array.from({length: numberOfRows}, (_, index) => ({
                id: maxId + index + 1,
                firstName: '',
                lastName: '',
                email: '',
                workspace: '',
                systemAdmin: '',
                isSystemAdmin: false,
                workspaces: []
            }));

            setRowsAssetDecom((prevRows) => {
                const updatedRows = [...prevRows, ...newAssetDecomRows];
                setNewAssetDecomRowsCount(maxRowCount - updatedRows.length);
                return updatedRows;
            });
        }
    };

    // ------- Data grid Columns -------

    const StatusCellRenderer = (params: GridCellParams) => {
        const {row} = params;
        const status = row.saveStatus || 'pending';
        const getStatusIcon = () => {
            switch (status) {
                case 'saved':
                    return <CheckCircleIcon color="success"/>;
                case 'error':
                    return;
                case 'loading':
                    return <RefreshIcon color="primary" sx={{animation: 'spin 1s linear infinite'}}/>;
                case 'pending':
                default:
                    return null; // Don't show icon for pending
            }
        };
        const getStatusText = () => {
            switch (status) {
                case 'saved':
                    return 'Saved';
                case 'error':
                    return 'Error';
                case 'loading':
                    return 'Loading...';
                case 'pending':
                default:
                    return ''; // Don't show text for pending
            }
        };
        const getStatusColor = () => {
            switch (status) {
                case 'saved':
                    return 'success';
                case 'error':
                    return 'error';
                case 'loading':
                    return 'primary';
                case 'pending':
                default:
                    return 'default';
            }
        };
        return (
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 1,
                width: '100%',
                height: '100%',
                paddingLeft: 1
            }}>
                {getStatusIcon()}
                <Typography variant="body2" color={getStatusColor()}>
                    {getStatusText()}
                </Typography>
                {status === 'error' && row.saveError && (
                    <Tooltip title={row.saveError}>
                        <ErrorIcon color="error" fontSize="small"/>
                    </Tooltip>
                )}
            </Box>
        );
    };
    const gridAllColumns: GridColDef[] = [
        {
            field: 'id',
            headerName: '',
            maxWidth: 50,
            flex: 0.3,
            sortable: false,
            renderCell: (params: any) => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={50}
                        />
                    ) : (
                        <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="center"
                            sx={{height: '100%'}}
                        >
                            <Typography variant="subtitle2">{params.value + 1}.</Typography>
                        </Stack>
                    )}
                </>
            ),
        },
        {
            field: 'email',
            headerName: 'Email',
            minWidth: 200,
            flex: 1,
            sortable: false,
            editable: true,
            cellClassName: (params) => {
                return params.row.errors?.email ? 'error-cell' : '';
            },
            renderHeader: () => (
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
                            Email*
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => {
                // let {row, field} = params;
                // let error = row.errors?.[field as keyof typeof row.errors];

                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={150}
                            />
                        ) : params.value ? (
                            <Stack
                                direction="row"
                                alignItems="center"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    variant="subtitle2"
                                    color="text.primary"
                                >
                                    {params.value}
                                </Typography>
                                {/* {error && (
                                    <Tooltip title={error}>
                                        <ErrorIcon color="error" fontSize="small" sx={{ml: 1}}/>
                                    </Tooltip>
                                )} */}
                            </Stack>
                        ) : (
                            <Stack
                                direction="row"
                                alignItems="center"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Enter Email Address
                                </Typography>
                            </Stack>
                        )}
                    </>
                );
            },
            renderEditCell: (params) => {
                return (
                    <>
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            <TextField
                                value={params.value || ''}
                                onChange={(e) => {
                                    const newValue = e.target.value;
                                    // markCellAsTouched(params.id, 'email');
                                    params.api.setEditCellValue({
                                        id: params.id,
                                        field: params.field,
                                        value: newValue
                                    }, e);
                                }}
                                fullWidth
                                variant="outlined"
                                size="small"
                                type="email"
                            />
                        </Box>
                    </>
                );
            },
        },
        {
            field: 'systemAdmin',
            headerName: 'System Admin',
            minWidth: 200,
            flex: 1,
            display: 'flex',
            editable: true,

            sortable: false,
            renderHeader: () => (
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
                            System Admin *
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => {
                // const {id, value, hasFocus, error} = params;

                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={80}
                            />
                        ) : params.value ? (
                            <Stack
                                alignItems="center"
                                gap={2}
                                direction="row"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    sx={{color: 'text.primary'}}
                                    variant="body2"
                                >
                                    {params.value}
                                </Typography>
                                {/* {error && (
                                    <Tooltip title={error}>
                                        <ErrorIcon color="error" fontSize="small"/>
                                    </Tooltip>
                                )} */}
                            </Stack>
                        ) : (
                            <Stack
                                direction="row"
                                alignItems="center"
                                gap={1}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Select Type
                                </Typography>
                                {/* {error && (
                                    <Tooltip title={error}>
                                        <ErrorIcon color="error" fontSize="small"/>
                                    </Tooltip>
                                )} */}
                            </Stack>
                        )}
                    </>
                );
            },
            renderEditCell: (params) => (
                <Select
                    value={params.value || ''}
                    onChange={(e) => {
                        const newValue = e.target.value;
                        // markCellAsTouched(params.id, 'systemAdmin');
                        params.api.setEditCellValue({id: params.id, field: params.field, value: newValue}, e);
                    }}
                    fullWidth
                    sx={{width: '100%'}}
                >
                    {['Yes', 'No'].map((role) => (
                        <MenuItem
                            key={role}
                            value={role}
                        >
                            {role}
                        </MenuItem>
                    ))}
                </Select>
            ),
        },
        {
            field: 'firstName',
            headerName: 'First Name',
            minWidth: 255,
            flex: 0.5,
            display: 'flex',
            sortable: false,
            editable: true,
            cellClassName: (params) => {
                return params.row.errors?.firstName ? 'error-cell' : '';
            },
            renderHeader: () => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={130}
                        />
                    ) : (
                        <Typography
                            variant="subtitle2"
                            fontWeight={600}
                        >
                            First Name *
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => {
                // const {row, field} = params;
                // const error = row.errors?.[field as keyof typeof row.errors];
                
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={150}
                            />
                        ) : params.value ? (
                            <Stack
                                direction="row"
                                alignItems="center"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    variant="subtitle2"
                                    color="text.primary"
                                >
                                    {params.value}
                                </Typography>
                                {/* {error && (
                                    <Tooltip title={error}>
                                        <ErrorIcon color="error" fontSize="small" sx={{ml: 1}}/>
                                    </Tooltip>
                                )} */}
                            </Stack>
                        ) : (
                            <Stack
                                direction="row"
                                alignItems="center"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Enter First Name
                                </Typography>
                                {/* {error && (
                                    <Tooltip title={error}>
                                        <ErrorIcon color="error" fontSize="small" sx={{ml: 1}}/>
                                    </Tooltip>
                                )} */}
                            </Stack>
                        )}
                    </>
                );
            },
            renderEditCell: (params) => {
                return (
                    <>
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            <TextField
                                value={params.value || ''}
                                onChange={(e) => {
                                    const newValue = e.target.value;
                                    // markCellAsTouched(params.id, 'firstName');
                                    params.api.setEditCellValue({
                                        id: params.id,
                                        field: params.field,
                                        value: newValue
                                    }, e);
                                }}
                                fullWidth
                                variant="outlined"
                                size="small"
                            />
                        </Box>
                    </>
                );
            },

        },
        {
            field: 'lastName',
            headerName: 'Last Name',
            minWidth: 200,
            flex: 0.3,
            editable: true,
            sortable: false,
            cellClassName: (params) => {
                return params.row.errors?.lastName ? 'error-cell' : '';
            },
            renderHeader: () => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={120}
                        />
                    ) : (
                        <Typography
                            variant="subtitle2"
                            fontWeight={600}
                        >
                            Last Name*
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => {
                // const {row, field} = params;
                // const error = row.errors?.[field as keyof typeof row.errors];

                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={150}
                            />
                        ) : params.value ? (
                            <Stack
                                direction="row"
                                alignItems="center"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    variant="subtitle2"
                                    color="text.primary"
                                >
                                    {params.value}
                                </Typography>
                                {/* {error && (
                                    <Tooltip title={error}>
                                        <ErrorIcon color="error" fontSize="small" sx={{ml: 1}}/>
                                    </Tooltip>
                                )} */}
                            </Stack>
                        ) : (
                            <Stack
                                direction="row"
                                alignItems="center"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Enter Last Name
                                </Typography>
                                {/* {error && (
                                    <Tooltip title={error}>
                                        <ErrorIcon color="error" fontSize="small" sx={{ml: 1}}/>
                                    </Tooltip>
                                )} */}
                            </Stack>
                        )}
                    </>
                );
            },
            renderEditCell: (params) => {
                // const {row, field} = params;
                // const error = row.errors?.[field as keyof typeof row.errors];

                return (
                    <>
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            <TextField
                                value={params.value || ''}
                                onChange={(e) => {
                                    const newValue = e.target.value;
                                    // markCellAsTouched(params.id, 'lastName');
                                    params.api.setEditCellValue({
                                        id: params.id,
                                        field: params.field,
                                        value: newValue
                                    }, e);
                                }}
                                fullWidth
                                variant="outlined"
                                size="small"
                            />
                        </Box>
                    </>
                );
            },
        },
        {
            field: 'workspace',
            headerName: 'Workspace',
            minWidth: 200,
            flex: 1,
            display: 'flex',
            sortable: false,
            editable: true,
            cellClassName: (params) => {
                return params.row.errors?.workspace ? 'error-cell' : '';
            },
            renderHeader: () => (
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
                            Workspace
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => {
                const workspaceNames = Array.isArray(params.value)
                    ? params.value.join(', ')
                    : params.value || '';

                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={80}
                            />
                        ) : workspaceNames ? (
                            <Stack
                                alignItems="center"
                                gap={1}
                                direction="row"
                                sx={{height: '100%'}}
                            >
                                <Typography
                                    sx={{color: 'text.primary'}}
                                    variant="body2"
                                >
                                    {workspaceNames}
                                </Typography>
                            </Stack>
                        ) : (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Select Workspace(s)
                            </Typography>
                        )}
                    </>
                );
            },
            renderEditCell: (params) => (
                <Select
                    multiple
                    displayEmpty
                    value={Array.isArray(params.value) ? params.value : []}
                    onChange={(e) => {
                        const newValue = e.target.value;
                        // markCellAsTouched(params.id, 'workspace');
                        params.api.setEditCellValue({id: params.id, field: params.field, value: newValue}, e);
                    }}
                    fullWidth
                    sx={{width: '100%'}}
                >
                    {allWorkSpacesList.map((workspace) => (
                        <MenuItem key={workspace.id} value={workspace.name || ''}>
                            {workspace.name}
                        </MenuItem>
                    ))}

                </Select>
            ),
        },
        {
            field: 'status',
            headerName: 'Status',
            flex: 1,
            minWidth: 120,

            renderCell: StatusCellRenderer,
            sortable: false,
            filterable: false,
        }
    ];


    // const getCellClass = (value: any) => {
    //     return !value || (Array.isArray(value) && value.length === 0) ? 'error-cell' : 'filled-cell';
    // };


    // const getRowsWithErrorCells = (rows: any) => {
    //     return rows.filter((row: any) =>
    //         Object.keys(row).some((columnField) => getCellClass(row[columnField]) === 'error-cell')
    //     );
    // };

    useEffect(() => {
        // const rowsWithErrorCells = getRowsWithErrorCells(locationTaskAssign);
        // setErrorRows(rowsWithErrorCells);
        // if (setRowWithErrors) {
        //     setRowWithErrors(rowsWithErrorCells);
        // }
    }, [locationTaskAssign]);

    useEffect(() => {
        if (
            selectedTicketTypeDownload[0] !== '' &&
            selectedTicketTypeDownload.length > 0 &&
            selectedTicketFormDownload[0] !== '' &&
            selectedTicketFormDownload.length > 0
        ) {
            setAllFieldsSelected(false);
        } else {
            setAllFieldsSelected(true);
        }
    }, [selectedTicketTypeDownload, selectedTicketFormDownload, selectedProjectDownload]);

    useEffect(() => {
        if (isDownloadRunning) {
            const downloadTimer = setInterval(() => {
                setProgressDownload((prevProgress) => {
                    if (prevProgress >= 100) {
                        showSnackbar('success', 'Template ready for download');
                        setShowDownloadProgress(false);
                        clearInterval(downloadTimer);
                        setDownloadRunning(false);
                        handleDownload();
                        return prevProgress;
                    }
                    return prevProgress + 50;
                });
            }, 500);

            return () => clearInterval(downloadTimer);
        }
    }, [isDownloadRunning]);

    useEffect(() => {
        const storedValue = localStorage.getItem('changeMenu');
        setNavMenu(storedValue ? JSON.parse(storedValue) : false);
    }, [navMenu]);


    useEffect(() => {

    }, []);

    return (
        <>
            <Grid container>
                <Grid
                    xl={12}
                    lg={12}
                    sx={{margin: '0 auto'}}
                >
                    <Stack
                        alignItems="center"
                        sx={{width: '100%', height: '100%'}}
                    >


                        <>
                            <Box
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                }}
                            >
                                <Stack sx={{height: '100%', display: 'flex', flexDirection: 'column'}}>
                                    <div style={{maxHeight: 'calc(100vh - 142px)', flex: 1, overflow: 'auto'}}>
                                        <StyledDataGrid
                                            className="editableDrawerTables"
                                            rows={rowsAssetDecom}
                                            columns={gridAllColumns}
                                            density={density}
                                            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                            disableVirtualization
                                            sx={dataGridStylesListView}
                                            pagination={false}

                                            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                                            pageSizeOptions={[25, 50, 100]}
                                            checkboxSelection={false}
                                            disableRowSelectionOnClick
                                            disableAggregation
                                            disableRowGrouping
                                            hideFooterRowCount
                                            hideFooter
                                            hideFooterSelectedRowCount
                                            onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                                                console.log('Cell edit stop fired:', params);
                                                // Update the state when cell editing stops
                                                setRowsAssetDecom(prevRows => 
                                                    prevRows.map(row => 
                                                        row.id === params.id 
                                                            ? { ...row, [params.field]: params.value }
                                                            : row
                                                    )
                                                );
                                                
                                                if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                                                    event.defaultMuiPrevented = true;
                                                }
                                            }}
                                            slots={{
                                                noRowsOverlay: CustomNoRowsOverlay,
                                                noResultsOverlay: CustomNoResultOverlay,
                                            }}

                                        />
                                    </div>

                                    {/* Add rows control and Save button */}
                                    <Stack
                                        direction="row"
                                        gap={2}
                                        ml={2}
                                        alignItems="center"
                                        justifyContent="space-between"
                                        sx={{mt: 1}}
                                    >
                                        <Stack
                                            direction="row"
                                            gap={1}
                                            alignItems="center"
                                        >
                                            <Stack
                                                direction="row"
                                                alignItems="center"
                                                gap={0.5}
                                            >
                                                <SvgIcon sx={{fontSize: '14px', color: 'text.secondary'}}>
                                                    <FontAwesomeIcon icon={faPlus}/>
                                                </SvgIcon>
                                                <Typography
                                                    color="text.secondary"
                                                    variant="subtitle2"
                                                >
                                                    Add
                                                </Typography>
                                            </Stack>
                                            <TextField
                                                value={newAssetDecomRowsCount}
                                                onChange={(e) => setNewAssetDecomRowsCount(e.target.value)}
                                                onKeyPress={handleAddAssetDecomRows}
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
                                                        paddingTop: '12px !important',
                                                        paddingBottom: '10px !important',
                                                    },
                                                    maxWidth: '56px !important',
                                                }}
                                            />
                                            <Typography
                                                color="text.secondary"
                                                variant="subtitle2"
                                            >
                                                {rowsAssetDecom.length} / {maxRowCount} more rows at the bottom.
                                            </Typography>
                                        </Stack>

                                        {/* Save Button */}
                                        <Button
                                            variant="contained"
                                            onClick={handleSaveAll}
                                            disabled={isSaving}
                                            startIcon={isSaving ?
                                                <RefreshIcon sx={{animation: 'spin 1s linear infinite'}}/> :
                                                <CheckCircleIcon/>}
                                            sx={{
                                                minWidth: 120,
                                                height: 40,
                                            }}
                                        >
                                            {isSaving ? 'Saving...' : 'Save All'}
                                        </Button>
                                    </Stack>
                                </Stack>
                            </Box>
                        </>


                    </Stack>
                </Grid>
            </Grid>


        </>
    );
};
