'use client';
import React, { useEffect, ElementRef, useState, useCallback } from 'react';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { useDialog } from 'src/hooks/use-dialog';
import { useRouter } from 'src/hooks/use-router';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import {
  Avatar,
  Badge,
  Box,
  Card,
  IconButton,
  MenuItem,
  Stack,
  SvgIcon,
  Typography,
  styled,
  Link,
  Menu,
  Tooltip,
  AvatarGroup,
  Skeleton,
  useTheme,
  Button,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Autocomplete,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  Grid,
  OutlinedInput,
  InputAdornment,
} from '@mui/material';
import {
  faEllipsisStrokeVertical,
  faMagnifyingGlass,
  faPlus,
  faBallotCheck,
  faBarsFilter,
  faAngleDown,
  faChevronDown,
  faChevronUp,
  faArrowUpArrowDown,
  faTrash,
  faListDropdown,
  faTableColumns,
  faXmark,
  faChartSimpleHorizontal,
  faObjectsColumn,
  faCalendar,
  faLocationPlus,
  faMapLocationDot,
  faPaste,
  faRectangleVerticalHistory,
  faCopy,
} from '@fortawesome/pro-light-svg-icons';
import CustomChecklistButton, {
  CustomChecklistButtonProps,
} from 'src/custom-components/custom-checklist-button/custom-checklist-button';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { TaskDetailsDrawer } from 'src/sections/dashboard/my-projects/task-details-drawer';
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
      setComponent(
        <NavInfo
          title="Tickets"
          showProjectInfo={false}
          subTitle="Efficiently manage and monitor all ticket data within a centralized system"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Stack>
        <Box>
          <Card>
            <div style={{ height: 'calc(100vh - 112px)' }}>
              <Grid
                container
                spacing={2}
                sx={{
                  padding: 3,
                  paddingBottom: '16px !important',
                  borderBottom: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Grid
                  xs={9}
                  md={9}
                  lg={9}
                  xl={9}
                  padding={0}
                >
                  <Stack
                    alignItems={{ xs: 'flex-start', lg: 'center' }}
                    direction={{ xs: 'column', lg: 'row' }}
                    flexWrap="wrap"
                    spacing={2}
                    sx={{ width: '100%' }}
                  >
                    <Box
                      pt={1}
                      px={1}
                      pb={0}
                      component="form"
                      sx={{
                        borderRadius: '8px',
                        paddingBottom: '0px !!important',
                        width: '100%',
                      }}
                    >
                      <Stack
                        alignItems="center"
                        direction="row"
                        gap={2}
                        sx={{ width: '100%' }}
                      >
                        <CustomMenuButton
                          buttonText={'Create'}
                          startIcon={faPlus}
                          buttonVariant="contained"
                          menuItems={[
                            {
                              icon: faBallotCheck,
                              title: 'Create Ticket',
                              text: 'Add a ticket',
                              onClick: () => {
                                // createDrawerOpen();
                                // handleClose();
                              },
                            },
                            {
                              icon: faRectangleVerticalHistory,
                              title: 'Create Bulk Ticket',
                              text: 'Add bulk tickets',
                              onClick: () => {
                                // uploadDrawerOpen();
                                // handleClose();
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
                          defaultValue=""
                          fullWidth
                          inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                          placeholder="Search"
                          startAdornment={
                            <InputAdornment position="start">
                              <FontAwesomeIcon
                                icon={faMagnifyingGlass}
                                color="palette.neutral[500]"
                              />
                            </InputAdornment>
                          }
                        />
                        {/* <Button
                          variant="text"
                          color="inherit"
                          startIcon={
                            <SvgIcon
                              fontSize="small"
                              sx={{ width: '18px', height: '18px' }}
                            >
                              <FontAwesomeIcon icon={faBarsFilter} />
                            </SvgIcon>
                          }
                        >
                          Filter
                        </Button> */}
                        <CustomChecklistButton
                          buttonText="All tickets type"
                          endIcon={faAngleDown}
                          buttonColor={'inherit'}
                          buttonVariant={'text'}
                          menuItems={[
                            {
                              title: 'Maintenance',
                              // onClick: () => handleFilterChange('Maintenance'),
                              onClick: () => console.log('All tickets type'),
                            },
                            {
                              title: 'Operations',
                              // onClick: () => handleFilterChange('Operations'),
                              onClick: () => console.log('All tickets type'),
                            },
                            {
                              title: 'Assets',
                              // onClick: () => handleFilterChange('Assets'),
                              onClick: () => console.log('All tickets type'),
                            },
                            {
                              title: 'Deployment',
                              // onClick: () => handleFilterChange('Deployment'),
                              onClick: () => console.log('All tickets type'),
                            },
                            {
                              title: 'Inspection',
                              // onClick: () => handleFilterChange('Inspection'),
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
                <TicketBoardView
                  AllLocations={selectAllTickets}
                  onValueChange={TicketDrawerOpen}
                  onAttachmentClick={TaskDetailsDialog.handleOpen}
                />
              </Stack>
            </div>
          </Card>
        </Box>
        <TaskDetailsDrawer
          onClose={TaskDetailsDialog.handleClose}
          open={TaskDetailsDialog.open}
        />
      </Stack>
    </>
  );
};

export default Page;
