'use client';

import React, {useState, useCallback, useMemo} from 'react';
import {
    GridColDef,
    GridRowModel,
    GridRowId,
    GridRowModes,
    GridRowModesModel,
    GridActionsCellItem,
    GridRowParams,
    GridValidRowModel,
    GridEditInputCell,
    GridRenderEditCellParams,
    GridCellParams,
    GridRow,
} from '@mui/x-data-grid';
import {
    Box,
    Button,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Typography,
    Alert,
    Chip,
    IconButton,
    Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import PendingIcon from '@mui/icons-material/Pending';
import RefreshIcon from '@mui/icons-material/Refresh';
import {userApi} from '@/app/api/Users';
import {CreateUsersQueueRequest} from '@/types/user';
import {WorkspacesApiInstance} from '@/app/api/workspaces';
import {
    StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import {useMounted} from "@/hooks/use-mounted";
import {useUI} from "@/hooks/use-ui";
import {UiContextType} from "@/providers/ui";
import {useLoadingDelay} from "@/custom-hooks/useLoadingDelay";
import {HttpStatusCode} from "axios";
import {Workspace, WorkspacesListDTO} from "@/types/workspaces";


// Define the row data structure
interface UserRow extends GridValidRowModel {
    id: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
    workspace: string;
    errors?: {
        email?: string;
        role?: string;
        firstName?: string;
        lastName?: string;
        workspace?: string;
    };
    isNew?: boolean;
    saveStatus?: 'pending' | 'loading' | 'saved' | 'error';
    saveError?: string;
}

// Role options
const ROLE_OPTIONS = [
    {value: 'Yes', label: 'Yes'},
    {value: 'No', label: 'No'}
];

// Validation functions
const validateEmail = (email: string): string | null => {
    if (!email) return 'Input required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Enter a valid email address';
    return null;
};

const validateRequired = (value: string, fieldName: string): string | null => {
    if (!value || value.trim() === '') return ';';
    return null;
};

const validateLength = (value: string, maxLength: number, fieldName: string): string | null => {
    if (value && value.length > maxLength) return `${fieldName} must be ${maxLength} characters or less`;
    return null;
};

const validateCharacters = (value: string): string | null => {
    if (value && !/^[a-zA-Z\s-']+$/.test(value)) return 'Only letters, spaces, hyphens, and apostrophes are allowed';
    return null;
};

// Custom Email Editor Component
const EmailEditCell = (props: GridRenderEditCellParams) => {
    const {id, value, hasFocus, error} = props;

    return (
        <TextField
            fullWidth
            value={value || ''}
            onChange={(e) => props.api.setEditCellValue({id, field: 'email', value: e.target.value})}
            autoFocus={hasFocus}
            error={!!error}
            helperText={error}
            size="small"
            variant="outlined"
            placeholder="Enter email address"
        />
    );
};

// Custom Role Editor Component
const RoleEditCell = (props: GridRenderEditCellParams) => {
    const {id, value, hasFocus, error} = props;

    return (
        <FormControl fullWidth size="small" error={!!error}>
            <Select
                value={value || ''}
                onChange={(e) => props.api.setEditCellValue({id, field: 'role', value: e.target.value})}
                autoFocus={hasFocus}
                displayEmpty
            >
                {/* <MenuItem value="" disabled>
                   System Admin
                </MenuItem> */}
                {ROLE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                        {option.label}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
};

// Custom Workspace Editor Component with Multi-Select
const WorkspaceEditCell = (props: GridRenderEditCellParams & { workspaces: Workspace[] }) => {
    const {id, value, hasFocus, error, workspaces} = props;

    // Convert string value to array for multi-select
    const selectedWorkspaces = React.useMemo(() => {
        if (!value) return [];
        if (Array.isArray(value)) return value;
        // If it's a string, split by comma and trim
        return value.split(',').map((w: any) => w.trim()).filter((w: any) => w);
    }, [value]);

    const handleChange = (event: any) => {
        const selectedValues = event.target.value;
        // Convert array back to comma-separated string for storage
        const stringValue = Array.isArray(selectedValues) ? selectedValues.join(', ') : selectedValues;
        props.api.setEditCellValue({id, field: 'workspace', value: stringValue});
    };

    return (
        <FormControl fullWidth size="small" error={!!error}>
            <Select
                multiple
                value={selectedWorkspaces}
                onChange={handleChange}
                autoFocus={hasFocus}
                displayEmpty
                renderValue={(selected) => {
                    if (!selected || selected.length === 0) {
                        return <em style={{ color: '#999' }}>Select workspace(s)</em>;
                    }
                    return (selected as string[]).join(', ');
                }}
            >
                {workspaces.map((workspace) => (
                    <MenuItem key={workspace.id} value={workspace.name || ''}>
                        {workspace.name}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
};

// Custom Text Editor Component
const TextEditCell = (props: GridRenderEditCellParams) => {
    const {id, value, hasFocus, error, field} = props;

    const getPlaceholder = () => {
        switch (field) {
            case 'firstName':
                return 'Enter first name';
            case 'lastName':
                return 'Enter last name';
            default:
                return 'Enter value';
        }
    };

    return (
        <TextField
            fullWidth
            value={value || ''}
            onChange={(e) => props.api.setEditCellValue({id, field, value: e.target.value})}
            autoFocus={hasFocus}
            error={!!error}
            helperText={error}
            size="small"
            variant="outlined"
            placeholder={getPlaceholder()}
        />
    );
};

// Custom Cell Renderer for displaying errors
const ErrorCellRenderer = (params: GridCellParams) => {
    const {row, field} = params;
    const error = row.errors?.[field as keyof typeof row.errors];

    // @ts-ignore
    return (
        <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            textAlign: 'left',
            paddingLeft: 1
        }}>
            <Typography variant="body2" color={error ? 'error' : 'inherit'}>
                {String(params.value || '')}
            </Typography>
            {error && (
                <Typography variant="caption" color="error" display="block">
                    {error}
                </Typography>
            )}
        </Box>
    );
};

export default function CreateUserBulkPage() {
    const loading = useLoadingDelay(1000);
    const [rows, setRows] = useState<UserRow[]>([]);
    const [allWorkSpacesList,setAllWorkSpacesList]=useState<Workspace[]>([]);
    const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});
    const [isSaving, setIsSaving] = useState(false);
    const [saveResults, setSaveResults] = useState<{
        success: number;
        failed: number;
        errors: string[];
    }>({success: 0, failed: 0, errors: []});

    // Hooks
    const isMounted = useMounted();
    const { setComponent } = useUI<UiContextType>();
    const { showSnackbar } = useUI();

    // Initialize with 10 empty rows
    React.useEffect(() => {
        const initialRows: UserRow[] = Array.from({length: 10}, (_, index) => ({
            id: `temp-${index}`,
            email: '',
            role: '',
            firstName: '',
            lastName: '',
            workspace: '',
            isNew: true,
            saveStatus: 'pending',
        }));
        setRows(initialRows);
    }, []);

    // Load workspaces when component mounts
    React.useEffect(() => {
        const loadWorkspaces = async () => {
            try {
                
                const response = await WorkspacesApiInstance.GetAllWorkspacesAsync();
                if (response?.data && response?.data?.workspaces) {
                    setAllWorkSpacesList(response?.data?.workspaces);
                }
            } catch (error: any) {
                console.error('Failed to load workspaces:', error);
                showSnackbar('error', 'Failed to load workspaces. Please try again.');
            }
        };

        loadWorkspaces();
    }, [showSnackbar]);

    // Validate a single row
    const validateRow = useCallback((row: UserRow): UserRow => {
        const errors: UserRow['errors'] = {};

        // Email validation
        const emailError = validateEmail(row.email);
        if (emailError) {
            errors.email = emailError;
        } else {
            // Check for duplicate emails
            const duplicateCount = rows.filter(r => r.id !== row.id && r.email === row.email).length;
            if (duplicateCount > 0) {
                errors.email = 'This user already exists';
            }
        }

        // Role validation
        
        const roleError = validateRequired(row.role, 'System Admin');
        if (roleError) {
            errors.role = roleError;
        }

        // First Name validation
        if (row.firstName) {
            const firstNameLengthError = validateLength(row.firstName, 50, 'First Name');
            const firstNameCharError = validateCharacters(row.firstName);
            if (firstNameLengthError) errors.firstName = firstNameLengthError;
            else if (firstNameCharError) errors.firstName = firstNameCharError;
        }

        // Last Name validation
        if (row.lastName) {
            const lastNameLengthError = validateLength(row.lastName, 50, 'Last Name');
            const lastNameCharError = validateCharacters(row.lastName);
            if (lastNameLengthError) errors.lastName = lastNameLengthError;
            else if (lastNameCharError) errors.lastName = lastNameCharError;
        }

        // Workspace validation
        if (row.workspace) {
            // For multi-select workspaces, validate that all selected workspaces exist in the available list
            const selectedWorkspaces = row.workspace.split(',').map(w => w.trim()).filter(w => w);
            const availableWorkspaceNames = allWorkSpacesList.map(w => w.name).filter(name => name);
            
            const invalidWorkspaces = selectedWorkspaces.filter(selected => 
                !availableWorkspaceNames.includes(selected)
            );
            
            if (invalidWorkspaces.length > 0) {
                errors.workspace = `Invalid workspace(s): ${invalidWorkspaces.join(', ')}`;
            } else if (row.workspace.length > 500) {
                // Increased length limit for multiple workspaces
                errors.workspace = 'Workspace selection is too long';
            }
        }

        return {...row, errors};
    }, [rows, allWorkSpacesList]);

    // Validate all rows
    const validateAllRows = useCallback((): UserRow[] => {
        
        return rows.map(row => validateRow(row));
    }, [rows, validateRow]);

    // Check if at least one row has valid required fields
    const isSaveEnabled = useMemo(() => {
        const validatedRows = validateAllRows();
        return validatedRows.some(row =>
            !row.errors?.email &&
            !row.errors?.role &&
            row.email.trim() !== '' &&
            row.role.trim() !== ''
        );
    }, [validateAllRows]);

    // Handle cell edit commit
    const handleCellEditCommit = useCallback((params: any) => {
        
        const {id, field, value} = params;

        setRows(prevRows => {
            const updatedRows = prevRows.map(row => {
                if (row.id === id) {
                    const updatedRow = {...row, [field]: value};
                    return validateRow(updatedRow);
                }
                return row;
            });
            return updatedRows;
        });
    }, [validateRow]);

    // Process row update (recommended approach for MUI DataGrid)
    const processRowUpdate = useCallback((newRow: UserRow, oldRow: UserRow) => {
        
        const updatedRow = validateRow(newRow);
        setRows(prevRows => 
            prevRows.map(row => row.id === newRow.id ? updatedRow : row)
        );
        return updatedRow;
    }, [validateRow]);

    // Add new row
    const handleAddRow = useCallback(() => {
        
        if (rows.length >= 50) return;

        const newRow: UserRow = {
            id: `temp-${Date.now()}`,
            email: '',
            role: '',
            firstName: '',
            lastName: '',
            workspace: '',
            isNew: true,
            saveStatus: 'pending',
        };

        setRows(prevRows => [...prevRows, newRow]);
    }, [rows.length]);

    // Delete row
    const handleDeleteRow = useCallback((id: GridRowId) => {
        setRows(prevRows => prevRows.filter(row => row.id !== id));
    }, []);

    // Reset grid to initial state
    const handleResetGrid = useCallback(() => {
        const initialRows: UserRow[] = Array.from({length: 10}, (_, index) => ({
            id: `temp-${index}`,
            email: '',
            role: '',
            firstName: '',
            lastName: '',
            workspace: '',
            isNew: true,
            saveStatus: 'pending',
        }));
        setRows(initialRows);
        setSaveResults({success: 0, failed: 0, errors: []});
        setIsSaving(false); // Reset saving state
    }, []);

    // Save all rows
    const handleSave = useCallback(async () => {
        if (!isSaveEnabled) return;

        setIsSaving(true);
        setSaveResults({success: 0, failed: 0, errors: []});

        const validatedRows = validateAllRows();
        const validRows = validatedRows.filter(row =>
            !row.errors?.email &&
            !row.errors?.role &&
            row.email.trim() !== '' &&
            row.role.trim() !== '' &&
            (row.saveStatus === 'pending' || row.saveStatus === 'error') // Process pending and error rows
        );

        let successCount = 0;
        let failedCount = 0;
        const errors: string[] = [];
        const updatedRows: UserRow[] = [];

        // Update pending and error rows to show they're being processed
        setRows(prevRows =>
            prevRows.map(row => {
                const isValidRow = validRows.find(vr => vr.id === row.id);
                if (isValidRow && (row.saveStatus === 'pending' || row.saveStatus === 'error')) {
                    return {...row, saveStatus: 'loading' as const}; // Mark as loading during processing
                }
                return row;
            })
        );

        for (const row of validRows) {
            // Process workspace data - split comma-separated values and filter against available workspaces
            let workspaces: Workspace[] = [];
            if (row.workspace) {
                const selectedWorkspaceNames = row.workspace.split(',').map(w => w.trim()).filter(w => w);
                workspaces = allWorkSpacesList.filter(workspace => 
                    workspace.name && selectedWorkspaceNames.includes(workspace.name)
                );
            }

            const userData: CreateUsersQueueRequest = {
                firstName: row.firstName || '',
                lastName: row.lastName || '',
                email: row.email,
                isSystemAdmin: row.role == '1' || row.role == 'Yes',
                workspace: row.workspace || '',
                shouldInvite: true,
                workspaces: workspaces,
            };

            try {
                const response = await userApi.CreateUsersQueue(userData) as any;
                
                
                // Check if response indicates success (status 200, 201, 202)
                if (response && (response?.status === HttpStatusCode.Ok || response?.status === HttpStatusCode.Created || response?.status === HttpStatusCode.Accepted)) {
                    successCount++;
                    
                    // Update row status to saved
                    setRows(prevRows =>
                        prevRows.map(r =>
                            r.id === row.id
                                ? {...r, saveStatus: 'saved' as const}
                                : r
                        )
                    );
                } else {
                    // Handle unexpected success status codes
                    failedCount++;
                    setRows(prevRows =>
                        prevRows.map(r =>
                            r.id === row.id
                                ? {
                                    ...r,
                                    saveStatus: 'error' as const,
                                    saveError: 'Unexpected response status'
                                }
                                : r
                        )
                    );
                }
            } catch (error: any) {
                // Handle errors from the API call
                const statusCode = error?.status;
                const errorData = error?.error || error?.message;
                
                if (statusCode === HttpStatusCode.TooManyRequests) {
                    // Rate limit exceeded
                    const message = errorData?.message || 'Too many requests. Please try again later.';
                    showSnackbar('error', message);
                    failedCount++;
                    
                    // Update row status to error
                    setRows(prevRows =>
                        prevRows.map(r =>
                            r.id === row.id
                                ? {
                                    ...r,
                                    saveStatus: 'error' as const,
                                    saveError: message
                                }
                                : r
                        )
                    );
                } else if (statusCode === HttpStatusCode.BadRequest) {
                    // 400 Bad Request - show validation errors
                    let errorMessage = 'Bad Request - Invalid data provided';
                    
                    if (errorData?.errors && Array.isArray(errorData.errors)) {
                        errorMessage = errorData.errors.join(', ');
                    } else if (errorData?.message) {
                        errorMessage = errorData.message;
                    } else if (typeof errorData === 'string') {
                        errorMessage = errorData;
                    }
                    
                    showSnackbar('error', errorMessage);
                    failedCount++;
                    
                    // Update row status to error
                    setRows(prevRows =>
                        prevRows.map(r =>
                            r.id === row.id
                                ? {
                                    ...r,
                                    saveStatus: 'error' as const,
                                    saveError: errorMessage
                                }
                                : r
                        )
                    );
                } else {
                    // Other errors
                    const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
                    failedCount++;
                    
                    // Update row status to error
                    setRows(prevRows =>
                        prevRows.map(r =>
                            r.id === row.id
                                ? {
                                    ...r,
                                    saveStatus: 'error' as const,
                                    saveError: errorMessage
                                }
                                : r
                        )
                    );
                }
            }
        }

        setSaveResults({success: successCount, failed: failedCount, errors});
        setIsSaving(false);
        
    }, [isSaveEnabled, validateAllRows]);

    // Calculate stats
    const stats = useMemo(() => {
        const total = rows.length;
        const saved = rows.filter(row => row.saveStatus === 'saved').length;
        const pending = rows.filter(row => row.saveStatus === 'pending').length;
        const loading = rows.filter(row => row.saveStatus === 'loading').length;
        const error = rows.filter(row => row.saveStatus === 'error').length;

        return {total, saved, pending, loading, error};
    }, [rows]);

    // Status cell renderer
    const StatusCellRenderer = (params: GridCellParams) => {
        const {row} = params;
        const status = row.saveStatus || 'pending';

        const getStatusIcon = () => {
            switch (status) {
                case 'saved':
                    return <CheckCircleIcon color="success"/>;
                case 'error':
                    return ;
                case 'loading':
                    return <RefreshIcon color="primary" sx={{ animation: 'spin 1s linear infinite' }}/>;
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

    // Define columns
    const columns: GridColDef[] = [
        {
            field: 'srNo',
            headerName: 'Sr.No',
            flex: 0.5,
            minWidth: 60,
            maxWidth: 80,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                const rowIndex = rows.findIndex(row => row.id === params.id);
                return (
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        width: '100%',
                        height: '100%',
                        paddingLeft: 1
                    }}>
                        <Typography variant="body2" sx={{fontWeight: 'medium'}}>
                            {rowIndex + 1}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            field: 'email',
            headerName: 'Email',
            flex: 2,
            minWidth: 200,
            editable: true,
            renderEditCell: EmailEditCell,
            renderCell: ErrorCellRenderer,
            cellClassName: (params) => {
                return params.row.errors?.email ? 'error-cell' : '';
            },
        },
        {
            field: 'role',
            headerName: 'System Admin',
            flex: 1,
            minWidth: 120,
            editable: true,
            renderEditCell: RoleEditCell,
            renderCell: ErrorCellRenderer,
            cellClassName: (params) => {
                return params.row.errors?.role ? 'error-cell' : '';
            },
        },
        {
            field: 'firstName',
            headerName: 'First Name',
            flex: 1.2,
            minWidth: 120,
            editable: true,
            renderEditCell: (props) => <TextEditCell {...props} field="firstName"/>,
            renderCell: ErrorCellRenderer,
            cellClassName: (params) => {
                return params.row.errors?.firstName ? 'error-cell' : '';
            },
        },
        {
            field: 'lastName',
            headerName: 'Last Name',
            flex: 1.2,
            minWidth: 120,
            editable: true,
            renderEditCell: (props) => <TextEditCell {...props} field="lastName"/>,
            renderCell: ErrorCellRenderer,
            cellClassName: (params) => {
                return params.row.errors?.lastName ? 'error-cell' : '';
            },
        },
        {
            field: 'workspace',
            headerName: 'Workspace',
            flex: 1.2,
            minWidth: 120,
            editable: true,
            renderEditCell: (props) => <WorkspaceEditCell {...props} workspaces={allWorkSpacesList}/>,
            renderCell: ErrorCellRenderer,
            cellClassName: (params) => {
                return params.row.errors?.workspace ? 'error-cell' : '';
            },
        },
        {
            field: 'status',
            headerName: 'Status',
            flex: 1,
            minWidth: 120,
            renderCell: StatusCellRenderer,
            sortable: false,
            filterable: false,
        },
    ];

    return (
        <Box sx={{height: '100%', display: 'flex', flexDirection: 'column'}}>
            <Box sx={{mb: 2}}>
                <Typography variant="h4" gutterBottom>
                    Bulk User Creation
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
                    Create multiple users at once. Fill in the required fields (Email and Role) and click Save.
                </Typography>

                <Box sx={{display: 'flex', gap: 2, mb: 2}}>
                    <Button
                        variant="outlined"
                        startIcon={<AddIcon/>}
                        onClick={handleAddRow}
                        disabled={rows.length >= 50}
                    >
                        Add Row ({rows.length}/50)
                    </Button>

                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon/>}
                        onClick={handleResetGrid}
                        color="secondary"
                    >
                        Reset
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={!isSaveEnabled || isSaving}
                        sx={{minWidth: 120}}
                    >
                        {isSaving ? 'Saving...' : 'Save All'}
                    </Button>
                </Box>

                {saveResults.success > 0 && (
                    <Alert severity="success" sx={{mb: 1}}>
                        Successfully saved {saveResults.success} user(s)
                    </Alert>
                )}

                {saveResults.failed > 0 && (
                    <Alert severity="error" sx={{mb: 1}}>
                        Failed to save {saveResults.failed} user(s). Check the errors below.
                    </Alert>
                )}

                {saveResults.errors.length > 0 && (
                    <Box sx={{mb: 2}}>
                        {saveResults.errors.map((error, index) => (
                            <Alert key={index} severity="error" sx={{mb: 1}}>
                                {error}
                            </Alert>
                        ))}
                    </Box>
                )}

                {/* Stats Line */}
                <Box sx={{
                    display: 'flex',
                    gap: 3,
                    mb: 2,
                    p: 2,
                    backgroundColor: 'grey.50',
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'grey.200'
                }}>
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                        <Typography variant="body2" color="text.secondary">
                            Total Rows:
                        </Typography>
                        <Chip
                            label={stats.total}
                            size="small"
                            color="default"
                            variant="outlined"
                        />
                    </Box>

                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                        <Typography variant="body2" color="text.secondary">
                            Saved:
                        </Typography>
                        <Chip
                            label={stats.saved}
                            size="small"
                            color="success"
                            variant="outlined"
                        />
                    </Box>

                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                        <Typography variant="body2" color="text.secondary">
                            Pending:
                        </Typography>
                        <Chip
                            label={stats.pending}
                            size="small"
                            color="warning"
                            variant="outlined"
                        />
                    </Box>

                    {stats.loading > 0 && (
                        <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                            <Typography variant="body2" color="text.secondary">
                                Loading:
                            </Typography>
                            <Chip
                                label={stats.loading}
                                size="small"
                                color="primary"
                                variant="outlined"
                            />
                        </Box>
                    )}

                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                        <Typography variant="body2" color="text.secondary">
                            Errors:
                        </Typography>
                        <Chip
                            label={stats.error}
                            size="small"
                            color="error"
                            variant="outlined"
                        />
                    </Box>
                </Box>
            </Box>

            <Box sx={{flex: 1, minHeight: 0, height: 'calc(100dvh - 400px)'}}>
                <StyledDataGrid
                    className="editableDrawerTables"
                    disableVirtualization
                    rows={rows}
                    columns={columns}
                    editMode="cell"
                    rowModesModel={rowModesModel}
                    onRowModesModelChange={setRowModesModel}
                    processRowUpdate={processRowUpdate}
                    disableRowSelectionOnClick
                    hideFooter
                    autoHeight={false}
                    sx={{
                        height: '100%',
                        '& .error-cell': {
                            backgroundColor: 'rgba(211, 47, 47, 0.08)',
                            border: '1px solid #d32f2f',
                        },
                        '& .saved-row': {
                            backgroundColor: 'rgba(76, 175, 80, 0.08)',
                            border: '1px solid #4caf50',
                            pointerEvents: 'none',
                            cursor: 'not-allowed',
                        },
                        '& .MuiDataGrid-cell:focus': {
                            outline: 'none',
                        },
                        '& .MuiDataGrid-cell:focus-within': {
                            outline: 'none',
                        },
                        '& .MuiDataGrid-main': {
                            justifyContent: 'center',
                        },
                        '& .MuiDataGrid-virtualScroller': {
                            minHeight: '400px',
                        },
                        '& .MuiDataGrid-cell': {
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-start',
                            textAlign: 'left',
                        },
                        '& .MuiDataGrid-cellContent': {
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-start',
                            width: '100%',
                            height: '100%',
                        },
                        '& .MuiDataGrid-cell--textLeft': {
                            textAlign: 'left',
                        },
                        '& .MuiDataGrid-cell--textRight': {
                            textAlign: 'left',
                        },
                        '@keyframes spin': {
                            '0%': {
                                transform: 'rotate(0deg)',
                            },
                            '100%': {
                                transform: 'rotate(360deg)',
                            },
                        },
                    }}
                    getRowClassName={(params: any) => {
                        return params.row.saveStatus === 'saved' ? 'saved-row' : '';
                    }}
                />
            </Box>
        </Box>
    );
}
