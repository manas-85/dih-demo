'use client';
import React, { useEffect, useState } from 'react';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { useRouter } from 'src/lib/hooks/use-router';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faBallotCheck,
  faAngleDown,
  faRectangleVerticalHistory,
  faMagnifyingGlass,
} from '@fortawesome/pro-light-svg-icons';
import CustomChecklistButton from 'src/custom-components/custom-checklist-button/custom-checklist-button';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { TaskDetailsDrawer } from 'src/sections/dashboard/my-projects/task-details-drawer';
import {
  Box,
  Card,
  Grid,
  InputAdornment,
  OutlinedInput,
  Stack,
  useTheme,
} from '@mui/material';
import TicketBoardView from './boardview/board-view';

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const theme = useTheme();
  const [selectAllTickets, SetselectAllTickets] = useState<boolean>(true);
  const [openTicketsDrawer, setOpenTicketsDrawer] = React.useState(false);

  const TicketDrawerOpen = () => {
    setOpenTicketsDrawer(true);
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(<NavInfo title='Tickets' showProjectInfo={false} subTitle='Efficiently manage and monitor all ticket data within a centralized system' />);
    }
  }, [isMounted, setComponent]);

  return (
    <>
      {/* Outer wrapper replicates tickets Layout (px:2, pb:2) + TabLayoutListing (pt:2) */}
      <Box sx={{ px: 2, pt: 2, pb: 2 }}>
        <Stack>
          <Box>
            <Card>
              <div style={{ height: 'calc(100dvh - 116px)' }}>
                <Grid
                  container
                  spacing={2}
                  sx={{
                    padding: 3,
                    paddingBottom: '16px !important',
                    borderBottom: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <Grid xs={9} md={9} lg={9} xl={9} padding={0}>
                    <Stack
                      alignItems={{ xs: 'flex-start', lg: 'center' }}
                      direction={{ xs: 'column', lg: 'row' }}
                      flexWrap='wrap'
                      spacing={2}
                      sx={{ width: '100%' }}
                    >
                      <Box
                        pt={1}
                        px={1}
                        pb={0}
                        component='form'
                        sx={{
                          borderRadius: '8px',
                          paddingBottom: '0px !!important',
                          width: '100%',
                        }}
                      >
                        <Stack alignItems='center' direction='row' gap={2} sx={{ width: '100%' }}>
                          <CustomMenuButton
                            buttonText={'Create'}
                            startIcon={faPlus}
                            buttonVariant='contained'
                            menuItems={[
                              {
                                icon: faBallotCheck,
                                title: 'Create Ticket',
                                text: 'Add a ticket',
                                onClick: () => {
                                  showSnackbar('info', 'Create Ticket clicked (mock)');
                                },
                              },
                              {
                                icon: faRectangleVerticalHistory,
                                title: 'Create Bulk Ticket',
                                text: 'Add bulk tickets',
                                onClick: () => {
                                  showSnackbar('info', 'Create Bulk Ticket clicked (mock)');
                                },
                              },
                            ]}
                          />
                          <OutlinedInput
                            sx={{
                              width: '100%',
                              maxWidth: '300px',
                              minWidth: '283px',
                            }}
                            defaultValue=''
                            fullWidth
                            inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                            placeholder='Search'
                            startAdornment={
                              <InputAdornment position='start'>
                                <FontAwesomeIcon icon={faMagnifyingGlass} color='palette.neutral[500]' />
                              </InputAdornment>
                            }
                          />
                          <CustomChecklistButton
                            buttonText='All tickets type'
                            endIcon={faAngleDown}
                            buttonColor={'inherit'}
                            buttonVariant={'text'}
                            menuItems={[
                              {
                                title: 'Maintenance',
                                onClick: () => console.log('All tickets type'),
                              },
                              {
                                title: 'Operations',
                                onClick: () => console.log('All tickets type'),
                              },
                              {
                                title: 'Assets',
                                onClick: () => console.log('All tickets type'),
                              },
                              {
                                title: 'Deployment',
                                onClick: () => console.log('All tickets type'),
                              },
                              {
                                title: 'Inspection',
                                onClick: () => console.log('All tickets type'),
                              },
                            ]}
                          />
                        </Stack>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>
                <Stack mt={2}>
                  <TicketBoardView AllLocations={selectAllTickets} onValueChange={TicketDrawerOpen} onAttachmentClick={TaskDetailsDialog.handleOpen} />
                </Stack>
              </div>
            </Card>
          </Box>
          <TaskDetailsDrawer onClose={TaskDetailsDialog.handleClose} open={TaskDetailsDialog.open} />
        </Stack>
      </Box>
    </>
  );
};

export default Page;
