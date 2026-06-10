'use client';

import React, { useCallback, useEffect, useState, useRef, RefObject, FC } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'src/lib/hooks/use-router';
import { Scrollbar } from 'src/components/scrollbar';
// import { ticketRows, defaultTicketRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import { ticketRows, defaultTicketRows } from '../../dashboard/tickets/table-data/ticket-table';

import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import {
  Button,
  Stack,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Autocomplete,
  TextField,
  Link,
  AvatarGroup,
  Tooltip,
  Avatar,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  DialogTitle,
  IconButton,
  DialogContent,
  MenuItem,
  DialogActions,
  styled,
  Dialog,
  InputAdornment,
} from '@mui/material';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faTimes } from '@fortawesome/pro-light-svg-icons';
import { faLockKeyhole } from '@fortawesome/pro-solid-svg-icons';

interface TicketsEditProps {
  title: string;
  subTiile?: string;
  openDrawer: boolean;
  closeDrawer: () => void;
  drawerWidth?: number;
}

const TicketType = [
  {
    id: 0,
    name: 'Maintenance',
  },
  {
    id: 1,
    name: 'Deployment',
  },
  {
    id: 2,
    name: 'Operations',
  },
  {
    id: 3,
    name: 'Inspection',
  },
  {
    id: 4,
    name: 'Assets',
  },
];

const projectsList = [
  { label: '5G RAN Deployment' },
  { label: 'Capacity Enhancement' },
  { label: 'Asset Audit' },
  { label: 'Fiber Deployment' },
  { label: 'EV Charger Deployment' },
  { label: 'Power System Upgrade' },
  { label: 'Antenna Installation' },
];

const locations = [
  { label: 'FL04A' },
  { label: 'CAN182' },
  { label: 'APP183' },
  { label: 'EDM188' },
  { label: 'GUR199' },
  { label: 'ARD189' },
  { label: 'ISS143' },
  { label: 'PHO150' },
  { label: 'BEA168' },
];

interface User {
  id: number;
  name: string;
}

const defaultAssignees: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Mark Cooper' },
];

const users: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Mark Cooper' },
  { id: 3, name: 'Simon Moore' },
  { id: 4, name: 'Eva Wilson' },
  { id: 5, name: 'Zoe Jackson' },
  { id: 6, name: 'Grace Russell' },
  { id: 7, name: 'Jamie Anderson' },
  { id: 8, name: 'Max Harris' },
  { id: 9, name: 'Sophia Bailey' },
  { id: 10, name: 'Olivia Thomas' },
  { id: 11, name: 'James Brooks' },
];

