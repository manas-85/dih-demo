import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Scrollbar } from '@/components/scrollbar';
import type { RuleFormField } from '@/app/api/ticket-types/access-control';
import type { ConditionItemWithRuleId } from './helpers/ConditionRulesUtils';
import Tooltip from '@mui/material/Tooltip';

interface ConditionSummaryViewProps {
  conditions: ConditionItemWithRuleId[];
  filteredConditions: ConditionItemWithRuleId[];
  formFields: RuleFormField[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onEditCondition: (conditionId: string) => void;
  onCloneCondition: (conditionId: string) => void;
  onDeleteCondition: (conditionId: string) => void;
  onToggleDisabled: (conditionId: string) => void;
  onDragStart: (conditionId: string) => void;
  onDropOnCondition: (conditionId: string) => void;
  onDragEnd: () => void;
}

export const ConditionSummaryView = ({
  conditions,
  filteredConditions,
  formFields,
  searchQuery,
  onSearchChange,
  onEditCondition,
  onCloneCondition,
  onDeleteCondition,
  onToggleDisabled,
  onDragStart,
  onDropOnCondition,
  onDragEnd,
}: ConditionSummaryViewProps) => {
  return (
    <Stack spacing={2}>
      <Stack direction='row' justifyContent='space-between' alignItems='center'>
        <Typography variant='h6'>Condition Summary</Typography>
        <TextField
          size='small'
          variant='outlined'
          placeholder='Search'
          value={searchQuery}
          onChange={event => onSearchChange(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <SearchIcon fontSize='small' />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position='end' sx={{ width: 32, maxWidth: 32, justifyContent: 'center', flexShrink: 0 }}>
                <IconButton
                  aria-label='Clear search'
                  edge='end'
                  size='small'
                  onClick={() => onSearchChange('')}
                  sx={{
                    p: 0.5,
                    visibility: searchQuery ? 'visible' : 'hidden',
                    pointerEvents: searchQuery ? 'auto' : 'none',
                  }}
                >
                  <CloseIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Stack>
      <Scrollbar sx={{ height: { md: '100%', lg: 'calc(100dvh - 390px)' } }}>
        <Stack spacing={2}>
          {filteredConditions.map(condition => {
            // Use findIndex on the unfiltered array so the label
            // always shows the rule's original position, not its
            // position within the current search results.
            const index = conditions.findIndex(item => item.id === condition.id);
            return (
              <Box
                key={condition.id}
                draggable
                onDragStart={() => onDragStart(condition.id)}
                onDragOver={event => event.preventDefault()}
                onDrop={() => onDropOnCondition(condition.id)}
                onDragEnd={onDragEnd}
                sx={{
                  border: theme => `1px solid ${theme.palette.divider}`,
                  backgroundColor: 'action.hover',
                  borderRadius: 1.5,
                  p: 2,
                  opacity: condition.isDisabled ? 0.6 : 1,
                  cursor: 'move',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    backgroundColor: 'action.selected',
                  },
                }}
              >
                <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mb: 1 }}>
                  <Stack direction='row' alignItems='center' spacing={1}>
                    <Typography variant='subtitle2'>{condition.name || `Condition ${index + 1}`}</Typography>
                    {condition.isDisabled ? <Chip label='Disabled' size='small' color='default' /> : null}
                  </Stack>
                  <Stack direction='row' spacing={0.5}>
                    <Tooltip title='Edit'>
                      <IconButton
                        size='small'
                        onClick={() => onEditCondition(condition.id)}
                        sx={{
                          color: 'text.secondary',
                          '&:hover': { color: 'info.main' },
                        }}
                      >
                        <EditOutlinedIcon fontSize='small' />
                      </IconButton>
                    </Tooltip>
                    {/* Clone functionality temporarily disabled
                    <IconButton
                      size='small'
                      onClick={() => onCloneCondition(condition.id)}
                      sx={{
                        color: 'text.secondary',
                        '&:hover': { color: 'success.main' },
                      }}
                    >
                      <ContentCopyOutlinedIcon fontSize='small' />
                    </IconButton>
                    */}
                    <Tooltip title='Delete'>
                      <IconButton
                        size='small'
                        onClick={() => onDeleteCondition(condition.id)}
                        sx={{
                          color: 'text.secondary',
                          '&:hover': { color: 'error.main' },
                        }}
                      >
                        <DeleteOutlineOutlinedIcon fontSize='small' />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={condition.isDisabled ? 'Enable' : 'Disable'}>
                      <IconButton size='small' onClick={() => onToggleDisabled(condition.id)}>
                        <BlockOutlinedIcon fontSize='small' />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Stack>
                <Typography variant='body2' color='text.secondary'>
                  Type: {condition.type}
                </Typography>
                {condition.type === 'Update/Calculate Field' ? (
                  <>
                    <Typography variant='body2' color='text.secondary'>
                      {(() => {
                        const formulaDisplay =
                          condition.calculationFormulaTokens.length > 0
                            ? condition.calculationFormulaTokens
                                .map(token => {
                                  if (token.startsWith('user-value-')) {
                                    return condition.calculationUserDefinedValues[token] || '?';
                                  }
                                  const field = formFields.find(f => f.id === token);
                                  return field ? field.displayName || field.fieldName : 'Unknown field';
                                })
                                .join(' ')
                            : 'Not set';
                        return `Formula: ${formulaDisplay}`;
                      })()}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {(() => {
                        const summaryField = formFields.find(f => f.id === condition.summaryField);
                        const summaryName = summaryField ? `${summaryField.sectionName} - ${summaryField.displayName || summaryField.fieldName}` : 'Not set';
                        return `Summary Field: ${summaryName}`;
                      })()}
                    </Typography>
                  </>
                ) : (
                  <>
                    <Typography variant='body2' color='text.secondary'>
                      {(() => {
                        const ifFieldId = condition.ifRules[0]?.ifField;
                        const ifField = formFields.find(f => f.id === ifFieldId);
                        const ifFieldName = ifField ? `${ifField.sectionName} - ${ifField.displayName || ifField.fieldName}` : 'Not set';
                        const stateLabels: Record<string, string> = {
                          equals: 'Equals',
                          not_equals: 'Not Equals',
                          in: 'Contains',
                          not_in: 'Not Contains',
                          greater_than: 'Greater Than',
                          less_than: 'Less Than',
                          before: 'Before',
                          after: 'After',
                          is_null: 'Is Empty',
                          is_not_null: 'Not Empty',
                        };
                        const stateField = condition.ifRules[0]?.stateField;
                        const stateLabel = stateField ? stateLabels[stateField] || stateField : 'Not set';
                        return `If: ${ifFieldName} | State: ${stateLabel}`;
                      })()}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {(() => {
                        const doLabels: Record<string, string> = {
                          'show-field': 'Show Field',
                          'hide-field': 'Hide Field',
                          'error-text': 'Error Text',
                          'warning-text': 'Warning Text',
                        };
                        const doLabel = condition.doField ? doLabels[condition.doField] || condition.doField : 'Not set';

                        if (condition.type === 'Error/Warning Text') {
                          const targetFieldId = condition.targetFields[0];
                          const targetField = formFields.find(f => f.id === targetFieldId);
                          const targetFieldName = targetField ? `${targetField.sectionName} - ${targetField.displayName || targetField.fieldName}` : 'Not set';
                          const valueField = condition.ifRules[0]?.valueField || 'Not set';
                          return `Target: ${targetFieldName} | Value: ${valueField} | Do: ${doLabel}`;
                        }

                        const valueField = condition.ifRules[0]?.valueField || 'Not set';
                        return `Value: ${valueField} | Do: ${doLabel}`;
                      })()}
                    </Typography>
                  </>
                )}
              </Box>
            );
          })}
        </Stack>
      </Scrollbar>
    </Stack>
  );
};
