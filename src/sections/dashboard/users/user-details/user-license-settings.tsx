import { useCallback, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { Divider } from '@mui/material';
import CheckIcon from '@untitled-ui/icons-react/build/esm/Check';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

export const UserLicenseSettings = () => {
  return (
    <Grid
      container
      spacing={4}
    >
      <Grid
        xl={11}
        md={12}
        sx={{
          margin: '0 auto',
        }}
      >
        <Stack
          mb={2}
          spacing={1}
        >
          <Typography
            variant="h6"
            sx={{ fontSize: '20px !important' }}
          >
            Start today. Boost up your services
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontSize: '14px' }}
          >
            Join 3,000+ developers & designers using Devias to power modern web projects
          </Typography>
        </Stack>
        <Stack>
          <Grid
            container
            spacing={2}
          >
            <Grid
              xl={4}
              md={6}
              xs={12}
            >
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                }}
              >
                <Box sx={{ p: 3, pb: '8px !important' }}>
                  <Typography
                    sx={{ mt: 2 }}
                    variant="h5"
                  >
                    STANDARD
                  </Typography>
                  <Typography
                    color="text.secondary"
                    sx={{ mt: 1 }}
                    variant="body2"
                  >
                    Automate field operations with fundamental capabilities
                  </Typography>
                </Box>
                {/* <Divider /> */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    p: 3,
                  }}
                >
                  <Stack
                    spacing={2}
                    sx={{ flexGrow: 1 }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        GIS
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Locations
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Tickets
                      </Typography>
                    </Stack>
                  </Stack>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      mt: 6,
                    }}
                  >
                    <Button
                      fullWidth
                      variant="outlined"
                    >
                      Select
                    </Button>
                  </Box>
                </Box>
              </Card>
            </Grid>
            <Grid
              xl={4}
              md={6}
              xs={12}
            >
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                }}
              >
                <Box sx={{ p: 3, pb: '8px !important' }}>
                  <Typography
                    sx={{ mt: 2 }}
                    variant="h5"
                  >
                    PREMIUM
                  </Typography>
                  <Typography
                    color="text.secondary"
                    sx={{ mt: 1 }}
                    variant="body2"
                  >
                    Enhanced capabilities for more complex organizational needs
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    p: 3,
                  }}
                >
                  <Stack
                    spacing={2}
                    sx={{ flexGrow: 1 }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Web and Mobile Access
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        GIS
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Locations
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Tickets
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Project Management
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Asset Management
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Reporting & Analytics
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Admin
                      </Typography>
                    </Stack>
                  </Stack>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      mt: 6,
                    }}
                  >
                    <Button
                      fullWidth
                      variant="outlined"
                    >
                      Select
                    </Button>
                  </Box>
                </Box>
              </Card>
            </Grid>
            <Grid
              xl={4}
              md={6}
              xs={12}
            >
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                }}
              >
                <Box sx={{ p: 3, pb: '8px !important' }}>
                  <Typography
                    sx={{ mt: 2 }}
                    variant="h5"
                  >
                    ENTERPRISE
                  </Typography>
                  <Typography
                    color="text.secondary"
                    sx={{ mt: 1 }}
                    variant="body2"
                  >
                    Full-feature suite for extensive enterprise requirements
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    p: 3,
                  }}
                >
                  <Stack
                    spacing={2}
                    sx={{ flexGrow: 1 }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Web and Mobile Access
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        GIS
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Locations
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Tickets
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Project Management
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Asset Management
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Reporting & Analytics
                      </Typography>
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      <SvgIcon color="success">
                        <CheckIcon />
                      </SvgIcon>
                      <Typography
                        sx={{ fontWeight: 500 }}
                        variant="body2"
                      >
                        Admin
                      </Typography>
                    </Stack>
                  </Stack>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      pt: 2,
                    }}
                  >
                    <Stack spacing={2}>
                      <Typography variant="h6">Add-ons:</Typography>
                      <Stack pl={2}>
                        <Stack
                          alignItems="center"
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            display: 'flex',
                          }}
                        >
                          <SvgIcon
                            color="inherit"
                            sx={{ fontSize: '12px' }}
                          >
                            <FiberManualRecordIcon />
                          </SvgIcon>
                          <Typography
                            sx={{ fontWeight: 500, fontStyle: 'italic' }}
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Gen AI
                          </Typography>
                        </Stack>
                        <Stack
                          alignItems="center"
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            display: 'flex',
                          }}
                        >
                          <SvgIcon
                            color="inherit"
                            sx={{ fontSize: '12px' }}
                          >
                            <FiberManualRecordIcon />
                          </SvgIcon>
                          <Typography
                            sx={{ fontWeight: 500, fontStyle: 'italic' }}
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Billing
                          </Typography>
                        </Stack>
                        <Stack
                          alignItems="center"
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            display: 'flex',
                          }}
                        >
                          <SvgIcon
                            color="inherit"
                            sx={{ fontSize: '12px' }}
                          >
                            <FiberManualRecordIcon />
                          </SvgIcon>
                          <Typography
                            sx={{ fontWeight: 500, fontStyle: 'italic' }}
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Events & Network Availability
                          </Typography>
                        </Stack>
                        <Stack
                          alignItems="center"
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            display: 'flex',
                          }}
                        >
                          <SvgIcon
                            color="inherit"
                            sx={{ fontSize: '12px' }}
                          >
                            <FiberManualRecordIcon />
                          </SvgIcon>
                          <Typography
                            sx={{ fontWeight: 500, fontStyle: 'italic' }}
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Lease
                          </Typography>
                        </Stack>
                      </Stack>
                    </Stack>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      mt: 6,
                    }}
                  >
                    <Button
                      fullWidth
                      variant="contained"
                    >
                      Selected
                    </Button>
                  </Box>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Stack>
      </Grid>
    </Grid>
  );
};
