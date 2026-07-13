// ---------------------------------------------------------------------------
// Atlas module -- static demo mock data
// ---------------------------------------------------------------------------

// ---- Dashboard KPI cards --------------------------------------------------
export interface AtlasKpiCard {
  title: string;
  value: string;
  subtitle: string;
}

export const ATLAS_KPI_CARDS: AtlasKpiCard[] = [
  { title: 'Total contacts', value: '3,959', subtitle: '8 categories · 8 owners' },
  { title: 'Total interactions', value: '153,956', subtitle: '39 per contact avg' },
  { title: 'Active in last 24h', value: '86', subtitle: '2% of total' },
  { title: 'Categories', value: '8', subtitle: 'Top: Deal Counterparties (428)' },
];

// ---- Dashboard category / owner / project distributions -------------------
export interface AtlasBarItem {
  label: string;
  value: number;
}

export const ATLAS_CATEGORIES: AtlasBarItem[] = [
  { label: 'Deal Counterparties', value: 428 },
  { label: 'Technology & Platforms', value: 391 },
  { label: 'Legal Counsel', value: 342 },
  { label: 'Audit, Tax & Accounting', value: 214 },
  { label: 'Investors & Funds', value: 205 },
  { label: 'Banks & Lenders', value: 204 },
  { label: 'Financial Advisors', value: 140 },
  { label: 'DIH Internal', value: 59 },
];

export const ATLAS_OWNERS: AtlasBarItem[] = [
  { label: 'Ghalia Homsi', value: 658 },
  { label: 'Tareq Mazhar', value: 440 },
  { label: 'Iyad Mazhar', value: 400 },
  { label: 'Omar (Admin)', value: 352 },
  { label: 'Basit Malik', value: 194 },
  { label: 'Philippe Berard', value: 106 },
  { label: 'Will Stocker', value: 105 },
  { label: 'Raja Gedeon', value: 49 },
];

export const ATLAS_PROJECTS: AtlasBarItem[] = [
  { label: 'MESEC', value: 163 },
  { label: 'COPPER', value: 108 },
  { label: 'INORSA', value: 39 },
  { label: 'TPL', value: 27 },
  { label: 'IKIGAI', value: 24 },
  { label: 'HEIRLOOM', value: 22 },
  { label: 'SUNFLOWER', value: 13 },
  { label: 'GCC TELECOM', value: 4 },
];

// ---- Dashboard most-active contacts ---------------------------------------
export interface AtlasActiveContact {
  initials: string;
  name: string;
  organization: string;
  interactions: number;
}

export const ATLAS_ACTIVE_CONTACTS: AtlasActiveContact[] = [
  { initials: 'DR', name: 'Dan Ryan', organization: 'Digital Infra', interactions: 8881 },
  { initials: 'DA', name: 'Dergacheva, Anastasia', organization: 'Morgan, Lewis & Bockius LLP', interactions: 3661 },
  { initials: 'PB', name: 'Philippe Berard', organization: 'PwrHouseCo', interactions: 2636 },
  { initials: 'AK', name: 'Aya Khirfan', organization: 'Digital Infra', interactions: 2478 },
  { initials: 'NW', name: 'Nick Withers', organization: 'AOShearman', interactions: 2344 },
  { initials: 'GA', name: 'Gus Atiyah', organization: 'Shearman & Sterling LLP', interactions: 2043 },
];

// ---- Contact listings (grid data) -----------------------------------------
export interface AtlasContactRow {
  id: number;
  name: string;
  category: string;
  lastSeen: string;
  owner: string;
  source: string;
  activeWithin: string;
  project: string;
  interactions: number;
}

