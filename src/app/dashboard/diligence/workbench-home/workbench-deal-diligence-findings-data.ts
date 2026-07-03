import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import type { IrlWorkstream } from './workbench-deal-diligence-data';

export type FindingSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type FindingStatus = 'OPEN' | 'MITIGATED' | 'CLOSED' | 'ACCEPTED' | 'IN PROGRESS';

export type FindingSeverityFilter = 'critical' | 'high' | 'medium' | 'low';

export type FindingStatusFilter = 'open' | 'mitigated' | 'closed' | 'accepted';

export type FindingRow = {
  id: string;
  findingId: string;
  finding: string;
  workstream: IrlWorkstream;
  priorityLevel: string;
  severity: FindingSeverity;
  status: FindingStatus;
  impactMetric: string;
  impactCategory: string;
  owner: string;
  evidence: number;
  raised: string;
};

export type FindingEvidenceRef = {
  type: 'FACT' | 'DOC';
  label: string;
};

export type FindingActivityItem = {
  date: string;
  label: string;
};

export type FindingDetail = FindingRow & {
  summary: string;
  description: string;
  recommendation: string;
  dealProtection: string;
  evidenceRefs: FindingEvidenceRef[];
  raisedBy: string;
  targetResolution: string;
  icReference: string;
  activity: FindingActivityItem[];
};

export type FindingKpi = {
  key: string;
  label: string;
  value: string;
  sub: string;
  accent: string;
  valueColor?: string;
};

export type WorkbenchDealFindings = {
  kpis: FindingKpi[];
  statusSummary: string;
  findings: FindingRow[];
  totalFindings: number;
  openCount: number;
  criticalCount: number;
  highCount: number;
  footerSource: string;
};

