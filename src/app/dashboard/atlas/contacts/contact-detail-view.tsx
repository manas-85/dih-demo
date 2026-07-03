'use client';

import { useEffect, useMemo } from 'react';
import NextLink from 'next/link';
import {
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Link,
  Stack,
  Typography,
} from '@mui/material';

import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { paths } from '@/paths';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { atlasContactsCaptionSx } from './atlas-contacts-theme';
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

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const fieldValueSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  fontWeight: 700,
  lineHeight: 1.4,
} as const;

const detailGridSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
  width: '100%',
  minWidth: 0,
} as const;

const fieldsGridSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
  width: '100%',
  minWidth: 0,
} as const;

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card sx={{ ...dashboardElevatedCardSx, height: '100%', minWidth: 0 }}>
      <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
        <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1.25 }}>
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', mb: 0.25 }}>
        {label}
      </Typography>
      <Typography sx={{ ...fieldValueSx, color: 'text.primary' }}>{value}</Typography>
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
        borderRadius: '999px',
        ...captionSx,
        fontWeight: 700,
        letterSpacing: '0.04em',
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
        py: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 'none', pb: 0 },
      }}
    >
      <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1.5}>
        <Stack alignItems='flex-start' direction='row' spacing={1} sx={{ flex: 1, minWidth: 0 }}>
          <InteractionTypePill type={interaction.type} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ ...fieldValueSx, color: 'text.primary' }}>{interaction.subject}</Typography>
            {participants ? (
              <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.25 }}>
                {participants.label} {participants.names}
              </Typography>
            ) : (
              <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', mt: 0.25 }}>
                {interaction.participants}
              </Typography>
            )}
          </Box>
        </Stack>
        <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, pt: 0.25, whiteSpace: 'nowrap' }}>
          {interaction.date}
        </Typography>
      </Stack>
    </Box>
  );
}

export function ContactDetailView({ contact }: { contact: ContactRow }) {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const interactions = useMemo(() => getContactInteractions(contact), [contact]);
  const contactEmail = getContactEmail(contact);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <Stack spacing={0.35} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...dashboardSectionTitleSx,
              color: 'text.secondary',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.sectionLabel,
              letterSpacing: '0.08em',
              lineHeight: 1.3,
              textTransform: 'uppercase',
            }}
          >
            DIH Atlas
          </Typography>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
              fontWeight: 700,
              letterSpacing: '-0.01em',
              lineHeight: 1.2,
            }}
          >
            {contact.name}
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            {contactEmail}
          </Typography>
        </Stack>
      );
    }
  }, [contact.name, contactEmail, isMounted, setComponent]);

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.5}>
        <Breadcrumbs
          aria-label='contact breadcrumb'
          separator={
            <Typography component='span' sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1 }}>
              /
            </Typography>
          }
          sx={{
            '& .MuiBreadcrumbs-ol': {
              alignItems: 'center',
              flexWrap: 'nowrap',
            },
            '& .MuiBreadcrumbs-li': {
              alignItems: 'center',
              display: 'inline-flex',
            },
            '& .MuiBreadcrumbs-separator': {
              mx: 0.5,
            },
          }}
        >
          <Link
            component={NextLink}
            href={paths.dashboard.atlasContacts}
            sx={{
              ...captionSx,
              alignItems: 'center',
              color: 'text.secondary',
              display: 'inline-flex',
              lineHeight: 1,
              textDecoration: 'none',
            }}
            underline='hover'
          >
            Contacts
          </Link>
          <Typography component='span' sx={{ ...captionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1 }}>
            {contact.name}
          </Typography>
        </Breadcrumbs>

        <Box sx={detailGridSx}>
          <DetailSection title='Profile'>
            <Box sx={fieldsGridSx}>
              <DetailField label='Name' value={contact.name} />
              <DetailField label='Email' value={contactEmail} />
              <DetailField label='Category' value={getProfileCategory(contact)} />
              <DetailField label='Owner' value={contact.owner === 'Unassigned' ? 'No owner' : contact.owner} />
            </Box>
          </DetailSection>

          <DetailSection title='Recent Interactions'>
            {interactions.slice(0, 3).map(interaction => (
              <InteractionRow key={`${interaction.type}-${interaction.subject}`} interaction={interaction} />
            ))}
          </DetailSection>
        </Box>

        <Box sx={detailGridSx}>
          <DetailSection title='Identity'>
            <Box sx={fieldsGridSx}>
              <DetailField label='Domain' value={contactEmail.split('@')[1] ?? '—'} />
              <DetailField label='Company' value={getCompanyFromContact(contact)} />
              <DetailField label='Role' value='—' />
              <DetailField label='Shared inbox' value='Yes' />
              <DetailField label='Freemail' value='No' />
            </Box>
          </DetailSection>

          <DetailSection title='Categorisation'>
            <Box sx={fieldsGridSx}>
              <DetailField label='Source' value={contact.source} />
              <DetailField label='Confidence' value={contact.source === 'Rule' ? '1.00' : '0.85'} />
              <DetailField label='Classified at' value={formatShortDate(contact.lastSeen)} />
            </Box>
          </DetailSection>
        </Box>

        <Box sx={detailGridSx}>
          <DetailSection title='Ownership'>
            <DetailField label='Source' value={contact.owner === 'Unassigned' ? 'Unassigned' : contact.owner} />
          </DetailSection>

          <DetailSection title='Activity'>
            <Box sx={fieldsGridSx}>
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
            </Box>
          </DetailSection>
        </Box>

        {interactions.length > 3 ? (
          <DetailSection title='More Interactions'>
            {interactions.slice(3).map(interaction => (
              <InteractionRow key={`${interaction.type}-${interaction.subject}-more`} interaction={interaction} />
            ))}
          </DetailSection>
        ) : null}
      </Stack>
    </DashboardPageShell>
  );
}
