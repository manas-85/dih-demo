import type { FC } from 'react';
import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { Autocomplete, Box, Button, TextField } from '@mui/material';
import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faTimes } from '@fortawesome/pro-light-svg-icons';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useUI } from 'src/lib/hooks/use-ui';

type Option = {
  text: string;
  value: string;
};

const countries: Option[] = [
  { text: 'Sire Access - Operations', value: '1' },
  { text: 'Task 1', value: '2' },
  { text: 'Task 2', value: '3' },
];

const regions: Option[] = [
  { text: 'Region 1', value: '1' },
  { text: 'Region 2', value: '2' },
  { text: 'Region 3', value: '3' },
];

const tasks: Option[] = [
  { text: 'Task 1', value: '1' },
  { text: 'Task 2', value: '2' },
  { text: 'Task 3', value: '3' },
];

interface TaskCreateDrawerProps {
  onClose?: () => void;
  open?: boolean;
}

export const TaskCreateDrawer: FC<TaskCreateDrawerProps> = (props) => {
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setendDate] = useState<Date | null>(new Date());
  const { onClose, open = false } = props;
  const {openDrawer} = useUI();

  return (
    <Drawer
      anchor="right"
      ModalProps={{
        sx: {
          [`& .${backdropClasses.root}`]: {
            background: 'rgba(17, 25, 39, 0.4)',
            maxHeight: 'calc(100dvh - 100px)',
            maxWidth: openDrawer ? 'calc(100vw - 300px)' : 'calc(100vw - 64px)',
            top: '112px',
            left: openDrawer ? '280px': '64px',
          },
          '&.MuiDrawer-root': {
            maxHeight: 'calc(100dvh - 100px)',
            maxWidth: openDrawer ? 'calc(100vw - 300px)' : 'calc(100vw - 64px)',
            top: '112px',
            left: openDrawer ? '280px': '64px',
          },
        },
      }}
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          maxWidth: '100%',
          width: 770,
          marginTop: 14,
          maxHeight: `calc(100dvh - ${14 * 8}px)`,
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
        },
      }}
    >
      <div>
        <Stack
          alignItems="center"
          direction="row"
          justifyContent="space-between"
          sx={{ px: 3, py: 2, background: (theme) => theme.palette.grey[200] }}
        >
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ color: (theme) => theme.palette.grey[500] }}
            >
              Create Task
            </Typography>
            <Typography variant="subtitle1">Vendor Allocation</Typography>
          </Box>
          <Stack
            direction="row"
            gap={2}
          >
            <Button
              size="small"
              variant="contained"
              onClick={onClose}
              // startIcon={<FontAwesomeIcon icon={faSave} />}
            >
              Save
            </Button>
            <IconButton onClick={onClose}>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faTimes} />
              </SvgIcon>
            </IconButton>
          </Stack>
        </Stack>
        <Divider />
        <Stack
          spacing={2}
          sx={{ p: 3 }}
        >
          <Box sx={{ minWidth: 120 }}>
            <Autocomplete
              sx={{ mb: 2 }}
              getOptionLabel={(option: Option) => option.text}
              options={countries}
              renderInput={(params): JSX.Element => (
                <TextField
                  {...params}
                  fullWidth
                  label="Task Type"
                  name="tasktype"
                  helperText="Select the Task Type"
                />
              )}
            />
            <Autocomplete
              sx={{ mb: 2 }}
              getOptionLabel={(option: Option) => option.text}
              options={tasks}
              renderInput={(params): JSX.Element => (
                <TextField
                  {...params}
                  fullWidth
                  label="Task Forms"
                  name="tforms"
                  required
                />
              )}
            />
            <TextField
              sx={{ mb: 2 }}
              fullWidth
              label="Task Summary"
              name="name"
            />
            <Autocomplete
              sx={{ mb: 2 }}
              getOptionLabel={(option: Option) => option.text}
              options={regions}
              renderInput={(params): JSX.Element => (
                <TextField
                  {...params}
                  fullWidth
                  label="Region(s)"
                  name="region"
                  required
                />
              )}
            />
            <DatePicker
              sx={{ mb: 2, width: '100%' }}
              label="Planned date"
            />
            <DateTimePicker
              sx={{ mb: 2, width: '100%' }}
              label="Start Date & Time"
            />
            <DateTimePicker
              sx={{ mb: 2, width: '100%' }}
              label="End Date & Time"
            />
          </Box>
        </Stack>
      </div>
    </Drawer>
  );
};
