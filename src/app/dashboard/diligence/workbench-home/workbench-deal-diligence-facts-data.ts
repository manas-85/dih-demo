import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import type { IrlWorkstream } from './workbench-deal-diligence-data';

export type FactStatus = 'VERIFIED' | 'EXTRACTED' | 'DISPUTED' | 'ESTIMATED';

export type FactRow = {
  id: string;
  factId: string;
  fact: string;
  value: string;
  workstream: IrlWorkstream;
  source: string;
  sourceConflict?: boolean;
  confidence: number;
  status: FactStatus;
  reviewer: string;
  usedIn: string;
};

export type FactKpi = {
  key: string;
  label: string;
  value: string;
  sub: string;
  accent: string;
  valueColor?: string;
};

export type VerifiedByWorkstream = {
  workstream: string;
  percent: number;
  tone?: 'default' | 'warning';
};

export type DisputedFactItem = {
  id: string;
  title: string;
  workstream: IrlWorkstream;
  source: string;
};

export type VerificationQueueItem = {
  id: string;
  title: string;
  workstream: IrlWorkstream;
  source: string;
  confidence: number;
};

export type WorkbenchDealFacts = {
  kpis: FactKpi[];
  statusSummary: string;
  facts: FactRow[];
  totalFacts: number;
  verifiedCount: number;
  verifiedPercent: number;
  disputedCount: number;
  avgConfidence: number;
  verifiedByWorkstream: VerifiedByWorkstream[];
  disputedItems: DisputedFactItem[];
  verificationQueue: VerificationQueueItem[];
  footerSource: string;
};

