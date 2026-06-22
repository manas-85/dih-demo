'use client';

import { useParams } from 'next/navigation';
import { Stack, Typography } from '@mui/material';
import Link from '@mui/material/Link';
import { RouterLink } from 'src/components/router-link';
import { paths } from '@/paths';
import { getContactById } from '../contact-data';
import { ContactDetailView } from '../contact-detail-view';

export default function Page() {
  const params = useParams<{ contactId: string }>();
  const contactId = Number(params.contactId);
  const contact = Number.isFinite(contactId) ? getContactById(contactId) : undefined;

  if (!contact) {
    return (
      <Stack spacing={2} sx={{ px: { xs: 1.5, md: 2.5 }, py: 4 }}>
        <Typography variant='h6' color='text.primary'>
          Contact not found
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          The requested contact could not be found.{' '}
          <Link component={RouterLink} href={paths.dashboard.atlasContacts} underline='hover'>
            Return to contacts
          </Link>
        </Typography>
      </Stack>
    );
  }

  return <ContactDetailView contact={contact} />;
}
