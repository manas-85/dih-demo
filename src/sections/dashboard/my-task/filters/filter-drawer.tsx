import type { FC } from 'react';
import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import TaskFilterPanel from './task-filters-panel';
import { Box, Button } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

interface FilterDrawerProps {
  onClose?: () => void;
  open?: boolean;
}

export const FilterDrawer: FC<FilterDrawerProps> = (props) => {
  const { onClose, open = false } = props;

  return (
    <Drawer
      anchor="right"
      ModalProps={{
        sx: {
          [`& .${backdropClasses.root}`]: {
            background: 'rgba(17, 25, 39, 0.4)',
          },
        },
      }}
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          background: (theme) => theme.palette.neutral[50],
          maxWidth: '100%',
          width: { xs: '100%', sm: 400 },
          marginTop: 9.5,
          maxHeight: `calc(100dvh - ${9.5 * 8}px)`,
          borderTopLeftRadius: 20,
          borderBottomLeftRadius: 20,
        },
      }}
    >
      <div>
        <Stack
          alignItems="center"
          direction="row"
          justifyContent="space-between"
          sx={{ px: 3, py: 2 }}
        >
          <Box>
            <Typography variant="h6">Filters</Typography>
          </Box>
          <Stack
            direction="row"
            gap={2}
          >
            <Button
              size="small"
              variant="contained"
              color="inherit"
            >
              Clear
            </Button>

            <Button
              size="small"
              variant="contained"
              onClick={onClose}
            >
              Apply
            </Button>
            <IconButton onClick={onClose}>
              <SvgIcon fontSize="small">
                <ChevronRightRoundedIcon />
              </SvgIcon>
            </IconButton>
          </Stack>
        </Stack>
        <Divider />
        <Stack
          spacing={2}
          sx={{ p: 3 }}
        >
          <TaskFilterPanel />
        </Stack>
      </div>
    </Drawer>
  );
};
