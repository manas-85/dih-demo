'use client';

import {
  Box,
  Button,
  Card,
  Stack,
  Typography,
  Link,
  Breadcrumbs,
  CardContent,
} from '@mui/material';
import React, { useEffect } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faPersonWalkingLuggage,
  faFileChartPie,
  faFileChartColumn,
  faPersonWalkingArrowRight,
  faCardsBlank,
  faCreditCardFront,
  faSheetPlastic,
  faHandsHoldingCircle,
} from '@fortawesome/pro-light-svg-icons';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import { paths } from 'src/paths';
import Grid from '@mui/material/Unstable_Grid2';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'src/hooks/use-router';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import TemplateContentArea from 'src/custom-components/template-content-area/template-content-area';
import { alpha } from '@mui/system/colorManipulator';

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const { setComponent } = useUI<UiContextType>();
  const [activeTab, setActiveTab] = React.useState(1);
  const theme = useTheme();
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  function TemplateButtonClick() {
    // alert('The function has been called!');
    router.push(paths.dashboard.myprojects.createProject.createForm);
  }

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
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Project
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={true}
          subTitle="Enter the necessary information to set up a new project. Complete all mandatory fields before proceeding"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          paddingTop: '8px',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          top: '80px',
          zIndex: (theme) => theme.zIndex.appBar,
        })}
      ></Box>
      <Grid
        container
        mt={2}
      >
        <Grid
          lg={4}
          md={4}
          xs={12}
        >
          <Card sx={{ position: 'sticky', top: '105px' }}>
            <CardContent
              sx={{
                padding: 2,
                pb: '16px !important',
                height: macSize ? 'calc(100vh - 140px)' : 'calc(100vh - 122px)',
              }}
            >
              <Typography
                variant="h6"
                mb={4}
              >
                Select template to create project
              </Typography>
              <Typography variant="subtitle1">Start from scratch</Typography>
              <Button
                variant="outlined"
                fullWidth
                color="inherit"
                startIcon={<FontAwesomeIcon icon={faPlus} />}
                sx={{
                  borderStyle: 'dashed',
                  opacity: '0.7',
                  justifyContent: 'flex-start',
                  mt: 1,
                  mb: 4,
                }}
              >
                Create blank project
              </Button>

              <Scrollbar sx={{ maxHeight: 'calc(100% - 160px)' }}>
                <Typography
                  variant="subtitle1"
                  mb={1}
                >
                  Recommended
                </Typography>
                <Link
                  underline="none"
                  //className={activeTab === 1 ? 'active' : ''}
                  //onClick={() => setActiveTab(1)}
                  onClick={() => TemplateButtonClick()}
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: green.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faPersonWalkingLuggage}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">5G RAN Deployment</Typography>
                      <Typography variant="caption">
                        Deploy cutting-edge 5G RAN technology to enhance network performance
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
                <Link
                  underline="none"
                  className={activeTab === 2 ? 'active' : ''}
                  //onClick={() => setActiveTab(2)}
                  onClick={() => TemplateButtonClick()}
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: purple.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faFileChartPie}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">Fiber Deployment</Typography>
                      <Typography variant="caption">
                        Install fiber optic cables to enhance high-speed internet and
                        telecommunications infrastructure
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
                <Link
                  underline="none"
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: success.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faFileChartColumn}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">Power System Upgrade</Typography>
                      <Typography variant="caption">
                        Upgrade the power systems at sites to ensure reliable and efficient power
                        supply for network operations
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
                <Link
                  underline="none"
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: info.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faPersonWalkingArrowRight}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">Built to Suit Towers</Typography>
                      <Typography variant="caption">
                        Supervise custom telecom tower development and implementation
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
                <Link
                  underline="none"
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: warning.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faCardsBlank}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">IoT Rollout</Typography>
                      <Typography variant="caption">
                        Efficiently deploy IoT devices with comprehensive rollout
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
                <Typography
                  variant="subtitle1"
                  mb={1}
                  mt={4}
                >
                  Netcom Custom Templates
                </Typography>
                <Link
                  underline="none"
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: info.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faCreditCardFront}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">Antenna Installation</Typography>
                      <Typography variant="caption">
                        Adding new antennas to existing sites to improve signal strength and
                        coverage
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
                <Link
                  underline="none"
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: warning.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faSheetPlastic}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">Capacity Enhancement</Typography>
                      <Typography variant="caption">
                        Upgrade network capacity to handle increased data traffic and improve
                        overall service quality
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
                <Link
                  underline="none"
                  px={1.5}
                  py={1}
                  mb={1}
                  sx={(theme) => ({
                    display: 'flex',
                    flexGrow: 1,
                    borderRadius: 1.5,
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    '&:hover, &.active': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#2a2f4c' : 'primary.light',
                    },
                  })}
                >
                  <Stack sx={{ display: 'flex', flexDirection: 'row' }}>
                    <Stack
                      sx={{
                        display: 'inline-flex',
                        width: '48px',
                        minWidth: '48px',
                        height: '48px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 1.5,
                        backgroundColor: purple.main,
                        color: 'common.white',
                        mr: 2,
                      }}
                    >
                      <FontAwesomeIcon
                        fontSize={'18px'}
                        icon={faHandsHoldingCircle}
                      />
                    </Stack>
                    <Stack sx={{ display: 'inline-flex', color: 'text.primary' }}>
                      <Typography variant="subtitle1">Smart City Connectivity</Typography>
                      <Typography variant="caption">
                        Enhance urban infrastructure through integrated IoT solutions to boost
                        connectivity and smart city capabilities
                      </Typography>
                    </Stack>
                  </Stack>
                </Link>
              </Scrollbar>
            </CardContent>
          </Card>
        </Grid>
        <Grid
          lg={7}
          md={7}
          xs={12}
          margin={'0 auto'}
        >
          {activeTab === 1 ? (
            <TemplateContentArea
              Title="How to Create a Project?"
              /* buttonText={'Use Template'} */
              onButtonClick={() => {
                TemplateButtonClick();
              }}
              Content="Follow this comprehensive step-by-step guide to learn how to create a project from scratch. This guide will demonstrate how to complete the project creation form, configure settings, add locations, assign tasks, and attach documents. Start your project effortlessly with this detailed tutorial."
              Image="/assets/project-module/project-video-placeholder.svg"
            />
          ) : activeTab === 2 ? (
            <TemplateContentArea
              Title="4G Network Deployment"
              buttonText={'Use Template'}
              onButtonClick={TemplateButtonClick}
              Content="Deployment of 4G network infrastructure to enhance coverage and connectivity in targeted areas"
              Image="/assets/project-module/5g-phase-2.jpg"
            />
          ) : (
            <Box>No Tab Selected</Box>
          )}
        </Grid>
      </Grid>
    </>
  );
};

export default Page;
