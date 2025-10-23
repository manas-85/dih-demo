import React, { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Unstable_Grid2';
import { WorkflowStatus } from './workflowStatus';
import { WorkflowTransition } from './workflowTransition';

const initialChipViews = [
  { id: 1, label: 'Statuses', value: 'status' },
  { id: 2, label: 'Transitions', value: 'workflow' },
];

interface WorkFlowTabsProps {
  ticketTypeId: string;
}

export const WorkFlowTabs = ({ ticketTypeId }: WorkFlowTabsProps) => {
  const [chipViews] = useState(initialChipViews);
  const [selectedChipView, setSelectedChipView] = useState<string>('status');

  const handleChipViewChange = useCallback((value: string): void => {
    setSelectedChipView(value);
  }, []);

  return (
    <>
      {/* Chip-style switch buttons */}
      <Grid container spacing={0} mt={'0 !important'}>
        <Grid
          xl={12}
          lg={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack direction='row' spacing={2} alignItems='center'>
            <Box
              sx={{
                mt: '0 !important',
                py: 2,
                '&:hover': { '.menu-button': { opacity: 1 } },
              }}
            >
              <Stack direction='row' spacing={2} alignItems='center'>
                {chipViews.map(view => (
                  <Box
                    key={view.value}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Chip
                      label={view.label}
                      size='small'
                      onClick={() => handleChipViewChange(view.value)}
                      variant={selectedChipView === view.value ? 'filled' : 'outlined'}
                      sx={{
                        backgroundColor: selectedChipView === view.value ? 'primary.main' : 'transparent',
                        color: selectedChipView === view.value ? 'white' : 'text.secondary',
                        borderColor: selectedChipView === view.value ? 'primary.main' : 'grey.300',
                        '&:hover': {
                          backgroundColor: selectedChipView === view.value ? 'primary.dark' : 'grey.100',
                        },
                        fontWeight: selectedChipView === view.value ? 600 : 400,
                        borderRadius: '20px',
                        px: 2,
                        py: 1,
                        height: '36px',
                        textTransform: 'uppercase',
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Grid>
      </Grid>
      {selectedChipView === 'status' && <WorkflowStatus ticketTypeId={ticketTypeId} />}
      {selectedChipView === 'workflow' && <WorkflowTransition />}
    </>
  );
};
