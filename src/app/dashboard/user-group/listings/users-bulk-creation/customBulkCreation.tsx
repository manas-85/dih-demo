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
}

interface EditedCells {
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


    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = '/assets/template-file.xlsx';
        link.download = 'template-file.xlsx';
        link.click();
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
        maxRowCount - rowsAssetDecom.length
    );

    const handleAddAssetDecomRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter') {
            const numberOfRows = Number(newAssetDecomRowsCount);

            if (isNaN(numberOfRows) || numberOfRows <= 0) {
                return;
            }

            const newAssetDecomRows = Array.from({length: numberOfRows}, (_, index) => ({
                id: rowsAssetDecom.length + index,
                firstName: '',
                lastName: '',
                email: '',
                workspace: '',
                systemAdmin: '',
                isSystemAdmin: false,
                workspaces: []
            }));

            setRowsAssetDecom((prevRows) => [...prevRows, ...newAssetDecomRows]);
            setNewAssetDecomRowsCount(maxRowCount - (rowsAssetDecom.length + numberOfRows));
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
            sortable:false,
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
            sortable:false,
            editable: true,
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
                            Email
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => (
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
            ),
            renderEditCell: (params) => (
                <>
                    <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                        <TextField
                            value={params.value || ''}
                            onChange={(e) => {
                                const newValue = e.target.value;
                                params.api.setEditCellValue({id: params.id, field: params.field, value: newValue}, e);
                            }}
                            fullWidth
                            variant="outlined"
                            size="small"
                            type="email"
                        />
                    </Box>
                </>

            ),
        },
        {
            field: 'systemAdmin',
            headerName: 'System Admin',
            minWidth: 200,
            flex: 1,
            display: 'flex',
            editable: true,
            sortable:false,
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
                            System Admin
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => {
                let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
                switch (params.value) {
                    case 'Critical':
                        color = 'error';
                        break;
                    case 'High':
                        color = 'warning';
                        break;
                    case 'Medium':
                        color = 'primary';
                        break;
                    case 'Low':
                        color = 'info';
                        break;
                    default:
                        color = 'secondary';
                }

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
                                <SvgIcon
                                    fontSize="small"
                                    sx={{color: theme.palette[color].main, width: '14px'}}
                                >
                                    <FontAwesomeIcon icon={faFlagPennant}/>
                                </SvgIcon>
                                <Typography
                                    sx={{color: 'text.primary'}}
                                    variant="body2"
                                >
                                    {params.value}
                                </Typography>
                            </Stack>
                        ) : (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Select Type
                            </Typography>
                        )}
                    </>
                );
            },
            renderEditCell: (params) => (
                <Select
                    value={params.value || ''}
                    onChange={(e) => 
                    {
                        const newValue = e.target.value;
                        params.api.setEditCellValue({id: params.id, field: params.field, value: newValue}, e);
                    }}
                    fullWidth
                    sx={{width: '100%'}}
                >
                    {['Yes', 'No'].map((priority) => (
                        <MenuItem
                            key={priority}
                            value={priority}
                        >
                            {priority}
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
            sortable:false,
            editable: true,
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
                            First Name
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => (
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
                        </Stack>
                    )}
                </>
            ),
            renderEditCell: (params) => (
                <>
                    <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                        <TextField
                            value={params.value || ''}
                            onChange={(e) => {
                                const newValue = e.target.value;
                                params.api.setEditCellValue({id: params.id, field: params.field, value: newValue}, e);
                            }}
                            fullWidth
                            variant="outlined"
                            size="small"
                            type="email"
                        />
                    </Box>
                </>

            ),

        },
        {
            field: 'lastName',
            headerName: 'Last Name',
            minWidth: 200,
            flex: 0.3,
            editable: true,
            sortable:false,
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
                            Last Name
                        </Typography>
                    )}
                </>
            ),
            renderCell: (params: any) => (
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
                        </Stack>
                    )}
                </>
            ),
            renderEditCell: (params) => (
                <>
                    <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                        <TextField
                            value={params.value || ''}
                            onChange={(e) => {
                                const newValue = e.target.value;
                                params.api.setEditCellValue({id: params.id, field: params.field, value: newValue}, e);
                            }}
                            fullWidth
                            variant="outlined"
                            size="small"
                            type="email"
                        />
                    </Box>
                </>

            ),
        },
        {
            field: 'workspace',
            headerName: 'Workspace',
            minWidth: 200,
            flex: 1,
            display: 'flex',
            sortable:false,
            editable: true,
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
                let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
                switch (params.value) {
                    case 'Critical':
                        color = 'error';
                        break;
                    case 'High':
                        color = 'warning';
                        break;
                    case 'Medium':
                        color = 'primary';
                        break;
                    case 'Low':
                        color = 'info';
                        break;
                    default:
                        color = 'secondary';
                }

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
                                <SvgIcon
                                    fontSize="small"
                                    sx={{color: theme.palette[color].main, width: '14px'}}
                                >
                                    <FontAwesomeIcon icon={faFlagPennant}/>
                                </SvgIcon>
                                <Typography
                                    sx={{color: 'text.primary'}}
                                    variant="body2"
                                >
                                    {params.value}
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


    const getCellClass = (value: any) => {
        return !value || (Array.isArray(value) && value.length === 0) ? 'error-cell' : 'filled-cell';
    };


    const getRowsWithErrorCells = (rows: any) => {
        return rows.filter((row: any) =>
            Object.keys(row).some((columnField) => getCellClass(row[columnField]) === 'error-cell')
        );
    };

    useEffect(() => {
        const rowsWithErrorCells = getRowsWithErrorCells(locationTaskAssign);
        setErrorRows(rowsWithErrorCells);
        if (setRowWithErrors) {
            setRowWithErrors(rowsWithErrorCells);
        }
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

    const updateLocationTaskAssign = (id: number, field: any, value: any) => {
        setLocationTaskAssign((prevRows) => {
            const updatedRows = prevRows.map((row) => (row.id === id ? {...row, [field]: value} : row));
            const rowsWithErrorCells = getRowsWithErrorCells(updatedRows);
            setErrorRows(rowsWithErrorCells);
            if (setRowWithErrors) {
                setRowWithErrors(rowsWithErrorCells);
            }
            return updatedRows;
        });
    };


    const CustomEditCell = (params: any) => {
        const {id, field, value} = params;

        const handleChange = (event: any) => {
            let newValue = event.target.value;

            if (params.colDef.type === 'date') {
                newValue = event.target.value ? new Date(event.target.value) : null;
            }

            params.api?.setEditCellValue({id, field, value: newValue}, event);
            updateLocationTaskAssign(id, field, newValue);
        };

        return params.colDef.type === 'date' ? (
            <TextField
                type="date"
                value={value ? value?.toISOString().split('T')[0] : ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
            />
        ) : (
            <TextField
                value={value || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
            />
        );
    };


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
                                            initialState={{
                                                pagination: {
                                                    paginationModel: {
                                                        pageSize: 100,
                                                    },
                                                },
                                                pinnedColumns: {
                                                    left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'id', 'location'],
                                                },
                                            }}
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
                                                if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                                                    event.defaultMuiPrevented = true;
                                                }
                                            }}
                                            slots={{
                                                noRowsOverlay: CustomNoRowsOverlay,
                                                noResultsOverlay: CustomNoResultOverlay,
                                            }}
                                            slotProps={{
                                                columnsPanel: {
                                                    sx: {
                                                        [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                                            {
                                                                display: 'none',
                                                            },
                                                    },
                                                },
                                            }}
                                        />
                                    </div>

                                    {/* Add rows control */}
                                    <Stack
                                        direction="row"
                                        gap={1}
                                        ml={2}
                                        alignItems="center"
                                        sx={{mt: 1}}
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
                                </Stack>
                            </Box>
                        </>


                    </Stack>
                </Grid>
            </Grid>


        </>
    );
};