export const ATLAS_CONTACT_ROWS: AtlasContactRow[] = [
  { id: 1, name: 'Dan Ryan', category: 'Deal Counterparties', lastSeen: 'Jul 12, 2026, 09:14 AM', owner: 'Ghalia Homsi', source: 'Rule', activeWithin: 'Last 24h', project: 'MESEC', interactions: 8881 },
  { id: 2, name: 'Dergacheva, Anastasia', category: 'Legal Counsel', lastSeen: 'Jul 11, 2026, 03:42 PM', owner: 'Tareq Mazhar', source: 'Exclusive', activeWithin: 'Last 7 days', project: 'TPL', interactions: 3661 },
  { id: 3, name: 'Philippe Berard', category: 'Financial Advisors', lastSeen: 'Jul 10, 2026, 11:18 AM', owner: 'Iyad Mazhar', source: 'Note', activeWithin: 'Last 30 days', project: 'COPPER', interactions: 2636 },
  { id: 4, name: 'Aya Khirfan', category: 'DIH Internal', lastSeen: 'Jul 11, 2026, 06:55 PM', owner: 'Omar (Admin)', source: 'VDR', activeWithin: 'Last 7 days', project: 'IKIGAI', interactions: 2478 },
  { id: 5, name: 'Nick Withers', category: 'Technology & Platforms', lastSeen: 'Jun 28, 2026, 10:30 AM', owner: 'Basit Malik', source: 'Term Sheet', activeWithin: 'Any time', project: 'INORSA', interactions: 2344 },
  { id: 6, name: 'Gus Atiyah', category: 'Banks & Lenders', lastSeen: 'Jul 12, 2026, 08:22 AM', owner: 'Philippe Berard', source: 'Payment', activeWithin: 'Last 24h', project: 'HEIRLOOM', interactions: 2043 },
  { id: 7, name: 'Omar Said', category: 'Audit, Tax & Accounting', lastSeen: 'Jun 15, 2026, 04:10 PM', owner: 'Will Stocker', source: 'Rule', activeWithin: 'Any time', project: 'SUNFLOWER', interactions: 1847 },
  { id: 8, name: 'Kinah Khoury', category: 'Legal Counsel', lastSeen: 'Jul 05, 2026, 01:33 PM', owner: 'Raja Gedeon', source: 'Exclusive', activeWithin: 'Last 30 days', project: 'GCC TELECOM', interactions: 1412 },
  { id: 9, name: 'Caitlin Garzoli', category: 'Deal Counterparties', lastSeen: 'Jul 12, 2026, 10:05 AM', owner: 'Ghalia Homsi', source: 'Rule', activeWithin: 'Last 24h', project: 'KESTREL', interactions: 1289 },
  { id: 10, name: 'Jamie Ciciro', category: 'Investors & Funds', lastSeen: 'Jul 09, 2026, 02:20 PM', owner: 'Tareq Mazhar', source: 'Note', activeWithin: 'Last 7 days', project: 'MERIDIAN', interactions: 1156 },
  { id: 11, name: 'Mina Sreckovic', category: 'Deal Counterparties', lastSeen: 'Jul 08, 2026, 11:44 AM', owner: 'Iyad Mazhar', source: 'VDR', activeWithin: 'Last 7 days', project: 'MESEC', interactions: 982 },
  { id: 12, name: 'Tamir Meiri', category: 'Financial Advisors', lastSeen: 'Jul 07, 2026, 09:30 AM', owner: 'Basit Malik', source: 'Term Sheet', activeWithin: 'Last 7 days', project: 'HABARI', interactions: 876 },
  { id: 13, name: 'Raquel Oliveira', category: 'Legal Counsel', lastSeen: 'Jul 06, 2026, 04:15 PM', owner: 'Omar (Admin)', source: 'Exclusive', activeWithin: 'Last 7 days', project: 'ATLAS-DC', interactions: 743 },
  { id: 14, name: 'Henrik Johansson', category: 'Technology & Platforms', lastSeen: 'Jul 04, 2026, 10:48 AM', owner: 'Will Stocker', source: 'Rule', activeWithin: 'Last 30 days', project: 'COPPER', interactions: 654 },
  { id: 15, name: 'Amir Khalil', category: 'Banks & Lenders', lastSeen: 'Jul 03, 2026, 03:22 PM', owner: 'Philippe Berard', source: 'Payment', activeWithin: 'Last 30 days', project: 'TPL', interactions: 521 },
  { id: 16, name: 'Fatima Al-Rashidi', category: 'Investors & Funds', lastSeen: 'Jul 02, 2026, 01:10 PM', owner: 'Raja Gedeon', source: 'Note', activeWithin: 'Last 30 days', project: 'KESTREL', interactions: 489 },
  { id: 17, name: 'Leo Brennan', category: 'Audit, Tax & Accounting', lastSeen: 'Jul 01, 2026, 09:55 AM', owner: 'Ghalia Homsi', source: 'Rule', activeWithin: 'Last 30 days', project: 'INORSA', interactions: 412 },
  { id: 18, name: 'Priya Sundaram', category: 'Deal Counterparties', lastSeen: 'Jun 30, 2026, 02:40 PM', owner: 'Tareq Mazhar', source: 'VDR', activeWithin: 'Last 30 days', project: 'HABARI', interactions: 378 },
  { id: 19, name: 'Carlos Mendoza', category: 'Financial Advisors', lastSeen: 'Jun 29, 2026, 11:20 AM', owner: 'Iyad Mazhar', source: 'Term Sheet', activeWithin: 'Any time', project: 'MERIDIAN', interactions: 334 },
  { id: 20, name: 'Yuki Tanaka', category: 'Technology & Platforms', lastSeen: 'Jun 28, 2026, 04:05 PM', owner: 'Basit Malik', source: 'Rule', activeWithin: 'Any time', project: 'ATLAS-DC', interactions: 291 },
];

