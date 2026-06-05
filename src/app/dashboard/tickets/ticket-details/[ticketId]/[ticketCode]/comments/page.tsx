'use client';

import React, { useEffect } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { Box, Button, Stack, Avatar, Typography, Link, TextField, Card } from '@mui/material';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui/ui-context';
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
                    href={paths.dashboard.tickets.index}
                    variant="h2"
                  >
                    Tickets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    T00585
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
        <Scrollbar sx={{ maxHeight: 'calc(100dvh - 360px)', minHeight: 'calc(100dvh - 360px)' }}>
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
                  06:05 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
                As of today, 100% of the planned site survey tasks have been completed. All
                identified issues have been reported and logged.
              </Typography>
            </Stack>
          </Stack>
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
                  04:55 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
                The Cabinet Backup Power verification failed, and it was marked as &apos;Not
                Acceptable.&apos; I will schedule a follow-up inspection once the power unit is
                repaired or replaced.
              </Typography>
            </Stack>
          </Stack>
          <Stack
            alignItems="flex-start"
            direction="row"
            spacing={2}
            mt={2}
          >
            <Avatar src="">EW</Avatar>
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
                  Eva Wilson
                </Link>
                <Box sx={{ flexGrow: 1 }} />
                <Typography
                  color="text.secondary"
                  variant="caption"
                >
                  03:37 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
                Battery Manufacturer information is missing and needs to be updated in the report.
                Please ensure that all equipment specifications are complete.
              </Typography>
            </Stack>
          </Stack>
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
                  02:45 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
                Filter cleaning has been completed, and the status has been updated to
                &apos;Corrected&apos;. All components are now functioning as expected.
              </Typography>
            </Stack>
          </Stack>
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
                  12:55 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
                Visual inspection of Antenna and Coaxial Cable showed issues that were marked as
                &apos;Not Acceptable.&apos; These need to be addressed immediately to avoid
                potential downtime.
              </Typography>
            </Stack>
          </Stack>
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
                  12:25 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
                The status has been updated to &apos;In Progress&apos; following the successful
                initiation of the assigned ticket.
              </Typography>
            </Stack>
          </Stack>

          <Typography
            variant="subtitle2"
            sx={{
              color: (theme) => theme.palette.grey[500],
              my: 3,
              textTransform: 'uppercase',
            }}
          >
            15/09/2024
          </Typography>
          <Stack
            alignItems="flex-start"
            direction="row"
            spacing={2}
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
                  Eva Wilson
                </Link>
                <Box sx={{ flexGrow: 1 }} />
                <Typography
                  color="text.secondary"
                  variant="caption"
                >
                  06:58 PM
                </Typography>
              </Stack>
              <Typography variant="body2">
                Ensure the maintenance covers antennas, base stations, and the power system. Please
                document all findings and actions taken.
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
