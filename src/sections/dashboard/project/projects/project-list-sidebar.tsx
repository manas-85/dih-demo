import type { ChangeEvent, FC } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';

import type { InvoiceStatus } from 'src/types/invoice';
import ProjectOptions from './project-options';

export interface Filters {
  query?: string;
  startDate?: Date;
  endDate?: Date;
  customers?: string[];
  status?: InvoiceStatus;
}

interface ProjectListSidebarProps {
  container?: HTMLDivElement | null;
  filters?: Filters;
  group?: boolean;
  onClose?: () => void;
  onFiltersChange?: (filters: Filters) => void;
  onGroupChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  open?: boolean;
}

export const ProjectListSidebar: FC<ProjectListSidebarProps> = (props) => {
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
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));

  const content = (
    <div>
      <Box
        sx={{
          p: 3,
        }}
      >
        <ProjectOptions />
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
