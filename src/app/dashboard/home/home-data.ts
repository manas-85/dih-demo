export type QueuePillTone = 'outline' | 'accent' | 'warning' | 'escalation';

export interface QueueActionItem {
  id: string;
  module: string;
  moduleTone: QueuePillTone;
  priority: string;
  priorityColor: string;
  priorityTone: QueuePillTone;
  title: string;
  deadline?: string;
  confidence?: number;
  confidenceNote?: string;
  escalated?: boolean;
  source: string;
  authority?: string;
  deterministicNote?: string;
  actions: string[];
}

export interface RiskItem {
  project: string;
  subtitle: string;
  score: number;
  driver: string;
}

export interface MilestoneItem {
  project: string;
  label: string;
  daysLabel: string;
  overdue?: boolean;
}

export interface PipelineKpi {
  label: string;
  value: string;
  subtitle: string;
  accent: string;
}

export interface PipelineStage {
  label: string;
  count: number;
  value: string;
  mostActive?: boolean;
}

export interface KeyDealRow {
  id: string;
  deal: string;
  subtitle: string;
  stage: string;
  grossEv: string;
  probWtdEv: string;
  closeProb: string;
  overallRisk: number;
  nextMilestone: string;
  milestoneDays: string;
  milestoneOverdue?: boolean;
}

export interface RecentDecision {
  time: string;
  actor: string;
  action: string;
  project: string;
  auditId: string;
  dimmed?: boolean;
}

export const QUEUE_ACTION_ITEMS: QueueActionItem[] = [
  {
    id: 'triage-1',
    module: 'TRIAGE',
    moduleTone: 'outline',
    priority: 'Q1 — DO NOW',
    priorityColor: '#EA580C',
    priorityTone: 'warning',
    title: 'Exclusivity extension request — Project HABARI (Towers · MENA)',
    deadline: 'Reply by 12:00 today',
    confidence: 94,
    source: 'Source: email from seller counsel · 08:14',
    authority: 'Authority: PRIMARY on HABARI · ethical wall: none',
    actions: ['Approve extension', 'Delegate to deal lead', 'Open thread'],
  },
  {
    id: 'dd-1',
    module: 'DD WORKBENCH',
    moduleTone: 'outline',
    priority: 'ESCALATION',
    priorityColor: '#0F172A',
    priorityTone: 'accent',
    title: 'Revenue-concentration clause is ambiguous — Project MERIDIAN (Data Centres · Europe)',
    confidence: 58,
    escalated: true,
    source: 'Source: SPA mark-up v4 · flagged by AI reviewer',
    actions: ['Record decision', 'Ask counsel', 'Open in Workbench'],
  },
  {
    id: 'investors-1',
    module: 'INVESTORS',
    moduleTone: 'outline',
    priority: 'SIGN-OFF',
    priorityColor: '#0F172A',
    priorityTone: 'accent',
    title: 'Capital call #3 — Fund II — ready for your sign-off ($120.0m)',
    deterministicNote: 'Deterministic · amounts reconciled from commitments',
    source: 'Source: fund admin pack · due today',
    actions: ['Sign & release', 'Review schedule'],
  },
  {
    id: 'atlas-1',
    module: 'ATLAS',
    moduleTone: 'outline',
    priority: 'CONFIRM',
    priorityColor: '#0F172A',
    priorityTone: 'accent',
    title: 'Warm path to the SABLE seller — confirm before the deal team reaches out',
    confidence: 81,
    source: 'Source: Atlas relationship graph · 3-hop path via LP network',
    actions: ['Confirm path', 'View in Atlas', 'Dismiss'],
  },
];

export const AT_RISK_ITEMS: RiskItem[] = [
  { project: 'KESTREL', subtitle: 'Fibre · SSA · Due Diligence', score: 4.6, driver: 'OVERALL RISK' },
  { project: 'MERIDIAN', subtitle: 'Data Centres · Europe · Structuring', score: 4.1, driver: 'COUNTERPARTY' },
  { project: 'HABARI', subtitle: 'Towers · MENA · Diligence', score: 3.8, driver: 'REGULATORY' },
];

export const SLIPPING_MILESTONES: MilestoneItem[] = [
  { project: 'KESTREL', label: 'IC pack', daysLabel: '2 days' },
  { project: 'MERIDIAN', label: 'SPA mark-up', daysLabel: '4 days' },
  { project: 'ATLAS-DC', label: 'Vendor DD report', daysLabel: 'Overdue', overdue: true },
];

