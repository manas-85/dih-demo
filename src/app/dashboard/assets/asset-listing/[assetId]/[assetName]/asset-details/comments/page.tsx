'use client';

import React, { useEffect } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { Box, Button, Stack, Avatar, Typography, Link, TextField, Card } from '@mui/material';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { Scrollbar } from 'src/components/scrollbar';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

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
                    href={paths.dashboard.assets.assetManagement.index}
                    variant="h2"
                  >
                    Assets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                      Baseband Unit -48 VDC
                  </Link>
                </Breadcrumbs>
                <FavIcon />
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
      <Card sx={{ padding: 2 }}>
        <Scrollbar sx={{ maxHeight: 'calc(100dvh - 354px)', minHeight: 'calc(100dvh - 354px)' }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: (theme) => theme.palette.grey[500],
              mb: 3,
              textTransform: 'uppercase',
            }}
          >
            16/09/2024
          </Typography>
          <Stack
            alignItems="flex-start"
            direction="row"
            spacing={2}
            mt={2}
          >
            <Avatar src="">DT</Avatar>
            <Stack
              spacing={1}
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                borderRadius: 1,
                flexGrow: 1,
                p: 2,
              }}
            >
              <Stack
                alignItems="center"
                direction="row"
                spacing={1}
              >
                <Link
                  color="text.primary"
                  href="#"
                  variant="subtitle2"
                >
                  David Taylor
                </Link>
                <Box sx={{ flexGrow: 1 }} />
                <Typography
                  color="text.secondary"
                  variant="caption"
                >
                  02:01 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
              The Baseband Unit has been successfully installed at Site 102 and is operational
              </Typography>
            </Stack>
          </Stack>
          <Stack
            alignItems="flex-start"
            direction="row"
            spacing={2}
            mt={2}
          >
            <Avatar src="">AC</Avatar>
            <Stack
              spacing={1}
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                borderRadius: 1,
                flexGrow: 1,
                p: 2,
              }}
            >
              <Stack
                alignItems="center"
                direction="row"
                spacing={1}
              >
                <Link
                  color="text.primary"
                  href="#"
                  variant="subtitle2"
                >
                  Amy Clarkson
                </Link>
                <Box sx={{ flexGrow: 1 }} />
                <Typography
                  color="text.secondary"
                  variant="caption"
                >
                  05:20 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
              Cabling for the Baseband Unit completed & is ready for power-up and testing
              </Typography>
            </Stack>
          </Stack>
          <Stack
            alignItems="flex-start"
            direction="row"
            spacing={2}
            mt={2}
          >
            <Avatar src="">JB</Avatar>
            <Stack
              spacing={1}
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                borderRadius: 1,
                flexGrow: 1,
                p: 2,
              }}
            >
              <Stack
                alignItems="center"
                direction="row"
                spacing={1}
              >
                <Link
                  color="text.primary"
                  href="#"
                  variant="subtitle2"
                >
                  James Brook 
                </Link>
                <Box sx={{ flexGrow: 1 }} />
                <Typography
                  color="text.secondary"
                  variant="caption"
                >
                  07:39 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
              Installation delayed due to incorrect mounting brackets. Rescheduled for next week
              </Typography>
            </Stack>
          </Stack>
          <Stack
            alignItems="flex-start"
            direction="row"
            spacing={2}
            mt={2}
          >
            <Avatar src="">GR</Avatar>
            <Stack
              spacing={1}
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                borderRadius: 1,
                flexGrow: 1,
                p: 2,
              }}
            >
              <Stack
                alignItems="center"
                direction="row"
                spacing={1}
              >
                <Link
                  color="text.primary"
                  href="#"
                  variant="subtitle2"
                >
                 Grace Rusell
                </Link>
                <Box sx={{ flexGrow: 1 }} />
                <Typography
                  color="text.secondary"
                  variant="caption"
                >
                  03:30 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
              Baseband Unit aligned with the network rack. All connections are secure
              </Typography>
            </Stack>
          </Stack>
          <Stack
            alignItems="flex-start"
            direction="row"
            spacing={2}
            mt={2}
          >
            <Avatar src="">ZJ</Avatar>
            <Stack
              spacing={1}
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                borderRadius: 1,
                flexGrow: 1,
                p: 2,
              }}
            >
              <Stack
                alignItems="center"
                direction="row"
                spacing={1}
              >
                <Link
                  color="text.primary"
                  href="#"
                  variant="subtitle2"
                >
             Zoe Jackson
                </Link>
                <Box sx={{ flexGrow: 1 }} />
                <Typography
                  color="text.secondary"
                  variant="caption"
                >
                  09:00 AM
                </Typography>
              </Stack>
              <Typography variant="body2">
              Unit installed but awaiting final integration with the radio module
              </Typography>
            </Stack>
          </Stack>
        </Scrollbar>

        <Stack
          alignItems="flex-start"
          direction="row"
          spacing={2}
          mt={3}
        >
          <Avatar
            src=""
            sx={{
              height: 40,
              width: 40,
            }}
          >
            DT
          </Avatar>
          <Stack
            spacing={3}
            sx={{ flexGrow: 1 }}
          >
            <TextField
              fullWidth
              multiline
              placeholder="Type your Comment"
              rows={3}
              variant="outlined"
            />
            <Stack
              alignItems="center"
              direction="row"
              justifyContent="space-between"
              spacing={3}
            >
              <div>
                <Button variant="contained">Send</Button>
              </div>
            </Stack>
          </Stack>
        </Stack>
      </Card>
    </>
  );
};

export default Page;
