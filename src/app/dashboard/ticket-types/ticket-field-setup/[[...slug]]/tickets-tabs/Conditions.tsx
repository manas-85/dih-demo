'use client';

import { useMemo, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SearchIcon from '@mui/icons-material/Search';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  Menu,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileExclamation } from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from '@/components/scrollbar';

const formOptions = [
  { id: 'default-intake', name: 'Default Intake Form' },
  { id: 'incident-response', name: 'Incident Response Form' },
  { id: 'change-control', name: 'Change Control Form' },
];

const createOptions = ['Show/Hide Field', 'Update/Calculate Field', 'Error/Warning Text'] as const;
type ConditionType = (typeof createOptions)[number];

const getDoOptionsByConditionType = (type: ConditionType | undefined) => {
  if (type === 'Show/Hide Field') {
    return [
      { value: 'show-field', label: 'Show Field' },
      { value: 'hide-field', label: 'Hide Field' },
    ];
  }

  if (type === 'Update/Calculate Field') {
    return [
      { value: 'update-field', label: 'Update Field' },
      { value: 'calculate-field', label: 'Calculate Field' },
    ];
  }

  return [
    { value: 'error-text', label: 'Error Text' },
    { value: 'warning-text', label: 'Warning Text' },
  ];
};

interface ConditionItem {
  id: string;
  type: ConditionType;
  ifRules: Array<{
    ifField: string;
    stateField: string;
    valueField: string;
  }>;
  ifMatchType: 'any' | 'all';
  doField: string;
  isDisabled: boolean;
}

interface ConditionsProps {
  ticketTypeId: string;
}

