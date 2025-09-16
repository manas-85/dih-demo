'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Avatar, Box, ButtonBase, Stack, SvgIcon, Typography } from '@mui/material';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faComment,
  faCopy,
  faEllipsisStrokeVertical,
  faSitemap,
} from '@fortawesome/pro-light-svg-icons';

import { useMounted } from 'src/hooks/use-mounted';
import { Task } from 'src/types/task';
import { tasksApi } from 'src/api/tasks';
import { getInitials } from 'src/utils/get-initials';
import { ProjectPlanListSearch } from 'src/sections/dashboard/project/project-plan/project-plan-list-search';
import { SeverityPill } from 'src/components/severity-pill';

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

const ProjectPlan = () => {
  const tasksSearch = useTasksSearch();
  const tasksStore = useTasksStore(tasksSearch.state);

  return (
    <>
      <ProjectPlanListSearch onFiltersChange={tasksSearch.handleFiltersChange} />
      <Box sx={{ px: 3 }}>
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
                        justifyContent="space-between"
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          flex={1}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            flex={0.5}
                            gap={1}
                          >
                            <SvgIcon
                              sx={{ fontSize: 16 }}
                              color="action"
                            >
                              <CheckCircleOutlineRoundedIcon />
                            </SvgIcon>

                            <Typography variant="subtitle2">{task.name}</Typography>
                            <SvgIcon
                              sx={{ fontSize: 14 }}
                              color="action"
                            >
                              <FontAwesomeIcon icon={faCopy} />
                            </SvgIcon>
                            <SvgIcon
                              sx={{ fontSize: 14 }}
                              color="action"
                            >
                              <FontAwesomeIcon icon={faSitemap} />
                            </SvgIcon>
                          </Stack>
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
                                  sx={{
                                    color: (theme) => theme.palette.neutral[500],
                                    fontSize: 18,
                                  }}
                                />
                              </Avatar>
                            </ButtonBase>
                            <SeverityPill color="info">Request Approval</SeverityPill>
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={1}
                              sx={{ ml: 3 }}
                            >
                              <Typography
                                variant="caption"
                                color="text.primary"
                              >
                                Due Date (F):-
                              </Typography>
                              <Typography
                                variant="caption"
                                color="error"
                              >
                                +5 Days
                              </Typography>
                            </Stack>
                          </Stack>
                        </Stack>
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <ButtonBase>
                            <SvgIcon
                              sx={{ fontSize: 14 }}
                              color="action"
                            >
                              <FontAwesomeIcon icon={faComment} />
                            </SvgIcon>
                          </ButtonBase>
                          <ButtonBase>
                            <SvgIcon
                              sx={{ fontSize: 14 }}
                              color="action"
                            >
                              <FontAwesomeIcon icon={faEllipsisStrokeVertical} />
                            </SvgIcon>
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
    </>
  );
};

export default ProjectPlan;