export const ATLAS_TOTAL_CONTACTS = 3959;

// ---- Unassigned contacts --------------------------------------------------
export interface AtlasUnassignedContact {
  id: number;
  name: string;
  email: string;
  company: string;
  initials: string;
  lastSeen: string;
  owner: string;
}

export const ATLAS_UNASSIGNED_CONTACTS: AtlasUnassignedContact[] = [
  { id: 1, name: 'Starcevic, Ivan', email: 'ivan.starcevic@iciti.com', company: 'Citigroup', initials: 'SI', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 2, name: 'Afzahed@gmail.com', email: 'afzahed@gmail.com', company: '', initials: 'AF', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 3, name: 'MWC Planning Team', email: 'response@calendar-response.jifmenow.com', company: '', initials: 'MP', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 4, name: 'Suntours - Zeyad Ghanem', email: 'holidays2@suntours.jo', company: 'Suntours', initials: 'SZ', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 5, name: 'tahir@getfieldforce.com', email: 'tahir@getfieldforce.com', company: 'GetFieldForce', initials: 'TA', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 6, name: 'Baghded BOUALLEG', email: 'baghdad.boualleg@25hours-hotels.com', company: '25hours Hotels', initials: 'BB', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 7, name: 'Sarfaraz ALI', email: 'sarfaraz.ali@25hours-hotels.com', company: '25hours Hotels', initials: 'SA', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 8, name: 'Mohamed FARAMAWY', email: 'mohamed.faramawy@25hours-hotels.com', company: '25hours Hotels', initials: 'MF', lastSeen: '3mo ago', owner: 'Unassigned' },
  { id: 9, name: 'Nazanin Azimi', email: 'nazanin.azimi@bnpparibas.com', company: 'BNP Paribas', initials: 'NA', lastSeen: '2mo ago', owner: 'Unassigned' },
  { id: 10, name: 'Haseeb Ali', email: 'haseeb.ali@dcbyte.com', company: 'DC Byte', initials: 'HA', lastSeen: '2mo ago', owner: 'Unassigned' },
  { id: 11, name: 'Anusha Rao', email: 'anusha.rao@freshworks.com', company: 'Freshworks', initials: 'AR', lastSeen: '2mo ago', owner: 'Unassigned' },
  { id: 12, name: 'Marjan Jozesh', email: 'marjan.jozesh@redis.com', company: 'Redis', initials: 'MJ', lastSeen: '2mo ago', owner: 'Unassigned' },
];

export const ATLAS_UNASSIGNED_TOTAL = 72;

export const ATLAS_OWNER_OPTIONS = [
  'Unassigned',
  'Basit Malik',
  'Ghalia Homsi',
  'Iyad Mazhar',
  'Omar (Admin)',
  'Philippe Berard',
  'Raja Gedeon',
  'Tareq Mazhar',
  'Will Stocker',
];

// ---- Review queue ---------------------------------------------------------
export interface AtlasReviewQueueContact {
  id: number;
  name: string;
  email: string;
  company: string;
  lastSeen: string;
  suggestedCategory: string;
  suggestedConfidence: number;
  category: string;
}

