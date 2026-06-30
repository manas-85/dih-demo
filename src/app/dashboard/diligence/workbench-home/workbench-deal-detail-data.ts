import {
  WORKBENCH_DEALS,
  getWorkbenchDealRowBySlug,
  type WorkbenchDealRow,
} from './workbench-home-data';

export type WorkbenchDealTab =
  | 'overview'
  | 'orchestrator'
  | 'data-room'
  | 'diligence'
  | 'ic-memo'
  | 'audit';

export type WorkbenchDdSection = {
  label: string;
  progress: number;
  completed: number;
  total: number;
};

export type WorkbenchReviewItem = {
  id: string;
  title: string;
  meta: string;
  status: string;
  statusTone: 'primary' | 'warning' | 'info';
  links?: string[];
};

export type WorkbenchRiskItem = {
  label: string;
  score: number;
  level: 'HIGH' | 'SEVERE' | 'MODERATE';
};

export type WorkbenchDealDetail = {
  slug: string;
  deal: string;
  sector: string;
  region: string;
  mnpiWall: string;
  lead: string;
  members: string;
  gc: string;
  stageLabel: string;
  ddProgress: number;
  icDate: string;
  icDaysLabel: string;
  kpis: {
    ddProgress: { value: string; sub: string; accent: string };
    documents: { value: string; sub: string; accent: string };
    awaitingReview: { value: string; sub: string; accent: string };
    evalPassRate: { value: string; sub: string; accent: string };
  };
  ddSections: WorkbenchDdSection[];
  reviewItems: WorkbenchReviewItem[];
  stuckSummary: string;
  lowestWorkstreams: WorkbenchDdSection[];
  stuckFooter: string;
  risks: WorkbenchRiskItem[];
  overallRisk: string;
  diligenceCount: number;
};

const SIGNAL_DETAIL: WorkbenchDealDetail = {
  slug: 'signal',
  deal: 'Signal',
  sector: 'Towers',
  region: 'MENA',
  mnpiWall: 'C',
  lead: 'Yusuf Rahman',
  members: 'Omar, Lina, Ghalia',
  gc: 'Karim Nasser',
  stageLabel: 'DD · 85% COMPLETE',
  ddProgress: 85,
  icDate: '9 Jun 2026',
  icDaysLabel: '(8 days)',
  kpis: {
    ddProgress: { value: '85%', sub: '54 of 63 checklist items', accent: 'secondary.main' },
    documents: { value: '303', sub: '+17 today · 88% classified', accent: 'info.main' },
    awaitingReview: {
      value: '4',
      sub: '1 contract · 1 financial · 1 legal · 1 tax',
      accent: 'warning.dark',
    },
    evalPassRate: { value: '97%', sub: 'Aggregate · 9 agents · target ≥85', accent: 'success.main' },
  },
  ddSections: [
    { label: 'Commercial', progress: 100, completed: 15, total: 15 },
    { label: 'Financial', progress: 70, completed: 10, total: 15 },
    { label: 'Tax', progress: 80, completed: 8, total: 10 },
    { label: 'Legal & Regulatory', progress: 85, completed: 13, total: 16 },
    { label: 'Technical', progress: 70, completed: 10, total: 15 },
    { label: 'ESG/HSE', progress: 85, completed: 7, total: 8 },
    { label: 'IT & Cyber', progress: 45, completed: 5, total: 9 },
    { label: 'Insurance', progress: 90, completed: 2, total: 2 },
    { label: 'Integrity/KYC', progress: 45, completed: 4, total: 9 },
  ],
  reviewItems: [
    {
      id: '1',
      title: 'Contract abstraction · 303 leases',
      meta: 'Contract abstraction agent v0.4 · 48 min · 97% eval at run',
      status: 'OMAR REVIEWING',
      statusTone: 'primary',
    },
    {
      id: '2',
      title: 'Financial DD S3.2 · Revenue Build',
      meta: 'Financial DD agent v0.4 · yesterday · 97% eval at run',
      status: 'AWAITING YUSUF',
      statusTone: 'warning',
      links: ['Audited FS FY24 · p.4', 'Mgmt accounts Q1 · p.12', 'Revenue model · p.3'],
    },
    {
      id: '3',
      title: 'Legal opinion · sanctity',
      meta: 'Legal DD agent v0.3 · 2d · 91% eval at run',
      status: 'AWAITING KARIM',
      statusTone: 'warning',
      links: ['Draft legal opinion · p.1'],
    },
    {
      id: '4',
      title: 'Tax structuring memo v3',
      meta: 'Tax DD agent v0.2 · running · est. 20 min',
      status: 'AGENT RUNNING',
      statusTone: 'info',
    },
  ],
  stuckSummary:
    'Integrity/KYC and IT & Cyber are the current bottlenecks. KYC documentation from 2 of 4 counterparties is outstanding. IT & Cyber pending vendor SOC 2 reports.',
  lowestWorkstreams: [
    { label: 'IT & Cyber', progress: 45, completed: 5, total: 9 },
    { label: 'Integrity/KYC', progress: 45, completed: 4, total: 9 },
  ],
  stuckFooter: '4 awaiting review · Next gate: IC 9 Jun 2026',
  risks: [
    { label: 'Country', score: 4, level: 'HIGH' },
    { label: 'Regulatory', score: 4, level: 'HIGH' },
    { label: 'Technical', score: 3, level: 'MODERATE' },
    { label: 'Environmental', score: 3, level: 'MODERATE' },
    { label: 'Financial', score: 3, level: 'MODERATE' },
    { label: 'Integrity/KYC', score: 5, level: 'SEVERE' },
  ],
  overallRisk: '4/5',
  diligenceCount: 39,
};

