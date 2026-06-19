import type { DealRecord } from './deal-data';
import { formatDealUpdatedLabel, getDealDocuments, type DealDocumentRecord, type DealMilestone, type DealRiskScore } from './deal-detail-data';

const EMPTY = '—';

export interface DealDetailBadge {
  label: string;
  color: string;
  variant: 'filled' | 'outline';
  bg?: string;
  border?: string;
}

export interface DealMetricDisplay {
  label: string;
  value: string;
  subtext?: string;
  accent: string;
}

export interface DealFundingFacility {
  id: number;
  provider: string;
  type: string;
  amount: string;
  amountMm: number;
  color: string;
  status: string;
  notes: string;
  source: string;
}

export interface DealCashflow {
  id: number;
  payment: string;
  direction: string;
  amount: string;
  due: string;
  trigger: string;
  status: string;
  source: string;
}

export interface DealAdvisor {
  id: number;
  workstream: string;
  firm: string;
  side: string;
  status: string;
  fee: string;
  contact: string;
  source: string;
}

export interface DealMilestoneItem extends DealMilestone {
  category: string;
}

export interface DealDetailProfile {
  subtitle: string;
  headerBadges: DealDetailBadge[];
  metrics: DealMetricDisplay[];
  funding: DealFundingFacility[];
  fundingSummary: string;
  cashflows: DealCashflow[];
  milestones: DealMilestoneItem[];
  milestoneCount: number;
  risks: DealRiskScore[];
  advisors: DealAdvisor[];
  documents: DealDocumentRecord[];
  nextActions: string;
  notes: string;
  owner: string;
  sourceOfNumbers: string;
}

function currencySymbol(currency: string): string {
  if (currency === 'EUR') return '€';
  if (currency === 'GBP') return '£';
  return '$';
}

function formatAmountMm(amountMm: number, currency: string): string {
  return `${currencySymbol(currency)}${amountMm.toLocaleString('en-US', { maximumFractionDigits: 0 })}m`;
}

