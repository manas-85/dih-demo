import { Typography, List, ListItem, Chip, Stack, Box, Link } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationDot, faBars, faCheckCircle } from '@fortawesome/pro-light-svg-icons';
import { useTheme } from '@mui/material/styles';
import React, { useState } from 'react';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';

const sources = [
  {
    id: 1,
    name: 'Moderate fault rate.pdf',
    description: 'Tag a user, reference a specific question, or add a custom label to your comment',
    location: 'LT0331',
    module: 'Lease Document',
    project: 'ABC Project',
  },
  {
    id: 2,
    name: 'Moderate fault rate.pdf',
    description: 'Tag a user, reference a specific question, or add a custom label to your comment',
    location: 'LT0331',
    module: 'Lease Document',
    project: 'ABC Project',
  },
  {
    id: 3,
    name: 'Moderate fault rate.pdf',
    description: 'Tag a user, reference a specific question, or add a custom label to your comment',
    location: 'LT0331',
    module: 'Lease Document',
    project: 'ABC Project',
  },
  {
    id: 4,
    name: 'Moderate fault rate.pdf',
    description: 'Tag a user, reference a specific question, or add a custom label to your comment',
    location: 'LT0331',
    module: 'Lease Document',
    project: 'ABC Project',
  },
];

interface SourceProps {
  drawerOpen?: boolean;
  onDrawerClose?: () => void;
  pdfUrl?: string;
  pdfTitle?: string;
}

