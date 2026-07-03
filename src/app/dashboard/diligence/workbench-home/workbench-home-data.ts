export type WorkbenchDealStage = 'DD' | 'AT IC' | 'SIGNED' | 'IN REVIEW' | 'SOURCED' | 'CLOSED' | 'PASSED';

export type WorkbenchDealRow = {
  id: string;
  deal: string;
  subtitle: string;
  stage: WorkbenchDealStage;
  mnpi: string;
  ddProgress: number;
  eval: number;
  docs: number;
  drafts: number;
  lead: string;
  role: string;
  lastActivity: string;
};

export type WorkbenchFilterKey =
  | 'all'
  | 'sourced'
  | 'in-review'
  | 'active'
  | 'at-ic'
  | 'signed'
  | 'closed';

export type WorkbenchStageFilter = Exclude<WorkbenchFilterKey, 'all'>;

export const WORKBENCH_FILTERS: { key: WorkbenchFilterKey; label: string; count: number }[] = [
  { key: 'all', label: 'All', count: 79 },
  { key: 'sourced', label: 'Sourced', count: 58 },
  { key: 'in-review', label: 'In Review', count: 9 },
  { key: 'active', label: 'Active', count: 6 },
  { key: 'at-ic', label: 'At IC', count: 1 },
  { key: 'signed', label: 'Signed', count: 1 },
  { key: 'closed', label: 'Closed', count: 4 },
];

export const WORKBENCH_KPIS = [
  {
    label: 'ACTIVE · IN DD',
    value: '6',
    subtitle: 'Signal · TTS · Eureka',
    accent: 'secondary.main' as const,
  },
  {
    label: 'IN REVIEW',
    value: '9',
    subtitle: 'Early assessment · Ampere-CREI · Ampere-IPT',
    accent: 'secondary.main' as const,
  },
  {
    label: 'AT IC',
    value: '1',
    subtitle: 'Heirloom',
    highlight: 'IC this week',
    accent: 'warning.dark' as const,
  },
  {
    label: 'CLOSED YTD',
    value: '4',
    subtitle: 'Enterprise value $286m',
    accent: 'success.main' as const,
  },
] as const;

export const WORKBENCH_DEALS: WorkbenchDealRow[] = [
  {
    id: '1',
    deal: 'Signal',
    subtitle: 'Towers · United Arab Emirates',
    stage: 'DD',
    mnpi: 'C',
    ddProgress: 85,
    eval: 97,
    docs: 303,
    drafts: 4,
    lead: 'YR',
    role: 'MEMBER',
    lastActivity: 'Site visit notes · 48 min',
  },
  {
    id: '2',
    deal: 'TTS',
    subtitle: 'Towers · United Arab Emirates',
    stage: 'DD',
    mnpi: 'A',
    ddProgress: 68,
    eval: 80,
    docs: 302,
    drafts: 3,
    lead: 'G',
    role: 'LEAD',
    lastActivity: 'Fin DD $3.2 reviewed · 2d',
  },
  {
    id: '3',
    deal: 'Eureka',
    subtitle: 'Data Centers · United Arab Emirates',
    stage: 'DD',
    mnpi: 'C',
    ddProgress: 65,
    eval: 89,
    docs: 265,
    drafts: 1,
    lead: 'YR',
    role: 'MEMBER',
    lastActivity: 'Question list drafted · 48 min',
  },
  {
    id: '4',
    deal: 'Sager',
    subtitle: 'DH Software · United Arab Emirates',
    stage: 'DD',
    mnpi: 'C',
    ddProgress: 71,
    eval: 83,
    docs: 217,
    drafts: 3,
    lead: 'YR',
    role: 'MEMBER',
    lastActivity: 'Agent output to review · 1d',
  },
  {
    id: '5',
    deal: 'TPL',
    subtitle: 'Asset Management · United Arab Emirates',
    stage: 'DD',
    mnpi: 'B',
    ddProgress: 65,
    eval: 77,
    docs: 235,
    drafts: 5,
    lead: 'JM',
    role: 'MEMBER',
    lastActivity: 'Tech DD walkthrough · 2h',
  },
  {
    id: '6',
    deal: 'Tunisia',
    subtitle: 'Towers · Tunisia',
    stage: 'DD',
    mnpi: 'C',
    ddProgress: 54,
    eval: 88,
    docs: 64,
    drafts: 5,
    lead: 'HT',
    role: 'MEMBER',
    lastActivity: 'Agent output to review · 2d',
  },
  {
    id: '7',
    deal: 'Heirloom',
    subtitle: 'Digital Mining · Philippines',
    stage: 'AT IC',
    mnpi: 'B',
    ddProgress: 93,
    eval: 86,
    docs: 358,
    drafts: 2,
    lead: 'LK',
    role: 'MEMBER',
    lastActivity: 'IC memo v1.4 in review · 3h',
  },
  {
    id: '8',
    deal: 'Sunflower',
    subtitle: 'Towers · Ukraine',
    stage: 'SIGNED',
    mnpi: 'B',
    ddProgress: 100,
    eval: 91,
    docs: 169,
    drafts: 2,
    lead: 'JM',
    role: 'MEMBER',
    lastActivity: 'CP tracking · 3h',
  },
];

export function getWorkbenchDealSlug(deal: WorkbenchDealRow): string {
  return deal.deal.toLowerCase();
}

export function getWorkbenchDealRowBySlug(slug: string): WorkbenchDealRow | undefined {
  return WORKBENCH_DEALS.find(deal => getWorkbenchDealSlug(deal) === slug.toLowerCase());
}

function matchesStageFilter(deal: WorkbenchDealRow, filter: WorkbenchStageFilter): boolean {
  switch (filter) {
    case 'active':
      return deal.stage === 'DD';
    case 'at-ic':
      return deal.stage === 'AT IC';
    case 'signed':
      return deal.stage === 'SIGNED';
    case 'in-review':
      return deal.stage === 'IN REVIEW';
    case 'sourced':
      return deal.stage === 'SOURCED';
    case 'closed':
      return deal.stage === 'CLOSED';
    default:
      return true;
  }
}

export function filterWorkbenchDeals(
  deals: WorkbenchDealRow[],
  stageFilters: WorkbenchStageFilter[],
  query: string
): WorkbenchDealRow[] {
  const q = query.trim().toLowerCase();

  const byStage =
    stageFilters.length === 0
      ? deals
      : deals.filter(deal => stageFilters.some(filter => matchesStageFilter(deal, filter)));

  if (!q) return byStage;

  return byStage.filter(
    deal =>
      deal.deal.toLowerCase().includes(q) ||
      deal.subtitle.toLowerCase().includes(q) ||
      deal.lastActivity.toLowerCase().includes(q)
  );
}
