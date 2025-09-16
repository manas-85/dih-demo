import React from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';
import ListItemText from '@mui/material/ListItemText';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { SeverityPill } from 'src/components/severity-pill';
import { Stack } from '@mui/material';
import ClockIcon from '@untitled-ui/icons-react/build/esm/Clock';
import { compareAsc, format } from 'date-fns';

type ActivityType = 'Project Status' | 'Task Management';

interface Activity {
  id: string;
  message: string;
  type: ActivityType;
  timestamp: Date;
  value: number;
}

const activities: Activity[] = [
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Project Status',
    timestamp: new Date('11-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Project Status',
    timestamp: new Date('11-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Task Management',
    timestamp: new Date('11-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Project Status',
    timestamp: new Date('12-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Project Status',
    timestamp: new Date('12-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Task Management',
    timestamp: new Date('12-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Task Management',
    timestamp: new Date('12-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Task Management',
    timestamp: new Date('12-20-2023'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Project Status',
    timestamp: new Date('01-20-2024'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Task Management',
    timestamp: new Date('01-20-2024'),
    value: 6,
  },
  {
    id: '5e8883a4f7877f898c408c27',
    message: 'invites to send service quotes',
    type: 'Task Management',
    timestamp: new Date('01-20-2024'),
    value: 6,
  },
];

const showDate = (activities: Activity[], index: number): boolean => {
  if (index === 0) return true;
  if (compareAsc(activities[index].timestamp, activities[index - 1].timestamp) === 1) return true;
  return false;
};

const ActivityList = () => {
  return (
    <>
      <List sx={{ mt: `8px !important` }}>
        {activities.map((activity, index) => {
          const showDivider = index < activities.length - 1;
          const title = `${activity.value} ${activity.message}`;
          const date = format(activity.timestamp, 'MM/dd/yyyy');
          const time = format(activity.timestamp, 'hh:mm a');

          return (
            <React.Fragment key={index}>
              {showDate(activities, index) && (
                <Box sx={{ my: 1, px: 2 }}>
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    {date}
                  </Typography>
                </Box>
              )}
              <ListItem divider={showDivider}>
                <ListItemText>
                  <Typography variant="subtitle2">{title}</Typography>
                </ListItemText>
                <ListItemSecondaryAction>
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={2}
                  >
                    <SeverityPill color="info">{activity.type}</SeverityPill>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.5}
                    >
                      <SvgIcon
                        color="action"
                        fontSize="small"
                      >
                        <ClockIcon />
                      </SvgIcon>
                      <Typography
                        color="text.secondary"
                        variant="subtitle2"
                      >
                        {time}
                      </Typography>
                    </Stack>
                  </Stack>
                </ListItemSecondaryAction>
              </ListItem>
            </React.Fragment>
          );
        })}
      </List>
    </>
  );
};

export default ActivityList;