export const PIPELINE_KPIS: PipelineKpi[] = [
  { label: 'ACTIVE DEALS', value: '23', subtitle: 'Sourcing → Structuring', accent: '#0284C7' },
  { label: 'GROSS EV', value: '$4.2bn', subtitle: 'Total estimated enterprise value', accent: '#0F766E' },
  { label: 'PROB-WEIGHTED EV', value: '$2.6bn', subtitle: 'EV × probability of close', accent: '#EA580C' },
  { label: 'DIH EQUITY', value: '$0.89bn', subtitle: 'Committed across live deals', accent: '#16A34A' },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  { label: 'SOURCING', count: 6, value: '$0.7bn' },
  { label: 'INVESTMENT APPRAISAL', count: 4, value: '$0.9bn' },
  { label: 'DUE DILIGENCE', count: 7, value: '$1.6bn', mostActive: true },
  { label: 'STRUCTURING', count: 3, value: '$0.6bn' },
  { label: 'IMPLEMENTATION', count: 2, value: '—' },
  { label: 'VALUE CREATION', count: 1, value: '—' },
  { label: 'REALISED', count: 0, value: '—' },
];

export const KEY_DEALS: KeyDealRow[] = [
  {
    id: 'meridian',
    deal: 'MERIDIAN',
    subtitle: 'Data Centres · Europe',
    stage: 'STRUCTURING',
    grossEv: '$1.10bn',
    probWtdEv: '$0.72bn',
    closeProb: '65%',
    overallRisk: 4.1,
    nextMilestone: 'SPA mark-up',
    milestoneDays: '4d',
  },
  {
    id: 'habari',
    deal: 'HABARI',
    subtitle: 'Towers · MENA',
    stage: 'DUE DILIGENCE',
    grossEv: '$0.78bn',
    probWtdEv: '$0.51bn',
    closeProb: '65%',
    overallRisk: 3.8,
    nextMilestone: 'Lender note',
    milestoneDays: '6d',
  },
  {
    id: 'kestrel',
    deal: 'KESTREL',
    subtitle: 'Fibre · SSA',
    stage: 'DUE DILIGENCE',
    grossEv: '$0.62bn',
    probWtdEv: '$0.34bn',
    closeProb: '55%',
    overallRisk: 4.6,
    nextMilestone: 'IC pack',
    milestoneDays: '2d',
  },
  {
    id: 'atlas-dc',
    deal: 'ATLAS-DC',
    subtitle: 'Data Centres · US',
    stage: 'DUE DILIGENCE',
    grossEv: '$0.48bn',
    probWtdEv: '$0.29bn',
    closeProb: '60%',
    overallRisk: 3.4,
    nextMilestone: 'Vendor DD',
    milestoneDays: 'overdue',
    milestoneOverdue: true,
  },
  {
    id: 'sable',
    deal: 'SABLE',
    subtitle: 'Logistics · Asia',
    stage: 'INVESTMENT APPRAISAL',
    grossEv: '$0.40bn',
    probWtdEv: '$0.18bn',
    closeProb: '45%',
    overallRisk: 2.9,
    nextMilestone: 'IC pre-read',
    milestoneDays: '9d',
  },
  {
    id: 'orion',
    deal: 'ORION',
    subtitle: 'Renewables · LatAm',
    stage: 'SOURCING',
    grossEv: '$0.30bn',
    probWtdEv: '$0.08bn',
    closeProb: '25%',
    overallRisk: 2.2,
    nextMilestone: 'NDA signed',
    milestoneDays: '12d',
  },
];

export const RECENT_DECISIONS: RecentDecision[] = [
  {
    time: '08:50',
    actor: 'You',
    action: 'approved revised debt package',
    project: 'MERIDIAN',
    auditId: 'audit #4821',
  },
  {
    time: 'Yest.',
    actor: 'You',
    action: 'overrode AI urgency Q2 → Q1',
    project: 'KESTREL lender note',
    auditId: 'audit #4810',
  },
  {
    time: 'Yest.',
    actor: 'A. Khan',
    action: 'cleared 3 DD flags',
    project: 'HABARI',
    auditId: 'audit #4799',
  },
  {
    time: 'Fri',
    actor: '',
    action: 'Pipeline deck generated & approved (masked)',
    project: 'Q2 review',
    auditId: 'audit #4781',
    dimmed: true,
  },
];
