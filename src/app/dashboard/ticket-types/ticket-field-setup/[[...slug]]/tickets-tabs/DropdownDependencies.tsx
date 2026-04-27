'use client';

import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightLong, faChevronRight, faInfoCircle } from '@fortawesome/pro-light-svg-icons';
import { faDiagramSubtask, faPlus, faTrashCan } from '@fortawesome/pro-regular-svg-icons';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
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
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from '@/components/scrollbar';
import BannerComponent from '@/components/bannercomponent/banner-component';
import { useUI } from '@/hooks/use-ui';

interface DropdownDependenciesProps {
  ticketTypeId: string;
}

interface DependencyRow {
  id: string;
  source: string;
  dependent: string;
}

const dropdownOptions = ['Business Unit', 'Shipment Purpose', 'Location', 'Priority'];
const STANDARD_DRAWER_WIDTH = 750;

const fieldValueOptions: Record<string, string[]> = {
  'Business Unit': ['New Deployment', 'Upgrade', 'Internal Transfer', 'Replacement'],
  'Shipment Purpose': ['IT Infrastructure', 'Cloud Services', 'Procurement', 'Warehousing'],
  Location: ['North Zone', 'South Zone', 'East Zone', 'West Zone'],
  Priority: ['Low', 'Medium', 'High', 'Critical'],
};

const dependencyHelpContent = (
  <>
    <Typography variant='h6' sx={{ mb: 1 }}>
      How to configure a condition?
    </Typography>
    <Typography component='ul' variant='body2' color='text.secondary' sx={{ pl: 2.5, m: 0 }}>
      <li>Click the '+' button to add conditions</li>
      <li>
        Begin by selecting the desired field where you wish to apply conditional logic. The show/hide functionality will be tied to the choices made for this
        field
      </li>
      <li>Determine the state of the selected field that will govern the activation of the hide/show functionality</li>
      <li>Define the specific value of the input to which this conditional functionality will be applied</li>
      <li>After defining your selection criteria, the form will dynamically show or hide fields in response to the set input conditions</li>
    </Typography>
  </>
);

