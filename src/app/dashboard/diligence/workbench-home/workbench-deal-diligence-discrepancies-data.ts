import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import type { IrlWorkstream } from './workbench-deal-diligence-data';

export type DiscrepancySeverity = 'LOW' | 'MEDIUM' | 'HIGH';

export type DiscrepancyStatus = 'OPEN' | 'INVESTIGATING' | 'ESCALATED' | 'RESOLVED' | 'WAIVED';

export type DiscrepancyStatusFilter = 'open' | 'high-severity' | 'resolved' | 'waived';

export type DiscrepancyType =
  | 'FIGURE MISMATCH'
  | 'VERSION CONFLICT'
  | 'DEFINITION GAP'
  | 'MISSING SOURCE'
  | 'TIMING MISMATCH'
  | 'SOURCE VS SOURCE'
  | 'CLAIM VS DOCUMENT';

export type DiscrepancySource = {
  label: string;
  value: string;
  reference: string;
};

export type DiscrepancyActions = {
  acceptSourceA: string;
  acceptSourceB: string;
  investigate: boolean;
  waive: boolean;
};

export type DiscrepancyRow = {
  id: string;
  discId: string;
  subject: string;
  workstream: IrlWorkstream;
  priorityLevel: string;
  type: DiscrepancyType;
  severity: DiscrepancySeverity;
  sourceA: DiscrepancySource;
  sourceB: DiscrepancySource;
  variance: string;
  status: DiscrepancyStatus;
  raisedBy: string;
  raisedDate: string;
  assignee: string;
  linkedFact: string;
  acceptedSource?: 'A' | 'B';
  resolutionNote?: string;
  footerNote?: string;
  actions?: DiscrepancyActions;
};

export type DiscrepancyKpi = {
  key: string;
  label: string;
  value: string;
  sub: string;
  accent: string;
  valueColor?: string;
};

export type DiscrepancyCountRow = {
  label: string;
  count: number;
};

export type RecentlyResolvedItem = {
  id: string;
  title: string;
  meta: string;
};

export type WorkbenchDealDiscrepancies = {
  kpis: DiscrepancyKpi[];
  statusSummary: string;
  items: DiscrepancyRow[];
  totalItems: number;
  openCount: number;
  resolvedPercent: number;
  footerSource: string;
  openByWorkstream: DiscrepancyCountRow[];
  byType: DiscrepancyCountRow[];
  recentlyResolved: RecentlyResolvedItem[];
};

