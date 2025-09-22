'use client';
import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useRouter } from 'src/lib/hooks/use-router';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { UiContextType } from 'src/providers/ui';
import { alpha } from '@mui/system/colorManipulator';

const notificationOptions = [
  {
    id: 0,
    name: 'Enable',
  },
  {
    id: 1,
    name: 'Disable',
  },
];

const dateFormat = [
  {
    id: 0,
    name: 'MDY (Month, day, year)',
  },
  {
    id: 1,
    name: 'DMY (Day, month, year)',
  },
  {
    id: 2,
    name: 'YMD (Year, Month, Day)',
  },
  {
    id: 3,
    name: 'JUL (YYYY - DDD)',
  },
  {
    id: 4,
    name: 'ISO (YYYY-MM-DD)',
  },
  {
    id: 5,
    name: 'USA (MM/DD/YYYY)',
  },
  {
    id: 6,
    name: 'EUR (DD.MM.YYYY)',
  },
  {
    id: 7,
    name: 'JIS (YYYY-MM-DD)',
  },
];

const fontSize = [
  {
    id: 0,
    name: 'Small',
  },
  {
    id: 1,
    name: 'Medium',
  },
  {
    id: 2,
    name: 'Large',
  },
];

const timeFormat = [
  {
    id: 0,
    name: 'HMS (HH:MM:SS)',
    helpingText: 'Time is based on a 24 hour system. Example: 20:22:54',
  },
  {
    id: 1,
    name: 'ISO (HH:MM:SS)',
    helpingText: 'Time is based on a 24 hour system. Example: 17:18:44',
  },
  {
    id: 2,
    name: 'USA (HH:MM:SS AM or HH:MM:SS PM)',
    helpingText: 'Time is based on a 12 hour system. AM or PM is given. Example: 02:18:23 PM',
  },
  {
    id: 3,
    name: 'USA (HH:MM AM or HH:MM PM)',
    helpingText:
      'Time is based on a 12 hour system. Seconds are not given. AM or PM is given. Example: 02:18 PM',
  },
  {
    id: 4,
    name: 'EUR (HH:MM:SS)',
    helpingText: 'Time is based on a 24 hour system. Seconds are not given. Example: 14:18',
  },
  {
    id: 5,
    name: 'JIS (HH:MM:SS)',
    helpingText: 'Time is based on a 24 hour system. Example: 14:18:55',
  },
  {
    id: 6,
    name: 'HH:MM',
    helpingText: 'Time is based on a 24 hour system. Seconds are not given. Example: 14:18',
  },
];

