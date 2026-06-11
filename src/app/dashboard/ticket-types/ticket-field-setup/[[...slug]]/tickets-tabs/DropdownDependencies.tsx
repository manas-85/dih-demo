'use client';

import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightLong, faChevronRight, faInfoCircle } from '@fortawesome/pro-light-svg-icons';
import { faDiagramSubtask, faPlus, faTrashCan } from '@fortawesome/pro-regular-svg-icons';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from '@/components/scrollbar';
import BannerComponent from '@/components/bannercomponent/banner-component';
import { useUI } from '@/hooks/use-ui';
import {
  useFieldDependencies,
  useDropdownFields,
  useCreateFieldDependency,
  useUpdateFieldDependency,
  useDeleteFieldDependency,
  getAvailableDependentFields,
} from '@/lib/hooks/use-field-dependencies';
import type { FieldDependencyMapping, PublishedFormField } from '@/types/ticket-types';
import { ConfigFooterBar } from '../components/ConfigFooterBar';

interface DropdownDependenciesProps {
  ticketTypeId: string;
  selectedFormId?: string;
}

interface LocalDependencyRow {
  id: string;
  backendId?: string;
  parentFieldId: string;
  childFieldId: string;
  mappings: FieldDependencyMapping[];
  isNew: boolean;
  isDirty: boolean;
}

// [L1/L2] Extracted shared sx constants
const STANDARD_DRAWER_WIDTH = 750;

const fullHeightCardSx = { height: 'calc(100dvh - 310px)' } as const;
const fullHeightCardContentSx = { p: 2, height: '100%', '&:last-child': { pb: 2 } } as const;

// [M2] Extracted shared TextField label overrides
const textFieldLabelSx = {
  lg: { minWidth: 'none' },
  xl: { minWidth: 350 },
  width: '-webkit-fill-available',
  '& .MuiInputLabel-root': { transform: 'translate(12px, 14px) scale(1) !important' },
  '& .MuiInputLabel-filled.Mui-focused, .MuiInputLabel-filled.MuiFormLabel-filled': {
    transform: 'translate(12px, 6px) scale(0.77) !important',
  },
} as const;

