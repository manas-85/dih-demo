import React, { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  styled,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes } from '@fortawesome/pro-light-svg-icons';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

interface RecurrenceDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  initialWeekToggled?: string;
}

export const RecurrenceDialog = ({ open, onClose, onSave, initialWeekToggled = '10' }: RecurrenceDialogProps) => {
  const [weekToggled, setWeekToggled] = useState(initialWeekToggled);

  useEffect(() => {
    if (open) {
      setWeekToggled(initialWeekToggled);
    }
  }, [open, initialWeekToggled]);
  const [radioValue, setRadioValue] = useState('opt1');

  const handleWeekChange = (event: SelectChangeEvent) => {
    setWeekToggled(event.target.value as string);
  };

  const handleRadioChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRadioValue((event.target as HTMLInputElement).value);
  };

  return (
    <BootstrapDialog
      onClose={onClose}
      aria-labelledby='customized-dialog-title'
      open={open}
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
        },
      }}
    >
      <DialogTitle sx={{ m: 0, p: 2 }} id='customized-dialog-title'>
        Set Recurrence
      </DialogTitle>
      <IconButton
        aria-label='close'
        onClick={onClose}
        sx={{
          position: 'absolute',
          right: 9,
          top: 9,
          color: theme => theme.palette.grey[500],
        }}
      >
        <FontAwesomeIcon icon={faTimes} fontSize={'18px'} />
      </IconButton>
      <DialogContent dividers>
        <Table
          className='editable-dialog-table noRowBorders'
          sx={{
            minWidth: 500,
            '& .MuiTableCell-body:first-child': {
              width: '120px',
              color: 'text.secondary',
            },
          }}
        >
          <TableBody>
            <TableRow>
              <TableCell>
                Start Date <sup className='required-asterisk'>*</sup>
              </TableCell>
              <TableCell>
                <DatePicker
                  className='StyledDatePicker'
                  format='dd/MM/yyyy'
                  slotProps={{ textField: { size: 'small' } }}
                  sx={{
                    width: '100%',
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Repeat Every</TableCell>
              <TableCell>
                <Stack gap={2} flexDirection='row' alignItems='center'>
                  <Stack sx={{ width: '30%' }}>
                    <TextField hiddenLabel fullWidth type='number' defaultValue={1} InputProps={{ inputProps: { min: 1, max: 31 } }} size='small' />
                  </Stack>
                  <Stack sx={{ width: '90%' }}>
                    <Select value={weekToggled} fullWidth onChange={handleWeekChange} size='small'>
                      <MenuItem value={10}>Day</MenuItem>
                      <MenuItem value={20}>Week</MenuItem>
                      <MenuItem value={30}>Month</MenuItem>
                    </Select>
                  </Stack>
                </Stack>
              </TableCell>
            </TableRow>
            {weekToggled == '20' ? (
              <TableRow>
                <TableCell></TableCell>
                <TableCell>
                  <Stack className='weekDays-selector' gap={2} flexDirection={'row'}>
                    <input type='checkbox' id='weekday-mon' className='weekday' />
                    <label htmlFor='weekday-mon'>M</label>
                    <input type='checkbox' id='weekday-tue' className='weekday' />
                    <label htmlFor='weekday-tue'>T</label>
                    <input type='checkbox' id='weekday-wed' className='weekday' />
                    <label htmlFor='weekday-wed'>W</label>
                    <input type='checkbox' id='weekday-thu' className='weekday' />
                    <label htmlFor='weekday-thu'>T</label>
                    <input type='checkbox' id='weekday-fri' className='weekday' />
                    <label htmlFor='weekday-fri'>F</label>
                    <input type='checkbox' id='weekday-sat' className='weekday' />
                    <label htmlFor='weekday-sat'>S</label>
                    <input type='checkbox' id='weekday-sun' className='weekday' />
                    <label htmlFor='weekday-sun'>S</label>
                  </Stack>
                </TableCell>
              </TableRow>
            ) : weekToggled == '30' ? (
              <TableRow>
                <TableCell></TableCell>
                <TableCell>
                  <RadioGroup value={radioValue} onChange={handleRadioChange}>
                    <Stack gap={2} mb={2} flexDirection='row' alignItems='center'>
                      <Stack sx={{ width: '30%' }}>
                        <FormControlLabel value='opt1' control={<Radio size='small' />} label={<Typography variant='body2'>On Day</Typography>} />
                      </Stack>
                      <Stack sx={{ width: '90%' }}>
                        <TextField
                          hiddenLabel
                          fullWidth
                          disabled={radioValue !== 'opt1'}
                          type='number'
                          defaultValue={1}
                          InputProps={{ inputProps: { min: 1, max: 31 } }}
                          size='small'
                        />
                      </Stack>
                    </Stack>
                    <Stack gap={2} flexDirection='row' alignItems='center'>
                      <Stack sx={{ width: '30%' }}>
                        <FormControlLabel value='opt2' control={<Radio size='small' />} label={<Typography variant='body2'>On The</Typography>} />
                      </Stack>
                      <Stack sx={{ width: '43%' }}>
                        <Select fullWidth size='small' defaultValue={10} disabled={radioValue !== 'opt2'}>
                          <MenuItem value={10}>Frist</MenuItem>
                          <MenuItem value={20}>Second</MenuItem>
                          <MenuItem value={30}>Third</MenuItem>
                          <MenuItem value={40}>Fourth</MenuItem>
                          <MenuItem value={50}>Last</MenuItem>
                        </Select>
                      </Stack>
                      <Stack sx={{ width: '43%' }}>
                        <Select fullWidth size='small' defaultValue={20} disabled={radioValue !== 'opt2'}>
                          <MenuItem value={10}>Sunday</MenuItem>
                          <MenuItem value={20}>Monday</MenuItem>
                          <MenuItem value={30}>Tuesday</MenuItem>
                          <MenuItem value={40}>Wednesday</MenuItem>
                          <MenuItem value={50}>Thursday</MenuItem>
                          <MenuItem value={60}>Friday</MenuItem>
                          <MenuItem value={70}>Saturday</MenuItem>
                        </Select>
                      </Stack>
                    </Stack>
                  </RadioGroup>
                </TableCell>
              </TableRow>
            ) : (
              <></>
            )}
            <TableRow>
              <TableCell>
                End Date <sup className='required-asterisk'>*</sup>
              </TableCell>
              <TableCell>
                <DatePicker
                  className='StyledDatePicker'
                  format='dd/MM/yyyy'
                  slotProps={{ textField: { size: 'small' } }}
                  sx={{
                    width: '100%',
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell></TableCell>
              {/* <TableCell>Occurs every day starting 30/07/2024</TableCell> */}
            </TableRow>
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions>
        <>
          <Button onClick={onClose} variant='text' sx={{ color: 'inherit' }}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onClose();
              onSave();
            }}
            variant='contained'
          >
            Save
          </Button>
        </>
      </DialogActions>
    </BootstrapDialog>
  );
};