export const Conditions = ({ ticketTypeId }: ConditionsProps) => {
  const [selectedForm, setSelectedForm] = useState(formOptions[0].id);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [conditions, setConditions] = useState<ConditionItem[]>([]);
  const [activeConditionId, setActiveConditionId] = useState<string | null>(null);
  const [conditionSearchQuery, setConditionSearchQuery] = useState('');
  const [isSummaryView, setIsSummaryView] = useState(false);
  const [draggedConditionId, setDraggedConditionId] = useState<string | null>(null);

  const selectedFormName = useMemo(() => formOptions.find(form => form.id === selectedForm)?.name ?? 'Unknown Form', [selectedForm]);
  const hasConditions = conditions.length > 0;
  const activeCondition = useMemo(() => conditions.find(condition => condition.id === activeConditionId) ?? null, [conditions, activeConditionId]);
  const filteredConditions = useMemo(() => {
    const query = conditionSearchQuery.trim().toLowerCase();
    if (!query) return conditions;
    return conditions.filter((condition, index) => `condition ${index + 1}`.toLowerCase().includes(query));
  }, [conditions, conditionSearchQuery]);
  const isShowHideRule = activeCondition?.type === 'Show/Hide Field';
  const isUpdateCalculateRule = activeCondition?.type === 'Update/Calculate Field';
  const isErrorWarningRule = activeCondition?.type === 'Error/Warning Text';
  const activeDoOptions = getDoOptionsByConditionType(activeCondition?.type);
  const normalizedDoValue = activeDoOptions.some(option => option.value === activeCondition?.doField) ? (activeCondition?.doField ?? '') : '';
  const createConditionItem = (type: ConditionType): ConditionItem => ({
    id: `condition-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    ifRules: [{ ifField: '', stateField: '', valueField: '' }],
    ifMatchType: 'any',
    doField: '',
    isDisabled: false,
  });

  const handleFormChange = (event: SelectChangeEvent<string>) => {
    setSelectedForm(event.target.value);
  };

  const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchorEl(null);
  };

  const handleSelectRuleType = (option: ConditionType) => {
    const nextCondition = createConditionItem(option);
    setConditions(prev => [...prev, nextCondition]);
    setActiveConditionId(nextCondition.id);
    setIsSummaryView(false);
    handleCloseMenu();
  };

  const handleConditionFieldChange = (field: 'doField', value: string) => {
    if (!activeConditionId) return;
    setConditions(prev => prev.map(condition => (condition.id === activeConditionId ? { ...condition, [field]: value } : condition)));
  };

  const handleIfRuleFieldChange = (ruleIndex: number, field: 'ifField' | 'stateField' | 'valueField', value: string) => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition =>
        condition.id === activeConditionId
          ? {
              ...condition,
              ifRules: condition.ifRules.map((rule, index) => (index === ruleIndex ? { ...rule, [field]: value } : rule)),
            }
          : condition
      )
    );
  };

  const handleAddIfRule = () => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition =>
        condition.id === activeConditionId
          ? {
              ...condition,
              ifRules: [...condition.ifRules, { ifField: '', stateField: '', valueField: '' }],
            }
          : condition
      )
    );
  };

  const handleRemoveIfRule = (ruleIndex: number) => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition => {
        if (condition.id !== activeConditionId || condition.ifRules.length <= 1) return condition;
        return {
          ...condition,
          ifRules: condition.ifRules.filter((_, index) => index !== ruleIndex),
        };
      })
    );
  };

  const handleIfMatchTypeChange = (value: 'any' | 'all') => {
    if (!activeConditionId) return;
    setConditions(prev => prev.map(condition => (condition.id === activeConditionId ? { ...condition, ifMatchType: value } : condition)));
  };

  const handleDeleteCondition = (conditionId: string) => {
    setConditions(prev => {
      const updated = prev.filter(condition => condition.id !== conditionId);
      if (activeConditionId === conditionId) {
        setActiveConditionId(updated[0]?.id ?? null);
      }
      if (updated.length === 0) {
        setIsSummaryView(false);
      }
      return updated;
    });
  };

  const handleCloneCondition = (conditionId: string) => {
    setConditions(prev => {
      const source = prev.find(condition => condition.id === conditionId);
      if (!source) return prev;
      const cloned: ConditionItem = {
        ...source,
        id: `condition-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        isDisabled: false,
      };
      return [...prev, cloned];
    });
  };

  const handleToggleConditionDisabled = (conditionId: string) => {
    setConditions(prev => prev.map(condition => (condition.id === conditionId ? { ...condition, isDisabled: !condition.isDisabled } : condition)));
  };

  const handleDragStart = (conditionId: string) => {
    setDraggedConditionId(conditionId);
  };

  const handleDropOnCondition = (targetConditionId: string) => {
    if (!draggedConditionId || draggedConditionId === targetConditionId) return;

    setConditions(prev => {
      const sourceIndex = prev.findIndex(condition => condition.id === draggedConditionId);
      const targetIndex = prev.findIndex(condition => condition.id === targetConditionId);
      if (sourceIndex === -1 || targetIndex === -1) return prev;

      const reordered = [...prev];
      const [movedItem] = reordered.splice(sourceIndex, 1);
      reordered.splice(targetIndex, 0, movedItem);
      return reordered;
    });

    setDraggedConditionId(null);
  };

  return (
    <>
      <Card
        sx={{
          borderRadius: '20px',
          boxShadow: 0,
          border: theme => `1px solid ${theme.palette.divider}`,
          height: hasConditions ? 'calc(100vh - 306px)' : 'calc(100vh - 244px)',
        }}
      >
        <CardContent sx={{ p: '16px', height: '100%', '&:last-child': { pb: '16px' } }}>
          <Stack spacing={3} sx={{ height: '100%' }}>
            {!hasConditions ? (
              <Stack justifyContent='center' alignItems='center' gap={2} width='100%' sx={{ flex: 1 }}>
                <Box display='flex' alignItems='center' flexDirection='column' gap={2}>
                  <Stack direction='row' alignItems='center' gap={1} sx={{ '& svg path': { fill: 'text.secondary' } }}>
                    <FontAwesomeIcon icon={faFileExclamation} size='3x' />
                  </Stack>
                  <Box display='flex' flexDirection='column' alignItems='center' gap={0.5}>
                    <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: 600 }}>
                      No conditions configured yet
                    </Typography>
                    <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                      Add a condition to define when a field should be shown, hidden, updated, or have an error/warning message.
                    </Typography>
                  </Box>
                  <Button
                    id='create-condition-button'
                    variant='contained'
                    startIcon={<AddIcon fontSize='small' />}
                    endIcon={<KeyboardArrowDownIcon fontSize='small' />}
                    onClick={handleOpenMenu}
                    sx={{ borderRadius: '12px', fontWeight: 600, px: 2.5 }}
                  >
                    Add Condition
                  </Button>
                </Box>
              </Stack>
            ) : isSummaryView || isShowHideRule || isUpdateCalculateRule || isErrorWarningRule ? (
              <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} alignItems='flex-start' sx={{ flex: 1 }}>
                <Stack sx={{ width: { xs: '100%', lg: 200 } }} spacing={1.5}>
                  <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ px: 0.5 }}>
                    <Typography
                      variant='h6'
                      onClick={() => setIsSummaryView(true)}
                      sx={{ color: isSummaryView ? 'primary.main' : 'text.secondary', fontWeight: isSummaryView ? 700 : 500, cursor: 'pointer' }}
                    >
                      Conditions
                    </Typography>
                    <IconButton
                      id='create-condition-button'
                      onClick={handleOpenMenu}
                      size='small'
                      sx={{
                        bgcolor: 'primary.main',
                        color: 'common.white',
                        width: 24,
                        height: 24,
                        '&:hover': { bgcolor: 'primary.dark' },
                      }}
                    >
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Stack>

                  <TextField
                    size='small'
                    variant='outlined'
                    placeholder='Search'
                    value={conditionSearchQuery}
                    onChange={event => setConditionSearchQuery(event.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <SearchIcon fontSize='small' />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {filteredConditions.map(condition => {
                    const index = conditions.findIndex(item => item.id === condition.id);
                    const isActive = !isSummaryView && condition.id === activeConditionId;
                    return (
                      <Button
                        key={condition.id}
                        size='small'
                        variant={isActive ? 'contained' : 'outlined'}
                        onClick={() => {
                          setActiveConditionId(condition.id);
                          setIsSummaryView(false);
                        }}
                        sx={{
                          borderRadius: '999px',
                          px: 2.5,
                          py: 0.75,
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          justifyContent: 'center',
                        }}
                      >
                        Condition {index + 1}
                      </Button>
                    );
                  })}
                </Stack>

                <Divider orientation='vertical' flexItem sx={{ display: { xs: 'none', lg: 'block' } }} />

                <Stack spacing={2.5} sx={{ flex: 1, width: '100%' }}>
                  {isSummaryView ? (
                    <Stack spacing={2}>
                      {conditions.map((condition, index) => (
                        <Box
                          key={condition.id}
                          draggable
                          onDragStart={() => handleDragStart(condition.id)}
                          onDragOver={event => event.preventDefault()}
                          onDrop={() => handleDropOnCondition(condition.id)}
                          onDragEnd={() => setDraggedConditionId(null)}
                          sx={{
                            border: theme => `1px solid ${theme.palette.divider}`,
                            borderRadius: 1.5,
                            p: 2,
                            opacity: condition.isDisabled ? 0.6 : 1,
                            cursor: 'move',
                          }}
                        >
                          <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mb: 1 }}>
                            <Stack direction='row' alignItems='center' spacing={1}>
                              <Typography variant='subtitle2'>Condition {index + 1}</Typography>
                              {condition.isDisabled ? <Chip label='Disabled' size='small' color='default' /> : null}
                            </Stack>
                            <Stack direction='row' spacing={0.5}>
                              <IconButton
                                size='small'
                                onClick={() => {
                                  setActiveConditionId(condition.id);
                                  setIsSummaryView(false);
                                }}
                                sx={{
                                  color: 'text.secondary',
                                  '&:hover': { color: 'info.main' },
                                }}
                              >
                                <EditOutlinedIcon fontSize='small' />
                              </IconButton>
                              <IconButton
                                size='small'
                                onClick={() => handleCloneCondition(condition.id)}
                                sx={{
                                  color: 'text.secondary',
                                  '&:hover': { color: 'success.main' },
                                }}
                              >
                                <ContentCopyOutlinedIcon fontSize='small' />
                              </IconButton>
                              <IconButton
                                size='small'
                                onClick={() => handleDeleteCondition(condition.id)}
                                sx={{
                                  color: 'text.secondary',
                                  '&:hover': { color: 'error.main' },
                                }}
                              >
                                <DeleteOutlineOutlinedIcon fontSize='small' />
                              </IconButton>
                              <IconButton size='small' onClick={() => handleToggleConditionDisabled(condition.id)}>
                                <BlockOutlinedIcon fontSize='small' />
                              </IconButton>
                            </Stack>
                          </Stack>
                          <Typography variant='body2' color='text.secondary'>
                            Type: {condition.type}
                          </Typography>
                          <Typography variant='body2' color='text.secondary'>
                            If: {condition.ifRules[0]?.ifField || 'Not set'} | State: {condition.ifRules[0]?.stateField || 'Not set'}
                          </Typography>
                          <Typography variant='body2' color='text.secondary'>
                            {condition.type === 'Error/Warning Text' ? 'Target' : 'Value'}: {condition.ifRules[0]?.valueField || 'Not set'} | Do:{' '}
                            {condition.doField || 'Not set'}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <>
                      <Stack direction='column' spacing={0.5}>
                        <Stack direction='row' spacing={1} alignItems='center' color='primary.main'>
                          {isShowHideRule ? (
                            <VisibilityOutlinedIcon fontSize='small' />
                          ) : isUpdateCalculateRule ? (
                            <CalculateOutlinedIcon fontSize='small' />
                          ) : (
                            <WarningAmberOutlinedIcon fontSize='small' />
                          )}
                          <Typography variant='h6'>
                            {isShowHideRule ? 'Show/Hide Fields' : isUpdateCalculateRule ? 'Update/Calculate Fields' : 'Error/Warning Fields'}
                          </Typography>
                        </Stack>
                        <Typography variant='body2' color='text.secondary'>
                          {isShowHideRule
                            ? 'Change visibility of fields depending on the condition.'
                            : isUpdateCalculateRule
                              ? "Copy a field's value or perform complex calculations."
                              : 'Configure field-level validation or trigger error/warning messages.'}
                        </Typography>
                      </Stack>

                      <Stack spacing={2.5} sx={{ width: '100%' }}>
                        <Scrollbar sx={{ height: 'calc(100vh - 408px)' }}>
                          {activeCondition?.ifRules.map((rule, ruleIndex) => (
                            <Stack key={`if-rule-${ruleIndex}`} spacing={2.5}>
                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems='flex-start'>
                                <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>If</Typography>
                                <Box sx={{ flex: 1 }}>
                                  <FormControl fullWidth variant='filled'>
                                    <InputLabel id={`if-field-label-${ruleIndex}`}>Please select</InputLabel>
                                    <Select
                                      labelId={`if-field-label-${ruleIndex}`}
                                      value={rule.ifField}
                                      onChange={e => handleIfRuleFieldChange(ruleIndex, 'ifField', e.target.value)}
                                    >
                                      <MenuItem value='priority'>Priority</MenuItem>
                                      <MenuItem value='category'>Category</MenuItem>
                                      <MenuItem value='ticket-status'>Ticket Status</MenuItem>
                                    </Select>
                                  </FormControl>
                                  <Typography variant='caption' color='text.secondary'>
                                    Select a field to implement the branching logic.
                                  </Typography>
                                </Box>
                                <Stack direction='row' spacing={0.5} sx={{ mt: '14px !important' }}>
                                  <IconButton
                                    size='small'
                                    color='primary'
                                    onClick={handleAddIfRule}
                                    aria-label='add if rule'
                                    sx={{ border: theme => `1px solid ${theme.palette.divider}` }}
                                  >
                                    <AddIcon fontSize='small' />
                                  </IconButton>
                                  <IconButton
                                    size='small'
                                    onClick={() => handleRemoveIfRule(ruleIndex)}
                                    disabled={(activeCondition?.ifRules.length ?? 0) <= 1}
                                    aria-label='remove if rule'
                                    sx={{ border: theme => `1px solid ${theme.palette.divider}` }}
                                  >
                                    <RemoveIcon fontSize='small' />
                                  </IconButton>
                                </Stack>
                              </Stack>

                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>State</Typography>
                                <Box sx={{ flex: 1 }}>
                                  <FormControl fullWidth variant='filled'>
                                    <InputLabel id={`state-field-label-${ruleIndex}`}>Please select</InputLabel>
                                    <Select
                                      labelId={`state-field-label-${ruleIndex}`}
                                      value={rule.stateField}
                                      onChange={e => handleIfRuleFieldChange(ruleIndex, 'stateField', e.target.value)}
                                    >
                                      <MenuItem value='equals'>Equals</MenuItem>
                                      <MenuItem value='not-equals'>Not Equals</MenuItem>
                                      <MenuItem value='contains'>Contains</MenuItem>
                                    </Select>
                                  </FormControl>
                                  <Typography variant='caption' color='text.secondary'>
                                    {isShowHideRule
                                      ? 'Select the field state against which the logic is evaluated.'
                                      : 'Select the field state during which the logic is applied.'}
                                  </Typography>
                                </Box>
                              </Stack>

                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>{isErrorWarningRule ? 'Target' : 'Value'}</Typography>
                                <Box sx={{ flex: 1 }}>
                                  <FormControl fullWidth variant='filled'>
                                    <InputLabel id={`value-field-label-${ruleIndex}`}>Please select</InputLabel>
                                    <Select
                                      labelId={`value-field-label-${ruleIndex}`}
                                      value={rule.valueField}
                                      onChange={e => handleIfRuleFieldChange(ruleIndex, 'valueField', e.target.value)}
                                    >
                                      <MenuItem value='high'>High</MenuItem>
                                      <MenuItem value='medium'>Medium</MenuItem>
                                      <MenuItem value='low'>Low</MenuItem>
                                    </Select>
                                  </FormControl>
                                  <Typography variant='caption' color='text.secondary'>
                                    {isErrorWarningRule ? 'Select the target for building the logic.' : 'Select trigger value for field.'}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Stack>
                          ))}

                          {activeCondition && activeCondition.ifRules.length > 1 ? (
                            <Box
                              sx={{
                                borderRadius: '8px',
                                bgcolor: 'primary.main',
                                color: 'common.white',
                                px: 2,
                                py: 1.5,
                                my: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                              }}
                            >
                              <Typography variant='body2' sx={{ color: 'inherit', fontWeight: 700 }}>
                                If
                              </Typography>
                              <FormControl hiddenLabel size='small' variant='filled' sx={{ minWidth: 86, bgcolor: 'common.white', borderRadius: 1 }}>
                                <Select
                                  value={activeCondition.ifMatchType}
                                  onChange={e => handleIfMatchTypeChange(e.target.value as 'any' | 'all')}
                                  disableUnderline
                                  sx={{ fontWeight: 700, textTransform: 'none' }}
                                >
                                  <MenuItem value='any'>Any</MenuItem>
                                  <MenuItem value='all'>All</MenuItem>
                                </Select>
                              </FormControl>
                              <Typography variant='body2' sx={{ color: 'inherit', fontWeight: 700 }}>
                                of the "if" rules are matched, then
                              </Typography>
                            </Box>
                          ) : null}

                          <Divider sx={{ mb: 1.5 }} />

                          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                            <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>Do</Typography>
                            <Box sx={{ flex: 1 }}>
                              <FormControl fullWidth variant='filled'>
                                <InputLabel id='do-field-label'>Please select</InputLabel>
                                <Select
                                  labelId='do-field-label'
                                  value={normalizedDoValue}
                                  onChange={e => handleConditionFieldChange('doField', e.target.value)}
                                >
                                  {activeDoOptions.map(option => (
                                    <MenuItem key={option.value} value={option.value}>
                                      {option.label}
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>
                              <Typography variant='caption' color='text.secondary'>
                                {isShowHideRule
                                  ? 'Choose whether to Show/Hide fields.'
                                  : isUpdateCalculateRule
                                    ? 'Choose whether to Update/Calculate fields.'
                                    : 'Select the action.'}
                              </Typography>
                            </Box>
                          </Stack>
                        </Scrollbar>
                      </Stack>
                    </>
                  )}
                </Stack>

                {!isSummaryView ? (
                  <Box
                    sx={{
                      width: { xs: '100%', lg: 320 },
                      borderRadius: '12px',
                      border: theme => `1px dashed ${theme.palette.divider}`,
                      p: 2,
                    }}
                  >
                    <Typography variant='h6' sx={{ mb: 1 }}>
                      How to configure a condition?
                    </Typography>
                    <Typography component='ul' variant='body2' color='text.secondary' sx={{ pl: 2.5, m: 0 }}>
                      <li>Click the + button to add conditions.</li>
                      <li>Begin by selecting the desired field where you wish to apply conditional logic.</li>
                      <li>Determine the state of the selected field that will govern the action.</li>
                      <li>Define the specific value of the input to which this conditional functionality will be applied.</li>
                      <li>Finally, select the action to dynamically show or hide fields.</li>
                    </Typography>
                  </Box>
                ) : null}
              </Stack>
            ) : (
              <Box sx={{ borderRadius: '12px', border: theme => `1px dashed ${theme.palette.divider}`, p: 2 }}>
                <Typography variant='subtitle2'>Current Selection</Typography>
                <Typography variant='body2' color='text.secondary'>
                  Form: {selectedFormName}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  Rule Type: {activeCondition?.type ?? 'None selected yet'}
                </Typography>
                {ticketTypeId ? (
                  <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1 }}>
                    Ticket Type ID: {ticketTypeId}
                  </Typography>
                ) : null}
              </Box>
            )}

            <Menu
              anchorEl={menuAnchorEl}
              open={Boolean(menuAnchorEl)}
              onClose={handleCloseMenu}
              MenuListProps={{ 'aria-labelledby': 'create-condition-button' }}
              PaperProps={{
                sx: {
                  minWidth: 220,
                  border: '1px solid #D2D6DB',
                  boxShadow: '0px 3px 14px 0px rgba(0, 0, 0, 0.08)',
                  mt: 0.5,
                },
              }}
            >
              {createOptions.map(option => (
                <MenuItem key={option} onClick={() => handleSelectRuleType(option)} sx={{ minHeight: 36, py: 0.75, px: 2.5 }}>
                  {option}
                </MenuItem>
              ))}
            </Menu>
          </Stack>
        </CardContent>
      </Card>
      {hasConditions && (
        <Grid container spacing={0} mt={'16px !important'}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
              <Button variant='text' color='inherit'>
                Cancel
              </Button>
              <Button variant='contained' color='primary'>
                Save
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}
    </>
  );
};