const gridDensity = [
  {
    id: 0,
    name: 'Compact',
  },
  {
    id: 1,
    name: 'Standard',
  },
  {
    id: 2,
    name: 'Comfortable',
  },
];

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar, toggleNotification } = useUI();
  const router = useRouter();
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1400));

  const [selectedNotificationOption, setSelectedNotificationOption] = useState<string>(
    localStorage.getItem('enableNotification') === null || true ? 'Enable' : 'Disable'
  );
  const [selectedDateFormat, setSelectedDateFormat] = useState<string>('USA (MM/DD/YYYY)');
  const [selectedTimeFormat, setSelectedTimeFormat] = useState<string>('HH:MM XM');
  const [selectedFontSize, setSelectedFontSize] = useState<string>('Medium');
  const [selectedGridDensity, setSelectedGridDensity] = useState<string>('Standard');

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={'User Preferences'}
          showProjectInfo={false}
          subTitle="Provide the details below to create a new location within the system"
        />
      );
    }
  }, [isMounted, setComponent]);

  const handleSave = () => {
    if (selectedDateFormat) {
      localStorage.setItem('dateFormat', selectedDateFormat);
    }
    if (selectedTimeFormat) {
      localStorage.setItem('timeFormat', selectedTimeFormat);
    }
    if (selectedFontSize) {
      localStorage.setItem('fontSize', selectedFontSize);
    }
    if (selectedGridDensity) {
      localStorage.setItem('gridDensity', selectedGridDensity);
    }
    showSnackbar('success', 'Settings saved successfully');
  };

  const handleBrowserNotification = (event: React.SyntheticEvent, newValue: string | null) => {
    if (newValue != null) {
      setSelectedNotificationOption(newValue);
    }
    if (selectedNotificationOption === 'Enable') {
      toggleNotification(true);
    }
    if (selectedNotificationOption === 'Disable') {
      toggleNotification(false);
    }
  };
  const handleDateFormatChange = (event: React.SyntheticEvent, newValue: string | null) => {
    if (newValue != null) {
      setSelectedDateFormat(newValue);
    }
  };
  const handleTimeFormatChange = (event: React.SyntheticEvent, newValue: string | null) => {
    if (newValue != null) {
      setSelectedTimeFormat(newValue);
    }
  };
  const handleFontSizeChange = (event: React.SyntheticEvent, newValue: string | null) => {
    if (newValue != null) {
      setSelectedFontSize(newValue);
    }
  };
  const handleGridDensityChange = (event: React.SyntheticEvent, newValue: string | null) => {
    if (newValue != null) {
      setSelectedGridDensity(newValue);
    }
  };
  useEffect(() => {
    const storedDateFormat = localStorage.getItem('dateFormat');
    const storedTimeFormat = localStorage.getItem('timeFormat');
    if (storedDateFormat) {
      setSelectedDateFormat(storedDateFormat);
    }
    if (storedTimeFormat) {
      setSelectedTimeFormat(storedTimeFormat);
    }
  }, []);
  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          top: '72px',
          zIndex: (theme) => theme.zIndex.appBar,
        })}
      />
      <Grid
        container
        mt={3}
      >
        <Grid
          xl={11}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
              <Grid
                container
                spacing={2}
              >
                <Grid
                  xs={12}
                  md={4}
                >
                  {' '}
                  <Stack gap={1}>
                    <Typography variant="h6">Account Settings</Typography>
                    <Typography variant="body2">
                      Customize settings to elevate the user experience
                    </Typography>
                  </Stack>
                </Grid>
                <Grid
                  margin="0 auto"
                  xs={12}
                  md={6}
                >
                  <Box>
                    <Stack spacing={2}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={2}
                      >
                        <Typography variant="subtitle1">Browser Notifications</Typography>
                        <Autocomplete
                          id="browser-notification"
                          sx={{ width: '50%' }}
                          options={notificationOptions?.map((type) => type.name)}
                          value={selectedNotificationOption}
                          onChange={handleBrowserNotification}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              label="Notification"
                              helperText=""
                            />
                          )}
                        />
                      </Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={2}
                      >
                        <Typography variant="subtitle1">Date Format</Typography>
                        <Autocomplete
                          id="date-format"
                          sx={{ width: '50%' }}
                          options={dateFormat?.map((type) => type.name)}
                          value={selectedDateFormat}
                          onChange={handleDateFormatChange}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              label="Date Format"
                              helperText=""
                            />
                          )}
                        />
                      </Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={2}
                      >
                        <Typography variant="subtitle1">Time Format</Typography>
                        <Autocomplete
                          id="date"
                          sx={{ width: '50%' }}
                          options={timeFormat.map((type) => type.name).concat(selectedTimeFormat)}
                          value={selectedTimeFormat}
                          onChange={handleTimeFormatChange}
                          filterSelectedOptions
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              name="time"
                              label="Format"
                              helperText=""
                            />
                          )}
                        />
                      </Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={2}
                      >
                        <Typography variant="subtitle1">Font Size</Typography>
                        <Autocomplete
                          id="date"
                          sx={{ width: '50%' }}
                          options={fontSize.map((type) => type.name).concat(selectedFontSize)}
                          value={selectedFontSize}
                          onChange={handleFontSizeChange}
                          filterSelectedOptions
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              name="fontSize"
                              label="Size"
                              helperText=""
                            />
                          )}
                        />
                      </Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={2}
                      >
                        <Typography variant="subtitle1">Data-Grid Density</Typography>
                        <Autocomplete
                          id="date"
                          sx={{ width: '50%' }}
                          options={gridDensity.map((type) => type.name).concat(selectedGridDensity)}
                          value={selectedGridDensity}
                          onChange={handleGridDensityChange}
                          filterSelectedOptions
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              name="dataGridDensity"
                              label="Density"
                              helperText=""
                            />
                          )}
                        />
                      </Stack>
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Grid
        container
        px={1}
        pt={1.5}
        pb={1}
        xl={12}
        lg={12}
        sx={{
          margin: '2px auto',
          position: 'sticky',
          bottom: 0,
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
          zIndex: 1,
          marginBottom: '-24px',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Stack
          mb={1}
          display="flex"
          direction="row"
          width={laptopSize ? '100%' : '91%'}
          spacing={2}
          justifyContent="flex-end"
          alignItems="center"
        >
          <Button
            variant="text"
            color="inherit"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            onClick={handleSave}
          >
            Save
          </Button>
        </Stack>
      </Grid>
    </>
  );
};

export default Page;
