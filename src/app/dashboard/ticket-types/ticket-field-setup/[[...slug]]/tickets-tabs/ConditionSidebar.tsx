import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { ConditionItemWithRuleId } from './helpers/ConditionRulesUtils';

interface ConditionSidebarProps {
  conditions: ConditionItemWithRuleId[];
  isSummaryView: boolean;
  activeConditionId: string | null;
  renamingConditionId: string | null;
  renameInputValue: string;
  onSummaryClick: () => void;
  onAddClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onConditionSelect: (conditionId: string) => void;
  onActionsMenuOpen: (event: React.MouseEvent<HTMLButtonElement>, conditionId: string) => void;
  onConfirmRename: () => void;
  onRenameInputChange: (value: string) => void;
}

export const ConditionSidebar = ({
  conditions,
  isSummaryView,
  activeConditionId,
  renamingConditionId,
  renameInputValue,
  onSummaryClick,
  onAddClick,
  onConditionSelect,
  onActionsMenuOpen,
  onConfirmRename,
  onRenameInputChange,
}: ConditionSidebarProps) => {
  return (
    <Stack sx={{ width: { xs: '100%', lg: 200 } }} spacing={1.5}>
      <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ px: 0.5 }}>
        <Typography
          variant='h6'
          onClick={onSummaryClick}
          sx={{ color: isSummaryView ? 'primary.main' : 'text.secondary', fontWeight: isSummaryView ? 700 : 500, cursor: 'pointer' }}
        >
          Conditions
        </Typography>
        <IconButton
          id='create-condition-button'
          onClick={onAddClick}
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
      <Divider sx={{ my: 1.5 }} />

      {conditions.map(condition => {
        const index = conditions.findIndex(item => item.id === condition.id);
        const isActive = !isSummaryView && condition.id === activeConditionId;
        const isRenaming = renamingConditionId === condition.id;
        return (
          <Stack key={condition.id} spacing={0.25} sx={{ width: '100%', position: 'relative' }}>
            {isRenaming ? (
              <>
                <TextField
                  size='small'
                  value={renameInputValue}
                  onChange={event => onRenameInputChange(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      onConfirmRename();
                    }
                  }}
                  autoFocus
                  sx={{ flex: 1, '& .MuiInputBase-input': { pt: 0.5 } }}
                />
                <IconButton size='small' color='primary' onClick={onConfirmRename} sx={{ position: 'absolute', right: 4 }}>
                  <CheckIcon fontSize='small' />
                </IconButton>
              </>
            ) : (
              <>
                <Box
                  sx={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'row',
                    position: 'relative',
                    '& .condition-actions-btn': {
                      opacity: 0,
                      position: 'absolute',
                      right: 4,
                      top: 4,
                      pointerEvents: 'none',
                    },
                    '&:hover .condition-actions-btn': {
                      opacity: 1,
                      pointerEvents: 'auto',
                    },
                  }}
                >
                  <Button
                    size='small'
                    variant={isActive ? 'contained' : 'outlined'}
                    onClick={() => onConditionSelect(condition.id)}
                    sx={{
                      borderRadius: '999px',
                      px: 2,
                      py: 0.75,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      justifyContent: 'center',
                      width: '100%',
                      textTransform: 'none',
                      ...(condition.isDisabled
                        ? {
                            bgcolor: 'action.disabledBackground',
                            color: 'text.disabled',
                            borderColor: 'action.disabledBackground',
                            '&:hover': {
                              bgcolor: 'action.disabledBackground',
                              borderColor: 'action.disabledBackground',
                            },
                          }
                        : {}),
                    }}
                  >
                    {condition.name || `Condition ${index + 1}`}
                  </Button>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.25 }}>
                    <IconButton
                      size='small'
                      className='condition-actions-btn'
                      onClick={event => onActionsMenuOpen(event, condition.id)}
                      sx={{
                        transition: 'opacity 0.2s ease-in-out',
                        ...(condition.isDisabled ? { color: 'text.disabled' } : isActive ? { color: 'common.white' } : {}),
                      }}
                    >
                      <MoreVertIcon fontSize='small' />
                    </IconButton>
                  </Box>
                </Box>
              </>
            )}
          </Stack>
        );
      })}
    </Stack>
  );
};