const SIGNAL_DISCREPANCIES: DiscrepancyRow[] = [
  {
    id: 'disc-1',
    discId: 'DISC-001',
    subject: 'Network uptime',
    workstream: 'TECHNICAL',
    priorityLevel: 'S6',
    type: 'FIGURE MISMATCH',
    severity: 'LOW',
    sourceA: { label: 'MGMT KPI', value: '99.98%', reference: 'KPI pack · p.3' },
    sourceB: { label: 'SLA REPORT', value: '99.92%', reference: 'Uptime SLA Report · p.1' },
    variance: 'Δ 0.06 pts',
    status: 'INVESTIGATING',
    raisedBy: 'Cross-check agent',
    raisedDate: '19 May',
    assignee: 'Omar',
    linkedFact: 'FACT-099',
    actions: {
      acceptSourceA: 'Accept Mgmt KPI',
      acceptSourceB: 'Accept SLA report',
      investigate: true,
      waive: true,
    },
  },
  {
    id: 'disc-2',
    discId: 'DISC-002',
    subject: 'Net debt',
    workstream: 'FINANCIAL',
    priorityLevel: 'S3',
    type: 'FIGURE MISMATCH',
    severity: 'HIGH',
    sourceA: { label: 'MGMT ACCOUNTS', value: '$298m', reference: 'Mgmt accounts · p.12' },
    sourceB: { label: 'DEBT SCHEDULE', value: '$312m', reference: 'Debt schedule · p.2' },
    variance: 'Δ $13.5m · 9.3%',
    status: 'ESCALATED',
    raisedBy: 'Fin DD agent',
    raisedDate: '22 May',
    assignee: 'Yusuf',
    linkedFact: 'FACT-006',
    actions: {
      acceptSourceA: 'Accept Mgmt accounts',
      acceptSourceB: 'Accept debt schedule',
      investigate: true,
      waive: false,
    },
  },
  {
    id: 'disc-3',
    discId: 'DISC-003',
    subject: 'FY24 revenue',
    workstream: 'FINANCIAL',
    priorityLevel: 'S4',
    type: 'VERSION CONFLICT',
    severity: 'MEDIUM',
    sourceA: { label: 'AUDITED FY24', value: '$131.5m', reference: 'Audited FY24 · p.8' },
    sourceB: { label: 'QOE BRIDGE', value: '$129.8m', reference: 'QoE bridge · p.3' },
    variance: 'Δ $1.7m · 1.3%',
    status: 'RESOLVED',
    raisedBy: 'Cross-check agent',
    raisedDate: '15 May',
    assignee: 'Lina',
    linkedFact: 'FACT-004',
    acceptedSource: 'A',
    footerNote: 'Resolved just now · by you',
  },
  {
    id: 'disc-4',
    discId: 'DISC-004',
    subject: 'Open regulatory actions',
    workstream: 'LEGAL & REGULATORY',
    priorityLevel: 'S4',
    type: 'CLAIM VS DOCUMENT',
    severity: 'MEDIUM',
    sourceA: { label: 'SELLER DISCLOSURE', value: 'None disclosed', reference: 'Regulatory questionnaire · p.1' },
    sourceB: { label: 'LOCAL COUNSEL', value: '2 pending', reference: 'Local counsel memo · p.4' },
    variance: '—',
    status: 'OPEN',
    raisedBy: 'Legal agent',
    raisedDate: '20 May',
    assignee: 'Omar',
    linkedFact: 'FACT-009',
    actions: {
      acceptSourceA: 'Accept seller disclosure',
      acceptSourceB: 'Accept counsel memo',
      investigate: true,
      waive: true,
    },
  },
  {
    id: 'disc-5',
    discId: 'DISC-005',
    subject: 'UBO structure depth',
    workstream: 'INTEGRITY/KYC',
    priorityLevel: 'S3',
    type: 'SOURCE VS SOURCE',
    severity: 'LOW',
    sourceA: { label: 'KYC PACK', value: '3 layers', reference: 'KYC pack · p.2' },
    sourceB: { label: 'REGISTRY', value: '4 layers', reference: 'Registry extract · p.1' },
    variance: 'Δ 1 layer',
    status: 'RESOLVED',
    raisedBy: 'KYC agent',
    raisedDate: '12 May',
    assignee: 'Yusuf',
    linkedFact: 'FACT-019',
    acceptedSource: 'B',
    footerNote: 'Resolved 2 days ago · by Yusuf',
  },
  {
    id: 'disc-6',
    discId: 'DISC-006',
    subject: 'Insurance coverage gaps',
    workstream: 'INSURANCE',
    priorityLevel: 'S2',
    type: 'CLAIM VS DOCUMENT',
    severity: 'LOW',
    sourceA: { label: 'BROKER SCHEDULE', value: 'Full coverage', reference: 'Broker schedule · p.1' },
    sourceB: { label: 'BROKER MEMO', value: '3 material gaps', reference: 'Broker memo · p.4' },
    variance: '—',
    status: 'WAIVED',
    raisedBy: 'Insurance agent',
    raisedDate: '8 May',
    assignee: 'Karim',
    linkedFact: 'FACT-018',
    resolutionNote: 'Waived — difference within tolerance for reporting methodology; immaterial to valuation.',
    footerNote: 'Waived just now · by you',
  },
  {
    id: 'disc-7',
    discId: 'DISC-007',
    subject: 'Effective tax rate',
    workstream: 'TAX',
    priorityLevel: 'S3',
    type: 'FIGURE MISMATCH',
    severity: 'MEDIUM',
    sourceA: { label: 'TAX MODEL', value: '22.1%', reference: 'Tax model · p.5' },
    sourceB: { label: 'MGMT FORECAST', value: '24.0%', reference: 'Mgmt forecast · p.7' },
    variance: 'Δ 1.9 pts',
    status: 'RESOLVED',
    raisedBy: 'Tax agent',
    raisedDate: '18 May',
    assignee: 'Karim',
    linkedFact: 'FACT-007',
    acceptedSource: 'A',
    footerNote: 'Resolved 4 days ago · accepted tax model · Karim',
  },
];