const SIGNAL_FINDINGS: FindingRow[] = [
  {
    id: 'fnd-1',
    findingId: 'FND-001',
    finding: 'Health & safety incident history',
    workstream: 'ESG/HSE',
    priorityLevel: 'S9',
    severity: 'MEDIUM',
    status: 'CLOSED',
    impactMetric: 'LTIFR 0.8',
    impactCategory: 'REPUTATIONAL / LIABILITY',
    owner: 'Ghalia',
    evidence: 3,
    raised: '16 Apr',
  },
  {
    id: 'fnd-2',
    findingId: 'FND-002',
    finding: 'Contract renewal cliff',
    workstream: 'COMMERCIAL',
    priorityLevel: 'S7',
    severity: 'MEDIUM',
    status: 'OPEN',
    impactMetric: '24-mo cliff',
    impactCategory: 'REVENUE RISK',
    owner: 'Omar',
    evidence: 2,
    raised: '20 Apr',
  },
  {
    id: 'fnd-3',
    findingId: 'FND-003',
    finding: 'Pending litigation exposure',
    workstream: 'LEGAL & REGULATORY',
    priorityLevel: 'S8',
    severity: 'MEDIUM',
    status: 'MITIGATED',
    impactMetric: '$2.1m claim',
    impactCategory: 'CONTINGENT LIABILITY',
    owner: 'Karim',
    evidence: 2,
    raised: '19 Apr',
  },
  {
    id: 'fnd-4',
    findingId: 'FND-004',
    finding: 'Anchor tenant concentration',
    workstream: 'COMMERCIAL',
    priorityLevel: 'S6',
    severity: 'HIGH',
    status: 'ACCEPTED',
    impactMetric: '38% revenue',
    impactCategory: 'REVENUE RISK',
    owner: 'Karim',
    evidence: 6,
    raised: '1 Apr',
  },
  {
    id: 'fnd-5',
    findingId: 'FND-005',
    finding: 'Indirect PEP exposure on counterparty',
    workstream: 'INTEGRITY/KYC',
    priorityLevel: 'S5',
    severity: 'HIGH',
    status: 'MITIGATED',
    impactMetric: '1 PEP',
    impactCategory: 'INTEGRITY / NO-GO',
    owner: 'Karim',
    evidence: 2,
    raised: '5 May',
  },
  {
    id: 'fnd-6',
    findingId: 'FND-006',
    finding: 'Ground-lease tenure shorter than asset life',
    workstream: 'LEGAL & REGULATORY',
    priorityLevel: 'S7',
    severity: 'HIGH',
    status: 'MITIGATED',
    impactMetric: '8.5 yr avg',
    impactCategory: 'ASSET RISK',
    owner: 'Yusuf',
    evidence: 5,
    raised: '16 May',
  },
  {
    id: 'fnd-7',
    findingId: 'FND-007',
    finding: 'Historic tax exposure',
    workstream: 'TAX',
    priorityLevel: 'S6',
    severity: 'HIGH',
    status: 'IN PROGRESS',
    impactMetric: 'exposure',
    impactCategory: 'CONTINGENT LIABILITY',
    owner: 'Lina',
    evidence: 3,
    raised: '6 May',
  },
  {
    id: 'fnd-8',
    findingId: 'FND-008',
    finding: 'Regulatory compliance gaps',
    workstream: 'LEGAL & REGULATORY',
    priorityLevel: 'S8',
    severity: 'MEDIUM',
    status: 'ACCEPTED',
    impactMetric: 'open items',
    impactCategory: 'COMPLIANCE',
    owner: 'Omar',
    evidence: 3,
    raised: '12 May',
  },
  {
    id: 'fnd-9',
    findingId: 'FND-009',
    finding: 'Withholding-tax leakage on cross-border flows',
    workstream: 'TAX',
    priorityLevel: 'S7',
    severity: 'MEDIUM',
    status: 'OPEN',
    impactMetric: '~5%',
    impactCategory: 'CASH FLOW',
    owner: 'Karim',
    evidence: 3,
    raised: '26 Apr',
  },
  {
    id: 'fnd-10',
    findingId: 'FND-010',
    finding: 'Cybersecurity control gaps',
    workstream: 'IT & CYBER',
    priorityLevel: 'S8',
    severity: 'MEDIUM',
    status: 'MITIGATED',
    impactMetric: '3 medium findings',
    impactCategory: 'OPERATIONAL RISK',
    owner: 'Ghalia',
    evidence: 4,
    raised: '14 May',
  },
  {
    id: 'fnd-11',
    findingId: 'FND-011',
    finding: 'Insurance coverage shortfall',
    workstream: 'INSURANCE',
    priorityLevel: 'S6',
    severity: 'HIGH',
    status: 'OPEN',
    impactMetric: '$4.2m gap',
    impactCategory: 'LIABILITY',
    owner: 'Lina',
    evidence: 2,
    raised: '22 May',
  },
  {
    id: 'fnd-12',
    findingId: 'FND-012',
    finding: 'Deferred maintenance backlog',
    workstream: 'TECHNICAL',
    priorityLevel: 'S7',
    severity: 'HIGH',
    status: 'ACCEPTED',
    impactMetric: '$6.8m capex',
    impactCategory: 'ASSET RISK',
    owner: 'Omar',
    evidence: 5,
    raised: '10 May',
  },
];

const SIGNAL_FINDINGS_LEDGER: WorkbenchDealFindings = {
  totalFindings: 12,
  openCount: 4,
  criticalCount: 0,
  highCount: 6,
  statusSummary: '12 findings · 4 open · 4 mitigated · 1 closed · 3 accepted',
  footerSource: 'diligence findings register · click a row for detail',
  kpis: [
    { key: 'critical', label: 'Critical', value: '0', sub: '0 open', accent: 'warning.dark' },
    { key: 'high', label: 'High', value: '6', sub: '2 open', accent: 'warning.dark', valueColor: 'warning.dark' },
    { key: 'medium', label: 'Medium', value: '6', sub: '2 open', accent: 'primary.main' },
    { key: 'low', label: 'Low', value: '0', sub: '0 open', accent: 'text.disabled' },
  ],
  findings: SIGNAL_FINDINGS,
};

const FND_001_DETAIL: Omit<FindingDetail, keyof FindingRow> = {
  summary: 'H&S record shows incidents requiring review.',
  description:
    'The H&S record shows a number of incidents over the review period; root-cause and remediation need confirming.',
  recommendation: 'Confirm remediation and management systems.',
  dealProtection: 'Warranty',
  evidenceRefs: [
    { type: 'FACT', label: 'FACT-061' },
    { type: 'FACT', label: 'FACT-098' },
    { type: 'DOC', label: 'Information Memorandum' },
  ],
  raisedBy: 'ESG agent',
  targetResolution: '7 Jul',
  icReference: '—',
  activity: [
    { date: '16 Apr', label: 'Raised by ESG agent' },
    { date: '21 Apr', label: 'Assigned to Ghalia' },
    { date: '24 Apr', label: 'Mitigation agreed — Warranty' },
    { date: '1 Jun', label: 'Rejected by Yusuf — not material' },
  ],
};

