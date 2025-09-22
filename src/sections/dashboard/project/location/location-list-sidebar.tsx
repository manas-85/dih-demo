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
import LocationFilter from './location-filter';
import LocationOptions from './location-options';

const tabs = [
  { label: 'Options', value: 'options' },
  { label: 'Filter', value: 'filter' },
];

export interface Filters {
  query?: string;
  startDate?: Date;
  endDate?: Date;
  customers?: string[];
  status?: InvoiceStatus;
}

interface LocationListSidebarProps {
  container?: HTMLDivElement | null;
  filters?: Filters;
  group?: boolean;
  onClose?: () => void;
  onFiltersChange?: (filters: Filters) => void;
  onGroupChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  open?: boolean;
}

export const LocationListSidebar: FC<LocationListSidebarProps> = (props) => {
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
  const [currentTab, setCurrentTab] = useState<'options' | 'filter'>('options');

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: 'options' | 'filter'): void => {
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
        <LocationOptions />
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
            border: 'none',
            borderRadius: 2.5,
            overflow: 'hidden',
            position: 'relative',
            width: 380,
          },
        }}
        SlideProps={{ container }}
        variant="persistent"
        sx={{ p: 3 }}
        {...other}
      >
        {content}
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
