import type { ChangeEvent, FC } from 'react';
import { useCallback, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Divider from '@mui/material/Divider';

import type { InvoiceStatus } from 'src/types/invoice';
import TaskFilter from './task-filter';
import TaskLocations from './task-locations';
import { Scrollbar } from 'src/components/scrollbar';

const tabs = [
  { label: 'Locations', value: 'locations' },
  { label: 'Filter', value: 'filter' },
];

export interface Filters {
  query?: string;
  startDate?: Date;
  endDate?: Date;
  customers?: string[];
  status?: InvoiceStatus;
}

interface TaskListSidebarProps {
  container?: HTMLDivElement | null;
  filters?: Filters;
  group?: boolean;
  onClose?: () => void;
  onFiltersChange?: (filters: Filters) => void;
  onGroupChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  open?: boolean;
}

export const TaskListSidebar: FC<TaskListSidebarProps> = (props) => {
  const {
    container,
    filters = {},
    group,
    onClose,
    onFiltersChange,
    onGroupChange,
    open,
    ...other
  } = props;
  const queryRef = useRef<HTMLInputElement | null>(null);
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const [currentTab, setCurrentTab] = useState<'locations' | 'filter'>('locations');

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: 'locations' | 'filter'): void => {
      setCurrentTab(value);
    },
    []
  );

  const content = (
    <div>
      <Box
        sx={{
          p: 3,
        }}
      >
        <TaskLocations />
      </Box>
    </div>
  );

  if (lgUp) {
    return (
      <Drawer
        anchor="left"
        open={open}
        PaperProps={{
          elevation: 16,
          sx: {
            zIndex: 100,
            border: 'none',
            borderRadius: 2.5,
            overflow: 'hidden',
            position: 'sticky',
            top: '137px',
            width: 260,
            maxHeight: 'calc(100dvh - 160px)',
          },
        }}
        SlideProps={{ container }}
        variant="persistent"
        sx={{ py: 3, paddingRight: 3 }}
        {...other}
      >
        <Scrollbar
          sx={{
            height: '100%',
            overflowX: 'hidden',
            '& .simplebar-content': {
              height: '100%',
            },
            '& .simplebar-scrollbar:before': {
              background: (theme) => theme.palette.neutral[400],
            },
          }}
        >
          {content}
        </Scrollbar>
      </Drawer>
    );
  }

  return (
    <Drawer
      anchor="left"
      hideBackdrop
      ModalProps={{
        container,
        sx: {
          pointerEvents: 'none',
          position: 'absolute',
        },
      }}
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          maxWidth: '100%',
          width: 380,
          pointerEvents: 'auto',
          position: 'absolute',
        },
      }}
      SlideProps={{ container }}
      variant="temporary"
      {...other}
    >
      {content}
    </Drawer>
  );
};
