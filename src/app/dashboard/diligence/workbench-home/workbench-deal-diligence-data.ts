import type { WorkbenchDealDetail } from './workbench-deal-detail-data';

export type DiligenceSubTab = 'checklist' | 'facts' | 'discrepancies' | 'findings';

export type IrlWorkstream =
  | 'COMMERCIAL'
  | 'FINANCIAL'
  | 'TAX'
  | 'LEGAL & REGULATORY'
  | 'TECHNICAL'
  | 'ESG/HSE'
  | 'IT & CYBER'
  | 'INSURANCE'
  | 'INTEGRITY/KYC';

export type IrlPriority = 'LOW' | 'MED' | 'HIGH';

export type IrlStatus = 'RECEIVED' | 'REVIEWED' | 'PARTIAL' | 'WAIVED' | 'OUTSTANDING' | 'OVERDUE';

export type IrlItemRow = {
  id: string;
  ref: string;
  item: string;
  workstream: IrlWorkstream;
  priority: IrlPriority;
  requested: string;
  received: string | null;
  receivedNote?: string;
  status: IrlStatus;
  owner: string;
  docs: number;
};

export type DiligenceKpi = {
  key: string;
  label: string;
  value: string;
  sub: string;
  accent: string;
  valueColor?: string;
};

export type WorkstreamCoverage = {
  workstream: string;
  percent: number;
  tone?: 'default' | 'warning';
};

export type CriticalOutstandingItem = {
  id: string;
  title: string;
  workstream: IrlWorkstream;
  ref: string;
  requested: string;
  status: 'OVERDUE' | 'OUTSTANDING';
};

export type WorkbenchDealDiligence = {
  subTabCounts: Record<DiligenceSubTab, number>;
  kpis: DiligenceKpi[];
  statusCounts: { received: number; partial: number; outstanding: number; overdue: number; waived: number };
  statusSummary: string;
  items: IrlItemRow[];
  totalItems: number;
  openCount: number;
  coveragePercent: number;
  workstreamCoverage: WorkstreamCoverage[];
  criticalOutstanding: CriticalOutstandingItem[];
  footerSource: string;
};

const WORKSTREAMS: IrlWorkstream[] = [
  'COMMERCIAL',
  'FINANCIAL',
  'TAX',
  'LEGAL & REGULATORY',
  'TECHNICAL',
  'ESG/HSE',
  'IT & CYBER',
  'INSURANCE',
  'INTEGRITY/KYC',
];

