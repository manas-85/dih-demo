import React, { useState, useCallback, useEffect } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import { useRouter, useSearchParams } from 'next/navigation';
import { WorkflowStatus } from './workflowStatus';
import { WorkflowTransition } from './workflowTransition';
import { WorkflowNotifications } from './workflowNotifications';
import { SecondaryChipTabs } from 'src/custom-components/secondary-chip-tabs/secondary-chip-tabs';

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
              <SecondaryChipTabs
                value={selectedChipView}
                items={chipViews.map(view => ({ value: view.value, label: view.label }))}
                onChange={handleChipViewChange}
                aria-label='workflow sub-tabs'
              />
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
