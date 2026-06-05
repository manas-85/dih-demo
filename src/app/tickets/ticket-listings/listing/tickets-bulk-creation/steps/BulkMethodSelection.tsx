'use client';

import React, { useState, FC } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
  SvgIcon,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMemo, faListCheck } from '@fortawesome/pro-light-svg-icons';

interface BulkMethodSelectionProps {
  onNext?: () => void | any;
  onSelectMethod: (method: string) => void;
  onUpdateStepper?: (type: string, workflow: string) => void;
  resetForm?: boolean;
  setSelectedTicketType: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedTicketForm: React.Dispatch<React.SetStateAction<string[]>>;
}

export const BulkMethodSelection: FC<BulkMethodSelectionProps> = ({
  onNext,
  onSelectMethod,
  onUpdateStepper,
  resetForm = false,
  setSelectedTicketType,
  setSelectedTicketForm,
}) => {
  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));

  const [hover1, setHover1] = useState(false);
  const [hover2, setHover2] = useState(false);

  return (
    <Box
      sx={{
        width: '100%',
        height: 'calc(100dvh - 200px)',
        marginBottom: '8px !important',
      }}
    >
      <Stack my={laptopSmallSize ? 8 : 24} alignItems='center' sx={{ width: '100%' }}>
        <Grid xl={8} lg={12} sx={{ margin: 'auto' }}>
          <Stack display='flex' justifyContent='center' gap={7} direction='row' alignItems='center' sx={{ minWidth: '70%' }}>
            <Box
              sx={{ height: '330px', width: '300px', position: 'relative' }}
              onMouseEnter={() => setHover2(true)}
              onMouseLeave={() => setHover2(false)}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  border: hover2 ? `2px solid ${theme.palette.primary.main}` : 'none',
                  borderRadius: '20px',
                  pointerEvents: 'none',
                }}
              />
              <Card sx={{ height: '100%', width: '100%' }}>
                <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                  <Stack
                    sx={{
                      height: '80px',
                      width: '80px',
                      backgroundColor: 'primary.main',
                      borderRadius: '20px',
                    }}
                  >
                    <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                      <FontAwesomeIcon icon={faListCheck} />
                    </SvgIcon>
                  </Stack>
                  <Stack my={3} gap={1} sx={{ width: '100%', height: '98px' }}>
                    <Typography variant='h6'>Bulk Upload</Typography>
                    <Typography variant='body2'>Upload an Excel file to create tickets in bulk</Typography>
                  </Stack>
                  {hover2 && (
                    <Button
                      variant='contained'
                      sx={{ transition: 'opacity 0.3s', opacity: hover2 ? 1 : 0 }}
                      onClick={() => {
                        if (onNext) {
                          onNext();
                          onSelectMethod('Bulk Upload');
                          onUpdateStepper?.('Bulk Upload', 'CSV');
                        }
                      }}
                    >
                      Continue
                    </Button>
                  )}
                </CardContent>
              </Card>
            </Box>

            <Box
              sx={{
                height: '330px',
                width: '300px',
                position: 'relative',
                cursor: 'pointer',
              }}
              onMouseEnter={() => setHover1(true)}
              onMouseLeave={() => setHover1(false)}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  border: hover1 ? `2px solid ${theme.palette.primary.main}` : 'none',
                  borderRadius: '20px',
                  pointerEvents: 'none',
                }}
              />
              <Card sx={{ height: '100%', width: '100%' }}>
                <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                  <Stack
                    sx={{
                      height: '80px',
                      width: '80px',
                      backgroundColor: 'success.main',
                      borderRadius: '20px',
                    }}
                  >
                    <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                      <FontAwesomeIcon icon={faMemo} />
                    </SvgIcon>
                  </Stack>
                  <Stack my={3} gap={1} sx={{ width: '100%', height: '98px' }}>
                    <Typography variant='h6'>Step-by-Step Guide</Typography>
                    <Typography variant='body2'>Follow a simple, step-by-step process to create bulk tickets in the system</Typography>
                  </Stack>
                  {hover1 && (
                    <Button
                      variant='contained'
                      sx={{ transition: 'opacity 0.3s', opacity: hover1 ? 1 : 0 }}
                      onClick={() => {
                        if (onNext) {
                          onNext();
                          onSelectMethod('Step-by-Step Guide');
                          onUpdateStepper?.('', '');
                        }
                        if (resetForm) {
                          setSelectedTicketForm(['']);
                          setSelectedTicketType(['']);
                        }
                      }}
                    >
                      Continue
                    </Button>
                  )}
                </CardContent>
              </Card>
            </Box>
          </Stack>
        </Grid>
      </Stack>
    </Box>
  );
};
