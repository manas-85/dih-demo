'use client';

import { useState, type ReactNode } from 'react';
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxesStacked, faClipboardListCheck, faTruckArrowRight } from '@fortawesome/pro-light-svg-icons';
import Grid from '@mui/material/Unstable_Grid2';
import { Scrollbar } from '@/components/scrollbar';

interface TicketLinkagesProps {
  ticketTypeId: string;
}

interface LinkageOption {
  id: string;
  title: string;
  description: string;
  icon: () => ReactNode;
  enabledByDefault: boolean;
}

const linkageOptions: LinkageOption[] = [
  {
    id: 'assets',
    title: 'Assets',
    description: 'Link this ticket type to assets in your inventory for lifecycle tracking',
    icon: () => <FontAwesomeIcon icon={faBoxesStacked} style={{ fontSize: '20px' }} />,
    enabledByDefault: true,
  },
  {
    id: 'asset-move-requests',
    title: 'Move Requests',
    description: 'Track asset movements and transfers initiated from this ticket type',
    icon: () => <FontAwesomeIcon icon={faTruckArrowRight} style={{ fontSize: '20px' }} />,
    enabledByDefault: false,
  },
  {
    id: 'tickets',
    title: 'Tickets',
    description: 'Associate other tickets with this ticket type for execution and follow-up',
    icon: () => <FontAwesomeIcon icon={faClipboardListCheck} style={{ fontSize: '20px' }} />,
    enabledByDefault: false,
  },
];

const cardHeaderSx = {
  p: 3,
  '& .MuiCardHeader-content': {
    '& .MuiCardHeader-title': {
      marginBottom: '8px',
    },
  },
} as const;

export const TicketLinkages = ({ ticketTypeId: _ticketTypeId }: TicketLinkagesProps) => {
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(() =>
    linkageOptions.reduce<Record<string, boolean>>((acc, item) => {
      acc[item.id] = item.enabledByDefault;
      return acc;
    }, {})
  );

  const hasChanges = linkageOptions.some(option => enabledMap[option.id] !== option.enabledByDefault);

  const handleToggle = (id: string) => {
    setEnabledMap(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <>
      <Scrollbar sx={{ height: 'calc(100vh - 170px)', mt: 0, overflowX: 'hidden' }} autoHide={true}>
        <Grid container spacing={2} rowSpacing={2} mt={2}>
          <Grid
            xl={8}
            lg={8}
            md={12}
            sx={{
              margin: '0 auto',
              padding: '0 !important',
            }}
          >
            <Card>
              <CardHeader
                sx={cardHeaderSx}
                title='Linkages'
                subheader='Control how this ticket type connects to other entities across the platform.'
                titleTypographyProps={{
                  color: 'text.primary',
                  fontWeight: '600',
                  fontSize: '1.25rem',
                  variant: 'h6',
                }}
                subheaderTypographyProps={{
                  color: 'text.secondary',
                  variant: 'h6',
                }}
              />
              <Divider />
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      md: 'repeat(2, minmax(0, 1fr))',
                      xl: 'repeat(3, minmax(0, 1fr))',
                    },
                    gap: 2,
                  }}
                >
                  {linkageOptions.map(option => {
                    const isEnabled = enabledMap[option.id];

                    return (
                      <Card
                        key={option.id}
                        variant='outlined'
                        onClick={() => handleToggle(option.id)}
                        sx={theme => ({
                          p: 2.5,
                          cursor: 'pointer',
                          borderColor: isEnabled ? 'primary.main' : 'divider',
                          backgroundColor: isEnabled ? alpha(theme.palette.primary.main, 0.03) : 'background.paper',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            borderColor: isEnabled ? 'primary.main' : 'grey.300',
                          },
                        })}
                      >
                        <Stack spacing={2}>
                          <Stack direction='row' justifyContent='space-between' alignItems='flex-start'>
                            <Box
                              sx={theme => ({
                                width: 40,
                                height: 40,
                                borderRadius: 1.5,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: isEnabled ? 'primary.main' : alpha(theme.palette.text.primary, 0.06),
                                color: isEnabled ? 'primary.contrastText' : 'text.secondary',
                              })}
                            >
                              {option.icon()}
                            </Box>
                            <Switch size='small' checked={isEnabled} onClick={event => event.stopPropagation()} onChange={() => handleToggle(option.id)} />
                          </Stack>

                          <Box>
                            <Typography variant='subtitle1' sx={{ fontWeight: 600, fontSize: '1.15rem' }}>
                              {option.title}
                            </Typography>
                            <Typography variant='body2' sx={{ mt: 0.5, color: 'text.secondary' }}>
                              {option.description}
                            </Typography>
                          </Box>
                        </Stack>
                      </Card>
                    );
                  })}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Scrollbar>

      <Grid container spacing={0} mt={2}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
            <Button variant='text' color='inherit'>
              Cancel
            </Button>
            <Button variant='contained' color='primary' type='submit' disabled={!hasChanges}>
              Save
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};
