'use client';

import { Avatar, Box, Button, Link, Stack, TextField, Typography } from '@mui/material';
import { Scrollbar } from '@/components/scrollbar';

const commentsData = [
  {
    date: '16/09/2024',
    avatar: 'EW',
    name: 'Eva Wilson',
    time: '03:37 PM',
    message:
      'Battery Manufacturer information is missing and needs to be updated in the report. Please ensure that all equipment specifications are complete.',
  },
  {
    date: '16/09/2024',
    avatar: 'DT',
    name: 'David Taylor',
    time: '02:45 PM',
    message: "Filter cleaning has been completed, and the status has been updated to 'Corrected'. All components are now functioning as expected.",
  },
  {
    date: '15/09/2024',
    avatar: 'EW',
    name: 'Eva Wilson',
    time: '06:58 PM',
    message: 'Ensure the maintenance covers antennas, base stations, and the power system. Please document all findings and actions taken.',
  },
];

export const ApprovalComments = () => {
  return (
    <>
      <Scrollbar
        sx={{
          maxHeight: 'calc(100dvh - 370px)',
          minHeight: 'calc(100dvh - 370px)',
          mt: '16px',
        }}
      >
        {commentsData.map((comment, index) => (
          <Box key={index}>
            <Typography
              variant='subtitle2'
              sx={{
                color: theme => theme.palette.grey[500],
                mb: 3,
                mt: index > 0 ? 3 : 0,
                textTransform: 'uppercase',
              }}
            >
              {comment.date}
            </Typography>
            <Stack alignItems='flex-start' direction='row' spacing={2}>
              <Avatar src=''>{comment.avatar}</Avatar>
              <Stack
                spacing={1}
                sx={{
                  backgroundColor: theme => (theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50'),
                  borderRadius: 1,
                  flexGrow: 1,
                  p: 2,
                }}
              >
                <Stack alignItems='center' direction='row' spacing={1}>
                  <Link color='text.primary' href='#' variant='subtitle2'>
                    {comment.name}
                  </Link>
                  <Box sx={{ flexGrow: 1 }} />
                  <Typography color='text.secondary' variant='caption'>
                    {comment.time}
                  </Typography>
                </Stack>
                <Typography variant='body2'>{comment.message}</Typography>
              </Stack>
            </Stack>
          </Box>
        ))}
      </Scrollbar>
      <Stack alignItems='flex-start' direction='row' spacing={2} mt={3}>
        <Avatar src='' sx={{ height: 40, width: 40 }}>
          DT
        </Avatar>
        <Stack spacing={3} sx={{ flexGrow: 1 }}>
          <TextField fullWidth multiline placeholder='Type your Comment' rows={3} variant='outlined' />
          <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={3}>
            <div>
              <Button variant='contained'>Send</Button>
            </div>
          </Stack>
        </Stack>
      </Stack>
    </>
  );
};