const SIGNAL_IRL_ITEMS: IrlItemRow[] = [
  { id: 'irl-1', ref: 'IRL-COM-01', item: 'Market sizing and share data', workstream: 'COMMERCIAL', priority: 'LOW', requested: '14 May', received: '21 May', status: 'RECEIVED', owner: 'Yusuf', docs: 5 },
  { id: 'irl-2', ref: 'IRL-COM-02', item: 'Customer churn and NRR analysis', workstream: 'COMMERCIAL', priority: 'LOW', requested: '14 May', received: '22 May', status: 'REVIEWED', owner: 'Omar', docs: 3 },
  { id: 'irl-3', ref: 'IRL-COM-03', item: 'Lease count and renewal schedule', workstream: 'COMMERCIAL', priority: 'MED', requested: '14 May', received: '18 May', status: 'PARTIAL', owner: 'Ghalia', docs: 2 },
  { id: 'irl-4', ref: 'IRL-FIN-01', item: 'Audited FY24 financial statements', workstream: 'FINANCIAL', priority: 'MED', requested: '10 Apr', received: '22 Apr', status: 'REVIEWED', owner: 'Lina', docs: 8 },
  { id: 'irl-5', ref: 'IRL-FIN-02', item: 'Revenue build and bridge', workstream: 'FINANCIAL', priority: 'HIGH', requested: '10 Apr', received: '20 Apr', status: 'RECEIVED', owner: 'Yusuf', docs: 6 },
  { id: 'irl-6', ref: 'IRL-TAX-01', item: 'Tax structuring memo', workstream: 'TAX', priority: 'MED', requested: '21 Apr', received: null, status: 'OUTSTANDING', owner: 'Karim', docs: 0 },
  { id: 'irl-7', ref: 'IRL-TAX-02', item: 'Transfer pricing study', workstream: 'TAX', priority: 'MED', requested: '21 Apr', received: '5 May', status: 'REVIEWED', owner: 'Karim', docs: 3 },
  { id: 'irl-8', ref: 'IRL-LEG-01', item: 'IP ownership and licences', workstream: 'LEGAL & REGULATORY', priority: 'HIGH', requested: '3 Apr', received: null, status: 'OVERDUE', owner: 'Omar', docs: 0 },
  { id: 'irl-9', ref: 'IRL-LEG-02', item: 'Change-of-control clause pack', workstream: 'LEGAL & REGULATORY', priority: 'MED', requested: '3 Apr', received: '16 Apr', receivedNote: 'part', status: 'PARTIAL', owner: 'Karim', docs: 4 },
  { id: 'irl-10', ref: 'IRL-TECH-01', item: 'Tower structural survey reports', workstream: 'TECHNICAL', priority: 'MED', requested: '14 Apr', received: '28 Apr', status: 'REVIEWED', owner: 'Omar', docs: 7 },
  { id: 'irl-11', ref: 'IRL-TECH-02', item: 'Site visit findings and photos', workstream: 'TECHNICAL', priority: 'LOW', requested: '21 Apr', received: '1 May', status: 'RECEIVED', owner: 'Omar', docs: 12 },
  { id: 'irl-12', ref: 'IRL-ESG-01', item: 'HSE incident log (FY24)', workstream: 'ESG/HSE', priority: 'MED', requested: '10 Apr', received: '18 Apr', status: 'REVIEWED', owner: 'Lina', docs: 3 },
  { id: 'irl-13', ref: 'IRL-ITC-01', item: 'IT asset register and licences', workstream: 'IT & CYBER', priority: 'MED', requested: '18 May', received: '25 May', status: 'RECEIVED', owner: 'Ghalia', docs: 2 },
  { id: 'irl-14', ref: 'IRL-ITC-02', item: 'SOC 2 Type II report', workstream: 'IT & CYBER', priority: 'HIGH', requested: '18 May', received: null, status: 'OUTSTANDING', owner: 'Ghalia', docs: 0 },
  { id: 'irl-15', ref: 'IRL-ITC-03', item: 'Cybersecurity posture and audit', workstream: 'IT & CYBER', priority: 'HIGH', requested: '18 May', received: null, status: 'OUTSTANDING', owner: 'Ghalia', docs: 0 },
  { id: 'irl-16', ref: 'IRL-INS-01', item: 'Active insurance schedule', workstream: 'INSURANCE', priority: 'LOW', requested: '28 Apr', received: '6 May', status: 'WAIVED', owner: '—', docs: 0 },
  { id: 'irl-17', ref: 'IRL-INT-01', item: 'Sanctions and PEP screening', workstream: 'INTEGRITY/KYC', priority: 'HIGH', requested: '5 Mar', received: '20 Mar', status: 'REVIEWED', owner: 'Yusuf', docs: 4 },
];

function buildGeneratedIrlItems(startIndex: number, count: number): IrlItemRow[] {
  const priorities: IrlPriority[] = ['LOW', 'MED', 'HIGH'];
  const statuses: IrlStatus[] = ['RECEIVED', 'REVIEWED', 'PARTIAL', 'OUTSTANDING', 'OVERDUE'];
  const owners = ['Yusuf', 'Omar', 'Lina', 'Ghalia', 'Karim'];

  return Array.from({ length: count }, (_, index) => {
    const i = startIndex + index;
    const workstream = WORKSTREAMS[i % WORKSTREAMS.length];
    const prefix = workstream.split(' ')[0]?.slice(0, 3).toUpperCase() ?? 'GEN';
    const status = statuses[i % statuses.length];

    return {
      id: `irl-gen-${i}`,
      ref: `IRL-${prefix}-${String(i).padStart(2, '0')}`,
      item: `Representative IRL item ${i} — supporting diligence evidence`,
      workstream,
      priority: priorities[i % priorities.length],
      requested: `${10 + (i % 18)} Apr`,
      received: status === 'OUTSTANDING' || status === 'OVERDUE' ? null : `${12 + (i % 18)} Apr`,
      status,
      owner: owners[i % owners.length],
      docs: status === 'OUTSTANDING' || status === 'OVERDUE' ? 0 : 1 + (i % 6),
    };
  });
}

const ALL_SIGNAL_ITEMS = [...SIGNAL_IRL_ITEMS, ...buildGeneratedIrlItems(SIGNAL_IRL_ITEMS.length + 1, 16)];