export const TicketsEdit: FC<TicketsEditProps> = ({
  title = '',
  subTiile = '',
  openDrawer = false,
  closeDrawer,
  drawerWidth = 1000,
}) => {
  const { showSnackbar } = useUI();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  //   -------------------------------------------------- State Management ---------------------------------------------

  const [openLocationsDrawer, setOpenLocationsDrawer] = React.useState(false);
  const [selectedTicketType, setSelectedTicketType] = useState<string[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('5G RAN Deployment');
  const [selectedLocation, setSelectedLocation] = useState<string>('FL04A');
  const [locationInputValue, setLocationInputValue] = useState('');
  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [priority, setPriority] = useState('High');
  const [plannedDate, setPlannedDate] = useState<Dayjs | null>(dayjs('2024-09-16'));
  const [openBootstrapDialog, setOpenBootstrapDialog] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [assigneeCount, setAssigneeCount] = useState<User[]>(() => {
    return users.filter((user) => [1, 2].includes(user.id));
  });
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [recurrenceInputValue, setRecurrenceInputValue] = useState('None');
  const [recurrenceList, setRecurrenceList] = useState([
    'None',
    'Daily',
    'Weekly',
    'Monthly',
    'Custom',
  ]);
  const [weekToggled, setWeekToggled] = useState('10');
  const [showDays, setShowDays] = useState(false);

  //   ------------------------------------------------------ Functions ------------------------------------------------

  const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
      padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
      padding: theme.spacing(1),
    },
  }));

  const locationDrawerOpen = () => {
    setOpenLocationsDrawer(true);
  };

  const handleAssigneeChange = (event: React.SyntheticEvent, newValue: User[]) => {
    setAssigneeCount(newValue);
  };

  const handlePriority = (event: React.MouseEvent<HTMLElement>, newPriority: string) => {
    setPriority(newPriority);
  };

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const bootstrapDialogOpen = () => {
    setOpenBootstrapDialog(true);
  };

  const bootstrapDialogClose = () => {
    setOpenBootstrapDialog(false);
  };

  const checkRecurrenceData = () => {
    setRecurrenceInputValue('Daily from 16/09/2024 to 10/10/2024, 2 occurrences');
  };

  const handleWeekChange = (event: SelectChangeEvent) => {
    setWeekToggled(event.target.value as string);
    if (event.target.value == '20') {
      setShowDays(true);
    } else {
      setShowDays(false);
    }
  };

  const generateAvatarInitials = (name: any): string => {
    if (Array.isArray(name)) {
      // Handle array of names
      return name
        .map((item: any) => {
          if (Array.isArray(item)) {
            // Handle nested arrays
            return generateAvatarInitials(item); // Recursively call generateAvatarInitials
          } else if (typeof item === 'string') {
            const nameParts = item.split(' ');
            return nameParts
              .map((part: any) => (part.trim() ? part[0].toUpperCase() : ''))
              .join('');
          }
          return '';
        })
        .join('');
    } else if (typeof name === 'string') {
      // Handle single string name
      const nameParts = name.split(' ');
      return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
  };

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography variant="body2">{option.name}</Typography>
      </Stack>
    </li>
  );

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const initialColors = defaultTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (locationInputValue != '') {
      setSingleLocationSelected(true);
    } else {
      setSingleLocationSelected(false);
    }
  }, [locationInputValue]);

  return (
    <>
      <CustomDrawer
        isOpen={openDrawer}
        onClose={closeDrawer}
        title={title}
        subTitle={subTiile}
        drawerWidth={drawerWidth}
        actionButton={
          <>
            <Button
              onClick={closeDrawer}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                closeDrawer();
                showSnackbar('success', 'The ticket has been updated.');
              }}
              color="primary"
              variant="contained"
            >
              Update
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Stack>
              <Table
                className="editable-tasks-drawer noRowBorders standardPadding"
                sx={{
                  minWidth: { xs: 'auto', sm: 700 },
                  '& .MuiTableCell-body:first-child': {
                    width: { xs: 'auto', sm: '226px' },
                    color: 'text.secondary',
                  },
                }}
              >
                <TableRow>
                  <TableCell>
                    Type <sup className="required-asterisk">*</sup>
                  </TableCell>
                  <TableCell>
                    <TextField
                      disabled
                      fullWidth
                      value="Maintenance"
                      placeholder="Select Type"
                      required
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <FontAwesomeIcon icon={faLockKeyhole} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .Mui-disabled': {
                          color: 'text.primary',
                          WebkitTextFillColor: 'inherit !important',
                          '& .MuiInputAdornment-root': {
                            /* color: 'text.disabled', */
                          },
                        },
                        '& .MuiFilledInput-input': {
                          padding: '16px !important',
                        },
                      }}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    Form <sup className="required-asterisk">*</sup>
                  </TableCell>
                  <TableCell>
                    <TextField
                      disabled
                      fullWidth
                      value="Preventive Maintenance"
                      placeholder="Select Type"
                      required
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <FontAwesomeIcon icon={faLockKeyhole} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .Mui-disabled': {
                          color: 'text.primary',
                          WebkitTextFillColor: 'inherit !important',
                          '& .MuiInputAdornment-root': {
                            /* color: 'text.disabled', */
                          },
                        },
                        '& .MuiFilledInput-input': {
                          padding: '16px !important',
                        },
                      }}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Project</TableCell>
                  <TableCell>
                    <Autocomplete
                      className="no-label-autocomplete-field"
                      options={projectsList}
                      getOptionLabel={(option) => option.label}
                      value={projectsList.find((p) => p.label === selectedProject)}
                      onChange={(_, newValue) => {
                        setSelectedProject(newValue?.label ?? '');
                      }}
                      sx={{
                        '& .MuiFilledInput-root': {
                          pt: 1,
                          pb: 0,
                        },
                        '& .MuiInputBase-input': { marginTop: '8px' },
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Select Project"
                        />
                      )}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    Location(s) <sup className="required-asterisk">*</sup>
                  </TableCell>
                  <TableCell>
                    <Stack
                      flexDirection="row"
                      gap={2}
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Stack
                        sx={{
                          width: '100%',
                        }}
                      >
                        <Autocomplete
                          className="no-label-autocomplete-field"
                          value={locations.find((l) => l.label === selectedLocation)}
                          options={locations}
                          onChange={(_, newValue) => {
                            setSelectedLocation(newValue?.label ?? '');
                          }}
                          onInputChange={(event, newInputValue) => {
                            setLocationInputValue(newInputValue);
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              placeholder="Select Single Location"
                              required
                            />
                          )}
                        />
                      </Stack>
                      {/* <Stack
                        sx={{
                          width: '300px',
                        }}
                      >
                        <Link
                          color="primary"
                          sx={{ cursor: 'pointer' }}
                          onClick={locationDrawerOpen}
                        >
                          Select Multiple Locations
                        </Link>
                      </Stack> */}
                    </Stack>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    Assignee(s) <sup className="required-asterisk">*</sup>
                  </TableCell>
                  <TableCell>
                    <Stack
                      direction="row"
                      gap={2}
                      className="autocompleteStack"
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={1}
                        sx={{ width: '100%' }}
                      >
                        <Autocomplete
                          className="selectAssigneeAutocomplete"
                          multiple
                          fullWidth
                          options={users}
                          sx={{ width: '100%' }}
                          getOptionLabel={(option: User) => option.name}
                          value={assigneeCount}
                          onChange={handleAssigneeChange}
                          // defaultValue={[users[1], users[2]]}
                          // isOptionEqualToValue={(option, value) => option.id === value.id}
                          renderOption={renderOption}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              placeholder={assigneeCount.length === 0 ? 'Select Assignee' : ''}
                            />
                          )}
                          renderTags={(value, getTagProps) => (
                            <div
                              style={{ display: 'flex', alignItems: 'center' }}
                              className="avatarContainer"
                            >
                              {assigneeCount.length > 3 ? (
                                <AvatarGroup max={6}>
                                  {value.map((user, index) => (
                                    <Tooltip
                                      title={user.name}
                                      key={index}
                                    >
                                      <Avatar
                                        key={index}
                                        sx={{
                                          width: 24,
                                          height: 24,
                                          marginRight: '0 !important',
                                          backgroundColor:
                                            avatarBackgroundColors.find(
                                              (color) => color.id === user.id
                                            )?.color || '#FFFFFF',
                                        }}
                                      >
                                        {generateAvatarInitials(user.name)}
                                      </Avatar>
                                    </Tooltip>
                                  ))}
                                </AvatarGroup>
                              ) : (
                                value.map((user, index) => (
                                  <>
                                    <Stack
                                      mr={2}
                                      flexDirection={'row'}
                                      alignItems={'center'}
                                    >
                                      <Avatar
                                        key={index}
                                        sx={{
                                          width: 24,
                                          height: 24,
                                          marginRight: '6px !important',
                                          backgroundColor:
                                            avatarBackgroundColors.find(
                                              (color) => color.id === user.id
                                            )?.color || '#FFFFFF',
                                        }}
                                      >
                                        {generateAvatarInitials(user.name)}
                                      </Avatar>
                                      {user.name}
                                    </Stack>
                                  </>
                                ))
                              )}
                            </div>
                          )}
                        />
                      </Stack>
                    </Stack>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Planned Date</TableCell>
                  <TableCell>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        className="no-label-date-field"
                        sx={{ width: '100%' }}
                        value={plannedDate}
                        onChange={(newValue: Dayjs | null) => {
                          if (newValue !== null) {
                            setPlannedDate(newValue);
                          } else {
                            setPlannedDate(dayjs());
                          }
                        }}
                        slotProps={{ textField: { placeholder: 'Set Planned Date' } }}
                      />
                    </LocalizationProvider>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    Priority <sup className="required-asterisk">*</sup>
                  </TableCell>
                  <TableCell>
                    <ToggleButtonGroup
                      value={priority}
                      exclusive
                      onChange={handlePriority}
                      aria-label="Platform"
                      sx={{ height: '42px' }}
                    >
                      <ToggleButton
                        color="error"
                        sx={{ textTransform: 'none' }}
                        value="Critical"
                      >
                        Critical
                      </ToggleButton>
                      <ToggleButton
                        color="warning"
                        sx={{ textTransform: 'none' }}
                        value="High"
                      >
                        High
                      </ToggleButton>
                      <ToggleButton
                        color="primary"
                        sx={{ textTransform: 'none' }}
                        value="Medium"
                      >
                        Medium
                      </ToggleButton>
                      <ToggleButton
                        color="info"
                        sx={{ textTransform: 'none' }}
                        value="Low"
                      >
                        Low
                      </ToggleButton>
                    </ToggleButtonGroup>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell
                    sx={{ verticalAlign: 'top !important', paddingTop: '53px !important' }}
                  >
                    Attachments
                  </TableCell>
                  <TableCell>
                    <FileDropzone
                      accept={{ 'image/*, document/*': [] }}
                      caption="Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB"
                      files={files}
                      onDrop={handleFilesDrop}
                      onRemove={handleFileRemove}
                      onRemoveAll={handleFilesRemoveAll}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Description</TableCell>
                  <TableCell>
                    <TextField
                      fullWidth
                      value={'Performing scheduled maintenance to prevent future issues'}
                      placeholder="Add details"
                      className="no-label-textarea-field"
                      multiline={true}
                      rows={3}
                      sx={{
                        flexGrow: 1,
                        '&.MuiTextField-root .MuiInputBase-root:hover': {
                          borderColor: 'neutral.200',
                        },
                        '& .MuiFormLabel-asterisk': {
                          color: 'error.main',
                        },
                        '& .MuiInputBase-root': {
                          overflow: 'hidden',
                        },
                      }}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Recurrence</TableCell>
                  <TableCell>
                    <Autocomplete
                      className="no-label-autocomplete-field"
                      value={recurrenceInputValue}
                      options={recurrenceList}
                      onInputChange={(event, newInputValue) => {
                        setRecurrenceInputValue(newInputValue);
                        if (newInputValue === 'Custom') {
                          bootstrapDialogOpen();
                        }
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Set Recurrence"
                        />
                      )}
                    />
                  </TableCell>
                </TableRow>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
      <BootstrapDialog
        onClose={bootstrapDialogClose}
        aria-labelledby="customized-dialog-title"
        open={openBootstrapDialog}
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
          },
        }}
      >
        <DialogTitle
          sx={{ m: 0, p: 2 }}
          id="customized-dialog-title"
        >
          Set Recurrence
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={bootstrapDialogClose}
          sx={{
            position: 'absolute',
            right: 9,
            top: 9,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <FontAwesomeIcon
            icon={faTimes}
            fontSize={'18px'}
          />
        </IconButton>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Stack spacing={1}>
              <Typography variant="body2">
                Start Date
                <Stack
                  color={'error.main'}
                  display={'inline-flex'}
                >
                  *
                </Stack>
              </Typography>
              <DatePicker
                format="dd/MM/yyyy"
                sx={{
                  '& .MuiInputBase-input': {
                    paddingTop: '17px',
                    paddingBottom: '18px',
                  },
                }}
              />
            </Stack>
            <Stack spacing={1}>
              <Typography variant="body2">Repeat Every</Typography>
              <Stack
                gap={2}
                flexDirection={'row'}
              >
                <TextField
                  hiddenLabel
                  value={'1'}
                  sx={{ width: '20%' }}
                />
                <Select
                  sx={{ width: '80%' }}
                  value={weekToggled}
                  onChange={handleWeekChange}
                >
                  <MenuItem value={10}>Day</MenuItem>
                  <MenuItem value={20}>Week</MenuItem>
                </Select>
              </Stack>
              {showDays && (
                <Stack
                  className="weekDays-selector"
                  gap={2}
                  flexDirection={'row'}
                >
                  <input
                    type="checkbox"
                    id="weekday-mon"
                    className="weekday"
                  />
                  <label htmlFor="weekday-mon">M</label>
                  <input
                    type="checkbox"
                    id="weekday-tue"
                    className="weekday"
                  />
                  <label htmlFor="weekday-tue">T</label>
                  <input
                    type="checkbox"
                    id="weekday-wed"
                    className="weekday"
                  />
                  <label htmlFor="weekday-wed">W</label>
                  <input
                    type="checkbox"
                    id="weekday-thu"
                    className="weekday"
                  />
                  <label htmlFor="weekday-thu">T</label>
                  <input
                    type="checkbox"
                    id="weekday-fri"
                    className="weekday"
                  />
                  <label htmlFor="weekday-fri">F</label>
                  <input
                    type="checkbox"
                    id="weekday-sat"
                    className="weekday"
                  />
                  <label htmlFor="weekday-sat">S</label>
                  <input
                    type="checkbox"
                    id="weekday-sun"
                    className="weekday"
                  />
                  <label htmlFor="weekday-sun">S</label>
                </Stack>
              )}
            </Stack>
            <Stack spacing={1}>
              <Typography variant="body2">
                End Date
                <Stack
                  color={'error.main'}
                  display={'inline-flex'}
                >
                  *
                </Stack>
              </Typography>
              <DatePicker
                format="dd/MM/yyyy"
                sx={{
                  '& .MuiInputBase-input': {
                    paddingTop: '17px',
                    paddingBottom: '18px',
                  },
                }}
              />
            </Stack>
            <Stack>
              <Typography variant="body2">Occurs every day starting 30/07/2024</Typography>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <>
            <Button
              onClick={bootstrapDialogClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                bootstrapDialogClose();
                checkRecurrenceData();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        </DialogActions>
      </BootstrapDialog>
    </>
  );
};