const SIGNAL_DISCREPANCIES_LEDGER: WorkbenchDealDiscrepancies = {
  totalItems: 7,
  openCount: 3,
  resolvedPercent: 43,
  statusSummary: '2 open · 1 investigating · 1 escalated · 3 resolved · 1 waived',
  footerSource: 'cross-check agents + analyst adjudication',
  kpis: [
    { key: 'open', label: 'Open', value: '3', sub: 'awaiting adjudication', accent: 'info.main' },
    { key: 'high', label: 'High Severity', value: '1', sub: 'material · needs sign-off', accent: 'warning.dark', valueColor: 'warning.dark' },
    { key: 'resolved', label: 'Resolved', value: '3', sub: '43% · reconciled', accent: 'success.main' },
    { key: 'waived', label: 'Waived', value: '1', sub: 'immaterial / accepted', accent: 'text.disabled' },
  ],
  items: SIGNAL_DISCREPANCIES,
  openByWorkstream: [
    { label: 'Commercial', count: 0 },
    { label: 'Financial', count: 1 },
    { label: 'Legal & Regulatory', count: 1 },
    { label: 'Technical', count: 1 },
    { label: 'Tax', count: 0 },
  ],
  byType: [
    { label: 'Figure mismatch', count: 3 },
    { label: 'Source vs source', count: 1 },
    { label: 'Claim vs document', count: 1 },
    { label: 'Version conflict', count: 2 },
  ],
  recentlyResolved: [
    { id: 'rr-1', title: 'FY24 revenue', meta: 'Financial · accepted $131.5m · Lina' },
    { id: 'rr-2', title: 'UBO structure depth', meta: 'Integrity/KYC · accepted registry · Yusuf' },
    { id: 'rr-3', title: 'Effective tax rate', meta: 'Tax · accepted tax model · Karim' },
  ],
};

function buildGenericDiscrepancies(detail: WorkbenchDealDetail): WorkbenchDealDiscrepancies {
  const items = SIGNAL_DISCREPANCIES.slice(0, 5);
  return {
    ...SIGNAL_DISCREPANCIES_LEDGER,
    items,
    totalItems: items.length,
    statusSummary: `Discrepancy log for ${detail.deal} — representative mock items`,
  };
}

export function getWorkbenchDealDiscrepancies(detail: WorkbenchDealDetail): WorkbenchDealDiscrepancies {
  if (detail.slug === 'signal') {
    return SIGNAL_DISCREPANCIES_LEDGER;
  }
  return buildGenericDiscrepancies(detail);
}

export function discrepancyNeedsReview(item: DiscrepancyRow): boolean {
  return item.status === 'OPEN' || item.status === 'INVESTIGATING' || item.status === 'ESCALATED';
}

export function countDiscrepanciesNeedingReview(items: DiscrepancyRow[]): number {
  return items.filter(discrepancyNeedsReview).length;
}

export function filterDiscrepancies(
  items: DiscrepancyRow[],
  workstreamFilters: IrlWorkstream[],
  statusFilters: DiscrepancyStatusFilter[],
  query: string,
  needsReviewOnly = false
): DiscrepancyRow[] {
  const trimmed = query.trim().toLowerCase();

  return items.filter(item => {
    if (needsReviewOnly && !discrepancyNeedsReview(item)) {
      return false;
    }

    if (workstreamFilters.length > 0 && !workstreamFilters.includes(item.workstream)) {
      return false;
    }

    if (statusFilters.length > 0) {
      const matchesStatus = statusFilters.some(filter => {
        switch (filter) {
          case 'open':
            return item.status === 'OPEN' || item.status === 'INVESTIGATING' || item.status === 'ESCALATED';
          case 'high-severity':
            return item.severity === 'HIGH';
          case 'resolved':
            return item.status === 'RESOLVED';
          case 'waived':
            return item.status === 'WAIVED';
          default:
            return true;
        }
      });
      if (!matchesStatus) {
        return false;
      }
    }

    if (!trimmed) {
      return true;
    }

    return (
      item.discId.toLowerCase().includes(trimmed) ||
      item.subject.toLowerCase().includes(trimmed) ||
      item.type.toLowerCase().includes(trimmed) ||
      item.workstream.toLowerCase().includes(trimmed) ||
      item.assignee.toLowerCase().includes(trimmed) ||
      item.linkedFact.toLowerCase().includes(trimmed) ||
      item.sourceA.value.toLowerCase().includes(trimmed) ||
      item.sourceB.value.toLowerCase().includes(trimmed) ||
      item.sourceA.label.toLowerCase().includes(trimmed) ||
      item.sourceB.label.toLowerCase().includes(trimmed)
    );
  });
}
