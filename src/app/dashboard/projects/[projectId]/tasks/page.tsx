'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Grid from '@mui/material/Unstable_Grid2';
import {
  Avatar,
  Box,
  Button,
  ButtonBase,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
  Link,
  ListItemAvatar,
  OutlinedInput,
  Paper,
  Slide,
  Stack,
  SvgIcon,
  Typography,
  styled,
} from '@mui/material';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { FilterDrawer } from 'src/sections/dashboard/project/filters/filter-drawer';
import { TaskListSearch } from 'src/sections/dashboard/project/tasks/task-list-search';
import { OverviewDoneTasks } from 'src/sections/dashboard/overview/overview-done-tasks';
import { OverviewPendingIssues } from 'src/sections/dashboard/overview/overview-pending-issues';
import { OverviewOpenTickets } from 'src/sections/dashboard/overview/overview-open-tickets';
import { useMounted } from 'src/hooks/use-mounted';
import { Task } from 'src/types/task';
import { tasksApi } from 'src/api/tasks';
import { getInitials } from 'src/utils/get-initials';
import { useDialog } from 'src/hooks/use-dialog';
import { TransitionProps } from '@mui/material/transitions';
import CloseIcon from '@mui/icons-material/Close';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { Scrollbar } from 'src/components/scrollbar';

interface Filters {
  summary?: boolean;
  my_tasks?: boolean;
  all?: boolean;
  upcoming?: boolean;
  overdue?: boolean;
  completed?: boolean;
}
interface TasksStoreState {
  tasks: Task[];
}

interface TasksSearchState {
  filters: Filters;
}

const useTasksStore = (searchState: TasksSearchState) => {
  const isMounted = useMounted();
  const [state, setState] = useState<TasksStoreState>({
    tasks: [],
  });

  const handleTasksGet = useCallback(async () => {
    try {
      const response = await tasksApi.getTasks(searchState);
      if (isMounted()) {
        setState({
          tasks: response.data,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, [searchState, isMounted]);

  useEffect(() => {
    handleTasksGet();
  }, [handleTasksGet]);

  return {
    ...state,
  };
};

const useTasksSearch = () => {
  const [state, setState] = useState<TasksSearchState>({
    filters: {
      summary: undefined,
      my_tasks: undefined,
      all: undefined,
      upcoming: undefined,
      overdue: undefined,
      completed: undefined,
    },
  });
  const handleFiltersChange = useCallback((filters: Filters): void => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));
  }, []);

  return {
    handleFiltersChange,
    state,
  };
};

const showType = (tasks: Task[], index: number): boolean => {
  if (index === 0) return true;
  if (tasks[index].type !== tasks[index - 1].type) return true;
  return false;
};

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>
) {
  return (
    <Slide
      direction="up"
      ref={ref}
      {...props}
    />
  );
});

