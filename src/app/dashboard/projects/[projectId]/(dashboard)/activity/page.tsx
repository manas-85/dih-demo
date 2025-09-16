'use client';
import { Stack } from '@mui/material';
import React from 'react';
import { ActivitySearch } from 'src/sections/dashboard/project/activity/activity-search';
import ActivityList from 'src/sections/dashboard/project/activity/activity-list';

const Activity = () => {
  return (
    <Stack
      spacing={3}
      minHeight={'calc(100vh - 162px)'}
    >
      <ActivitySearch />
      <ActivityList />
    </Stack>
  );
};

export default Activity;