const rowCardContentSx = { py: 1.5, px: 2, '&:last-child': { pb: 1.5 } } as const;
const arrowBoxSx = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary' } as const;
const columnHeaderSx = { px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover' } as const;
const listItemBorderSx = { borderBottom: 1, borderColor: 'divider', '&.Mui-selected': { bgcolor: 'action.selected' } } as const;

const dependencyHelpContent = (
  <>
    <Typography variant='h6' sx={{ mb: 1 }}>
      How to configure a dependency?
    </Typography>
    <Typography component='ul' variant='body2' color='text.secondary' sx={{ pl: 2.5, m: 0 }}>
      <li>Click the '+ Add Dependency' button to start a new dependency</li>
      <li>Choose the Source field — this is the dropdown the user will pick from first</li>
      <li>Choose the Dependent field — this is the dropdown that will update based on the source</li>
      <li>Click Map Value to define which dependent options should appear for each source value</li>
      <li>Once saved, the dependent field will automatically show only the matching options when the user makes a selection in the source field</li>
    </Typography>
  </>
);

export const DropdownDependencies = ({ ticketTypeId, selectedFormId }: DropdownDependenciesProps) => {
  const { showSnackbar } = useUI();

  // ─────────────────────────────────────────────────────────────
  // API Hooks
  // ─────────────────────────────────────────────────────────────
  const {
    data: dependenciesData,
    isLoading: isLoadingDependencies,
    isFetching: isFetchingDependencies,
    error: dependenciesError,
  } = useFieldDependencies(ticketTypeId, selectedFormId);
  const { data: dropdownFields, isLoading: isLoadingFields, isFetching: isFetchingFields } = useDropdownFields(ticketTypeId, selectedFormId);
  const createMutation = useCreateFieldDependency();
  const updateMutation = useUpdateFieldDependency();
  const deleteMutation = useDeleteFieldDependency();

  // ─────────────────────────────────────────────────────────────
  // Local State
  // ─────────────────────────────────────────────────────────────
  const [localDependencies, setLocalDependencies] = useState<LocalDependencyRow[]>([]);
  const [activeMapRowId, setActiveMapRowId] = useState<string | null>(null);
  const [pendingDeleteRowId, setPendingDeleteRowId] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [selectedSourceValue, setSelectedSourceValue] = useState<string>('');

  // [M4] Typed mapping union instead of `any`
  type ApiMapping = FieldDependencyMapping & { parentValue?: string; allowedOptions?: string[] };

  // Sync local state with API data
  useEffect(() => {
    if (dependenciesData?.dependencies) {
      const apiDependencies: LocalDependencyRow[] = dependenciesData.dependencies.map(dep => ({
        id: dep.id,
        backendId: dep.id,
        parentFieldId: dep.parentFieldId,
        childFieldId: dep.childFieldId,
        mappings: (dep.mappings || []).map((m: ApiMapping) => ({
          parentValueId: m.parentValueId || m.parentValue || '',
          childValueIds: m.childValueIds || m.allowedOptions || [],
        })),
        isNew: false,
        isDirty: false,
      }));
      setLocalDependencies(apiDependencies);
    }
  }, [dependenciesData]);

  // ─────────────────────────────────────────────────────────────
  // Computed Values
  // ─────────────────────────────────────────────────────────────
  const isLoading = isLoadingDependencies || isLoadingFields;
  const isFetching = isFetchingDependencies || isFetchingFields;
  const hasDependencies = localDependencies.length > 0;

  // [M1] Build O(1) lookup maps instead of repeated .find() calls
  const fieldMap = useMemo(() => new Map(dropdownFields.map(f => [f.id, f])), [dropdownFields]);

  const activeRow = useMemo(() => localDependencies.find(row => row.id === activeMapRowId) || null, [activeMapRowId, localDependencies]);

  const parentField = useMemo(() => (activeRow?.parentFieldId ? fieldMap.get(activeRow.parentFieldId) : undefined), [activeRow?.parentFieldId, fieldMap]);

  const childField = useMemo(() => (activeRow?.childFieldId ? fieldMap.get(activeRow.childFieldId) : undefined), [activeRow?.childFieldId, fieldMap]);

  const sourceValues = useMemo(() => parentField?.dropdownGroup?.values || [], [parentField]);

  const dependentValues = useMemo(() => childField?.dropdownGroup?.values || [], [childField]);

  // Get existing backend dependencies for circular dependency check
  const existingBackendDependencies = useMemo(() => {
    return dependenciesData?.dependencies || [];
  }, [dependenciesData]);

  // [M3] Pre-compute available dependents for all rows instead of per-row in render
  const availableDependentsMap = useMemo(() => {
    const result = new Map<string, PublishedFormField[]>();
    for (const row of localDependencies) {
      if (!row.parentFieldId) continue;
      result.set(row.id, getAvailableDependentFields(dropdownFields, existingBackendDependencies, row.parentFieldId, row.backendId));
    }
    return result;
  }, [localDependencies, dropdownFields, existingBackendDependencies]);

  // [H3] Removed selectedSourceValue from its own dependency array
  useEffect(() => {
    if (!activeRow || !sourceValues.length) {
      setSelectedSourceValue('');
      return;
    }
    setSelectedSourceValue(prev => {
      if (prev && sourceValues.some(v => v.id === prev)) return prev;
      return sourceValues[0]?.id || '';
    });
  }, [activeRow, sourceValues]);

  // ─────────────────────────────────────────────────────────────
  // Helper Functions
  // ─────────────────────────────────────────────────────────────
  const getValueDisplayText = (fieldId: string, valueId: string): string => {
    const field = fieldMap.get(fieldId);
    const value = field?.dropdownGroup?.values.find(v => v.id === valueId);
    return value?.displayText || 'Unknown value';
  };

  // ─────────────────────────────────────────────────────────────
  // Event Handlers
  // ─────────────────────────────────────────────────────────────
  const addDependency = () => {
    const newRow: LocalDependencyRow = {
      id: `new-${Date.now()}-${localDependencies.length}`,
      parentFieldId: '',
      childFieldId: '',
      mappings: [],
      isNew: true,
      isDirty: true,
    };
    setLocalDependencies(prev => [...prev, newRow]);
  };

  const updateDependency = (id: string, key: 'parentFieldId' | 'childFieldId', value: string) => {
    setLocalDependencies(prev =>
      prev.map(row => {
        if (row.id !== id) return row;

        if (key === 'parentFieldId') {
          return {
            ...row,
            parentFieldId: value,
            childFieldId: row.childFieldId === value ? '' : row.childFieldId,
            mappings: [],
            isDirty: true,
          };
        }

        if (value === row.parentFieldId) return row;

        return {
          ...row,
          childFieldId: value,
          mappings: [],
          isDirty: true,
        };
      })
    );
  };

  const requestDependencyDelete = (id: string) => {
    setPendingDeleteRowId(id);
  };

  const closeDeleteDialog = () => {
    setPendingDeleteRowId(null);
  };

  const confirmDependencyDelete = async () => {
    if (!pendingDeleteRowId || !selectedFormId) return;

    const rowToDelete = localDependencies.find(r => r.id === pendingDeleteRowId);

    if (rowToDelete?.backendId) {
      try {
        await deleteMutation.mutateAsync({
          ticketTypeId,
          formId: selectedFormId,
          dependencyId: rowToDelete.backendId,
        });
        showSnackbar('success', 'Dependency deleted successfully.');
      } catch (error) {
        showSnackbar('error', 'Failed to delete dependency.');
        setPendingDeleteRowId(null);
        return;
      }
    } else {
      setLocalDependencies(prev => prev.filter(row => row.id !== pendingDeleteRowId));
      showSnackbar('success', 'Dependency removed.');
    }

    setExpandedRows(prev => {
      const next = { ...prev };
      delete next[pendingDeleteRowId];
      return next;
    });

    if (activeMapRowId === pendingDeleteRowId) {
      setActiveMapRowId(null);
      setSelectedSourceValue('');
    }

    setPendingDeleteRowId(null);
  };

  const toggleExpandedRow = (rowId: string) => {
    setExpandedRows(prev => ({
      ...prev,
      [rowId]: !prev[rowId],
    }));
  };

  const openMapDrawer = (rowId: string) => {
    setActiveMapRowId(rowId);
  };

  const closeMapDrawer = () => {
    setActiveMapRowId(null);
    setSelectedSourceValue('');
  };

  const toggleDependentValue = (dependentValueId: string) => {
    if (!activeRow || !selectedSourceValue) return;

    setLocalDependencies(prev =>
      prev.map(row => {
        if (row.id !== activeRow.id) return row;

        const existingMapping = row.mappings.find(m => m.parentValueId === selectedSourceValue);
        let newMappings: FieldDependencyMapping[];

        if (existingMapping) {
          const hasValue = existingMapping.childValueIds.includes(dependentValueId);
          const updatedChildValues = hasValue
            ? existingMapping.childValueIds.filter(id => id !== dependentValueId)
            : [...existingMapping.childValueIds, dependentValueId];

          if (updatedChildValues.length === 0) {
            newMappings = row.mappings.filter(m => m.parentValueId !== selectedSourceValue);
          } else {
            newMappings = row.mappings.map(m => (m.parentValueId === selectedSourceValue ? { ...m, childValueIds: updatedChildValues } : m));
          }
        } else {
          newMappings = [...row.mappings, { parentValueId: selectedSourceValue, childValueIds: [dependentValueId] }];
        }

        return {
          ...row,
          mappings: newMappings,
          isDirty: true,
        };
      })
    );
  };

  const saveMapping = async () => {
    if (!activeRow || !selectedFormId) return;

    const isReady = Boolean(activeRow.parentFieldId) && Boolean(activeRow.childFieldId);
    if (!isReady) {
      showSnackbar('error', 'Please select both source and dependent fields.');
      return;
    }

    // Transform mappings from local format to API format, filtering out stale option IDs
    const validChildIds = new Set(dependentValues.map(v => v.id));
    const apiMappings = activeRow.mappings
      .map(m => ({
        parentValue: m.parentValueId,
        allowedOptions: validChildIds.size > 0 ? m.childValueIds.filter(id => validChildIds.has(id)) : m.childValueIds,
      }))
      .filter(m => m.allowedOptions.length > 0);

    try {
      if (activeRow.isNew) {
        await createMutation.mutateAsync({
          ticketTypeId,
          formId: selectedFormId,
          request: {
            parentFieldId: activeRow.parentFieldId,
            childFieldId: activeRow.childFieldId,
            mappings: apiMappings,
          },
        });
        showSnackbar('success', 'Dependency created successfully.');
      } else if (activeRow.backendId) {
        await updateMutation.mutateAsync({
          ticketTypeId,
          formId: selectedFormId,
          dependencyId: activeRow.backendId,
          request: {
            mappings: apiMappings,
          },
        });
        showSnackbar('success', 'Dependency updated successfully.');
      }
      closeMapDrawer();
    } catch (error) {
      showSnackbar('error', 'Failed to save dependency.');
    }
  };

  // [H2] Filter stale IDs against current valid dependent options
  const selectedDependentValues = useMemo(() => {
    if (!activeRow || !selectedSourceValue) return [];
    const mapping = activeRow.mappings.find(m => m.parentValueId === selectedSourceValue);
    if (!mapping) return [];
    const validIds = new Set(dependentValues.map(v => v.id));
    return mapping.childValueIds.filter(id => validIds.has(id));
  }, [activeRow, selectedSourceValue, dependentValues]);

  // ─────────────────────────────────────────────────────────────
  // Render: No Form Selected
  // ─────────────────────────────────────────────────────────────
  if (!selectedFormId) {
    return (
      <Card sx={fullHeightCardSx}>
        <CardContent sx={fullHeightCardContentSx}>
          <Stack justifyContent='center' alignItems='center' gap={2} width='100%' sx={{ flex: 1, height: '100%' }}>
            <Typography variant='h6' sx={{ color: 'text.secondary' }}>
              Please select a form to configure dependencies.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Render: Loading State
  // ─────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <Card sx={fullHeightCardSx}>
        <CardContent sx={fullHeightCardContentSx}>
          <Stack justifyContent='center' alignItems='center' gap={2} width='100%' sx={{ flex: 1, height: '100%' }}>
            <CircularProgress />
            <Typography variant='body1' sx={{ color: 'text.secondary' }}>
              Loading dependencies...
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Render: Error State
  // ─────────────────────────────────────────────────────────────
  if (dependenciesError) {
    return (
      <Card sx={fullHeightCardSx}>
        <CardContent sx={fullHeightCardContentSx}>
          <Stack justifyContent='center' alignItems='center' gap={2} width='100%' sx={{ flex: 1, height: '100%' }}>
            <Typography variant='h6' sx={{ color: 'error.main' }}>
              Failed to load dependencies
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              {dependenciesError.message}
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Render: Main Content
  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <Card sx={{ ...fullHeightCardSx, position: 'relative' }}>
        {isFetching && !isLoading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(255, 255, 255, 0.7)',
              zIndex: 10,
              borderRadius: 'inherit',
            }}
          >
            <CircularProgress size={32} />
          </Box>
        )}
        <CardContent sx={fullHeightCardContentSx}>
          <Stack spacing={2} sx={{ height: '100%' }}>
            {!hasDependencies ? (
              <Stack justifyContent='center' alignItems='center' gap={2} width='100%' sx={{ flex: 1 }}>
                <Box display='flex' alignItems='center' flexDirection='column' gap={2}>
                  <Stack direction='row' alignItems='center' gap={1} sx={{ '& svg path': { fill: 'text.secondary' } }}>
                    <FontAwesomeIcon icon={faDiagramSubtask} size='3x' />
                  </Stack>
                  <Box display='flex' flexDirection='column' alignItems='center' gap={0.5}>
                    <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: 600 }}>
                      No Dependencies Configured
                    </Typography>
                    <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                      Create a dependency by selecting a source dropdown and linking it to a dependent dropdown.
                    </Typography>
                  </Box>
                  <Button
                    variant='contained'
                    startIcon={<FontAwesomeIcon icon={faPlus} fontSize='small' />}
                    sx={{ borderRadius: '12px', fontWeight: 600, px: 2.5 }}
                    onClick={addDependency}
                    disabled={dropdownFields.length < 2}
                  >
                    Add Dependency
                  </Button>
                  {dropdownFields.length < 2 && (
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      At least two dropdown fields are required to create dependencies.
                    </Typography>
                  )}
                </Box>
              </Stack>
            ) : (
              <Stack spacing={1.5}>
                <Stack direction='row' alignItems='center' justifyContent='space-between' gap={2}>
                  <Button
                    variant='contained'
                    startIcon={<FontAwesomeIcon icon={faPlus} fontSize='small' />}
                    sx={{ borderRadius: '12px', fontWeight: 600, px: 2.5, flexShrink: 0 }}
                    onClick={addDependency}
                    disabled={dropdownFields.length < 2}
                  >
                    Add Dependency
                  </Button>
                </Stack>
                <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5} alignItems='flex-start'>
                  <Stack spacing={1.5} sx={{ flex: 1, width: '100%' }}>
                    <Scrollbar sx={{ height: { md: '100%', lg: 'calc(100dvh - 334px)' } }}>
                      <Stack spacing={1.5} sx={{ flex: 1, width: '100%' }}>
                        {localDependencies.map(row => {
                          const isReady = Boolean(row.parentFieldId) && Boolean(row.childFieldId);
                          const hasMappedDependents = row.mappings.some(m => m.childValueIds.length > 0);
                          const rowParentField = fieldMap.get(row.parentFieldId);
                          const rowSourceValues = rowParentField?.dropdownGroup?.values || [];
                          const rowPreviewMappings = rowSourceValues.map(sourceValue => {
                            const mapping = row.mappings.find(m => m.parentValueId === sourceValue.id);
                            return {
                              sourceValue: sourceValue.displayText,
                              dependentValues: (mapping?.childValueIds || []).map(id => getValueDisplayText(row.childFieldId, id)),
                            };
                          });
                          const isExpanded = Boolean(expandedRows[row.id]);
                          const availableDependents = availableDependentsMap.get(row.id) || [];

                          return (
                            <Card
                              key={row.id}
                              variant='outlined'
                              sx={{
                                borderColor: row.isDirty ? 'warning.main' : 'divider',
                                borderRadius: 2,
                                transition: 'all 0.3s ease-in-out',
                                '&:hover': { borderColor: 'primary.main' },
                              }}
                            >
                              <CardContent sx={rowCardContentSx}>
                                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems='center'>
                                  <Stack direction='row' spacing={2} alignItems='center' width={'100%'}>
                                    <IconButton
                                      disabled={!hasMappedDependents}
                                      onClick={() => toggleExpandedRow(row.id)}
                                      size='small'
                                      sx={{
                                        color: hasMappedDependents ? 'primary.main' : 'text.disabled',
                                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                        transition: 'transform 0.2s ease',
                                      }}
                                    >
                                      <ExpandMoreRoundedIcon />
                                    </IconButton>

                                    <TextField
                                      select
                                      size='small'
                                      label='Source'
                                      value={row.parentFieldId}
                                      onChange={event => updateDependency(row.id, 'parentFieldId', event.target.value)}
                                      sx={textFieldLabelSx}
                                      SelectProps={{
                                        renderValue: val => {
                                          const id = val as string;
                                          if (!id) return '';
                                          const f = fieldMap.get(id);
                                          return f?.displayName || 'Unknown field';
                                        },
                                      }}
                                    >
                                      {dropdownFields.map(field => (
                                        <MenuItem key={field.id} value={field.id} disabled={field.id === row.childFieldId}>
                                          {field.displayName}
                                        </MenuItem>
                                      ))}
                                    </TextField>

                                    <Box sx={arrowBoxSx}>
                                      <FontAwesomeIcon icon={faArrowRightLong} size='lg' />
                                    </Box>

                                    <TextField
                                      select
                                      size='small'
                                      label='Dependent'
                                      value={row.childFieldId}
                                      onChange={event => updateDependency(row.id, 'childFieldId', event.target.value)}
                                      disabled={!row.parentFieldId}
                                      sx={textFieldLabelSx}
                                      SelectProps={{
                                        renderValue: val => {
                                          const id = val as string;
                                          if (!id) return '';
                                          const f = fieldMap.get(id);
                                          return f?.displayName || 'Unknown field';
                                        },
                                      }}
                                    >
                                      {availableDependents.map(field => (
                                        <MenuItem key={field.id} value={field.id}>
                                          {field.displayName}
                                        </MenuItem>
                                      ))}
                                    </TextField>

                                    <Box sx={{ flex: 1 }} />
                                  </Stack>
                                  <Stack direction='row' spacing={2} alignItems='center'>
                                    <Button variant='outlined' size='small' sx={{ minWidth: 140 }} disabled={!isReady} onClick={() => openMapDrawer(row.id)}>
                                      Map Value
                                    </Button>

                                    <IconButton
                                      aria-label='Delete dependency'
                                      color='error'
                                      onClick={() => requestDependencyDelete(row.id)}
                                      size='small'
                                      disabled={deleteMutation.isPending}
                                    >
                                      <FontAwesomeIcon icon={faTrashCan} fontSize='small' />
                                    </IconButton>
                                  </Stack>
                                </Stack>

                                <Collapse in={isExpanded} timeout='auto' unmountOnExit>
                                  <Divider sx={{ my: 1.5 }} />
                                  <Stack spacing={1}>
                                    {rowPreviewMappings.map(item => (
                                      <Card key={item.sourceValue} variant='outlined' sx={{ borderColor: 'divider', borderRadius: 2 }}>
                                        <CardContent sx={{ py: 1.25, px: 1.5, '&:last-child': { pb: 1.25 } }}>
                                          <Stack direction='row' alignItems='center' spacing={1.5}>
                                            <Typography variant='subtitle1' sx={{ minWidth: 140, fontWeight: 600 }}>
                                              {item.sourceValue}
                                            </Typography>
                                            <FontAwesomeIcon icon={faChevronRight} color='var(--mui-palette-text-secondary)' />
                                            {item.dependentValues.length > 0 ? (
                                              <Stack direction='row' spacing={0.75} useFlexGap flexWrap='wrap'>
                                                {item.dependentValues.map(value => (
                                                  <Chip key={`${item.sourceValue}-${value}`} label={value} size='small' color='primary' variant='outlined' />
                                                ))}
                                              </Stack>
                                            ) : (
                                              <Typography variant='body2' sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                                                Not configured
                                              </Typography>
                                            )}
                                          </Stack>
                                        </CardContent>
                                      </Card>
                                    ))}
                                  </Stack>
                                </Collapse>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </Stack>
                    </Scrollbar>
                  </Stack>
                  <Box
                    sx={{
                      width: { xs: '100%', lg: 340 },
                      borderRadius: '12px',
                      border: theme => `1px dashed ${theme.palette.divider}`,
                      p: 2,
                      flexShrink: 0,
                    }}
                  >
                    {dependencyHelpContent}
                  </Box>
                </Stack>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>

      <CustomDrawer
        isOpen={Boolean(activeMapRowId)}
        onClose={closeMapDrawer}
        title='Dependent Dropdown'
        subTitle='Configure'
        drawerWidth={STANDARD_DRAWER_WIDTH}
        contentPadding={2}
        content={
          <Stack sx={{ height: '100%' }} spacing={2}>
            <BannerComponent
              showShadow={true}
              isButtonsVisible={false}
              alwaysVisible={true}
              customIcon={<FontAwesomeIcon icon={faInfoCircle} />}
              customIconColor='info.main'
              bannerBorderColor='info.main'
              bannerText='Define mappings by selecting a source value on the left and assigning the relevant dependent values on the right.'
            />

            <Scrollbar sx={{ height: 'calc(100dvh - 270px)' }}>
              <Card variant='outlined' sx={{ borderColor: 'divider' }}>
                <Stack direction='row' divider={<Divider orientation='vertical' flexItem />}>
                  <Box sx={{ width: '50%', minWidth: 260 }}>
                    <Box sx={columnHeaderSx}>
                      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                        SOURCE
                      </Typography>
                    </Box>
                    <List disablePadding>
                      {sourceValues.map(value => (
                        <ListItemButton
                          key={value.id}
                          selected={selectedSourceValue === value.id}
                          onClick={() => setSelectedSourceValue(value.id)}
                          sx={listItemBorderSx}
                        >
                          <ListItemText
                            primary={value.displayText}
                            primaryTypographyProps={{
                              color: selectedSourceValue === value.id ? 'primary.main' : 'text.primary',
                              fontWeight: selectedSourceValue === value.id ? 600 : 400,
                            }}
                          />
                        </ListItemButton>
                      ))}
                    </List>
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <Box sx={columnHeaderSx}>
                      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                        DEPENDENT
                      </Typography>
                    </Box>
                    <List disablePadding>
                      {dependentValues.map(value => {
                        const checked = selectedDependentValues.includes(value.id);
                        return (
                          <ListItemButton
                            key={value.id}
                            onClick={() => toggleDependentValue(value.id)}
                            sx={{
                              borderBottom: 1,
                              borderColor: 'divider',
                              bgcolor: checked ? 'action.selected' : 'transparent',
                            }}
                          >
                            <Checkbox checked={checked} size='small' sx={{ p: 0.5, mr: 1 }} />
                            <ListItemText
                              primary={value.displayText}
                              primaryTypographyProps={{ color: checked ? 'primary.main' : 'text.primary', fontWeight: checked ? 600 : 400 }}
                            />
                          </ListItemButton>
                        );
                      })}
                    </List>
                  </Box>
                </Stack>
              </Card>
            </Scrollbar>

            <ConfigFooterBar>
              <Button variant='text' color='inherit' onClick={closeMapDrawer}>
                Cancel
              </Button>
              <Button variant='contained' color='primary' onClick={saveMapping} disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save'}
              </Button>
            </ConfigFooterBar>
          </Stack>
        }
      />

      <CustomDialog
        isOpen={Boolean(pendingDeleteRowId)}
        onClose={closeDeleteDialog}
        icon={faTrashCan}
        iconBackgroundColor='error.main'
        title='Delete Mapping'
        content='Are you sure you want to remove this mapping?'
        button1Text='Cancel'
        button2Text='Yes'
        Button1={closeDeleteDialog}
        Button2={confirmDependencyDelete}
      />
    </>
  );
};