const SIGNAL_FACTS: FactRow[] = [
  { id: 'fact-1', factId: 'FACT-001', fact: 'Tenancy ratio', value: '1.98x', workstream: 'COMMERCIAL', source: 'Customer Cohort Analysis · p.4', confidence: 82, status: 'EXTRACTED', reviewer: 'Comm DD agent', usedIn: 'IC §8.3' },
  { id: 'fact-2', factId: 'FACT-002', fact: 'Annual churn', value: '4.0%', workstream: 'COMMERCIAL', source: 'Customer Cohort Analysis · p.6', confidence: 88, status: 'VERIFIED', reviewer: 'Yusuf', usedIn: 'IC §8.3' },
  { id: 'fact-3', factId: 'FACT-003', fact: 'Net retention', value: '108%', workstream: 'COMMERCIAL', source: 'Management deck · p.12', confidence: 76, status: 'EXTRACTED', reviewer: 'Comm DD agent', usedIn: 'IC §8.4' },
  { id: 'fact-4', factId: 'FACT-004', fact: 'Revenue (LTM)', value: '$131.5m', workstream: 'FINANCIAL', source: 'Audited FY24 accounts · p.8', confidence: 94, status: 'VERIFIED', reviewer: 'Lina', usedIn: 'IC §6.3' },
  { id: 'fact-5', factId: 'FACT-005', fact: 'EBITDA (LTM)', value: '$48.2m', workstream: 'FINANCIAL', source: 'QoE bridge · p.3', confidence: 91, status: 'VERIFIED', reviewer: 'Lina', usedIn: 'IC §6.3' },
  { id: 'fact-6', factId: 'FACT-006', fact: 'Net debt', value: '$312m', workstream: 'FINANCIAL', source: 'Debt schedule · p.2', confidence: 89, status: 'EXTRACTED', reviewer: 'Fin DD agent', usedIn: 'IC §6.4' },
  { id: 'fact-7', factId: 'FACT-007', fact: 'Effective tax rate', value: '22.1%', workstream: 'TAX', source: 'Tax model · p.5', confidence: 85, status: 'EXTRACTED', reviewer: 'Karim', usedIn: 'IC §7.3' },
  { id: 'fact-8', factId: 'FACT-008', fact: 'Transfer-pricing policy', value: 'In place, documented', workstream: 'TAX', source: 'Transfer Pricing Policy · p.2', confidence: 89, status: 'VERIFIED', reviewer: 'Karim', usedIn: 'IC §7.3' },
  { id: 'fact-9', factId: 'FACT-009', fact: 'Open regulatory actions', value: 'None disclosed', workstream: 'LEGAL & REGULATORY', source: 'Regulatory questionnaire · p.1', sourceConflict: true, confidence: 62, status: 'DISPUTED', reviewer: 'Legal agent', usedIn: 'Finding F-04' },
  { id: 'fact-10', factId: 'FACT-010', fact: 'Change-of-control consents', value: '14 required', workstream: 'LEGAL & REGULATORY', source: 'Contract abstraction · p.9', confidence: 78, status: 'EXTRACTED', reviewer: 'Omar', usedIn: 'IC §12.4' },
  { id: 'fact-11', factId: 'FACT-011', fact: 'Tower structural rating', value: 'Pass (92%)', workstream: 'TECHNICAL', source: 'Structural survey · p.4', confidence: 93, status: 'VERIFIED', reviewer: 'Omar', usedIn: 'IC §9.2' },
  { id: 'fact-12', factId: 'FACT-012', fact: 'Sites inspected', value: '18 of 22', workstream: 'TECHNICAL', source: 'Site visit report · p.1', confidence: 87, status: 'EXTRACTED', reviewer: 'Tech DD agent', usedIn: 'IC §9.2' },
  { id: 'fact-13', factId: 'FACT-013', fact: 'HSE incidents (FY24)', value: '2 minor', workstream: 'ESG/HSE', source: 'HSE incident log · p.1', confidence: 96, status: 'VERIFIED', reviewer: 'Lina', usedIn: 'IC §10.1' },
  { id: 'fact-14', factId: 'FACT-014', fact: 'Carbon baseline', value: '12.4 tCO₂e/site', workstream: 'ESG/HSE', source: 'ESG disclosure · p.7', confidence: 71, status: 'ESTIMATED', reviewer: 'ESG agent', usedIn: 'IC §10.2' },
  { id: 'fact-15', factId: 'FACT-015', fact: 'Systems uptime', value: '99.92%', workstream: 'IT & CYBER', source: 'IT ops report · p.3', sourceConflict: true, confidence: 68, status: 'DISPUTED', reviewer: 'Ghalia', usedIn: 'IC §11.1' },
  { id: 'fact-16', factId: 'FACT-016', fact: 'SOC 2 Type II', value: 'Not received', workstream: 'IT & CYBER', source: 'Vendor questionnaire · p.2', confidence: 55, status: 'EXTRACTED', reviewer: 'Ghalia', usedIn: 'IC §11.2' },
  { id: 'fact-17', factId: 'FACT-017', fact: 'Annual premium', value: '$2.2m', workstream: 'INSURANCE', source: 'Insurance schedule · p.1', confidence: 84, status: 'EXTRACTED', reviewer: 'Insurance agent', usedIn: 'IC §12.1' },
  { id: 'fact-18', factId: 'FACT-018', fact: 'Coverage gaps identified', value: '3 material', workstream: 'INSURANCE', source: 'Broker memo · p.4', sourceConflict: true, confidence: 74, status: 'DISPUTED', reviewer: 'Insurance agent', usedIn: 'Finding F-07' },
  { id: 'fact-19', factId: 'FACT-019', fact: 'UBO verified', value: 'Yes — 3 layers', workstream: 'INTEGRITY/KYC', source: 'KYC pack · p.2', sourceConflict: true, confidence: 66, status: 'DISPUTED', reviewer: 'Yusuf', usedIn: 'IC §13.1' },
  { id: 'fact-20', factId: 'FACT-020', fact: 'Sanctions screening', value: 'Clear', workstream: 'INTEGRITY/KYC', source: 'World-Check export · p.1', confidence: 97, status: 'VERIFIED', reviewer: 'Yusuf', usedIn: 'IC §13.1' },
  { id: 'fact-21', factId: 'FACT-021', fact: 'ARPU (blended)', value: '$4,820', workstream: 'COMMERCIAL', source: 'Revenue bridge · p.5', confidence: 80, status: 'EXTRACTED', reviewer: 'Comm DD agent', usedIn: 'IC §8.3' },
  { id: 'fact-22', factId: 'FACT-022', fact: 'Top-10 customer concentration', value: '34%', workstream: 'COMMERCIAL', source: 'Customer analysis · p.8', confidence: 86, status: 'VERIFIED', reviewer: 'Yusuf', usedIn: 'IC §8.5' },
  { id: 'fact-23', factId: 'FACT-023', fact: 'Capex (FY24)', value: '$18.6m', workstream: 'FINANCIAL', source: 'Capex schedule · p.2', confidence: 90, status: 'VERIFIED', reviewer: 'Lina', usedIn: 'IC §6.5' },
  { id: 'fact-24', factId: 'FACT-024', fact: 'Working capital (normalised)', value: '$9.1m', workstream: 'FINANCIAL', source: 'QoE bridge · p.7', confidence: 83, status: 'EXTRACTED', reviewer: 'Fin DD agent', usedIn: 'IC §6.4' },
  { id: 'fact-25', factId: 'FACT-025', fact: 'Withholding-tax leakage', value: '$1.4m p.a.', workstream: 'TAX', source: 'Tax model · p.9', confidence: 72, status: 'EXTRACTED', reviewer: 'Karim', usedIn: 'IC §7.4' },
  { id: 'fact-26', factId: 'FACT-026', fact: 'Material contracts (> $1m)', value: '47 active', workstream: 'LEGAL & REGULATORY', source: 'Contract register · p.1', confidence: 88, status: 'EXTRACTED', reviewer: 'Legal agent', usedIn: 'IC §12.3' },
  { id: 'fact-27', factId: 'FACT-027', fact: 'Remaining useful life (avg)', value: '14.2 years', workstream: 'TECHNICAL', source: 'Asset register · p.6', confidence: 79, status: 'ESTIMATED', reviewer: 'Tech DD agent', usedIn: 'IC §9.3' },
  { id: 'fact-28', factId: 'FACT-028', fact: 'Renewable energy mix', value: '38%', workstream: 'ESG/HSE', source: 'ESG disclosure · p.4', confidence: 75, status: 'EXTRACTED', reviewer: 'ESG agent', usedIn: 'IC §10.2' },
  { id: 'fact-29', factId: 'FACT-029', fact: 'Pen-test findings (open)', value: '3 medium', workstream: 'IT & CYBER', source: 'Cyber assessment · p.5', confidence: 81, status: 'EXTRACTED', reviewer: 'Ghalia', usedIn: 'IC §11.3' },
  { id: 'fact-30', factId: 'FACT-030', fact: 'PEP exposure', value: 'None identified', workstream: 'INTEGRITY/KYC', source: 'KYC pack · p.5', confidence: 92, status: 'VERIFIED', reviewer: 'Yusuf', usedIn: 'IC §13.2' },
];

