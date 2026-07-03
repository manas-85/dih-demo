'use client';

import { useParams } from 'next/navigation';
import NextLink from 'next/link';
import { Link, Stack, Typography } from '@mui/material';

import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { paths } from '@/paths';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { atlasContactsCaptionSx } from '../atlas-contacts-theme';
import { getContactById } from '../contact-data';
import { ContactDetailView } from '../contact-detail-view';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

export default function Page() {
  const params = useParams<{ contactId: string }>();
  const contactId = Number(params.contactId);
  const contact = Number.isFinite(contactId) ? getContactById(contactId) : undefined;

  if (!contact) {
    return (
      <DashboardPageShell search={false}>
        <Stack spacing={1.5}>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            Contact not found
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
            The requested contact could not be found.{' '}
            <Link component={NextLink} href={paths.dashboard.atlasContacts} sx={{ ...captionSx, fontWeight: 600 }} underline='hover'>
              Return to contacts
            </Link>
          </Typography>
        </Stack>
      </DashboardPageShell>
    );
  }

  return <ContactDetailView contact={contact} />;
}