function buildGenericFindings(detail: WorkbenchDealDetail): WorkbenchDealFindings {
  const findings = SIGNAL_FINDINGS.slice(0, 8);
  return {
    ...SIGNAL_FINDINGS_LEDGER,
    findings,
    totalFindings: findings.length,
    statusSummary: `Findings register for ${detail.deal} — representative mock items`,
  };
}

export function getWorkbenchDealFindings(detail: WorkbenchDealDetail): WorkbenchDealFindings {
  if (detail.slug === 'signal') {
    return SIGNAL_FINDINGS_LEDGER;
  }
  return buildGenericFindings(detail);
}

export function getFindingDetail(finding: FindingRow): FindingDetail {
  if (finding.findingId === 'FND-001') {
    return { ...finding, ...FND_001_DETAIL };
  }

  const agentLabel = `${finding.workstream.split('/')[0] ?? finding.workstream} agent`;

  return {
    ...finding,
    summary: `${finding.impactMetric} — ${finding.impactCategory.toLowerCase()} requires review.`,
    description: `${finding.finding} — supporting evidence and remediation status need confirming before IC sign-off.`,
    recommendation: 'Confirm remediation plan and management systems before closing.',
    dealProtection: finding.severity === 'HIGH' ? 'Warranty' : 'Indemnity',
    evidenceRefs: Array.from({ length: Math.min(finding.evidence, 3) }, (_, index) => ({
      type: index < finding.evidence - 1 ? 'FACT' : 'DOC',
      label: index < finding.evidence - 1 ? `FACT-${String(60 + index).padStart(3, '0')}` : 'Supporting memorandum',
    })),
    raisedBy: agentLabel,
    targetResolution: finding.raised,
    icReference: finding.status === 'ACCEPTED' || finding.status === 'CLOSED' ? 'IC §8.2' : '—',
    activity: [
      { date: finding.raised, label: `Raised by ${agentLabel}` },
      { date: finding.raised, label: `Assigned to ${finding.owner}` },
    ],
  };
}

export function findingNeedsReview(finding: FindingRow): boolean {
  return finding.status === 'OPEN' || finding.status === 'IN PROGRESS';
}

export function countFindingsNeedingReview(findings: FindingRow[]): number {
  return findings.filter(findingNeedsReview).length;
}

export function filterFindings(
  findings: FindingRow[],
  workstreamFilters: IrlWorkstream[],
  severityFilters: FindingSeverityFilter[],
  statusFilters: FindingStatusFilter[],
  query: string,
  needsReviewOnly = false
): FindingRow[] {
  const trimmed = query.trim().toLowerCase();

  return findings.filter(finding => {
    if (needsReviewOnly && !findingNeedsReview(finding)) {
      return false;
    }

    if (workstreamFilters.length > 0 && !workstreamFilters.includes(finding.workstream)) {
      return false;
    }

    if (severityFilters.length > 0) {
      const matchesSeverity = severityFilters.some(filter => {
        switch (filter) {
          case 'critical':
            return finding.severity === 'CRITICAL';
          case 'high':
            return finding.severity === 'HIGH';
          case 'medium':
            return finding.severity === 'MEDIUM';
          case 'low':
            return finding.severity === 'LOW';
          default:
            return true;
        }
      });
      if (!matchesSeverity) {
        return false;
      }
    }

    if (statusFilters.length > 0) {
      const matchesStatus = statusFilters.some(filter => {
        switch (filter) {
          case 'open':
            return finding.status === 'OPEN' || finding.status === 'IN PROGRESS';
          case 'mitigated':
            return finding.status === 'MITIGATED';
          case 'closed':
            return finding.status === 'CLOSED';
          case 'accepted':
            return finding.status === 'ACCEPTED';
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
      finding.findingId.toLowerCase().includes(trimmed) ||
      finding.finding.toLowerCase().includes(trimmed) ||
      finding.workstream.toLowerCase().includes(trimmed) ||
      finding.owner.toLowerCase().includes(trimmed) ||
      finding.impactMetric.toLowerCase().includes(trimmed) ||
      finding.impactCategory.toLowerCase().includes(trimmed)
    );
  });
}