const SIGNAL_FACTS_LEDGER: WorkbenchDealFacts = {
  totalFacts: 30,
  verifiedCount: 10,
  verifiedPercent: 33,
  disputedCount: 4,
  avgConfidence: 84,
  statusSummary: '10 verified · 14 extracted · 4 disputed · 2 estimated · avg confidence 84%',
  footerSource: 'extraction agents + analyst verification',
  kpis: [
    { key: 'ledger', label: 'Facts in Ledger', value: '30', sub: 'atomic, deduplicated, cited', accent: 'info.main' },
    { key: 'verified', label: 'Verified', value: '10', sub: '33% of ledger · human-confirmed', accent: 'success.main' },
    { key: 'awaiting', label: 'Awaiting Verification', value: '14', sub: 'AI-extracted · unconfirmed', accent: 'primary.main' },
    { key: 'disputed', label: 'Disputed', value: '4', sub: 'source conflicts', accent: 'warning.dark', valueColor: 'warning.dark' },
  ],
  facts: SIGNAL_FACTS,
  verifiedByWorkstream: [
    { workstream: 'Commercial', percent: 75 },
    { workstream: 'Financial', percent: 33 },
    { workstream: 'Tax', percent: 50 },
    { workstream: 'Legal & Regulatory', percent: 25, tone: 'warning' },
    { workstream: 'Technical', percent: 67 },
    { workstream: 'ESG/HSE', percent: 100 },
    { workstream: 'IT & Cyber', percent: 40, tone: 'warning' },
    { workstream: 'Insurance', percent: 0, tone: 'warning' },
    { workstream: 'Integrity/KYC', percent: 50 },
  ],
  disputedItems: [
    { id: 'disp-1', title: 'Open regulatory actions', workstream: 'LEGAL & REGULATORY', source: 'Regulatory questionnaire · p.1' },
    { id: 'disp-2', title: 'Systems uptime', workstream: 'IT & CYBER', source: 'IT ops report · p.3' },
    { id: 'disp-3', title: 'Coverage gaps identified', workstream: 'INSURANCE', source: 'Broker memo · p.4' },
    { id: 'disp-4', title: 'UBO verified', workstream: 'INTEGRITY/KYC', source: 'KYC pack · p.2' },
  ],
  verificationQueue: [
    { id: 'vq-1', title: 'Change-of-control consents', workstream: 'LEGAL & REGULATORY', source: 'Contract abstraction · p.9', confidence: 78 },
    { id: 'vq-2', title: 'Annual premium', workstream: 'INSURANCE', source: 'Insurance schedule · p.1', confidence: 84 },
    { id: 'vq-3', title: 'Withholding-tax leakage', workstream: 'TAX', source: 'Tax model · p.9', confidence: 72 },
    { id: 'vq-4', title: 'Net debt', workstream: 'FINANCIAL', source: 'Debt schedule · p.2', confidence: 89 },
    { id: 'vq-5', title: 'Net retention', workstream: 'COMMERCIAL', source: 'Management deck · p.12', confidence: 76 },
    { id: 'vq-6', title: 'SOC 2 Type II', workstream: 'IT & CYBER', source: 'Vendor questionnaire · p.2', confidence: 55 },
    { id: 'vq-7', title: 'Tenancy ratio', workstream: 'COMMERCIAL', source: 'Customer Cohort Analysis · p.4', confidence: 82 },
    { id: 'vq-8', title: 'Sites inspected', workstream: 'TECHNICAL', source: 'Site visit report · p.1', confidence: 87 },
    { id: 'vq-9', title: 'Working capital (normalised)', workstream: 'FINANCIAL', source: 'QoE bridge · p.7', confidence: 83 },
    { id: 'vq-10', title: 'Material contracts (> $1m)', workstream: 'LEGAL & REGULATORY', source: 'Contract register · p.1', confidence: 88 },
    { id: 'vq-11', title: 'ARPU (blended)', workstream: 'COMMERCIAL', source: 'Revenue bridge · p.5', confidence: 80 },
    { id: 'vq-12', title: 'Renewable energy mix', workstream: 'ESG/HSE', source: 'ESG disclosure · p.4', confidence: 75 },
  ],
};

