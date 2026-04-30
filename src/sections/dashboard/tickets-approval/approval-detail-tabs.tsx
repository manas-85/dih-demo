'use client';

import { Box, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import { GridDensity } from '@mui/x-data-grid-pro';
import type { SxProps } from '@mui/material/styles';
import type { AvatarBackgroundColor } from '@/custom-components/avatar-background-color/avatarBgColor';

import { ApprovalSummaryTable } from './approval-summary-table';
import { ApprovalMediaTab } from './approval-media-tab';
import { ApprovalComments } from './approval-comments';
import { ApprovalActivityLog } from './approval-activity-log';

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel({ children, value, index, ...other }: TabPanelProps) {
  return (
    <div role='tabpanel' hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
      {value === index && (
        <Box>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

interface ApprovalDetailTabsProps {
  isNextTicket?: boolean;
  isTableLoading?: boolean;
  workflowType: string;
  density: GridDensity;
  onDensityChange: (newDensity: GridDensity) => void;
  avatarBackgroundColors: AvatarBackgroundColor[];
  tabsContainerSx?: SxProps;
}

export const ApprovalDetailTabs = ({
  isNextTicket = false,
  isTableLoading = false,
  workflowType,
  density,
  onDensityChange,
  avatarBackgroundColors,
  tabsContainerSx,
}: ApprovalDetailTabsProps) => {
  const [value, setValue] = useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, ml: '-16px', ...tabsContainerSx }}>
        <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
          <Tab label='Summary' {...a11yProps(0)} />
          <Tab label='Media' {...a11yProps(1)} />
          <Tab label='Comments' {...a11yProps(2)} />
          <Tab label='Activity Log' {...a11yProps(3)} />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <ApprovalSummaryTable isTableLoading={isTableLoading} isNextTicket={isNextTicket} workflowType={workflowType} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <ApprovalMediaTab density={density} onDensityChange={onDensityChange} avatarBackgroundColors={avatarBackgroundColors} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <ApprovalComments />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={3}>
        <ApprovalActivityLog density={density} onDensityChange={onDensityChange} avatarBackgroundColors={avatarBackgroundColors} />
      </CustomTabPanel>
    </>
  );
};