function parseNumeric(value: string | undefined): number | null {
  if (!value || value === EMPTY) return null;
  const parsed = Number.parseFloat(value.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
}

const MESEC_PROFILE: Omit<DealDetailProfile, 'subtitle'> & { subtitle: string } = {
  subtitle:
    'Acquire scaled urban rooftop platform from sovereign-linked incumbent (Telekom Srbija) with 32-yr CPI-linked MSA; cornerstone for Western Balkans/CEE consolidation.',
  headerBadges: [
    { label: 'ACTIVE', color: '#16A34A', variant: 'filled', bg: '#F0FDF4', border: '#16A34A' },
    { label: 'CLOSED', color: 'primary.main', variant: 'outline' },
    { label: 'BASECASE', color: 'text.secondary', variant: 'outline' },
  ],
  metrics: [
    { label: 'Estimated EV (EUR)', value: '€497m', accent: '#38BDF8' },
    { label: 'DIH equity check', value: '€210m', subtext: '100% stake', accent: '#0E7490' },
    { label: 'Prob. of close', value: '100%', subtext: 'Prob-wtd EV €497m', accent: '#EA580C' },
    {
      label: 'Returns',
      value: '18.3% IRR',
      subtext: 'Leveraged 24.4% · Investor 20.7% · MOIC 4.6x',
      accent: '#16A34A',
    },
    { label: 'Debt committed', value: '€136m', subtext: 'Entry 11x EBITDA', accent: '#1E3A5F' },
    { label: 'Expected close', value: 'Q2 2026', subtext: 'Target 1 Jun 2026', accent: '#38BDF8' },
  ],
  fundingSummary: '5 facilities · €321m total tracked',
  funding: [
    {
      id: 1,
      provider: 'TBC (accordion)',
      type: 'Accordion',
      amount: '€50m',
      amountMm: 50,
      color: '#1E3A5F',
      status: 'CONTACTED',
      notes: 'Accordion facility — terms TBC',
      source: 'MODEL Debt Schedule',
    },
    {
      id: 2,
      provider: 'Investor TBC',
      type: 'Equity',
      amount: '€85m',
      amountMm: 85,
      color: '#38BDF8',
      status: 'TERMSHEET',
      notes: 'Co-investor equity tranche',
      source: 'CL_V7 D12',
    },
    {
      id: 3,
      provider: 'Telekom Srbija',
      type: 'VendorLoan',
      amount: '€50m',
      amountMm: 50,
      color: '#0E7490',
      status: 'MANDATED',
      notes: 'Vendor loan — seller financing',
      source: 'CL_V7 D18',
    },
    {
      id: 4,
      provider: 'TBC (junior)',
      type: 'Junior',
      amount: '—',
      amountMm: 0,
      color: '#64748B',
      status: 'CONTACTED',
      notes: 'Junior debt — sizing TBC',
      source: 'MODEL Debt Schedule',
    },
    {
      id: 5,
      provider: 'Senior lenders (club)',
      type: 'Senior',
      amount: '€136m',
      amountMm: 136,
      color: '#92400E',
      status: 'SIGNED',
      notes: 'EUR 136m senior facility (joint mandated)',
      source: 'CL_V7 D22',
    },
  ],
  cashflows: [
    {
      id: 1,
      payment: 'Initial Consideration (Completion)',
      direction: 'Outflow',
      amount: '€350m',
      due: '1 Jun 2026',
      trigger: 'Completion under SPA',
      status: 'PAID',
      source: 'CL_V7 D40; Initial Consideration Stmt',
    },
    {
      id: 2,
      payment: 'First Deferred Payment — BTS earnout',
      direction: 'Outflow',
      amount: '€96m',
      due: '1 Jun 2030',
      trigger: 'BTS earnout if payable',
      status: 'PENDING',
      source: 'CL_V7 D44; Earnout schedule',
    },
    {
      id: 3,
      payment: 'Regularisation deferred payment',
      direction: 'Outflow',
      amount: '€50m',
      due: '1 Jun 2031',
      trigger: 'Regularisation payment trigger',
      status: 'PENDING',
      source: 'CL_V7 D48',
    },
  ],
  milestoneCount: 45,
  milestones: [
    { id: 1, title: 'Information Pack received', dueDate: '11 Jun 2025', status: 'Complete', category: 'Origination' },
    { id: 2, title: 'VDR opened', dueDate: '26 Sept 2025', status: 'Complete', category: 'DD' },
    { id: 3, title: 'Management presentation', dueDate: '15 Oct 2025', status: 'Complete', category: 'Origination' },
    { id: 4, title: 'IC approval — Phase 1', dueDate: '3 Nov 2025', status: 'Complete', category: 'Preliminary' },
    { id: 5, title: 'Binding offer submitted', dueDate: '12 Jan 2026', status: 'Complete', category: 'Execution' },
    { id: 6, title: 'SBRA filing prepared', dueDate: '20 May 2026', status: 'Complete', category: 'Regulatory' },
    { id: 7, title: 'Completion — CP satisfaction', dueDate: '1 Jun 2026', status: 'Complete', category: 'Execution' },
    { id: 8, title: 'Post-completion share transfer', dueDate: '6 Jun 2026', status: 'Complete', category: 'Regulatory' },
  ],
  risks: [
    { id: 1, dimension: 'Country Risk', score: 3, notes: '' },
    { id: 2, dimension: 'FX / Currency Risk', score: 3, notes: '' },
    { id: 3, dimension: 'Counterparty Risk', score: 3, notes: '' },
    { id: 4, dimension: 'Execution / Operational Risk', score: 3, notes: '' },
    { id: 5, dimension: 'OVERALL RISK SCORE', score: 3, notes: '' },
    { id: 6, dimension: 'ESG Risk', score: 2, notes: '' },
    { id: 7, dimension: 'Regulatory Risk', score: 3, notes: '' },
  ],
  advisors: [
    {
      id: 1,
      workstream: 'Carve-out / Seller-side Audit',
      firm: 'Deloitte',
      side: '—',
      status: 'Engaged by Seller',
      fee: 'n/a (Seller advisor)',
      contact: 'Dejan Ljuština',
      source: 'CL_V7 — Deloitte named as responsible party',
    },
    {
      id: 2,
      workstream: 'Commercial / Technical DD',
      firm: 'Vision Partners',
      side: '—',
      status: 'Complete',
      fee: 'TBC',
      contact: 'David Murphy',
      source: 'CDD; OVERVIEW project team — Vision Partners',
    },
    {
      id: 3,
      workstream: 'Legal — Lead (Buyer)',
      firm: 'Morgan Lewis (ML)',
      side: 'Buyer',
      status: 'Active',
      fee: 'TBC',
      contact: 'Anastasia Dergacheva',
      source: 'CL_V7 — ML engagement letter',
    },
    {
      id: 4,
      workstream: 'Financial DD',
      firm: 'BDO',
      side: 'Buyer',
      status: 'Complete',
      fee: 'TBC',
      contact: '—',
      source: 'BDO model audit KU-118-2026',
    },
    {
      id: 5,
      workstream: 'Debt advisory',
      firm: 'Lazard',
      side: 'Buyer',
      status: 'Engaged — NDA executed',
      fee: 'EUR 136m senior facility (joint mandated)',
      contact: '—',
      source: 'Debt mandate letter',
    },
  ],
  documents: [
    { id: 1, name: 'Project Mesec - Mandate Letter(13463876.6).pdf', type: '—', status: 'Filed', filed: '18 Jun 2026' },
    { id: 2, name: 'Redline_ML.pdf', type: '—', status: 'Filed', filed: '18 Jun 2026' },
    { id: 3, name: 'Mesec AssetCo Model 18-Mar-2026.xlsx', type: 'Model', status: 'Filed', filed: '18 Mar 2026' },
    { id: 4, name: 'CP Satisfaction Letter 30-Apr-2026.pdf', type: 'Legal', status: 'Filed', filed: '30 Apr 2026' },
    { id: 5, name: 'Completion Statement (draft).pdf', type: 'Legal', status: 'Filed', filed: '10 Jun 2026' },
    { id: 6, name: 'SBRA share-transfer filing pack.pdf', type: 'Regulatory', status: 'Filed', filed: '6 Jun 2026' },
  ],
  nextActions:
    'Post-Completion: SBRA share-transfer filing (3 BDs); Draft Completion Statement (30 BDs); BTS earnout Jun-2030; regularisation payment Jun-2031',
  notes:
    'Completed 1-Jun-2026 (CP Satisfaction Letter 30-Apr-2026; completion confirmed 10-Jun-2026). Total potential EV EUR 497m = EUR 350m upfront + EUR 96m BTS earnout + EUR 50m regularisation deferred. Source: Mesec Pipeline Population.xlsx (11-May-2026).',
  owner: 'Iyad Mazhar (overall); Tareq Mazhar (legal); Raja Gedoen (commercial); Will Stocker (delivery)',
  sourceOfNumbers: 'Project Mesec AssetCo Model 18-Mar-2026 (Red Wind Capital); BDO model audit KU-118-2026',
};

function buildDefaultProfile(deal: DealRecord): DealDetailProfile {
  const currency = deal.currencyMix !== EMPTY ? deal.currencyMix : 'USD';
  const symbol = currencySymbol(currency);
  const ev = parseNumeric(deal.estimatedEv);
  const equity = parseNumeric(deal.dihEquityCheck);
  const debt = parseNumeric(deal.debtCommitted);
  const prob = parseNumeric(deal.probOfClosePct);
  const probWtd = parseNumeric(deal.probWtdEv);

  const metrics: DealMetricDisplay[] = [
    {
      label: `Estimated EV (${currency})`,
      value: ev != null ? formatAmountMm(ev, currency) : EMPTY,
      accent: '#38BDF8',
    },
    {
      label: 'DIH equity check',
      value: equity != null ? formatAmountMm(equity, currency) : EMPTY,
      subtext: deal.dihEquityPct !== EMPTY ? `${deal.dihEquityPct}% stake` : undefined,
      accent: '#0E7490',
    },
    {
      label: 'Prob. of close',
      value: prob != null ? `${prob}%` : EMPTY,
      subtext: probWtd != null ? `Prob-wtd EV ${formatAmountMm(probWtd, currency)}` : undefined,
      accent: '#EA580C',
    },
    {
      label: 'Returns',
      value: deal.targetGrossIrr !== EMPTY ? `${deal.targetGrossIrr}% IRR` : EMPTY,
      subtext: deal.targetMoic !== EMPTY ? `Target MOIC ${deal.targetMoic}x` : undefined,
      accent: '#16A34A',
    },
    {
      label: 'Debt committed',
      value: debt != null ? formatAmountMm(debt, currency) : EMPTY,
      subtext: deal.entryEvEbitda !== EMPTY ? `Entry ${deal.entryEvEbitda}x EBITDA` : undefined,
      accent: '#1E3A5F',
    },
    {
      label: 'Expected close',
      value: deal.expectedCloseQtr !== EMPTY ? deal.expectedCloseQtr : EMPTY,
      subtext:
        deal.targetClosingDate !== EMPTY
          ? `Target ${new Date(deal.targetClosingDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
          : undefined,
      accent: '#38BDF8',
    },
  ];

  const funding: DealFundingFacility[] = [];
  if (equity != null) {
    funding.push({
      id: 1,
      provider: 'DIH equity',
      type: 'Equity',
      amount: formatAmountMm(equity, currency),
      amountMm: equity,
      color: '#1E3A5F',
      status: 'TERMSHEET',
      notes: deal.oneLineThesis !== EMPTY ? deal.oneLineThesis : 'DIH equity tranche',
      source: deal.sourceOfNumbers !== EMPTY ? deal.sourceOfNumbers : 'Register',
    });
  }
  if (debt != null) {
    funding.push({
      id: 2,
      provider: deal.leadAdvisor !== EMPTY ? deal.leadAdvisor : 'Senior lenders',
      type: 'Senior',
      amount: formatAmountMm(debt, currency),
      amountMm: debt,
      color: '#92400E',
      status: 'MANDATED',
      notes: 'Committed senior debt facility',
      source: 'MODEL Debt Schedule',
    });
  }
  if (parseNumeric(deal.coInvestAvail) != null) {
    const coInvest = parseNumeric(deal.coInvestAvail)!;
    funding.push({
      id: 3,
      provider: 'Co-investor TBC',
      type: 'Equity',
      amount: formatAmountMm(coInvest, currency),
      amountMm: coInvest,
      color: '#38BDF8',
      status: 'CONTACTED',
      notes: 'Co-investment availability',
      source: 'Register',
    });
  }

  const fundingTotal = funding.reduce((sum, row) => sum + row.amountMm, 0);
  const fundingSummary =
    funding.length > 0
      ? `${funding.length} facilities · ${formatAmountMm(fundingTotal, currency)} total tracked`
      : 'Lenders, trading houses and equity tranches';

  const cashflows: DealCashflow[] = [];
  if (ev != null && deal.expectedCloseQtr !== EMPTY) {
    cashflows.push({
      id: 1,
      payment: 'Initial consideration',
      direction: 'Outflow',
      amount: formatAmountMm(Math.round(ev * 0.7), currency),
      due: deal.targetClosingDate !== EMPTY ? deal.targetClosingDate : deal.expectedCloseQtr,
      trigger: 'Completion under SPA',
      status: deal.stage === 'Execution' ? 'PENDING' : 'PENDING',
      source: deal.sourceOfNumbers !== EMPTY ? deal.sourceOfNumbers : 'Register',
    });
  }

  const milestones: DealMilestoneItem[] = [];
  if (deal.lifecycleStatus !== 'KILLED') {
    milestones.push({ id: 1, title: 'Deal sourced', dueDate: deal.dateSourced, status: 'Complete', category: 'Origination' });
    if (deal.lastTouchDate !== EMPTY) {
      milestones.push({
        id: 2,
        title: 'Last management touchpoint',
        dueDate: deal.lastTouchDate,
        status: 'Complete',
        category: 'Origination',
      });
    }
    if (deal.stage === 'Due Diligence' || deal.stage === 'Execution') {
      milestones.push({
        id: 3,
        title: 'Confirmatory due diligence',
        dueDate: deal.expectedSignDate !== EMPTY ? deal.expectedSignDate : 'TBC',
        status: deal.stage === 'Execution' ? 'Complete' : 'In progress',
        category: 'DD',
      });
    }
    if (deal.expectedSignDate !== EMPTY) {
      milestones.push({
        id: 4,
        title: 'Expected signing',
        dueDate: deal.expectedSignDate,
        status: 'Pending',
        category: 'Execution',
      });
    }
  }

  const riskScore = (label: string, field: string): DealRiskScore | null => {
    const map: Record<string, number> = { Low: 2, Medium: 3, High: 4 };
    if (!field || field === EMPTY) return null;
    return { id: 0, dimension: label, score: map[field] ?? 3, notes: '' };
  };

  const risks: DealRiskScore[] = [
    riskScore('Country Risk', deal.countryRisk),
    riskScore('FX / Currency Risk', deal.fxRisk),
    riskScore('Counterparty Risk', deal.counterpartyType !== EMPTY ? 'Medium' : ''),
    riskScore('Regulatory Risk', deal.regulatoryRisk),
    riskScore('ESG Risk', deal.esgFlag !== EMPTY ? 'Low' : ''),
  ].filter((risk): risk is DealRiskScore => risk != null);

  if (risks.length > 0) {
    const avg = Math.round(risks.reduce((sum, risk) => sum + risk.score, 0) / risks.length);
    risks.push({ id: 99, dimension: 'OVERALL RISK SCORE', score: avg, notes: '' });
  }

  const advisors: DealAdvisor[] = [];
  if (deal.leadAdvisor !== EMPTY) {
    advisors.push({
      id: 1,
      workstream: 'Lead advisor',
      firm: deal.leadAdvisor,
      side: 'Buyer',
      status: 'Active',
      fee: 'TBC',
      contact: '—',
      source: deal.sourceOfNumbers !== EMPTY ? deal.sourceOfNumbers : 'Register',
    });
  }

  const documents: DealDocumentRecord[] = getDealDocuments(deal);

  const secondaryBadge =
    deal.valueBasis !== EMPTY
      ? { label: deal.valueBasis.toUpperCase(), color: 'text.secondary', variant: 'outline' as const }
      : parseNumeric(deal.estimatedEv) == null
        ? { label: 'TBC', color: '#EA580C', variant: 'outline' as const }
        : null;

  const headerBadges: DealDetailBadge[] = [
    {
      label: deal.lifecycleStatus,
      color: deal.lifecycleStatus === 'ACTIVE' ? '#16A34A' : '#64748B',
      variant: 'filled',
      bg: deal.lifecycleStatus === 'ACTIVE' ? '#F0FDF4' : '#F1F5F9',
      border: deal.lifecycleStatus === 'ACTIVE' ? '#16A34A' : '#94A3B8',
    },
    { label: deal.stage.toUpperCase(), color: 'primary.main', variant: 'outline' },
  ];
  if (secondaryBadge) headerBadges.push(secondaryBadge);

  return {
    subtitle:
      deal.oneLineThesis !== EMPTY
        ? deal.oneLineThesis
        : `${deal.dealType} opportunity in ${deal.country} — ${deal.vertical} vertical`,
    headerBadges,
    metrics,
    funding,
    fundingSummary,
    cashflows,
    milestones,
    milestoneCount: milestones.length,
    risks,
    advisors,
    documents,
    nextActions: deal.nextStep !== EMPTY ? deal.nextStep : '—',
    notes: deal.notes !== EMPTY ? deal.notes : '—',
    owner: deal.ownerLead !== EMPTY ? deal.ownerLead : '—',
    sourceOfNumbers: deal.sourceOfNumbers !== EMPTY ? deal.sourceOfNumbers : '—',
  };
}

export function getOverviewHeaderBadges(deal: DealRecord): DealDetailBadge[] {
  return [
    {
      label: deal.lifecycleStatus,
      color: deal.lifecycleStatus === 'ACTIVE' ? '#16A34A' : '#64748B',
      variant: 'filled',
      bg: deal.lifecycleStatus === 'ACTIVE' ? '#F0FDF4' : '#F1F5F9',
      border: deal.lifecycleStatus === 'ACTIVE' ? '#16A34A' : '#94A3B8',
    },
    { label: deal.stage.toUpperCase(), color: 'primary.main', variant: 'outline' },
    { label: formatDealUpdatedLabel(deal), color: '#EA580C', variant: 'outline' },
  ];
}

export const OVERVIEW_DETAIL_SUBTITLE = 'Deal financials, milestones, advisors, risks and documents';

export function getDealDetailProfile(deal: DealRecord): DealDetailProfile {
  if (deal.codename === 'MESEC') {
    return { ...MESEC_PROFILE };
  }

  return buildDefaultProfile(deal);
}