export const ATLAS_REVIEW_QUEUE_CONTACTS: AtlasReviewQueueContact[] = [
  { id: 1, name: 'Khaled Rifai', email: 'krifai@yahoo.com', company: 'TASC Towers', lastSeen: '1d ago', suggestedCategory: 'Deal Counterparties', suggestedConfidence: 0.60, category: 'Deal Counterparties' },
  { id: 2, name: 'Tamemi House', email: 'tamemi@tamtemi.com', company: 'Atlassian', lastSeen: '2d ago', suggestedCategory: 'Technology & Platforms', suggestedConfidence: 0.40, category: 'Technology & Platforms' },
  { id: 3, name: 'Nazanin Azimi', email: 'nazanin.azimi@bnpparibas.com', company: 'BNP Paribas', lastSeen: '2d ago', suggestedCategory: 'Investors & Funds', suggestedConfidence: 0.20, category: 'Investors & Funds' },
  { id: 4, name: "Jim O'Dell", email: 'jim.odell@example.com', company: '', lastSeen: '2d ago', suggestedCategory: 'Technology & Platforms', suggestedConfidence: 0.20, category: 'Technology & Platforms' },
  { id: 5, name: 'Marjan Jozesh', email: 'marjan.jozesh@redis.com', company: 'Redis', lastSeen: '2d ago', suggestedCategory: 'Technology & Platforms', suggestedConfidence: 0.20, category: 'Technology & Platforms' },
  { id: 6, name: 'Haseeb Ali', email: 'haseeb.ali@dcbyte.com', company: 'DC Byte', lastSeen: '5d ago', suggestedCategory: 'Technology & Platforms', suggestedConfidence: 0.20, category: 'Technology & Platforms' },
  { id: 7, name: 'Faces', email: 'faces@foresightgroup.eu', company: 'Foresight Group', lastSeen: '5d ago', suggestedCategory: 'Technology & Platforms', suggestedConfidence: 0.40, category: 'Technology & Platforms' },
  { id: 8, name: 'Anusha Rao', email: 'anusha.rao@freshworks.com', company: 'Freshworks', lastSeen: '5d ago', suggestedCategory: 'Technology & Platforms', suggestedConfidence: 0.40, category: 'Technology & Platforms' },
  { id: 9, name: 'Moran', email: 'moran@alsf.org', company: 'African Legal Support Facility', lastSeen: '5d ago', suggestedCategory: 'Deal Counterparties', suggestedConfidence: 0.20, category: 'Deal Counterparties' },
  { id: 10, name: 'Stefan Kowalski', email: 'stefan.kowalski@dlapiper.com', company: 'DLA Piper', lastSeen: '6d ago', suggestedCategory: 'Legal Counsel', suggestedConfidence: 0.35, category: 'Legal Counsel' },
];

export const ATLAS_CATEGORY_OPTIONS = [
  'Deal Counterparties',
  'Technology & Platforms',
  'Legal Counsel',
  'Audit, Tax & Accounting',
  'Investors & Funds',
  'Banks & Lenders',
  'Financial Advisors',
  'DIH Internal',
];

// ---- Merge candidates -----------------------------------------------------
export type AtlasMergeStatus = 'pending' | 'merged' | 'dismissed';

export interface AtlasMergeContact {
  name: string;
  email: string;
  domain: string;
}

export interface AtlasMergeCandidate {
  id: number;
  foundDate: string;
  similarity: number;
  status: AtlasMergeStatus;
  contactA: AtlasMergeContact;
  contactB: AtlasMergeContact;
}