const SIGNAL_DILIGENCE: WorkbenchDealDiligence = {
  subTabCounts: { checklist: 12, facts: 20, discrepancies: 3, findings: 4 },
  totalItems: 33,
  openCount: 11,
  coveragePercent: 58,
  footerSource: 'DD information request list',
  statusCounts: { received: 17, partial: 4, outstanding: 8, overdue: 3, waived: 1 },
  statusSummary: '17 received · 4 partial · 8 outstanding · 3 overdue · 1 waived',
  kpis: [
    { key: 'irlItems', label: 'IRL Items', value: '33', sub: 'across 9 workstreams', accent: 'info.main' },
    { key: 'coverage', label: 'Coverage', value: '58%', sub: '17 received · 9 reviewed', accent: 'secondary.main' },
    { key: 'outstanding', label: 'Outstanding', value: '8', sub: '4 partial · awaiting seller', accent: 'warning.dark' },
    { key: 'overdue', label: 'Overdue', value: '3', sub: 'past due · chase', accent: 'error.main', valueColor: 'warning.dark' },
  ],
  items: ALL_SIGNAL_ITEMS,
  workstreamCoverage: [
    { workstream: 'Commercial', percent: 72 },
    { workstream: 'Financial', percent: 65 },
    { workstream: 'Tax', percent: 50 },
    { workstream: 'Legal & Regulatory', percent: 38, tone: 'warning' },
    { workstream: 'Technical', percent: 80 },
    { workstream: 'ESG/HSE', percent: 88 },
    { workstream: 'IT & Cyber', percent: 42, tone: 'warning' },
    { workstream: 'Insurance', percent: 100 },
    { workstream: 'Integrity/KYC', percent: 75 },
  ],
  criticalOutstanding: [
    { id: 'crit-1', title: 'IP ownership and licences', workstream: 'LEGAL & REGULATORY', ref: 'IRL-LEG-01', requested: '3 Apr', status: 'OVERDUE' },
    { id: 'crit-2', title: 'Local-counsel regulatory opinion', workstream: 'LEGAL & REGULATORY', ref: 'IRL-LEG-03', requested: '3 Apr', status: 'OVERDUE' },
    { id: 'crit-3', title: 'SOC 2 Type II report', workstream: 'IT & CYBER', ref: 'IRL-ITC-02', requested: '18 May', status: 'OUTSTANDING' },
    { id: 'crit-4', title: 'Cybersecurity posture and audit', workstream: 'IT & CYBER', ref: 'IRL-ITC-03', requested: '18 May', status: 'OUTSTANDING' },
  ],
};

function buildGenericDiligence(detail: WorkbenchDealDetail): WorkbenchDealDiligence {
  const items = ALL_SIGNAL_ITEMS.slice(0, 20);
  return {
    ...SIGNAL_DILIGENCE,
    items,
    totalItems: items.length,
    statusSummary: `IRL checklist for ${detail.deal} — representative mock items`,
    kpis: SIGNAL_DILIGENCE.kpis.map(kpi =>
      kpi.key === 'irlItems' ? { ...kpi, value: String(items.length), sub: `scoped to ${detail.deal}` } : kpi
    ),
  };
}

export function getWorkbenchDealDiligence(detail: WorkbenchDealDetail): WorkbenchDealDiligence {
  if (detail.slug === 'signal') {
    return SIGNAL_DILIGENCE;
  }
  return buildGenericDiligence(detail);
}

export function irlItemNeedsReview(item: IrlItemRow): boolean {
  return item.status !== 'REVIEWED' && item.status !== 'WAIVED';
}

export function countIrlItemsNeedingReview(items: IrlItemRow[]): number {
  return items.filter(irlItemNeedsReview).length;
}

export function filterIrlItems(
  items: IrlItemRow[],
  workstreamFilters: IrlWorkstream[],
  query: string,
  needsReviewOnly = false
): IrlItemRow[] {
  const trimmed = query.trim().toLowerCase();

  return items.filter(item => {
    if (needsReviewOnly && !irlItemNeedsReview(item)) {
      return false;
    }

    if (workstreamFilters.length > 0 && !workstreamFilters.includes(item.workstream)) {
      return false;
    }
    if (!trimmed) {
      return true;
    }
    return (
      item.ref.toLowerCase().includes(trimmed) ||
      item.item.toLowerCase().includes(trimmed) ||
      item.owner.toLowerCase().includes(trimmed) ||
      item.workstream.toLowerCase().includes(trimmed)
    );
  });
}