const Source: React.FC<SourceProps> = ({ 
  drawerOpen, 
  onDrawerClose,
  pdfUrl = '/assets/PDF/file-sample.pdf',
  pdfTitle = 'Moderate fault rate.pdf'
}) => {
  const theme = useTheme();

  const [isOpen, setIsOpen] = useState(false);
  
  // Use external control if provided, otherwise use internal state
  const isDrawerOpen = drawerOpen !== undefined ? drawerOpen : isOpen;
  const handleDrawerClose = () => {
    if (onDrawerClose) {
      onDrawerClose();
    } else {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Only show the list when not controlled externally */}
      {drawerOpen === undefined && (
        <List sx={{ pt: 0, pl: 2 }}>
        {sources.map((source, index) => (
          <React.Fragment key={source.id}>
            <ListItem
              disableGutters
              sx={{
                flexDirection: 'column',
                alignItems: 'flex-start',
                py: 2,
                px: 2,
                borderRadius: 0,
                transition: 'background 0.3s ease',
                borderBottom: '1px solid',
                borderBottomColor:
                  theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[200],
                '&:last-child': {
                  borderBottom: 'none',
                },
                '&:hover': {
                  borderRadius: 1,
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? theme.palette.grey[800]
                      : theme.palette.grey[200],
                  borderBottomColor: 'transparent',
                  '& .MuiTypography-subtitle1': {
                    textDecoration: 'underline',
                  },
                },
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  lineHeight: '1',
                  mb: 0.5,
                  color: theme.palette.text.primary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
                onClick={() => setIsOpen(true)}
              >
                {source.name}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: theme.palette.text.secondary,
                  mb: 1,
                }}
              >
                {source.description}
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                flexWrap="wrap"
              >
                <Chip
                  icon={
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      style={{ fontSize: '14px' }}
                    />
                  }
                  label={source.location}
                  size="small"
                  sx={{
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? theme.palette.info.light
                        : theme.palette.info.main,
                    color:
                      theme.palette.mode === 'dark'
                        ? theme.palette.info.dark
                        : theme.palette.common.white,
                    fontSize: '14px',
                    fontWeight: 500,
                    height: '24px',
                    padding: '2px 10px',
                    '& .MuiChip-icon': {
                      color:
                        theme.palette.mode === 'dark'
                          ? theme.palette.info.dark
                          : theme.palette.common.white,
                      fontSize: '14px',
                    },
                    borderRadius: '12px',
                  }}
                />
                <Chip
                  icon={
                    <FontAwesomeIcon
                      icon={faBars}
                      style={{ fontSize: '14px' }}
                    />
                  }
                  label={source.module}
                  size="small"
                  sx={{
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? theme.palette.success.light
                        : theme.palette.success.light,
                    color:
                      theme.palette.mode === 'dark'
                        ? theme.palette.success.darkest
                        : theme.palette.common.white,
                    fontSize: '14px',
                    fontWeight: 500,
                    padding: '2px 10px',
                    height: '24px',
                    '& .MuiChip-icon': {
                      color:
                        theme.palette.mode === 'dark'
                          ? theme.palette.success.darkest
                          : theme.palette.common.white,
                      fontSize: '14px',
                    },
                    borderRadius: '12px',
                  }}
                />
                <Chip
                  icon={
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      style={{ fontSize: '14px' }}
                    />
                  }
                  label={source.project}
                  size="small"
                  sx={{
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? theme.palette.warning.light
                        : theme.palette.warning.light,
                    color:
                      theme.palette.mode === 'dark'
                        ? theme.palette.warning.darkest
                        : theme.palette.grey[500],
                    fontSize: '14px',
                    fontWeight: 500,
                    height: '24px',
                    padding: '2px 10px',
                    '& .MuiChip-icon': {
                      color:
                        theme.palette.mode === 'dark'
                          ? theme.palette.warning.darkest
                          : theme.palette.grey[500],
                      fontSize: '14px',
                    },
                    borderRadius: '12px',
                  }}
                />
              </Stack>
            </ListItem>
          </React.Fragment>
        ))}
      </List>
      )}
      <CustomDrawer
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
        drawerWidth="calc(100% - 60px)"
        title="Insight Agent"
        titleVariant="h6"
        titleColor="text.primary"
        subTitle={pdfTitle}
        subTitleVariant="subtitle1"
        subTitleColor="text.secondary"
        contentPadding={0}
        content={
          <Stack
            direction="row"
            spacing={2}
            height="100%"
          >
            <Stack
              width="65%"
              height="100%"
            >
              <iframe
                src={pdfUrl}
                title="PDF Viewer"
                width="100%"
                height="100%"
                style={{ border: 'none' }}
                loading="eager"
                frameBorder="0"
              />
            </Stack>
            <Stack
              width="35%"
              height="100%"
              pr={2}
              pt={2}
            >
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    mb: 2,
                    color: theme.palette.text.primary,
                    fontSize: '18px',
                  }}
                >
                  Fault Forecast by Asset Category
                </Typography>
                <Typography
                  variant="body1"
                  mb={2}
                >
                  Based on the provided data, we can forecast the following trends for asset faults
                  in the upcoming months:
                </Typography>
                <List
                  component="ul"
                  sx={{ listStyleType: 'disc', pl: 2 }}
                >
                  <ListItem
                    component="li"
                    sx={{ display: 'list-item', pl: 0 }}
                  >
                    <Typography variant="body1">
                      Rectifiers are likely to experience the highest number of faults, with a
                      significant lead of 1,122 recorded faults.
                    </Typography>
                  </ListItem>
                  <ListItem
                    component="li"
                    sx={{ display: 'list-item', pl: 0 }}
                  >
                    <Typography variant="body1">
                      Remote Radio Heads (RRH) are the second most prone to faults, with 127
                      incidents.
                    </Typography>
                  </ListItem>
                  <ListItem
                    component="li"
                    sx={{ display: 'list-item', pl: 0 }}
                  >
                    <Typography variant="body1">
                      <Link
                        href="#"
                        sx={{
                          color:
                            theme.palette.mode === 'dark' ? theme.palette.info.light : '#1976D2',
                          textDecoration: 'underline',
                          fontWeight: 500,
                        }}
                      >
                        Baseband Unit Processors
                      </Link>{' '}
                      show a moderate fault rate with 34 occurrences.
                    </Typography>
                  </ListItem>
                  <ListItem
                    component="li"
                    sx={{ display: 'list-item', pl: 0 }}
                  >
                    <Typography variant="body1">
                      Routers and NCUs tie for the lowest fault rate among the top 5, each with 11
                      faults{' '}
                      <Chip
                        label="Sp1"
                        size="small"
                        sx={{
                          fontSize: '11px',
                          fontWeight: 500,
                          backgroundColor: theme.palette.primary.lightest,
                          color: theme.palette.primary.main,
                          borderRadius: '4px',
                          height: '15px',
                          '& .MuiChip-label': {
                            padding: '2px 4px',
                          },
                        }}
                      />{' '}
                      .
                    </Typography>
                  </ListItem>
                </List>
                <Typography
                  variant="body1"
                  mb={2}
                >
                  Given the substantial difference in fault counts, we can predict with high
                  confidence that Rectifiers will continue to be the asset category most likely to
                  experience faults in the upcoming months.
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    mb: 2,
                    color: theme.palette.text.primary,
                    fontSize: '18px',
                  }}
                >
                  Predictive Equation
                </Typography>
                <Typography
                  variant="body1"
                  mb={2}
                >
                  While a more complex predictive model would require additional data points over
                  time, we can provide a simple ranking equation based on the current data:
                </Typography>
                <Typography
                  variant="body1"
                  mb={2}
                >
                  Fault Likelihood Score = (Fault Count / Total Faults) * 100{' '}
                  <Chip
                    label="p1"
                    size="small"
                    sx={{
                      fontSize: '11px',
                      fontWeight: 500,
                      backgroundColor: theme.palette.primary.lightest,
                      color: theme.palette.primary.main,
                      borderRadius: '4px',
                      height: '15px',
                      '& .MuiChip-label': {
                        padding: '2px 4px',
                      },
                    }}
                  />{' '}
                  <Chip
                    label="p1"
                    size="small"
                    sx={{
                      fontSize: '11px',
                      fontWeight: 500,
                      backgroundColor: theme.palette.primary.lightest,
                      color: theme.palette.primary.main,
                      borderRadius: '4px',
                      height: '15px',
                      '& .MuiChip-label': {
                        padding: '2px 4px',
                      },
                    }}
                  />
                </Typography>
                <Typography variant="body1">
                  Using this equation, Rectifiers have a Fault Likelihood Score of approximately
                  86%, indicating they are significantly more likely to experience faults compared
                  to other asset categories.
                </Typography>
              </Box>
            </Stack>
          </Stack>
        }
      />
    </>
  );
};

export default Source;
