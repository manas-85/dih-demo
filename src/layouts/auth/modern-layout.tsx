'use client';

import type { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { Button } from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import { Card, useMediaQuery } from '@mui/material';

interface LayoutProps {
  children: ReactNode;
}

export const ModernLayout: FC<LayoutProps> = props => {
  const { children } = props;
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
  const mobileSize = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down(431)
  );

  return (
    <Box
      sx={{
        backgroundColor: 'background.default',
      }}
    >
      <Stack
        display="flex"
        sx={{ height: macDown ? 'calc(100vh - 60px)' : 'calc(100vh - 90px)' }}
      >
        <Stack
          alignItems="center"
          display="flex"
          justifyContent="space-around"
          justifyItems="center"
          sx={{ height: '100%' }}
        >
          <Box
            mt={mobileSize ? 6 : 0}
            sx={{
              display: 'inline-flex',
            }}
          >
            <img
              src="/assets/logos/logo-fieldforce.svg"
              style={{ width: macDown ? '130px' : '130px' }}
              alt="Fieldforce"
            />
          </Box>
          <Box
            sx={{
              width: macDown && !mobileSize ? 500 : mobileSize ? 380 : 500,
              height: macDown ? 'calc(100vh - 170px)' : 'calc(100vh - 200px)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Stack
              sx={{
                width: '100%',
                maxWidth: 500,
                height: macDown ? '462px' : '462px',
                borderRadius: '15px',
              }}
            >
              <Card
                sx={{
                  width: '100%',
                  height: '100%',
                  padding: macDown ? '24px' : '28px',
                  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                }}
              >
                {children}
              </Card>
            </Stack>
          </Box>
        </Stack>
        <Stack
          gap={2}
          alignItems="center"
          sx={{
            width: '100vw',
            left: 0,
            position: 'fixed',
            bottom: mobileSize ? '36px' : '16px',
          }}
        >
          <Stack
            direction={mobileSize ? 'column' : 'row'}
            alignItems="center"
            gap={1}
          >
            {mobileSize && (
              <Stack direction="row" gap={1}>
                <Button
                  variant="text"
                  size="small"
                  sx={{
                    fontSize: '13px',
                    color: 'inherit',
                    fontWeight: 600,
                  }}
                >
                  Help
                </Button>
                <Button
                  variant="text"
                  size="small"
                  sx={{
                    fontSize: '13px',
                    color: 'inherit',
                    fontWeight: 600,
                  }}
                >
                  Privacy
                </Button>
                <Button
                  variant="text"
                  size="small"
                  sx={{
                    fontSize: '13px',
                    color: 'inherit',
                    fontWeight: 600,
                  }}
                >
                  Terms
                </Button>
              </Stack>
            )}

            <Typography
              variant="body2"
              sx={{ color: theme => theme.palette.grey[700] }}
            >
              © {new Date().getFullYear()} Fieldforce Inc. All rights reserved.
            </Typography>
            {!mobileSize && (
              <>
                <Button
                  variant="text"
                  size="small"
                  sx={{
                    fontSize: '13px',
                    color: 'inherit',
                    fontWeight: 600,
                  }}
                >
                  Help
                </Button>
                <Button
                  variant="text"
                  size="small"
                  sx={{
                    fontSize: '13px',
                    color: 'inherit',
                    fontWeight: 600,
                  }}
                >
                  Privacy
                </Button>
                <Button
                  variant="text"
                  size="small"
                  sx={{
                    fontSize: '13px',
                    color: 'inherit',
                    fontWeight: 600,
                  }}
                >
                  Terms
                </Button>
              </>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
};