function buildGenericFacts(detail: WorkbenchDealDetail): WorkbenchDealFacts {
  const facts = SIGNAL_FACTS.slice(0, 20);
  return {
    ...SIGNAL_FACTS_LEDGER,
    facts,
    totalFacts: facts.length,
    kpis: SIGNAL_FACTS_LEDGER.kpis.map(kpi =>
      kpi.key === 'ledger' ? { ...kpi, value: String(facts.length), sub: `scoped to ${detail.deal}` } : kpi
    ),
    statusSummary: `Fact ledger for ${detail.deal} — representative mock items`,
  };
}

export function getWorkbenchDealFacts(detail: WorkbenchDealDetail): WorkbenchDealFacts {
  if (detail.slug === 'signal') {
    return SIGNAL_FACTS_LEDGER;
  }
  return buildGenericFacts(detail);
}

export function factNeedsReview(fact: FactRow): boolean {
  return fact.status !== 'VERIFIED';
}

export function countFactsNeedingReview(facts: FactRow[]): number {
  return facts.filter(factNeedsReview).length;
}

export function filterFacts(
  facts: FactRow[],
  workstreamFilters: IrlWorkstream[],
  query: string,
  needsReviewOnly = false
): FactRow[] {
  const trimmed = query.trim().toLowerCase();

  return facts.filter(fact => {
    if (needsReviewOnly && !factNeedsReview(fact)) {
      return false;
    }

    if (workstreamFilters.length > 0 && !workstreamFilters.includes(fact.workstream)) {
      return false;
    }
    if (!trimmed) {
      return true;
    }
    return (
      fact.factId.toLowerCase().includes(trimmed) ||
      fact.fact.toLowerCase().includes(trimmed) ||
      fact.value.toLowerCase().includes(trimmed) ||
      fact.source.toLowerCase().includes(trimmed) ||
      fact.reviewer.toLowerCase().includes(trimmed) ||
      fact.workstream.toLowerCase().includes(trimmed) ||
      fact.usedIn.toLowerCase().includes(trimmed)
    );
  });
}
