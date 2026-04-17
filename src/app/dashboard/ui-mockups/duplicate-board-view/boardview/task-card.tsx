import { forwardRef } from 'react';
import EyeIcon from '@untitled-ui/icons-react/build/esm/Eye';
import FileCheck03Icon from '@untitled-ui/icons-react/build/esm/FileCheck03';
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

import { useMockKanbanStore } from '../mock-store';
import type { Member, Task } from '../mockData';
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
  return useMockKanbanStore((state) => state.tasks.byId[taskId]);
};

const useAssignees = (assigneesIds?: string[]): Member[] => {
  const members = useMockKanbanStore((state) => state.members);

  if (!assigneesIds) {
    return [];
  }

  return assigneesIds
    .map((assigneeId: string) => members.byId[assigneeId])
    .filter((assignee) => !!assignee);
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
      {hasAttachments && (
        <CardMedia
          image={task.attachments[0].url}
          sx={{
            borderRadius: 1.5,
            height: 120,
            mb: 1,
          }}
        />
      )}
      {hasLabels && (
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            m: -0.5,
            mb: 1,
          }}
        >
          {task.labels.map((label) => (
            <Chip
              key={label}
              label={label}
              size="small"
              sx={{ m: 0.5 }}
              variant="outlined"
            />
          ))}
        </Box>
      )}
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
          {hasAssignees && (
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

      {task.subCategory !== null && task.subCategory !== undefined && (
        <Stack
          flexDirection="row"
          alignItems="center"
          gap={1}
          sx={{ color: task.subCategoryColor }}
        >
          <FontAwesomeIcon icon={faArrowTurnDownRight} />
          <Typography variant="body2">{task.subCategory}</Typography>
          {task.subCategoryColor === '#107569' && <FontAwesomeIcon icon={faCircleCheck} />}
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

      {(hasAttachments || hasChecklists || hasComments) && (
        <Stack
          alignItems="center"
          direction="row"
          spacing={2}
          sx={{ mt: 1 }}
        >
          {hasAttachments && (
            <Stack
              alignItems="center"
              direction="row"
              spacing={0.5}
            >
              <SvgIcon
                color="action"
                fontSize="small"
              >
                <EyeIcon />
              </SvgIcon>
              <Typography
                color="text.secondary"
                variant="caption"
              >
                {task.attachments.length}
              </Typography>
            </Stack>
          )}
          {hasChecklists && (
            <Stack
              alignItems="center"
              direction="row"
              spacing={0.5}
            >
              <SvgIcon
                color="action"
                fontSize="small"
              >
                <FileCheck03Icon />
              </SvgIcon>
              <Typography
                color="text.secondary"
                variant="caption"
              >
                {task.checklists.reduce(
                  (acc, checklist) =>
                    acc + checklist.checkItems.filter((item) => item.state === 'complete').length,
                  0
                )}
                /{task.checklists.reduce((acc, checklist) => acc + checklist.checkItems.length, 0)}
              </Typography>
            </Stack>
          )}
          {hasComments && (
            <Stack
              alignItems="center"
              direction="row"
              spacing={0.5}
            >
              <SvgIcon
                color="action"
                fontSize="small"
              >
                <MessageDotsCircleIcon />
              </SvgIcon>
              <Typography
                color="text.secondary"
                variant="caption"
              >
                {task.comments.length}
              </Typography>
            </Stack>
          )}
        </Stack>
      )}
    </Card>
  );
});
