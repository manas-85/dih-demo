import { forwardRef } from 'react';
import EyeIcon from '@untitled-ui/icons-react/build/esm/Eye';
import FileCheck03Icon from '@untitled-ui/icons-react/build/esm/FileCheck03';
import ListIcon from '@untitled-ui/icons-react/build/esm/List';
import MessageDotsCircleIcon from '@untitled-ui/icons-react/build/esm/MessageDotsCircle';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import type { RootState } from 'src/store';
import { useSelector } from 'src/store';
import type { Member, Task } from 'src/types/my-tasks';
import { stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { colorRows } from 'src/app/dashboard/my-projects/table-data/color-table';
import React, { useState, useEffect } from 'react';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendar,
  faPaperclip,
  faComment,
  faArrowTurnDownRight,
} from '@fortawesome/pro-regular-svg-icons';
import { faCircleCheck } from '@fortawesome/pro-solid-svg-icons';

const useTask = (taskId: string): Task | undefined => {
  return useSelector((state: RootState) => {
    const { tasks } = state.kanban;

    return tasks.byId[taskId];
  });
};

const useAssignees = (assigneesIds?: string[]): Member[] => {
  return useSelector((state: RootState) => {
    const { members } = state.kanban;

    if (!assigneesIds) {
      return [];
    }

    return assigneesIds
      .map((assigneeId: string) => members.byId[assigneeId])
      .filter((assignee) => !!assignee);
  });
};

interface TaskCardProps {
  taskId: string;
  dragging?: boolean;
  onOpen?: () => void;
  AllLocations: boolean;
  onValueChange: any;
  onAttachmentClick: any;
}

export const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(function TaskCard(props, ref) {
  const {
    taskId,
    dragging = false,
    onOpen,
    AllLocations,
    onValueChange,
    onAttachmentClick,
    ...other
  } = props;
  const task = useTask(taskId);
  const assignees = useAssignees(task?.assigneesIds);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  useEffect(() => {
    const initialColors = colorRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  if (!task) {
    return null;
  }

  const handleInputChange = () => {
    onValueChange(true);
  };

  const handleAttachmentClick = () => {
    onAttachmentClick(true);
  };

  const hasAssignees = task.assigneesIds.length > 0;
  const hasAttachments = task.attachments.length > 0;
  const hasChecklists = task.checklists.length > 0;
  const hasComments = task.comments.length > 0;
  const hasLabels = task.labels.length > 0;

  return (
    <Card
      elevation={dragging ? 8 : 1}
      ref={ref}
      sx={{
        backgroundColor: (theme) =>
          theme.palette.mode === 'dark' ? 'neutral.800' : 'background.paper',
        ...(dragging && {
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'neutral.800' : 'background.paper',
        }),
        p: 3,
        userSelect: 'none',
        '&:hover': {
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'neutral.700' : 'neutral.50',
        },
        '&.MuiPaper-elevation1': {
          boxShadow: 1,
        },
      }}
      {...other}
    >
      {/* {hasAttachments && (
        <CardMedia
          image={task.attachments[0].url}
          sx={{
            borderRadius: 1.5,
            height: 120,
            mb: 1,
          }}
        />
      )} */}
      <Stack
        flexDirection="row"
        justifyContent="space-between"
      >
        {!AllLocations ? (
          <Stack
            onClick={handleAttachmentClick}
            sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
          >
            <Typography variant="subtitle1">{task.name}</Typography>
          </Stack>
        ) : (
          <Stack>
            <Typography variant="subtitle1">{task.name}</Typography>
          </Stack>
        )}
        <Stack sx={{ mt: '0 !important' }}>
          {hasAssignees && !AllLocations && (
            <AvatarGroup max={3}>
              {assignees.map((assignee, index: number) => (
                <Avatar
                  key={index}
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === index)?.color ||
                      '#FFFFFF',
                  }}
                  {...stringAvatar(assignee.name)}
                />
              ))}
            </AvatarGroup>
          )}
        </Stack>
      </Stack>

      {task.subCategory !== null && (
        <Stack
          flexDirection="row"
          alignItems="center"
          gap={1}
          sx={{ color: task.subCategoryColor }}
        >
          <FontAwesomeIcon icon={faArrowTurnDownRight} />
          <Typography variant="body2">{task.subCategory}</Typography>
          {task.subCategoryColor === '#10b981' && <FontAwesomeIcon icon={faCircleCheck} />}
        </Stack>
      )}

      <Stack
        flexDirection="row"
        alignItems="center"
        gap={1}
        my={1}
      >
        <FontAwesomeIcon
          icon={faCalendar}
          color="#6C737F"
        />
        <Typography variant="subtitle2">{task.description}:</Typography>
        <Typography
          variant="body2"
          sx={{ mt: '0 !important' }}
        >
          {task.dueDate}
          <span style={{ color: 'red' }}> {task.dueText !== '' && task.dueText}</span>
        </Typography>
      </Stack>
      {AllLocations && (
        <Stack
          sx={{
            flexDirection: 'row',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            mb: 1,
            width: 'max-content',
          }}
          onClick={handleInputChange}
        >
          <Box>
            <Stack
              direction="row"
              alignItems="center"
              gap={1}
            >
              <LinearProgress
                color="success"
                variant="determinate"
                value={task.progress}
                sx={{ height: 8, borderRadius: 5, width: '150px' }}
              />
              <Typography
                variant="body2"
                color="text.secondary"
              >
                {task.progress}%
              </Typography>
              {task.completedTasks !== task.totalTasks ? (
                <>
                  <Typography
                    variant="body2"
                    mr={1}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    {task.completedTasks}/{task.totalTasks}
                  </Typography>
                </>
              ) : (
                <Typography
                  variant="body2"
                  mr={1}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  {task.totalTasks}
                </Typography>
              )}
            </Stack>
          </Box>
        </Stack>
      )}

      <Stack
        flexDirection="row"
        alignItems="center"
        gap={2}
      >
        <Stack
          flexDirection="row"
          alignItems="center"
          gap={1}
        >
          <FontAwesomeIcon
            icon={faPaperclip}
            color="#6C737F"
          />
          {task.project}
        </Stack>
        <Stack
          flexDirection="row"
          alignItems="center"
          gap={1}
        >
          <FontAwesomeIcon
            icon={faComment}
            color="#6C737F"
          />
          {task.status}
        </Stack>
      </Stack>

      {/* <Typography
        variant="subtitle2"
        sx={{ my: 1 }}
      >
        Type: <strong>{task.category}</strong>
      </Typography>
      {task.status && task.project && (
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            m: -1,
            mt: 1,
          }}
        >
          <Chip
            color="info"
            label={'Project: ' + task.project}
            size="small"
            sx={{ m: 0.5, textTransform: 'uppercase' }}
          />
          <Chip
            color="info"
            label={task.status}
            size="small"
            sx={{ m: 0.5, textTransform: 'uppercase' }}
          />
        </Box>
      )}
      <Stack
        alignItems="center"
        direction="row"
        justifyContent="space-between"
        spacing={2}
      >
        <Stack
          alignItems="center"
          direction="row"
          spacing={2}
          sx={{ mt: 2 }}
        >
          {hasComments && (
            <SvgIcon color="action">
              <MessageDotsCircleIcon />
            </SvgIcon>
          )}
          <Box>
            Due: <strong>{task.dueDate}</strong>
          </Box>
        </Stack>
      </Stack> */}
    </Card>
  );
});