const Tasks = () => {
  const tasksSearch = useTasksSearch();
  const tasksStore = useTasksStore(tasksSearch.state);
  const detailsDialog = useDialog();
  const [openUser, setOpenUser] = React.useState(false);

  const userModalOpen = () => {
    setOpenUser(true);
  };

  const userModalClose = () => {
    setOpenUser(false);
  };

  return (
    <>
      <TaskListSearch
        onFiltersChange={tasksSearch.handleFiltersChange}
        onOpen={detailsDialog.handleOpen}
      />
      <Box sx={{ p: 3 }}>
        {tasksSearch.state.filters.all === undefined &&
          tasksSearch.state.filters.my_tasks === undefined &&
          tasksSearch.state.filters.upcoming === undefined &&
          tasksSearch.state.filters.overdue === undefined &&
          tasksSearch.state.filters.completed === undefined && (
            <>
              <Grid
                container
                disableEqualOverflow
                spacing={{ xs: 3, lg: 4 }}
              >
                <Grid
                  xs={12}
                  md={4}
                >
                  <OverviewDoneTasks amount={32} />
                </Grid>
                <Grid
                  xs={12}
                  md={4}
                >
                  <OverviewPendingIssues amount={16} />
                </Grid>
                <Grid
                  xs={12}
                  md={4}
                >
                  <OverviewOpenTickets amount={21} />
                </Grid>
              </Grid>
              <Box sx={{ mt: 3, mb: 0 }}>
                <Typography variant="overline">Recent Tasks</Typography>
              </Box>
            </>
          )}
        {tasksStore.tasks.map((task, index) => {
          return (
            <Box key={index}>
              {showType(tasksStore.tasks, index) && (
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="overline"
                    color="text.secondary"
                  >
                    {task.type}
                  </Typography>
                </Box>
              )}
              <List disablePadding>
                <ListItem
                  key={index}
                  disableGutters
                  sx={{ py: 1, px: 2, border: '1px solid #EFEFEF', borderRadius: 1, my: 1 }}
                >
                  <ListItemText
                    disableTypography
                    primary={
                      <Stack
                        direction="row"
                        alignItems="center"
                      >
                        <Box sx={{ flex: 0.5 }}>
                          <Typography variant="subtitle2">{task.name}</Typography>
                        </Box>
                        <Stack
                          direction="row"
                          gap={3}
                          flex={1}
                        >
                          {task.users.map((user, index) => (
                            <Stack
                              key={index}
                              direction="row"
                              alignItems="center"
                              gap={1}
                            >
                              <Avatar
                                src={user.avatar}
                                sx={{
                                  height: 24,
                                  width: 24,
                                  fontSize: 12,
                                  fontWeight: 500,
                                }}
                              >
                                {getInitials(user.name)}
                              </Avatar>

                              <Typography variant="caption">{user.name}</Typography>
                            </Stack>
                          ))}
                          <ButtonBase
                            onClick={userModalOpen}
                            sx={{
                              height: 24,
                              width: 24,
                              borderRadius: 12,
                            }}
                          >
                            <Avatar
                              sx={{
                                height: 24,
                                width: 24,
                              }}
                            >
                              <PersonAddIcon
                                sx={{ color: (theme) => theme.palette.neutral[500], fontSize: 18 }}
                              />
                            </Avatar>
                          </ButtonBase>
                        </Stack>
                      </Stack>
                    }
                  />
                </ListItem>
              </List>
            </Box>
          );
        })}
      </Box>
      <FilterDrawer
        onClose={detailsDialog.handleClose}
        open={detailsDialog.open}
      />
      <BootstrapDialog
        onClose={userModalClose}
        aria-labelledby="customized-dialog-title"
        open={openUser}
        fullWidth
        maxWidth={'xs'}
        TransitionComponent={Transition}
      >
        <DialogTitle
          sx={{ m: 0, p: 2, maxWidth: { xs: 160, lg: 'none' }, lineHeight: { xs: 1.3, lg: 1.2 } }}
          id="customized-dialog-title"
        >
          Select Assignee
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={userModalClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent dividers>
          <Box
            component="form"
            sx={{ flexGrow: 1 }}
          >
            <OutlinedInput
              defaultValue=""
              fullWidth
              placeholder="Search Assignee"
              startAdornment={
                <InputAdornment position="start">
                  <SvgIcon>
                    <SearchMdIcon />
                  </SvgIcon>
                </InputAdornment>
              }
            />
          </Box>
          <Box sx={{ mt: 2 }}>
            <Scrollbar
              sx={{
                height: '300px',
                '& .simplebar-content': {
                  height: '100%',
                },
                '& .simplebar-scrollbar:before': {
                  background: (theme) => theme.palette.neutral[400],
                },
              }}
            >
              <List>
                <ListItem divider>
                  <ListItemAvatar>
                    <Avatar src="/assets/avatars/avatar-alcides-antonio.png" />
                  </ListItemAvatar>
                  <ListItemText
                    disableTypography
                    primary={
                      <Link
                        color="text.primary"
                        noWrap
                        underline="none"
                        variant="subtitle2"
                      >
                        Alcides Antonio
                      </Link>
                    }
                  />
                  <Checkbox size="small" />
                </ListItem>
                <ListItem divider>
                  <ListItemAvatar>
                    <Avatar src="/assets/avatars/avatar-marcus-finn.png" />
                  </ListItemAvatar>
                  <ListItemText
                    disableTypography
                    primary={
                      <Link
                        color="text.primary"
                        noWrap
                        underline="none"
                        variant="subtitle2"
                      >
                        Marcus Finn
                      </Link>
                    }
                  />
                  <Checkbox
                    defaultChecked
                    size="small"
                  />
                </ListItem>
                <ListItem divider>
                  <ListItemAvatar>
                    <Avatar src="/assets/avatars/avatar-carson-darrin.png" />
                  </ListItemAvatar>
                  <ListItemText
                    disableTypography
                    primary={
                      <Link
                        color="text.primary"
                        noWrap
                        underline="none"
                        variant="subtitle2"
                      >
                        Carson Darrin
                      </Link>
                    }
                  />
                  <Checkbox size="small" />
                </ListItem>
                <ListItem divider>
                  <ListItemAvatar>
                    <Avatar src="/assets/avatars/avatar-alcides-antonio.png" />
                  </ListItemAvatar>
                  <ListItemText
                    disableTypography
                    primary={
                      <Link
                        color="text.primary"
                        noWrap
                        underline="none"
                        variant="subtitle2"
                      >
                        Alcides Antonio
                      </Link>
                    }
                  />
                  <Checkbox size="small" />
                </ListItem>
                <ListItem divider>
                  <ListItemAvatar>
                    <Avatar src="/assets/avatars/avatar-marcus-finn.png" />
                  </ListItemAvatar>
                  <ListItemText
                    disableTypography
                    primary={
                      <Link
                        color="text.primary"
                        noWrap
                        underline="none"
                        variant="subtitle2"
                      >
                        Marcus Finn
                      </Link>
                    }
                  />
                  <Checkbox size="small" />
                </ListItem>
                <ListItem divider>
                  <ListItemAvatar>
                    <Avatar src="/assets/avatars/avatar-carson-darrin.png" />
                  </ListItemAvatar>
                  <ListItemText
                    disableTypography
                    primary={
                      <Link
                        color="text.primary"
                        noWrap
                        underline="none"
                        variant="subtitle2"
                      >
                        Carson Darrin
                      </Link>
                    }
                  />
                  <Checkbox
                    defaultChecked
                    size="small"
                  />
                </ListItem>
              </List>
            </Scrollbar>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            autoFocus
            onClick={userModalClose}
          >
            Save changes
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </>
  );
};

export default Tasks;
