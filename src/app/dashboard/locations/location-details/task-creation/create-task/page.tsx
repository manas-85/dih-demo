'use client';
import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Divider,
  InputAdornment,
  Link,
  OutlinedInput,
  SvgIcon,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { Stack } from '@mui/system';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faList,
  faPen,
  faRightToBracket,
  faUpRightFromSquare,
} from '@fortawesome/pro-regular-svg-icons';
import { useRouter } from 'src/hooks/use-router';
import { paths } from 'src/paths';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import { common } from '@mui/material/colors';
import { alpha } from '@mui/system/colorManipulator';

function setFilters(arg0: (prevState: any) => any) {
  throw new Error('Function not implemented.');
}

interface Item {
  icon: IconProp;
  title: string;
  text: string;
  path: any;
}

const Page = () => {
  const queryRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [searchTerm, setSearchTerm] = useState('');

  const handleQueryChange = useCallback((event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setFilters((prevState) => ({
      ...prevState,
      query: queryRef.current?.value,
    }));
  }, []);

  // this function handle search change
  const handleSearchChange = (event: any) => {
    setSearchTerm(event.target.value);
  };

  const navigateToPath = (path: string) => {
    router.push(path);
  };

  const maintenance: Item[] = [
    {
      icon: faPen,
      title: 'Website Maintenance',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance & Changes from clients',
    },
    {
      icon: faList,
      title: 'Site Access - operation',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Project Details',
    },
    {
      icon: faRightToBracket,
      title: 'Re: Scaling Project',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Others Text',
    },
    {
      icon: faUpRightFromSquare,
      title: 'Payment Integration',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance Text',
    },
    {
      icon: faPen,
      title: 'Website Maintenance',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance & Changes from clients',
    },
    {
      icon: faList,
      title: 'Site Access - operation',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Project Details',
    },
    {
      icon: faRightToBracket,
      title: 'Re: Scaling Project',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Others Text',
    },
    {
      icon: faUpRightFromSquare,
      title: 'Payment Integration',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance Text',
    },
  ];
  const support: Item[] = [
    {
      icon: faPen,
      title: 'Website Support',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Support & Changes from clients',
    },
    {
      icon: faList,
      title: 'Site Access - operation',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Project Details',
    },
    {
      icon: faRightToBracket,
      title: 'Re: Scaling Project',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Others Text',
    },
    {
      icon: faUpRightFromSquare,
      title: 'Payment Integration',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Support Text',
    },
    {
      icon: faPen,
      title: 'Website Support',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Support & Changes from clients',
    },
    {
      icon: faList,
      title: 'Site Access - operation',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Project Details',
    },
    {
      icon: faRightToBracket,
      title: 'Re: Scaling Project',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Others Text',
    },
    {
      icon: faUpRightFromSquare,
      title: 'Payment Integration',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Support Text',
    },
  ];
  const others: Item[] = [
    {
      icon: faPen,
      title: 'Website Maintenance',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance & Changes from clients',
    },
    {
      icon: faList,
      title: 'Site Access - operation',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Project Details',
    },
    {
      icon: faRightToBracket,
      title: 'Re: Scaling Project',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Others Text',
    },
    {
      icon: faUpRightFromSquare,
      title: 'Payment Integration',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance Text',
    },
    {
      icon: faPen,
      title: 'Website Maintenance',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance & Changes from clients',
    },
    {
      icon: faList,
      title: 'Site Access - operation',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Project Details',
    },
    {
      icon: faRightToBracket,
      title: 'Re: Scaling Project',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Others Text',
    },
    {
      icon: faUpRightFromSquare,
      title: 'Payment Integration',
      path: paths.dashboard.locations.tasks.taskForm.index,
      text: 'Maintenance Text',
    },
  ];

  // filter maintenanceFilteredItems based on searchTerm
  const maintenanceFilteredItems = maintenance.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // filter supportFilteredItems based on searchTerm
  const supportFilteredItems = support.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // filter othersFilteredItems based on searchTerm
  const othersFilteredItems = others.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.summary.index}
                    variant="h2"
                  >
                    FL04A
                  </Link>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.tasks.index}
                    variant="h2"
                  >
                    Task
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create New Task
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Grid
        container
        mt={3}
      >
        <Grid
          xl={11}
          lg={12}
          xs={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <CardContent
              sx={{
                '&.MuiCardContent-root': {
                  padding: '16px',
                },
              }}
            >
              <OutlinedInput
                defaultValue=""
                sx={{
                  width: { xs: '100%', lg: '300px' },
                  borderRadius: '14px',
                  '&:hover': {
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'neutral.900' : alpha(common.white, 0.5),
                  },
                }}
                inputProps={{
                  ref: queryRef,
                  sx: {
                    py: '12px',
                  },
                }}
                placeholder="Search Task Template"
                startAdornment={
                  <InputAdornment position="start">
                    <SvgIcon>
                      <SearchMdIcon />
                    </SvgIcon>
                  </InputAdornment>
                }
                onChange={handleSearchChange}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Grid
        container
        mt={2}
      >
        <Grid
          xl={11}
          lg={12}
          xs={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <CardContent
              sx={{
                '&.MuiCardContent-root': {
                  py: 3,
                },
              }}
            >
              <Stack>
                <Grid
                  container
                  spacing={3}
                >
                  <Grid
                    lg={4}
                    xs={12}
                  >
                    <Box
                      display="flex"
                      component="form"
                      onSubmit={handleQueryChange}
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                        border: `1px solid`,
                        borderColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.100',
                        borderRadius: '20px',
                        height: 'auto',
                        paddingBottom: '8px',
                      }}
                    >
                      <Stack
                        flexGrow={1}
                        px={{ xs: 0, lg: 1 }}
                        pt={{ xs: 2, lg: 4 }}
                      >
                        <Typography
                          variant="h5"
                          pl={2}
                        >
                          Maintenance
                        </Typography>
                        <Stack mt={2}>
                          {maintenanceFilteredItems.map((item) => (
                            <>
                              <Stack
                                px={2}
                                py={1}
                                direction="row"
                                spacing={1.5}
                                display="flex"
                                alignItems="center"
                                sx={{
                                  '&:hover': {
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === 'dark' ? 'neutral.900' : 'neutral.200',
                                    cursor: 'pointer',
                                    borderRadius: '8px',
                                  },
                                  transition: 'background-color 0.4s',
                                  borderBottom: '1px solid',
                                  borderBottomColor: (theme) =>
                                    theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.200',
                                }}
                                onClick={() => navigateToPath(item.path)}
                              >
                                <Avatar>
                                  <SvgIcon
                                    sx={{ height: '18px', width: '18px' }}
                                    color="inherit"
                                  >
                                    <FontAwesomeIcon
                                      fontSize="8px"
                                      icon={item.icon}
                                    />
                                  </SvgIcon>
                                </Avatar>
                                <Stack>
                                  <Typography sx={{ fontWeight: 600, fontSize: '14px' }}>
                                    {item.title}
                                  </Typography>
                                  <Typography variant="caption">{item.text}</Typography>
                                </Stack>
                              </Stack>
                            </>
                          ))}
                          <Button
                            variant="text"
                            sx={{ color: 'inherit', margin: '8px auto' }}
                          >
                            {' '}
                            See All
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>
                  </Grid>
                  <Grid
                    lg={4}
                    xs={12}
                  >
                    <Box
                      display="flex"
                      component="form"
                      onSubmit={handleQueryChange}
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                        border: `1px solid`,
                        borderColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.100',
                        borderRadius: '20px',
                        height: 'auto',
                        paddingBottom: '8px',
                      }}
                    >
                      <Stack
                        flexGrow={1}
                        px={{ xs: 0, lg: 1 }}
                        pt={{ xs: 2, lg: 4 }}
                      >
                        <Typography
                          variant="h5"
                          pl={2}
                        >
                          Support
                        </Typography>
                        <Stack mt={2}>
                          {supportFilteredItems.map((item) => (
                            <>
                              <Stack
                                px={2}
                                py={1}
                                direction="row"
                                spacing={1.5}
                                display="flex"
                                alignItems="center"
                                sx={{
                                  '&:hover': {
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === 'dark' ? 'neutral.900' : 'neutral.200',
                                    cursor: 'pointer',
                                    borderRadius: '8px',
                                  },
                                  transition: 'background-color 0.4s',
                                  borderBottom: '1px solid',
                                  borderBottomColor: (theme) =>
                                    theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.200',
                                }}
                                onClick={() => navigateToPath(item.path)}
                              >
                                <Avatar>
                                  <SvgIcon
                                    sx={{ height: '18px', width: '18px' }}
                                    color="inherit"
                                  >
                                    <FontAwesomeIcon
                                      fontSize="8px"
                                      icon={item.icon}
                                    />
                                  </SvgIcon>
                                </Avatar>
                                <Stack>
                                  <Typography
                                    sx={{ fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                                    onClick={item.path}
                                  >
                                    {item.title}
                                  </Typography>
                                  <Typography variant="caption">{item.text}</Typography>
                                </Stack>
                              </Stack>
                            </>
                          ))}
                          <Button
                            variant="text"
                            sx={{ color: 'inherit', margin: '8px auto' }}
                          >
                            {' '}
                            See All
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>
                  </Grid>
                  <Grid
                    lg={4}
                    xs={12}
                  >
                    <Box
                      display="flex"
                      component="form"
                      onSubmit={handleQueryChange}
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                        border: `1px solid`,
                        borderColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.100',
                        borderRadius: '20px',
                        height: 'auto',
                        paddingBottom: '8px',
                      }}
                    >
                      <Stack
                        flexGrow={1}
                        px={{ xs: 0, lg: 1 }}
                        pt={{ xs: 2, lg: 4 }}
                      >
                        <Typography
                          variant="h5"
                          pl={2}
                        >
                          Others
                        </Typography>
                        <Stack mt={2}>
                          {othersFilteredItems.map((item) => (
                            <>
                              <Stack
                                px={2}
                                py={1}
                                direction="row"
                                spacing={1.5}
                                display="flex"
                                alignItems="center"
                                sx={{
                                  '&:hover': {
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === 'dark' ? 'neutral.900' : 'neutral.200',
                                    cursor: 'pointer',
                                    borderRadius: '8px',
                                  },
                                  transition: 'background-color 0.4s',
                                  borderBottom: '1px solid',
                                  borderBottomColor: (theme) =>
                                    theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.200',
                                }}
                                onClick={() => navigateToPath(item.path)}
                              >
                                <Avatar>
                                  <SvgIcon
                                    sx={{ height: '18px', width: '18px' }}
                                    color="inherit"
                                  >
                                    <FontAwesomeIcon
                                      fontSize="8px"
                                      icon={item.icon}
                                    />
                                  </SvgIcon>
                                </Avatar>
                                <Stack>
                                  <Typography
                                    sx={{ fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                                    onClick={item.path}
                                  >
                                    {item.title}
                                  </Typography>
                                  <Typography variant="caption">{item.text}</Typography>
                                </Stack>
                              </Stack>
                            </>
                          ))}
                          <Button
                            variant="text"
                            sx={{ color: 'inherit', margin: '8px auto' }}
                          >
                            {' '}
                            See All
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>
                  </Grid>
                </Grid>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
};

export default Page;
