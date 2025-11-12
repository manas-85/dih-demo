import { Typography, List, ListItem, Chip, Stack, Divider } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationDot, faBars, faCheckCircle } from '@fortawesome/pro-light-svg-icons';
import { useTheme } from '@mui/material/styles';
import React from 'react';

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

const Source = () => {
  const theme = useTheme();

  return (
    <List sx={{ pt: 0, pl: 2, '& .MuiListItem-root': { '&:first-child': { pt: 0 } } }}>
      {sources.map((source, index) => (
        <React.Fragment key={source.id}>
          <ListItem
            disableGutters
            sx={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              py: 2,
              px: 2,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                mb: 0,
                color: theme.palette.text.primary,
                fontSize: '18px',
              }}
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
          {index < sources.length - 1 && (
            <Divider
              sx={{
                borderColor: '#EFEFEF',
                opacity: 1,
              }}
            />
          )}
        </React.Fragment>
      ))}
    </List>
  );
};

export default Source;
