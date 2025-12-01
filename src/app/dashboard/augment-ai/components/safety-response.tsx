'use client';

import { Typography, Box, Stack, Chip, List, ListItem, Switch, FormControlLabel } from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimesCircle } from '@fortawesome/pro-light-svg-icons';
import { faCheckCircle } from '@fortawesome/pro-solid-svg-icons';
import { useTheme } from '@mui/material/styles';
import { faCircleArrowRight } from '@fortawesome/pro-regular-svg-icons';

const SafetyResponse: React.FC = () => {
  const theme = useTheme();
  const [analyzedPreview, setAnalyzedPreview] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState<'Person 1' | 'Person 2'>('Person 1');

  return (
    <Stack direction='row'>
      <Stack direction='column' spacing={2} width='42%'>
        <FormControlLabel
          control={
            <Switch
              checked={analyzedPreview}
              onChange={e => setAnalyzedPreview(e.target.checked)}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': {
                  color: theme.palette.primary.main,
                },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: theme.palette.primary.main,
                },
              }}
            />
          }
          label='Analyzed result preview'
        />
        <Box
          sx={{
            width: '100%',
            height: 'auto',
            borderRadius: '30px',
            overflow: 'hidden',
            border: '4px solid',
            borderColor: 'primary.main',
          }}
        >
          <img
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            src={analyzedPreview ? '/assets/ai-images/safety-highlight.png' : '/assets/ai-images/safety.png'}
            alt='Safety Response'
          />
        </Box>
      </Stack>
      <Stack direction='column' spacing={2} ml={5} width='58%'>
        <Box sx={{ mb: 2 }}>
          <Stack direction='row' spacing={1}>
            <Chip
              variant={selectedPerson === 'Person 1' ? 'filled' : 'outlined'}
              size='small'
              onClick={() => setSelectedPerson('Person 1')}
              sx={{
                backgroundColor: selectedPerson === 'Person 1' ? '#4664F0' : 'transparent',
                color: selectedPerson === 'Person 1' ? 'common.white' : 'grey.900',
                fontWeight: 500,
                borderWidth: '2px',
                borderColor: '#4664F0',
                cursor: 'pointer',
                '& .MuiChip-label': {
                  fontSize: '12px',
                },
              }}
              label='Person 1'
            />
            <Chip
              variant={selectedPerson === 'Person 2' ? 'filled' : 'outlined'}
              size='small'
              onClick={() => setSelectedPerson('Person 2')}
              sx={{
                backgroundColor: selectedPerson === 'Person 2' ? '#4664F0' : 'transparent',
                color: selectedPerson === 'Person 2' ? 'common.white' : 'grey.900',
                fontWeight: 500,
                borderWidth: '2px',
                borderColor: '#4664F0',
                cursor: 'pointer',
                '& .MuiChip-label': {
                  fontSize: '12px',
                },
              }}
              label='Person 2'
            />
          </Stack>
        </Box>
        <Box>
          <Typography variant='h6' sx={{ mb: 3, fontWeight: 600 }}>
            Safety Equipment Checklist
          </Typography>

          {/* Checklist Section */}
          <Box sx={{ mb: 3 }}>
            <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
              <Typography variant='subtitle2' color='success.main' sx={{ fontWeight: 600 }}>
                Present
              </Typography>
              <Chip
                label={selectedPerson === 'Person 1' ? '4' : '3'}
                size='small'
                sx={{
                  backgroundColor: 'success.main',
                  color: 'white',
                  fontWeight: 600,
                  minWidth: '24px',
                  height: '24px',
                }}
              />
            </Stack>
            {selectedPerson === 'Person 1' ? (
              <List
                sx={{
                  py: 0,
                  '& .MuiListItem-root': {
                    px: 2,
                    py: 1,
                    borderBottom: '1px solid',
                    borderBottomColor: theme.palette.success.main,
                  },
                }}
              >
                <ListItem>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                    <Typography variant='body2'>Glasses</Typography>
                  </Stack>
                </ListItem>
                <ListItem>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                    <Typography variant='body2'>Gloves</Typography>
                  </Stack>
                </ListItem>
                <ListItem>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                    <Typography variant='body2'>Helmet</Typography>
                  </Stack>
                </ListItem>
                <ListItem>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                    <Typography variant='body2'>Shoes</Typography>
                  </Stack>
                </ListItem>
              </List>
            ) : (
              <List
                sx={{
                  py: 0,
                  '& .MuiListItem-root': {
                    px: 2,
                    py: 1,
                    borderBottom: '1px solid',
                    borderBottomColor: theme.palette.success.main,
                  },
                }}
              >
                <ListItem>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                    <Typography variant='body2'>Glasses</Typography>
                  </Stack>
                </ListItem>
                <ListItem>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                    <Typography variant='body2'>Helmet</Typography>
                  </Stack>
                </ListItem>
                <ListItem>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                    <Typography variant='body2'>Shoes</Typography>
                  </Stack>
                </ListItem>
              </List>
            )}
          </Box>

          {/* Not Visible Section */}
          <Box sx={{ mb: 3 }}>
            <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
              <Typography variant='subtitle2' color='primary.main' sx={{ fontWeight: 600 }}>
                Missing
              </Typography>
              <Chip
                label={selectedPerson === 'Person 1' ? '2' : '3'}
                size='small'
                sx={{
                  backgroundColor: theme.palette.primary.main,
                  color: 'white',
                  fontWeight: 600,
                  minWidth: '24px',
                  height: '24px',
                }}
              />
            </Stack>
            <Stack spacing={1.5}>
              {selectedPerson === 'Person 1' ? (
                <List
                  sx={{
                    py: 0,
                    '& .MuiListItem-root': {
                      px: 2,
                      py: 1,
                      borderBottom: '1px solid',
                      borderBottomColor: theme.palette.primary.main,
                    },
                  }}
                >
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faTimesCircle} style={{ color: theme.palette.primary.main, fontSize: '18px' }} />
                      <Typography variant='body2'>Safety suit</Typography>
                    </Stack>
                  </ListItem>
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faTimesCircle} style={{ color: theme.palette.primary.main, fontSize: '18px' }} />
                      <Typography variant='body2'>Missing</Typography>
                    </Stack>
                  </ListItem>
                </List>
              ) : (
                <List
                  sx={{
                    py: 0,
                    '& .MuiListItem-root': {
                      px: 2,
                      py: 1,
                      borderBottom: '1px solid',
                      borderBottomColor: theme.palette.primary.main,
                    },
                  }}
                >
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faTimesCircle} style={{ color: theme.palette.primary.main, fontSize: '18px' }} />
                      <Typography variant='body2'>Gloves</Typography>
                    </Stack>
                  </ListItem>
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faTimesCircle} style={{ color: theme.palette.primary.main, fontSize: '18px' }} />
                      <Typography variant='body2'>Safety suit</Typography>
                    </Stack>
                  </ListItem>
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faTimesCircle} style={{ color: theme.palette.primary.main, fontSize: '18px' }} />
                      <Typography variant='body2'>Missing</Typography>
                    </Stack>
                  </ListItem>
                </List>
              )}
            </Stack>
          </Box>

          {/* Other Section */}
          <Box>
            <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
              <Typography variant='subtitle2' color='text.primary' sx={{ fontWeight: 600 }}>
                Other Information
              </Typography>
            </Stack>
            <Stack spacing={1.5}>
              {selectedPerson === 'Person 1' ? (
                <List
                  sx={{
                    py: 0,
                    '& .MuiListItem-root': {
                      px: 2,
                      py: 1,
                      borderBottom: '1px solid',
                      borderBottomColor: 'grey.400',
                    },
                  }}
                >
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faCircleArrowRight} style={{ color: theme.palette.grey[400], fontSize: '18px' }} />
                      <Typography variant='body2'>Tool NT2</Typography>
                    </Stack>
                  </ListItem>
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faCircleArrowRight} style={{ color: theme.palette.grey[400], fontSize: '18px' }} />
                      <Typography variant='body2'>Non-Compliance Suit</Typography>
                    </Stack>
                  </ListItem>
                </List>
              ) : (
                <List
                  sx={{
                    py: 0,
                    '& .MuiListItem-root': {
                      px: 2,
                      py: 1,
                      borderBottom: '1px solid',
                      borderBottomColor: 'grey.400',
                    },
                  }}
                >
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faCircleArrowRight} style={{ color: theme.palette.grey[400], fontSize: '18px' }} />
                      <Typography variant='body2'>Tool NT2 (Alt)</Typography>
                    </Stack>
                  </ListItem>
                  <ListItem>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <FontAwesomeIcon icon={faCircleArrowRight} style={{ color: theme.palette.grey[400], fontSize: '18px' }} />
                      <Typography variant='body2'>PPE Review Pending</Typography>
                    </Stack>
                  </ListItem>
                </List>
              )}
            </Stack>
          </Box>
        </Box>
      </Stack>
    </Stack>
  );
};

export default SafetyResponse;
