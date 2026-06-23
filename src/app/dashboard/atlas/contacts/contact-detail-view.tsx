'use client';

import { useEffect, useMemo } from 'react';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Box, Card, Stack, Typography, useTheme } from '@mui/material';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { RouterLink } from 'src/components/router-link';
import { paths } from '@/paths';
import {
  formatShortDate,
  getCompanyFromContact,
  getContactEmail,
  getContactInteractions,
  getProfileCategory,
  type ContactInteraction,
  type ContactInteractionType,
  type ContactRow,
} from './contact-data';

const sectionLabelSx = {
  variant: 'subtitle2' as const,
  color: 'primary.main',
  fontWeight: 700,
  fontSize: '16px',
  textTransform: 'capitalize',
  display: 'block',
  mb: 1,
};

const sectionPanelSx = {
  bgcolor: 'grey.100',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
};

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography {...sectionLabelSx}>{title}</Typography>
      <Box sx={sectionPanelSx}>{children}</Box>
    </Box>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant='body2' color='text.secondary' display='block' sx={{ fontSize: '14px', mb: 0.25, lineHeight: 1.4 }}>
        {label}
      </Typography>
      <Typography variant='body2' fontWeight={700} sx={{ color: 'text.primary', fontSize: '16px', lineHeight: 1.4 }}>
        {value}
      </Typography>
    </Box>
  );
}

function InteractionTypePill({ type }: { type: ContactInteractionType }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 22,
        px: 0.75,
        borderRadius: 1,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.4,
        color: 'text.secondary',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        flexShrink: 0,
      }}
    >
      {type}
    </Box>
  );
}

function parseParticipants(participants: string): { label: string; names: string } | null {
  const colonIndex = participants.indexOf(':');
  if (colonIndex === -1) return null;
  return {
    label: participants.slice(0, colonIndex + 1),
    names: participants.slice(colonIndex + 1).trim(),
  };
}

function InteractionRow({ interaction }: { interaction: ContactInteraction }) {
  const participants = parseParticipants(interaction.participants);

  return (
    <Box
      sx={{
        py: 1.25,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 'none', pb: 0 },
      }}
    >
      <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={1.5}>
        <Stack direction='row' spacing={1} alignItems='flex-start' sx={{ minWidth: 0, flex: 1 }}>
          <InteractionTypePill type={interaction.type} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant='body2' fontWeight={700} sx={{ fontSize: '16px', lineHeight: 1.4 }}>
              {interaction.subject}
            </Typography>
            {participants ? (
              <Typography component='div' sx={{ mt: 0.25, lineHeight: 1.4 }}>
                <Box component='span' sx={{ fontSize: '14px', color: 'text.secondary' }}>
                  {participants.label}{' '}
                </Box>
                <Box component='span' sx={{ fontSize: '14px', color: 'text.secondary' }}>
                  {participants.names}
                </Box>
              </Typography>
            ) : (
              <Typography variant='body2' color='text.secondary' display='block' sx={{ fontSize: '14px', mt: 0.25, lineHeight: 1.4 }}>
                {interaction.participants}
              </Typography>
            )}
          </Box>
        </Stack>
        <Typography variant='body2' color='text.secondary' sx={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0, pt: 0.25, lineHeight: 1.4 }}>
          {interaction.date}
        </Typography>
      </Stack>
    </Box>
  );
}

function ContactDetailBreadcrumb({ contactName }: { contactName: string }) {
  return (
    <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
      <Link
        color='text.primary'
        component={RouterLink}
        href={paths.dashboard.atlasContacts}
        variant='h2'
        sx={{ textDecoration: 'none', textTransform: 'none', fontWeight: 500, fontSize: '20px' }}
      >
        Contacts
      </Link>
      <Typography color='text.primary' fontWeight={700} sx={{ fontSize: '20px' }}>
        {contactName}
      </Typography>
    </Breadcrumbs>
  );
}

export function ContactDetailView({ contact }: { contact: ContactRow }) {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const interactions = useMemo(() => getContactInteractions(contact), [contact]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(<NavInfo title={<ContactDetailBreadcrumb contactName={contact.name} />} showProjectInfo={true} subTitle={getContactEmail(contact)} />);
    }
  }, [contact, isMounted, setComponent]);

  return (
    <Stack spacing={2} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mt: -2,
          mx: { xs: -1.5, md: -2.5 },
          mb: 2,
        }}
      />
      <Card sx={{ borderRadius: 2, p: { xs: 2, md: 3 } }}>
        <Stack spacing={3}>
          <DetailSection title='Profile'>
            <Stack spacing={2}>
              <DetailField label='Name' value={contact.name} />
              <DetailField label='Email' value={getContactEmail(contact)} />
              <DetailField label='Category' value={getProfileCategory(contact)} />
              <DetailField label='Owner' value={contact.owner === 'Unassigned' ? 'No owner' : contact.owner} />
            </Stack>
          </DetailSection>

          <DetailSection title='Recent Interactions'>
            {interactions.slice(0, 3).map(interaction => (
              <InteractionRow key={`${interaction.type}-${interaction.subject}`} interaction={interaction} />
            ))}
          </DetailSection>

          <DetailSection title='Identity'>
            <Stack spacing={2}>
              <DetailField label='Domain' value={getContactEmail(contact).split('@')[1] ?? '—'} />
              <DetailField label='Company' value={getCompanyFromContact(contact)} />
              <DetailField label='Role' value='—' />
              <DetailField label='Shared inbox' value='Yes' />
              <DetailField label='Freemail' value='No' />
            </Stack>
          </DetailSection>

          <DetailSection title='Categorisation'>
            <Stack spacing={2}>
              <DetailField label='Source' value={contact.source} />
              <DetailField label='Confidence' value={contact.source === 'Rule' ? '1.00' : '0.85'} />
              <DetailField label='Classified at' value={formatShortDate(contact.lastSeen)} />
            </Stack>
          </DetailSection>

          <DetailSection title='Ownership'>
            <DetailField label='Source' value={contact.owner === 'Unassigned' ? 'Unassigned' : contact.owner} />
          </DetailSection>

          <DetailSection title='Activity'>
            <Stack spacing={2}>
              <DetailField
                label='First seen'
                value={new Date(Date.now() - contact.id * 86400000).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              />
              <DetailField label='Last seen' value={formatShortDate(contact.lastSeen)} />
              <DetailField label='Interactions' value={contact.interactions.toLocaleString()} />
            </Stack>
          </DetailSection>

          {interactions.length > 3 && (
            <DetailSection title='More Interactions'>
              {interactions.slice(3).map(interaction => (
                <InteractionRow key={`${interaction.type}-${interaction.subject}-more`} interaction={interaction} />
              ))}
            </DetailSection>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}
