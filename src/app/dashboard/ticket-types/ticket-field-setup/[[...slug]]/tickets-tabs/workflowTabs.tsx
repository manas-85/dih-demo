import React, { useState, useCallback, useEffect } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Unstable_Grid2';
import { useRouter, useSearchParams } from 'next/navigation';
import { WorkflowStatus } from './workflowStatus';
import { WorkflowTransition } from './workflowTransition';
import { WorkflowNotifications } from './workflowNotifications';

const initialChipViews = [
  { id: 1, label: 'Statuses', value: 'status' },
  { id: 2, label: 'Transitions', value: 'workflow' },
  { id: 3, label: 'Notifications', value: 'notifications' },
];

interface WorkFlowTabsProps {
  ticketTypeId: string;
}

export const WorkFlowTabs = ({ ticketTypeId }: WorkFlowTabsProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [chipViews] = useState(initialChipViews);
  const [selectedChipView, setSelectedChipView] = useState<string>('status');

  // Initialize chip view from URL query parameter on component mount
  useEffect(() => {
    const chipViewFromUrl = searchParams.get('workflowTab');
    if (chipViewFromUrl && chipViews.some(chip => chip.value === chipViewFromUrl)) {
      setSelectedChipView(chipViewFromUrl);
    }
  }, [searchParams, chipViews]);

  const handleChipViewChange = useCallback(
    (value: string): void => {
      setSelectedChipView(value);

      // Update URL with new workflow tab parameter
      const url = new URL(window.location.href);
      url.searchParams.set('workflowTab', value);
      router.replace(url.pathname + url.search, { scroll: false });
    },
    [router]
  );

  return (
    <>
      {/* Chip-style switch buttons */}
      <Grid container spacing={0} mt={'0 !important'}>
        <Grid
          xl={12}
          lg={12}
          md={12}
          xs={12}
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
                        color: selectedChipView === view.value ? 'common.white' : 'text.secondary',
                        borderColor: selectedChipView === view.value ? 'primary.main' : 'divider',
                        '&:hover': {
                          backgroundColor: selectedChipView === view.value ? 'primary.dark' : 'action.hover',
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
      {selectedChipView === 'workflow' && <WorkflowTransition ticketTypeId={ticketTypeId} />}
      {selectedChipView === 'notifications' && <WorkflowNotifications ticketTypeId={ticketTypeId} />}
    </>
  );
};
