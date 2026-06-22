export type ContactRow = {
  id: number;
  name: string;
  category: string;
  lastSeen: string;
  owner: string;
  source: string;
  activeWithin: string;
  project: string;
  interactions: number;
};

export type ContactInteractionType = 'SENT' | 'RECEIVED' | "CC'D";

export type ContactInteraction = {
  type: ContactInteractionType;
  subject: string;
  participants: string;
  date: string;
};

export const TOTAL_CONTACTS = 3959;

export const TAG_ACCENT_COLORS = ['#0B7EA4', '#D97706', '#B28900', '#8E44AD', '#B34E68', '#C0567A', '#0F766E', '#2563EB'];

const BASE_CONTACTS: Omit<ContactRow, 'id' | 'lastSeen' | 'interactions'>[] = [
  { name: 'Dan Ryan', category: 'Deal Counterparties', owner: 'Ghalia Homsi', source: 'Rule', activeWithin: 'Last 24h', project: 'MESEC' },
  { name: 'Dergacheva, Anastasia', category: 'Legal Counsel', owner: 'Tareq Mazhar', source: 'Exclusive', activeWithin: 'Last 7 days', project: 'TPL' },
  { name: 'Philippe Berard', category: 'Financial Advisors', owner: 'Iyad Mazhar', source: 'Note', activeWithin: 'Last 30 days', project: 'COPPER' },
  { name: 'Aya Khirfan', category: 'DIH Internal', owner: 'Omar (Admin)', source: 'VDR', activeWithin: 'Last 7 days', project: 'IKIGAI' },
  { name: 'Nick Withers', category: 'Technology & Platforms', owner: 'Basit Malik', source: 'Term Sheet', activeWithin: 'Any time', project: 'INORSA' },
  { name: 'Gus Atiyah', category: 'Banks & Lenders', owner: 'Philippe Berard', source: 'Payment', activeWithin: 'Last 24h', project: 'HEIRLOOM' },
  { name: 'Omar Said', category: 'Audit, Tax & Accounting', owner: 'Will Stocker', source: 'Rule', activeWithin: 'Any time', project: 'SUNFLOWER' },
  { name: 'Kinah Khoury', category: 'Legal Counsel', owner: 'Raja Gedeon', source: 'Exclusive', activeWithin: 'Last 30 days', project: 'GCC TELECOM' },
];

export const formatDateTime = (d: Date) =>
  d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatShortDate = (value: string) => value.split(',')[0]?.trim() || value;

export function buildGeneratedContacts(): ContactRow[] {
  return Array.from({ length: TOTAL_CONTACTS }, (_, idx) => {
    const base = BASE_CONTACTS[idx % BASE_CONTACTS.length];
    const daysAgo = idx % 64;
    const hoursAgo = idx % 19;
    const lastSeenDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000 - hoursAgo * 60 * 60 * 1000);
    const interactions = 40 + ((idx * 7) % 9000);

    return {
      id: idx + 1,
      name: base.name,
      category: base.category,
      lastSeen: formatDateTime(lastSeenDate),
      owner: base.owner,
      source: base.source,
      activeWithin: base.activeWithin,
      project: base.project,
      interactions,
    };
  });
}

export function getContactById(id: number): ContactRow | undefined {
  if (!Number.isFinite(id) || id < 1 || id > TOTAL_CONTACTS) return undefined;
  return buildGeneratedContacts().find(contact => contact.id === id);
}

export function getContactEmail(contact: ContactRow) {
  if (contact.name === 'Dan Ryan') return 'dan@digitalinfra.com';

  const slug = contact.name
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .trim()
    .split(/\s+/)[0];

  return `${slug}@${contact.project.toLowerCase().replace(/\s+/g, '')}.com`;
}

export function getProfileCategory(contact: ContactRow) {
  if (contact.name === 'Dan Ryan') return 'DihInternalTeam';
  return contact.category.replace(/\s+/g, '');
}

export function getCompanyFromContact(contact: ContactRow) {
  if (contact.name === 'Dan Ryan') return 'Digital Infra';
  return contact.project;
}

export function getContactInteractions(contact: ContactRow): ContactInteraction[] {
  if (contact.name === 'Dan Ryan') {
    return [
      {
        type: 'SENT',
        subject: 'Lazard Transaction Announcement | Motivair Acquired by Schneider Electric',
        participants: 'Received: ghalia, iyad',
        date: 'Oct 18, 2024',
      },
      {
        type: 'SENT',
        subject: 'Re: France Offsite Meeting',
        participants: 'Received: iyad, tareq',
        date: 'Nov 18, 2022',
      },
      {
        type: "CC'D",
        subject: 'Re: Invicta LOI',
        participants: 'CC: omar, iyad',
        date: 'Oct 05, 2022',
      },
      {
        type: 'RECEIVED',
        subject: 'Re: NDA',
        participants: 'Received: omar',
        date: 'Aug 19, 2022',
      },
      {
        type: "CC'D",
        subject: 'RE: NDA',
        participants: 'CC: omar',
        date: 'Aug 19, 2022',
      },
    ];
  }

  const ownerSlug = contact.owner.split(' ')[0]?.toLowerCase() || 'team';
  return [
    {
      type: 'RECEIVED',
      subject: `Re: ${contact.project} update`,
      participants: `Received: ${ownerSlug}`,
      date: formatShortDate(contact.lastSeen),
    },
    {
      type: 'SENT',
      subject: `${contact.project} follow-up`,
      participants: `Received: ${ownerSlug}, ops`,
      date: formatShortDate(contact.lastSeen),
    },
    {
      type: "CC'D",
      subject: `Fwd: ${contact.category} thread`,
      participants: `CC: ${ownerSlug}`,
      date: formatShortDate(contact.lastSeen),
    },
  ];
}