export const ATLAS_MERGE_CANDIDATES: AtlasMergeCandidate[] = [
  {
    id: 1,
    foundDate: '2026-07-10',
    similarity: 0.96,
    status: 'pending',
    contactA: { name: 'Dan Ryan', email: 'dan@digitalinfra.com', domain: 'digitalinfra.com' },
    contactB: { name: 'Daniel Ryan', email: 'dryan@dih.com', domain: 'dih.com' },
  },
  {
    id: 2,
    foundDate: '2026-07-09',
    similarity: 0.93,
    status: 'pending',
    contactA: { name: 'Philippe Berard', email: 'philippe@pwrhouseco.com', domain: 'pwrhouseco.com' },
    contactB: { name: 'Phil Berard', email: 'pberard@dih.com', domain: 'dih.com' },
  },
  {
    id: 3,
    foundDate: '2026-07-08',
    similarity: 0.91,
    status: 'pending',
    contactA: { name: 'Gus Atiyah', email: 'gus.atiyah@shearman.com', domain: 'shearman.com' },
    contactB: { name: 'G. Atiyah', email: 'gatiyah@aoshearman.com', domain: 'aoshearman.com' },
  },
  {
    id: 4,
    foundDate: '2026-07-05',
    similarity: 0.88,
    status: 'merged',
    contactA: { name: 'Aya Khirfan', email: 'aya.k@digitalinfra.com', domain: 'digitalinfra.com' },
    contactB: { name: 'Aya K.', email: 'aya@dih.com', domain: 'dih.com' },
  },
  {
    id: 5,
    foundDate: '2026-07-04',
    similarity: 0.87,
    status: 'merged',
    contactA: { name: 'Nick Withers', email: 'nwithers@aoshearman.com', domain: 'aoshearman.com' },
    contactB: { name: 'Nicholas Withers', email: 'nick.withers@outlook.com', domain: 'outlook.com' },
  },
  {
    id: 6,
    foundDate: '2026-07-03',
    similarity: 0.85,
    status: 'dismissed',
    contactA: { name: 'Omar Said', email: 'omar.said@audit.com', domain: 'audit.com' },
    contactB: { name: 'Omar (Admin)', email: 'omar@dih.com', domain: 'dih.com' },
  },
  {
    id: 7,
    foundDate: '2026-07-02',
    similarity: 0.82,
    status: 'dismissed',
    contactA: { name: 'Kinah Khoury', email: 'kinah@gcc-telecom.com', domain: 'gcc-telecom.com' },
    contactB: { name: 'K. Khoury', email: 'kkhoury@dlapiper.com', domain: 'dlapiper.com' },
  },
];

// ---- Project proposals ----------------------------------------------------
export type AtlasProposalStatus = 'pending' | 'confirmed' | 'rejected';

export interface AtlasProjectProposal {
  id: number;
  name: string;
  confidence: number;
  seenCount: number;
  sourcePerson: string;
  dateFrom: string;
  dateTo: string;
  subject: string;
  status: AtlasProposalStatus;
}

export const ATLAS_PROJECT_PROPOSALS: AtlasProjectProposal[] = [
  { id: 1, name: 'KESTREL', confidence: 96, seenCount: 249, sourcePerson: 'Caitlin Garzoli', dateFrom: '2026-06-25', dateTo: '2026-06-29', subject: 'Project Kestrel - Tower Portfolio LOI', status: 'pending' },
  { id: 2, name: 'MERIDIAN', confidence: 97, seenCount: 54, sourcePerson: 'Jamie Ciciro', dateFrom: '2026-06-25', dateTo: '2026-06-29', subject: 'RE: MERIDIAN Fiber Build-Out', status: 'pending' },
  { id: 3, name: 'HABARI', confidence: 95, seenCount: 52, sourcePerson: 'Mina Sreckovic', dateFrom: '2026-06-25', dateTo: '2026-06-29', subject: 'RE: HABARI Submarine Cable - Few Questions', status: 'pending' },
  { id: 4, name: 'ATLAS-DC', confidence: 87, seenCount: 96, sourcePerson: 'Tamir Meiri', dateFrom: '2026-06-25', dateTo: '2026-06-29', subject: 'ATLAS-DC Data Center Campus - Follow Up', status: 'pending' },
  { id: 5, name: 'MESEC', confidence: 92, seenCount: 118, sourcePerson: 'Ghalia Homsi', dateFrom: '2026-06-25', dateTo: '2026-06-29', subject: 'MESEC - Infrastructure Review', status: 'confirmed' },
  { id: 6, name: 'COPPER', confidence: 94, seenCount: 87, sourcePerson: 'Philippe Berard', dateFrom: '2026-06-20', dateTo: '2026-06-24', subject: 'Project Copper - Term Sheet Draft', status: 'confirmed' },
  { id: 7, name: 'INORSA', confidence: 89, seenCount: 45, sourcePerson: 'Iyad Mazhar', dateFrom: '2026-06-18', dateTo: '2026-06-22', subject: 'INORSA Tower Rollout Update', status: 'confirmed' },
  { id: 8, name: 'SOLSTICE', confidence: 78, seenCount: 32, sourcePerson: 'Will Stocker', dateFrom: '2026-06-15', dateTo: '2026-06-19', subject: 'Solstice - Preliminary Assessment', status: 'rejected' },
  { id: 9, name: 'COBALT', confidence: 72, seenCount: 18, sourcePerson: 'Raja Gedeon', dateFrom: '2026-06-12', dateTo: '2026-06-16', subject: 'RE: Cobalt Project Inquiry', status: 'rejected' },
  { id: 10, name: 'PIONEER', confidence: 65, seenCount: 11, sourcePerson: 'Basit Malik', dateFrom: '2026-06-10', dateTo: '2026-06-14', subject: 'Pioneer Tower Assessment', status: 'rejected' },
];

