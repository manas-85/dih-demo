'use client';

import { useEffect, useState } from 'react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import {
  Box,
  Typography,
  Stack,
  Switch,
  OutlinedInput,
  InputAdornment,
  Button,
  IconButton,
  Link,
  Divider,
  Card,
  CardContent,
  TableContainer,
  Table,
  TableHead,
  TableCell,
  TableBody,
  TableRow,
  Paper,
} from '@mui/material';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import Grid from '@mui/system/Unstable_Grid';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faAngleDown,
  faBrain,
  faDatabase,
  faPenToSquare,
  faSquareList,
} from '@fortawesome/pro-regular-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { Scrollbar } from 'src/components/scrollbar';
import {
  faBoxOpen,
  faGraduationCap,
  faListCheck,
  faLocationDot,
  faMedal,
  faTowerObservation,
} from '@fortawesome/pro-light-svg-icons';
import { useTheme } from '@mui/material/styles';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [checked, setChecked] = useState(false);
  const [starter, setStarter] = useState(false);
  const [chatScreen, setChatScreen] = useState(false);
  const [questionOne, setQuestionOne] = useState(false);
  const [questionTwo, setQuestionTwo] = useState(false);
  const [answerOne, setAnswerOne] = useState(false);
  const [answerTwo, setAnswerTwo] = useState(false);
  const theme = useTheme();
  const [searchInput, setSearchInput] = useState<string>('');

  const wrapperElement = document.getElementById('chat_items');

  const showQuestionOne = () => {
    if (!questionOne) {
      setChatScreen(true);
      setQuestionOne(true);
      let elem = document.createElement('img');
      elem.setAttribute('src', '/assets/typing-dost.gif');
      elem.setAttribute('height', '35');
      elem.setAttribute('width', '60');
      if (wrapperElement !== null) {
        wrapperElement.appendChild(elem);
      }
      setTimeout(() => {
        elem.remove();
        setAnswerOne(true);
      }, 1000);
    }
  };

  const showQuestionTwo = () => {
    if (!questionTwo) {
      setChatScreen(true);
      setQuestionTwo(true);
      let elem = document.createElement('img');
      elem.setAttribute('src', '/assets/typing-dost.gif');
      elem.setAttribute('height', '35');
      elem.setAttribute('width', '60');
      if (wrapperElement !== null) {
        wrapperElement.appendChild(elem);
      }
      setTimeout(() => {
        elem.remove();
        setAnswerTwo(true);
      }, 1000);
    }
  };

  const showInitial = () => {
    setChatScreen(false);
    setQuestionOne(false);
    setQuestionTwo(false);
    setAnswerOne(false);
    setAnswerTwo(false);
  };

  const handleChange = () => {
    setChecked((prev) => !prev);
  };

  const showStarter = () => {
    setStarter((prev) => !prev);
  };

  const handleClose = () => {
    console.log('run');
  };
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
                <Typography variant="h6">Athena</Typography>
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
      <Stack
        mt={1.25}
        flexDirection={'row'}
        sx={{
          height: '100%',
          borderTop: '1px solid',
          borderTopColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backgroundColor: 'common.white',
        }}
      >
        <Stack
          sx={{
            maxWidth: '260px',
            width: checked ? '260px !important' : '105px',
            transition: 'all ease-in-out 0.3s',
            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#EFEFEF',
          }}
          padding={2}
        >
          <Stack>
            <Stack
              flexDirection={'row'}
              justifyContent={'space-between'}
              alignItems={'center'}
              mx={'-8px'}
            >
              <IconButton
                sx={{ width: '34px' }}
                onClick={handleChange}
              >
                <FontAwesomeIcon
                  icon={faSquareList}
                  fontSize="18px"
                />
              </IconButton>
              <IconButton
                sx={{ width: '34px' }}
                onClick={showInitial}
              >
                <FontAwesomeIcon
                  icon={faPenToSquare}
                  fontSize="18px"
                />
              </IconButton>
            </Stack>
            <Stack
              sx={{
                opacity: checked ? '1' : '0',
                transition: 'all 0.3s ease-in-out',
                transitionDelay: checked ? '0.3s' : '0',
                whiteSpace: 'nowrap',
              }}
            >
              <Stack
                pt={2}
                gap={1}
                flexDirection={'row'}
                alignItems={'center'}
              >
                <img
                  src="/assets/logos/athena-logo.svg"
                  width={25}
                  height={25}
                />
                <Typography
                  variant="subtitle1"
                  sx={{ mt: '0 !important' }}
                >
                  Athena
                </Typography>
              </Stack>
              {/* <Stack
                my={3}
                sx={{
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.600' : 'common.white',
                  borderRadius: 1,
                }}
              >
                <Stack
                  flexDirection={'row'}
                  justifyContent={'space-between'}
                  alignItems={'center'}
                  sx={{
                    width: '228px',
                    padding: 1,
                  }}
                >
                  <Typography variant="subtitle2">Conversation Starters</Typography>
                  <Switch
                    checked={starter}
                    onChange={showStarter}
                  />
                </Stack>

                {starter && (
                  <Stack>
                    <Divider />
                    <Stack padding={1}>
                      <Stack spacing={1}>
                        <Card sx={{ cursor: 'pointer' }}>
                          <CardContent sx={{ padding: 1, paddingBottom: '8px !important' }}>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                whiteSpace: 'normal',
                              }}
                            >
                              <FontAwesomeIcon
                                icon={faListCheck}
                                fontSize={'24px'}
                                color="#787CF6"
                                style={{ marginTop: '2px', marginRight: '8px' }}
                              />
                              <Typography variant="body2">What are my pending tasks?</Typography>
                            </Box>
                          </CardContent>
                        </Card>
                        <Card sx={{ cursor: 'pointer' }}>
                          <CardContent sx={{ padding: 1, paddingBottom: '8px !important' }}>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                whiteSpace: 'normal',
                              }}
                            >
                              <FontAwesomeIcon
                                icon={faMedal}
                                fontSize={'24px'}
                                color="#FFBA61"
                                style={{ marginTop: '2px', marginRight: '8px' }}
                              />
                              <Typography variant="body2">
                                Who&quot;s the best technician?
                              </Typography>
                            </Box>
                          </CardContent>
                        </Card>
                        <Card sx={{ cursor: 'pointer' }}>
                          <CardContent sx={{ padding: 1, paddingBottom: '8px !important' }}>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                whiteSpace: 'normal',
                              }}
                            >
                              <FontAwesomeIcon
                                icon={faBoxOpen}
                                fontSize={'24px'}
                                color="#38CEB7"
                                style={{ marginTop: '2px', marginRight: '8px' }}
                              />
                              <Typography variant="body2">
                                Which assets are going to fail?
                              </Typography>
                            </Box>
                          </CardContent>
                        </Card>
                      </Stack>
                    </Stack>
                  </Stack>
                )}
              </Stack> */}

              <Stack
                gap={1}
                mt={6}
                mb={4}
              >
                <Typography
                  variant="subtitle2"
                  color={'text.secondary'}
                >
                  Today
                </Typography>
                <Link
                  sx={{ cursor: 'pointer' }}
                  onClick={showQuestionOne}
                  color={'text.primary'}
                >
                  <Typography variant="body2">What are my pending tasks?</Typography>
                </Link>
                <Link
                  sx={{ cursor: 'pointer' }}
                  onClick={showQuestionTwo}
                  color={'text.primary'}
                >
                  <Typography variant="body2">Who&apos;s the best performing...</Typography>
                </Link>
              </Stack>
              <Stack
                gap={1}
                mb={4}
              >
                <Typography
                  variant="subtitle2"
                  color={'text.secondary'}
                >
                  Yesterday
                </Typography>
                <Link
                  sx={{ cursor: 'pointer' }}
                  color={'text.primary'}
                >
                  <Typography variant="body2">What are my pending tasks?</Typography>
                </Link>
              </Stack>
              <Stack
                gap={1}
                mb={4}
              >
                <Typography
                  variant="subtitle2"
                  color={'text.secondary'}
                >
                  Previous 7 days
                </Typography>
                <Link
                  sx={{ cursor: 'pointer' }}
                  color={'text.primary'}
                >
                  <Typography variant="body2">What are my pending tasks?</Typography>
                </Link>
                <Link
                  sx={{ cursor: 'pointer' }}
                  color={'text.primary'}
                >
                  <Typography variant="body2">Which assets are going to...</Typography>
                </Link>
                <Link
                  sx={{ cursor: 'pointer' }}
                  color={'text.primary'}
                >
                  <Typography variant="body2">Who&apos;s the best performing...</Typography>
                </Link>
              </Stack>
            </Stack>
          </Stack>
        </Stack>
        <Stack
          flexGrow={1}
          px={2}
          pt={2}
        >
          <Grid
            container
            spacing={2}
            width={'100%'}
            height={'100%'}
          >
            <Grid
              xs={3}
              md={3}
              lg={3}
            >
              <CustomMenuButton
                buttonText="GenAI Assistant"
                buttonSubtitleText="Powered by Fieldforce"
                endIcon={faAngleDown}
                buttonColor="inherit"
                buttonVariant="text"
                menuIconColor="action"
                menuItems={[
                  {
                    icon: faBrain,
                    title: 'FieldHub - Your Fieldforce Kiosk',

                    onClick: handleClose,
                  },
                  {
                    icon: faDatabase,
                    title: 'InsightIQ - (Coming Soon)',
                    onClick: handleClose,
                  },
                ]}
              />
            </Grid>
            <Grid
              xs={9}
              md={9}
              lg={7}
            >
              <Stack sx={{ position: 'relative', height: '100%' }}>
                <Stack
                  className="initail-screen"
                  alignItems={'center'}
                  display={chatScreen ? 'none' : 'flex'}
                  justifyContent={'center'}
                  gap={4}
                  height={'calc(100vh - 185px)'}
                >
                  <Stack alignItems={'center'}>
                    <Typography variant="h5">What can I help with?</Typography>
                  </Stack>
                  <Stack sx={{ width: '80%' }}>
                    <OutlinedInput
                      sx={{ backgroundColor: '#F4F4F4', borderRadius: '100px' }}
                      value={searchInput}
                      fullWidth
                      placeholder="Ask Athena"
                      onChange={(e) => setSearchInput(e.target.value)}
                      endAdornment={
                        <InputAdornment position="end">
                          <Button
                            size="small"
                            variant="contained"
                            disabled={searchInput === ''}
                            sx={{
                              width: '32px',
                              height: '32px',
                              minWidth: '0',
                              borderRadius: '50%',
                            }}
                            color="primary"
                          >
                            <FontAwesomeIcon icon={faArrowUp} />
                          </Button>
                        </InputAdornment>
                      }
                    />
                  </Stack>
                  <Stack
                    gap={2}
                    flexDirection={'row'}
                  >
                    <Stack
                      onClick={showQuestionOne}
                      sx={{
                        border: '1px solid #E3E3E3',
                        padding: '8px 12px',
                        boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                        borderRadius: '100px',
                        display: 'flex',
                        flexDirection: 'row',
                        alignContent: 'center',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'common.white',
                          boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faBoxOpen}
                        fontSize={'18px'}
                        color="#35AE47"
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Asset
                      </Typography>
                    </Stack>
                    <Stack
                      onClick={showQuestionTwo}
                      sx={{
                        border: '1px solid #E3E3E3',
                        padding: '8px 12px',
                        boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                        borderRadius: '100px',
                        display: 'flex',
                        flexDirection: 'row',
                        alignContent: 'center',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'common.white',
                          boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faLocationDot}
                        fontSize={'18px'}
                        color="#EA8444"
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Location
                      </Typography>
                    </Stack>
                    <Stack
                      sx={{
                        border: '1px solid #E3E3E3',
                        padding: '8px 12px',
                        boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                        borderRadius: '100px',
                        display: 'flex',
                        flexDirection: 'row',
                        alignContent: 'center',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'common.white',
                          boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faTowerObservation}
                        fontSize={'18px'}
                        color="#76D0EB"
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Project
                      </Typography>
                    </Stack>
                    <Stack
                      sx={{
                        border: '1px solid #E3E3E3',
                        padding: '8px 12px',
                        boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                        borderRadius: '100px',
                        display: 'flex',
                        flexDirection: 'row',
                        alignContent: 'center',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'common.white',
                          boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faGraduationCap}
                        fontSize={'18px'}
                        color="#6C71FF"
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Get Advice
                      </Typography>
                    </Stack>
                    <Stack
                      sx={{
                        border: '1px solid #E3E3E3',
                        padding: '8px 12px',
                        boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                        borderRadius: '100px',
                        display: 'flex',
                        flexDirection: 'row',
                        alignContent: 'center',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'common.white',
                          boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faBoxOpen}
                        fontSize={'18px'}
                        color="#76D0EB"
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Safety Detection
                      </Typography>
                    </Stack>
                    <Stack
                      sx={{
                        border: '1px solid #E3E3E3',
                        padding: '8px 12px',
                        boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                        borderRadius: '100px',
                        display: 'flex',
                        flexDirection: 'row',
                        alignContent: 'center',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'common.white',
                          boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        More
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  className="chat-started"
                  height={'calc(100vh - 185px)'}
                  display={chatScreen ? 'flex' : 'none'}
                >
                  <Scrollbar sx={{ maxHeight: 'calc(100vh - 185px)', overflowX: 'hidden' }}>
                    <Stack
                      className="chat-items"
                      id="chat_items"
                      gap={2}
                    >
                      <Stack display={questionOne ? 'flex' : 'none'}>
                        <Box>
                          <Typography variant="body2">
                            Please forecast which asset category is likely to experience the highest
                            number of faults in the upcoming months. Additionally, analyze whether
                            the locations or regions have any significant environmental impacts that
                            could influence these faults.
                          </Typography>
                        </Box>
                      </Stack>
                      <Stack display={answerOne ? 'flex' : 'none'}>
                        <Stack
                          flexDirection={'row'}
                          alignItems={'flex-start'}
                          gap={1}
                        >
                          <Stack>
                            <img
                              src="/assets/logos/athena-logo.svg"
                              width={40}
                            />
                          </Stack>
                          <Stack
                            flexDirection={'column'}
                            justifyContent={'flex-start'}
                            mt={1}
                            gap={1}
                            sx={{ width: 'calc(100% - 48px)' }}
                          >
                            <Typography variant="subtitle2">
                              Asset Fault Forecast and Environmental Impact Analysis
                            </Typography>
                            <Typography variant="subtitle2">
                              Fault Forecast by Asset Category
                            </Typography>
                            <Typography variant="body2">
                              Based on the provided data, we can forecast the following trends for
                              asset faults in the upcoming months:
                            </Typography>
                            <ul className="chat-list-bullet">
                              <li>
                                <Typography variant="body2">
                                  Rectifiers are likely to experience the highest number of faults,
                                  with a significant lead of 1,122 recorded faults.
                                </Typography>
                              </li>
                              <li>
                                <Typography variant="body2">
                                  Remote Radio Heads (RRH) are the second most prone to faults, with
                                  127 incidents.
                                </Typography>
                              </li>
                              <li>
                                <Typography variant="body2">
                                  Baseband Unit Processors show a moderate fault rate with 34
                                  occurrences.
                                </Typography>
                              </li>
                              <li>
                                <Typography variant="body2">
                                  Routers and NCUs tie for the lowest fault rate among the top 5,
                                  each with 11 faults.
                                </Typography>
                              </li>
                            </ul>
                            <Typography variant="body2">
                              Given the substantial difference in fault counts, we can predict with
                              high confidence that{' '}
                              <span style={{ fontWeight: 500 }}>
                                Rectifiers will continue to be the asset category most likely to
                                experience faults in the upcoming months.
                              </span>
                            </Typography>
                            <Typography
                              variant="subtitle2"
                              mt={1.5}
                            >
                              Predictive Equation
                            </Typography>
                            <Typography variant="body2">
                              While a more complex predictive model would require additional data
                              points over time, we can provide a simple ranking equation based on
                              the current data:
                            </Typography>
                            <Typography variant="body2">
                              Fault Likelihood Score = (Fault Count / Total Faults) * 100
                            </Typography>
                            <Typography variant="body2">
                              Using this equation, Rectifiers have a Fault Likelihood Score of
                              approximately 86%, indicating they are significantly more likely to
                              experience faults compared to other asset categories.
                            </Typography>
                            <Typography
                              variant="subtitle2"
                              mt={1.5}
                            >
                              Environmental Impact Analysis
                            </Typography>
                            <Typography variant="body2">
                              Regarding the environmental impacts on fault occurrence:
                            </Typography>
                            <ul className="chat-list-bullet">
                              <li>
                                <Typography variant="body2">
                                  The current data does not provide information on locations or
                                  regions, which limits our ability to analyze specific
                                  environmental factors.
                                </Typography>
                              </li>
                              <li>
                                <Typography variant="body2">
                                  However, given that Rectifiers are the most fault-prone asset, we
                                  can infer that environmental factors affecting power systems may
                                  be significant.
                                </Typography>
                              </li>
                              <li>
                                <Typography variant="body2">
                                  Potential environmental impacts could include:
                                </Typography>
                                <ul className="chat-list-bullet">
                                  <li>
                                    <Typography variant="body2">
                                      Temperature fluctuations affecting electronic components
                                    </Typography>
                                  </li>
                                  <li>
                                    <Typography variant="body2">
                                      Humidity levels causing corrosion or short circuits
                                    </Typography>
                                  </li>
                                  <li>
                                    <Typography variant="body2">
                                      Power grid instability in certain regions
                                    </Typography>
                                  </li>
                                  <li>
                                    <Typography variant="body2">
                                      Exposure to extreme weather conditions
                                    </Typography>
                                  </li>
                                </ul>
                              </li>
                            </ul>
                          </Stack>
                        </Stack>
                      </Stack>
                      <Stack display={questionTwo ? 'flex' : 'none'}>
                        <Box>
                          <Typography variant="body2">
                            Please forecast which asset category is likely to experience the highest
                            number of faults in the upcoming months. Additionally, analyze whether
                            the locations or regions have any significant environmental impacts that
                            could influence these faults.
                          </Typography>
                        </Box>
                      </Stack>
                      <Stack display={answerTwo ? 'flex' : 'none'}>
                        <Stack
                          flexDirection={'row'}
                          alignItems={'flex-start'}
                          gap={1}
                        >
                          <Stack>
                            <img
                              src="/assets/logos/athena-logo.svg"
                              width={40}
                            />
                          </Stack>
                          <Stack
                            flexDirection={'column'}
                            justifyContent={'flex-start'}
                            mt={1}
                            gap={1}
                            sx={{ width: 'calc(100% - 48px)' }}
                          >
                            <Typography variant="subtitle2">
                              Here is the data for forecast Assets
                            </Typography>
                            <Paper sx={{ width: '100%', overflow: 'hidden', boxShadow: 'none' }}>
                              <TableContainer sx={{ maxWidth: '100%' }}>
                                <Table className="header-noWrap">
                                  <TableHead>
                                    <TableRow>
                                      <TableCell>City</TableCell>
                                      <TableCell>Region</TableCell>
                                      <TableCell>Location Type</TableCell>
                                      <TableCell>Location Manager</TableCell>
                                      <TableCell>Location Manager</TableCell>
                                      <TableCell>Location Manager</TableCell>
                                      <TableCell>Location Manager</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>FL</TableCell>
                                      <TableCell>Webster</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                      <TableCell>Panhandle</TableCell>
                                    </TableRow>
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            </Paper>
                          </Stack>
                        </Stack>
                      </Stack>
                    </Stack>
                  </Scrollbar>
                </Stack>
                <Stack
                  pt={3}
                  pb={2}
                  sx={{
                    position: 'absolute',
                    width: '100%',
                    bottom: '-8px',
                    display: chatScreen ? 'flex' : 'none',
                  }}
                >
                  <OutlinedInput
                    sx={{ backgroundColor: '#F4F4F4', borderRadius: '100px' }}
                    value={searchInput}
                    fullWidth
                    placeholder="Ask Athena"
                    onChange={(e) => setSearchInput(e.target.value)}
                    endAdornment={
                      <InputAdornment position="end">
                        <Button
                          size="small"
                          variant="contained"
                          disabled={searchInput === ''}
                          sx={{
                            width: '32px',
                            height: '32px',
                            minWidth: '0',
                            borderRadius: '50%',
                          }}
                          color="primary"
                        >
                          <FontAwesomeIcon icon={faArrowUp} />
                        </Button>
                      </InputAdornment>
                    }
                  />
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </Stack>
    </>
  );
};

export default Page;
