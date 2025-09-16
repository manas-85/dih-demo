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

import type { RootState } from 'src/store';
import { useSelector } from 'src/store';
import type { Member, Task } from 'src/types/my-tasks';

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
}

export const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(function TaskCard(props, ref) {
  const { taskId, dragging = false, onOpen, ...other } = props;
  const task = useTask(taskId);
  const assignees = useAssignees(task?.assigneesIds);

  if (!task) {
    return null;
  }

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
      <Typography variant="subtitle1">{task.name}</Typography>
      <Typography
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
        {hasAssignees && (
          <AvatarGroup max={3}>
            {assignees.map((assignee) => (
              <Avatar
                key={assignee.id}
                src={assignee.avatar || undefined}
              />
            ))}
          </AvatarGroup>
        )}
      </Stack>
    </Card>
  );
});