// ---- Categories management ------------------------------------------------
export type AtlasCategoryType = 'Built-in' | 'Custom';

export interface AtlasContactCategory {
  id: number;
  categoryIndex: number;
  displayName: string;
  description: string;
  type: AtlasCategoryType;
}

export const ATLAS_CONTACT_CATEGORIES: AtlasContactCategory[] = [
  { id: 1, categoryIndex: 0, displayName: 'Banks & Lenders', description: 'Commercial banks, debt providers, lenders.', type: 'Built-in' },
  { id: 2, categoryIndex: 1, displayName: 'Deal Counterparties', description: 'Sellers, targets, advisors on the other side of a transaction.', type: 'Built-in' },
  { id: 3, categoryIndex: 2, displayName: 'Technology & Platforms', description: 'SaaS vendors, IT service providers, platform partners.', type: 'Built-in' },
  { id: 4, categoryIndex: 3, displayName: 'Legal Counsel', description: 'External law firms, in-house counsel contacts.', type: 'Built-in' },
  { id: 5, categoryIndex: 4, displayName: 'Audit, Tax & Accounting', description: 'Audit firms, tax advisors, accounting service providers.', type: 'Built-in' },
  { id: 6, categoryIndex: 5, displayName: 'Investors & Funds', description: 'LPs, co-investors, fund-of-funds, family offices.', type: 'Built-in' },
  { id: 7, categoryIndex: 6, displayName: 'Financial Advisors', description: 'Investment banks, M&A advisors, valuation firms.', type: 'Built-in' },
  { id: 8, categoryIndex: 7, displayName: 'DIH Internal', description: 'Internal team members and secondees.', type: 'Built-in' },
  { id: 9, categoryIndex: 8, displayName: 'Government & Regulatory', description: 'Regulators, government ministries, licensing bodies.', type: 'Custom' },
  { id: 10, categoryIndex: 9, displayName: 'Insurance Brokers', description: 'D&O, liability, and specialty infrastructure insurance providers.', type: 'Custom' },
];

export type AtlasCategoryProposalStatus = 'pending' | 'confirmed' | 'rejected';

export interface AtlasCategoryProposal {
  id: number;
  displayName: string;
  systemName: string;
  description: string;
  confidence: number;
  seenCount: number;
  domain: string;
  sourceEmail: string;
  dateFrom: string;
  dateTo: string;
  subject: string;
  status: AtlasCategoryProposalStatus;
}

export const ATLAS_CATEGORY_PROPOSALS: AtlasCategoryProposal[] = [
  { id: 1, displayName: 'Government & Regulatory', systemName: 'government_regulatory', description: 'Regulators, government ministries, licensing bodies.', confidence: 91, seenCount: 34, domain: 'gov.ae', sourceEmail: 'licensing@adgm.com', dateFrom: '2026-06-20', dateTo: '2026-06-24', subject: 'RE: ADGM Licensing Inquiry', status: 'pending' },
  { id: 2, displayName: 'Insurance Brokers', systemName: 'insurance_brokers', description: 'D&O, liability, and specialty insurance providers.', confidence: 88, seenCount: 22, domain: 'marsh.com', sourceEmail: 'placement@marsh.com', dateFrom: '2026-06-18', dateTo: '2026-06-22', subject: 'RE: Infrastructure Insurance Placement', status: 'pending' },
  { id: 3, displayName: 'Engineering Consultants', systemName: 'engineering_consultants', description: 'Civil, structural, and telecom engineering firms.', confidence: 79, seenCount: 15, domain: 'aecom.com', sourceEmail: 'towers@aecom.com', dateFrom: '2026-06-15', dateTo: '2026-06-19', subject: 'Tower Structural Assessment - MESEC', status: 'confirmed' },
  { id: 4, displayName: 'Data Center Operators', systemName: 'dc_operators', description: 'Hyperscale and colocation data center operators.', confidence: 85, seenCount: 28, domain: 'equinix.com', sourceEmail: 'sales@equinix.com', dateFrom: '2026-06-12', dateTo: '2026-06-16', subject: 'Colocation Services Proposal', status: 'rejected' },
];