function buildGenericDetail(row: WorkbenchDealRow): WorkbenchDealDetail {
  const [sector, region] = row.subtitle.split(' · ');
  const completed = Math.round((row.ddProgress / 100) * 63);

  return {
    slug: row.deal.toLowerCase(),
    deal: row.deal,
    sector: sector ?? row.subtitle,
    region: region ?? '—',
    mnpiWall: row.mnpi,
    lead: row.lead === 'G' ? 'Ghalia' : row.lead === 'YR' ? 'Yusuf Rahman' : row.lead,
    members: 'Omar, Lina, Ghalia',
    gc: 'Karim Nasser',
    stageLabel: `${row.stage} · ${row.ddProgress}% COMPLETE`,
    ddProgress: row.ddProgress,
    icDate: '9 Jun 2026',
    icDaysLabel: '(8 days)',
    kpis: {
      ddProgress: { value: `${row.ddProgress}%`, sub: `${completed} of 63 checklist items`, accent: 'secondary.main' },
      documents: { value: String(row.docs), sub: '+17 today · 88% classified', accent: 'info.main' },
      awaitingReview: {
        value: String(row.drafts),
        sub: '1 contract · 1 financial · 1 legal · 1 tax',
        accent: 'warning.dark',
      },
      evalPassRate: { value: `${row.eval}%`, sub: 'Aggregate · 9 agents · target ≥85', accent: 'success.main' },
    },
    ddSections: SIGNAL_DETAIL.ddSections.map(section => ({
      ...section,
      progress: Math.min(100, Math.max(40, row.ddProgress + (section.progress - 85))),
    })),
    reviewItems: SIGNAL_DETAIL.reviewItems.map(item => ({
      ...item,
      title: item.title.replace('Signal', row.deal),
    })),
    stuckSummary: SIGNAL_DETAIL.stuckSummary.replace('Signal', row.deal),
    lowestWorkstreams: SIGNAL_DETAIL.lowestWorkstreams,
    stuckFooter: `${row.drafts} awaiting review · Next gate: IC 9 Jun 2026`,
    risks: SIGNAL_DETAIL.risks,
    overallRisk: row.ddProgress >= 90 ? '3/5' : '4/5',
    diligenceCount: 39,
  };
}

export function getWorkbenchDealDetail(slug: string): WorkbenchDealDetail | undefined {
  const row = getWorkbenchDealRowBySlug(slug);
  if (!row) return undefined;
  if (row.deal.toLowerCase() === 'signal') return SIGNAL_DETAIL;
  return buildGenericDetail(row);
}

export function getAllWorkbenchDealSlugs(): string[] {
  return WORKBENCH_DEALS.map(deal => deal.deal.toLowerCase());
}