export const DropdownDependencies = ({ ticketTypeId }: DropdownDependenciesProps) => {
  void ticketTypeId;
  const { showSnackbar } = useUI();

  const [dependencies, setDependencies] = useState<DependencyRow[]>([]);
  const [mappingByDependency, setMappingByDependency] = useState<Record<string, Record<string, string[]>>>({});
  const [activeMapRowId, setActiveMapRowId] = useState<string | null>(null);
  const [pendingDeleteRowId, setPendingDeleteRowId] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [selectedSourceValue, setSelectedSourceValue] = useState<string>('');

  const addDependency = () => {
    setDependencies(prev => [
      ...prev,
      {
        id: `dependency-${Date.now()}-${prev.length}`,
        source: '',
        dependent: '',
      },
    ]);
  };

  const updateDependency = (id: string, key: 'source' | 'dependent', value: string) => {
    setDependencies(prev =>
      prev.map(row => {
        if (row.id !== id) return row;

        if (key === 'source') {
          return {
            ...row,
            source: value,
            dependent: row.dependent === value ? '' : row.dependent,
          };
        }

        if (value === row.source) return row;

        return {
          ...row,
          dependent: value,
        };
      })
    );
  };

  const removeDependency = (id: string) => {
    setDependencies(prev => prev.filter(row => row.id !== id));
    setMappingByDependency(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setExpandedRows(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (activeMapRowId === id) {
      setActiveMapRowId(null);
      setSelectedSourceValue('');
    }
  };

  const requestDependencyDelete = (id: string) => {
    setPendingDeleteRowId(id);
  };

  const closeDeleteDialog = () => {
    setPendingDeleteRowId(null);
  };

  const confirmDependencyDelete = () => {
    if (!pendingDeleteRowId) return;
    removeDependency(pendingDeleteRowId);
    setPendingDeleteRowId(null);
    showSnackbar('success', 'Mapping removed successfully.');
  };

  const hasDependencies = dependencies.length > 0;
  const activeRow = useMemo(() => dependencies.find(row => row.id === activeMapRowId) || null, [activeMapRowId, dependencies]);
  const sourceValues = useMemo(() => (activeRow?.source ? fieldValueOptions[activeRow.source] || [] : []), [activeRow?.source]);
  const dependentValues = useMemo(() => (activeRow?.dependent ? fieldValueOptions[activeRow.dependent] || [] : []), [activeRow?.dependent]);

  useEffect(() => {
    if (!activeRow) return;
    if (!sourceValues.length) {
      setSelectedSourceValue('');
      return;
    }
    if (!selectedSourceValue || !sourceValues.includes(selectedSourceValue)) {
      setSelectedSourceValue(sourceValues[0]);
    }
  }, [activeRow, selectedSourceValue, sourceValues]);

  const openMapDrawer = (rowId: string) => {
    setActiveMapRowId(rowId);
  };

  const closeMapDrawer = () => {
    setActiveMapRowId(null);
    setSelectedSourceValue('');
  };

  const toggleExpandedRow = (rowId: string) => {
    setExpandedRows(prev => ({
      ...prev,
      [rowId]: !prev[rowId],
    }));
  };

  const toggleDependentValue = (dependentValue: string) => {
    if (!activeRow || !selectedSourceValue) return;
    setMappingByDependency(prev => {
      const rowMapping = prev[activeRow.id] || {};
      const mappedValues = rowMapping[selectedSourceValue] || [];
      const hasValue = mappedValues.includes(dependentValue);
      const nextValues = hasValue ? mappedValues.filter(value => value !== dependentValue) : [...mappedValues, dependentValue];
      return {
        ...prev,
        [activeRow.id]: {
          ...rowMapping,
          [selectedSourceValue]: nextValues,
        },
      };
    });
  };

  const selectedDependentValues = activeRow && selectedSourceValue ? mappingByDependency[activeRow.id]?.[selectedSourceValue] || [] : [];

  return (
    <>
      <Card sx={{ height: 'calc(100vh - 244px)' }}>
        <CardContent sx={{ p: '16px', height: '100%', '&:last-child': { pb: '16px' } }}>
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
                  >
                    Add Dependency
                  </Button>
                </Box>
              </Stack>
            ) : (
              <Stack spacing={1.5}>
                <Stack direction='row' alignItems='center' justifyContent='space-between' gap={2}>
                  {/* <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    Dependencies ({dependencies.length})
                  </Typography> */}
                  <Button
                    variant='contained'
                    startIcon={<FontAwesomeIcon icon={faPlus} fontSize='small' />}
                    sx={{ borderRadius: '12px', fontWeight: 600, px: 2.5, flexShrink: 0 }}
                    onClick={addDependency}
                  >
                    Add Dependency
                  </Button>
                </Stack>
                <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5} alignItems='flex-start'>
                  <Stack spacing={1.5} sx={{ flex: 1, width: '100%' }}>
                    <Scrollbar sx={{ height: 'calc(100vh - 334px)' }}>
                      <Stack spacing={1.5} sx={{ flex: 1, width: '100%' }}>
                        {dependencies.map(row => {
                          const isReady = Boolean(row.source) && Boolean(row.dependent);
                          const hasMappedDependents = Object.values(mappingByDependency[row.id] || {}).some(values => values.length > 0);
                          const rowSourceValues = fieldValueOptions[row.source] || [];
                          const rowMappings = mappingByDependency[row.id] || {};
                          const rowPreviewMappings = rowSourceValues.map(sourceValue => ({
                            sourceValue,
                            dependentValues: rowMappings[sourceValue] || [],
                          }));
                          const isExpanded = Boolean(expandedRows[row.id]);

                          return (
                            <Card
                              key={row.id}
                              variant='outlined'
                              sx={{
                                borderColor: 'divider',
                                borderRadius: 2,
                                transition: 'all 0.3s ease-in-out',
                                '&:hover': { borderColor: 'primary.main' },
                              }}
                            >
                              <CardContent sx={{ py: 1.5, px: 2, '&:last-child': { pb: 1.5 } }}>
                                <Stack direction='row' spacing={2} alignItems='center'>
                                  <IconButton
                                    disabled={!hasMappedDependents}
                                    onClick={() => toggleExpandedRow(row.id)}
                                    size='small'
                                    sx={{
                                      color: hasMappedDependents ? 'primary.main' : 'text.disabled',
                                      bgcolor: 'action.hover',
                                      '&:hover': { bgcolor: 'action.selected' },
                                      transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                      transition: 'transform 0.2s ease',
                                    }}
                                  >
                                    <FontAwesomeIcon icon={faChevronRight} fontSize='small' />
                                  </IconButton>

                                  <TextField
                                    select
                                    size='small'
                                    label='Source'
                                    value={row.source}
                                    onChange={event => updateDependency(row.id, 'source', event.target.value)}
                                    sx={{
                                      minWidth: 350,
                                      '& .MuiInputLabel-root': { transform: 'translate(12px, 14px) scale(1) !important' },
                                      '& .MuiInputLabel-filled.Mui-focused, .MuiInputLabel-filled.MuiFormLabel-filled': {
                                        transform: 'translate(12px, 6px) scale(0.77) !important',
                                      },
                                    }}
                                  >
                                    {dropdownOptions.map(option => (
                                      <MenuItem key={option} value={option} disabled={option === row.dependent}>
                                        {option}
                                      </MenuItem>
                                    ))}
                                  </TextField>

                                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary' }}>
                                    <FontAwesomeIcon icon={faArrowRightLong} size='lg' />
                                  </Box>

                                  <TextField
                                    select
                                    size='small'
                                    label='Dependent'
                                    value={row.dependent}
                                    onChange={event => updateDependency(row.id, 'dependent', event.target.value)}
                                    sx={{
                                      minWidth: 350,
                                      '& .MuiInputLabel-root': { transform: 'translate(12px, 14px) scale(1) !important' },
                                      '& .MuiInputLabel-filled.Mui-focused, .MuiInputLabel-filled.MuiFormLabel-filled': {
                                        transform: 'translate(12px, 6px) scale(0.77) !important',
                                      },
                                    }}
                                  >
                                    {dropdownOptions.map(option => (
                                      <MenuItem key={option} value={option} disabled={option === row.source}>
                                        {option}
                                      </MenuItem>
                                    ))}
                                  </TextField>

                                  <Box sx={{ flex: 1 }} />

                                  <Button variant='outlined' size='small' sx={{ minWidth: 140 }} disabled={!isReady} onClick={() => openMapDrawer(row.id)}>
                                    Map Value
                                  </Button>

                                  <IconButton color='error' onClick={() => requestDependencyDelete(row.id)} size='small'>
                                    <FontAwesomeIcon icon={faTrashCan} fontSize='small' />
                                  </IconButton>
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
              bannerText='Values from the source dropdown are listed in the left column and values from the dependent dropdown are listed in the right column. Select the
              source value from the left column and the corresponding value(s) to map in the right column.'
            />

            <Scrollbar sx={{ height: 'calc(100vh - 296px)' }}>
              <Card variant='outlined' sx={{ borderColor: 'divider' }}>
                <Stack direction='row' divider={<Divider orientation='vertical' flexItem />}>
                  <Box sx={{ width: '50%', minWidth: 260 }}>
                    <Box sx={{ px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.100' }}>
                      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                        SOURCE
                      </Typography>
                    </Box>
                    <List disablePadding>
                      {sourceValues.map(value => (
                        <ListItemButton
                          key={value}
                          selected={selectedSourceValue === value}
                          onClick={() => setSelectedSourceValue(value)}
                          sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            '&.Mui-selected': { bgcolor: 'action.selected' },
                          }}
                        >
                          <ListItemText
                            primary={value}
                            primaryTypographyProps={{
                              color: selectedSourceValue === value ? 'primary.main' : 'text.primary',
                              fontWeight: selectedSourceValue === value ? 600 : 400,
                            }}
                          />
                        </ListItemButton>
                      ))}
                    </List>
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.100' }}>
                      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                        DEPENDENT
                      </Typography>
                    </Box>
                    <List disablePadding>
                      {dependentValues.map(value => {
                        const checked = selectedDependentValues.includes(value);
                        return (
                          <ListItemButton
                            key={value}
                            onClick={() => toggleDependentValue(value)}
                            sx={{
                              borderBottom: 1,
                              borderColor: 'divider',
                              bgcolor: checked ? 'action.selected' : 'transparent',
                            }}
                          >
                            <Checkbox checked={checked} size='small' sx={{ p: 0.5, mr: 1 }} />
                            <ListItemText
                              primary={value}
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

            <Stack direction='row' justifyContent='flex-end' gap={2}>
              <Button variant='text' color='inherit' onClick={closeMapDrawer}>
                Cancel
              </Button>
              <Button variant='contained' color='primary' onClick={closeMapDrawer}>
                Save
              </Button>
            </Stack>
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
