/**
 * Mock data for the executive dashboard home page (demo / static mode).
 *
 * Every export mirrors the named export consumed by
 * `src/app/dashboard/home/home-data.ts` so the page can swap to these
 * when DEMO_MODE is active.
 */

import type {
  KeyDealRow,
  MilestoneItem,
  PipelineKpi,
  PipelineStage,
  QueueActionItem,
  RecentDecision,
  RiskItem,
} from '@/app/dashboard/home/home-data';

// ---------------------------------------------------------------------------
// Action Queue — "Needs you" cards
// ---------------------------------------------------------------------------

export const QUEUE_ACTION_ITEMS: QueueActionItem[] = [
  {
    id: 'triage-1',
    module: 'TRIAGE',
    moduleTone: 'outline',
    priority: 'Q1 — DO NOW',
    priorityTone: 'warning',
    title: 'Exclusivity extension request — Project HABARI (Towers · MENA)',
    deadline: 'Reply by 12:00 today',
    confidence: 94,
    confidenceNote: 'counterparty & urgency',
    source:
      'Source: email from Latham & Watkins · Counterparty: Lawyers (Domain Dictionary, no AI) · Deal: HABARI_TOW_AE_2026',
    sourceHighlight: 'Lawyers',
    actions: ['Approve extension', 'Delegate to deal lead', 'Open thread'],
  },
  {
    id: 'dd-1',
    module: 'DD WORKBENCH',
    moduleTone: 'outline',
    priority: 'ESCALATION',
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
    priorityTone: 'accent',
    title: 'Warm path to the SABLE seller — confirm before the deal team reaches out',
    confidence: 81,
    source: 'Source: Atlas relationship graph · 3-hop path via LP network',
    actions: ['Confirm path', 'View in Atlas', 'Dismiss'],
  },
  {
    id: 'dd-2',
    module: 'DD WORKBENCH',
    moduleTone: 'outline',
    priority: 'REVIEW',
    priorityTone: 'accent',
    title: 'Environmental liability gap in Phase I report — Project KESTREL (Fibre · SSA)',
    confidence: 72,
    confidenceNote: 'regulatory scope uncertain',
    source: 'Source: ERM Phase I assessment · Section 4.3 "legacy contamination" · AI-flagged variance from baseline',
    sourceHighlight: 'legacy contamination',
    actions: ['Accept risk', 'Request Phase II', 'Flag for IC'],
  },
  {
    id: 'triage-2',
    module: 'TRIAGE',
    moduleTone: 'outline',
    priority: 'Q2 — THIS WEEK',
    priorityTone: 'accent',
    title: 'Non-binding LOI from Axiom Infrastructure — new co-invest on MERIDIAN',
    confidence: 88,
    confidenceNote: 'entity verified',
    source:
      'Source: inbound email · Sender: M. Chandra, Axiom Infrastructure Partners · Deal: MERIDIAN_DC_EU_2026',
    sourceHighlight: 'Axiom Infrastructure Partners',
    authority: 'Authority: co-invest decisions require Managing Partner sign-off per Fund II LPA §8.4',
    actions: ['Schedule intro call', 'Decline', 'Forward to deal lead'],
  },
  {
    id: 'compliance-1',
    module: 'COMPLIANCE',
    moduleTone: 'outline',
    priority: 'SIGN-OFF',
    priorityTone: 'warning',
    title: 'CFIUS pre-filing memo — Project ATLAS-DC (Data Centres · US) — counsel awaiting approval',
    deadline: 'Due by EOD Wed',
    deterministicNote: 'Deterministic · regulatory filing requirement',
    source: 'Source: Skadden Arps filing pack · CFIUS mandatory pre-filing under §721(b)(1)(C)(v)',
    actions: ['Approve filing', 'Request revision', 'Escalate to Board'],
  },
  {
    id: 'valuation-1',
    module: 'VALUATION',
    moduleTone: 'outline',
    priority: 'REVIEW',
    priorityTone: 'accent',
    title: 'DCF terminal value sensitivity exceeds policy band — Project SABLE (Logistics · Asia)',
    confidence: 67,
    confidenceNote: 'model assumptions diverge from comps',
    source: 'Source: valuation model v3 · terminal growth rate 3.8% vs. peer median 2.4%',
    actions: ['Approve override', 'Revert to base case', 'Open model'],
  },
  {
    id: 'dd-3',
    module: 'DD WORKBENCH',
    moduleTone: 'outline',
    priority: 'ESCALATION',
    priorityTone: 'accent',
    title: 'Title chain defect on 2 anchor sites — Project HABARI (Towers · MENA)',
    confidence: 51,
    escalated: true,
    source: 'Source: local counsel title report · 2 of 14 tower sites show unresolved encumbrances',
    actions: ['Record decision', 'Request indemnity', 'Open in Workbench'],
  },
  {
    id: 'investors-2',
    module: 'INVESTORS',
    moduleTone: 'outline',
    priority: 'REVIEW',
    priorityTone: 'accent',
    title: 'Quarterly LP report draft — Fund II Q2 2026 — ready for your review',
    deterministicNote: 'Deterministic · auto-generated from portfolio data',
    source: 'Source: reporting engine · 47 pages · covers all 8 portfolio companies',
    actions: ['Approve & distribute', 'Request edits', 'Preview PDF'],
  },
  {
    id: 'atlas-2',
    module: 'ATLAS',
    moduleTone: 'outline',
    priority: 'CONFIRM',
    priorityTone: 'accent',
    title: 'Board seat candidate shortlist — Project ORION (Renewables · LatAm) — 3 candidates identified',
    confidence: 76,
    source: 'Source: Atlas talent graph · cross-referenced with Fund II operating partner pool',
    actions: ['Review shortlist', 'Add candidates', 'Dismiss'],
  },
  {
    id: 'triage-3',
    module: 'TRIAGE',
    moduleTone: 'outline',
    priority: 'Q2 — THIS WEEK',
    priorityTone: 'accent',
    title: 'Broker teaser — 8-site tower portfolio in West Africa — potential add-on for KESTREL',
    confidence: 83,
    confidenceNote: 'geography & asset match',
    source: 'Source: Deutsche Bank broker teaser · 8 macro sites · est. EV $45m',
    sourceHighlight: 'Deutsche Bank',
    actions: ['Request IM', 'Pass', 'Forward to origination'],
  },
];

// ---------------------------------------------------------------------------
// Right sidebar — At risk
// ---------------------------------------------------------------------------

export const AT_RISK_ITEMS: RiskItem[] = [
  { project: 'KESTREL', subtitle: 'Fibre · SSA · Due Diligence', score: 4.6, driver: 'OVERALL RISK' },
  { project: 'MERIDIAN', subtitle: 'Data Centres · Europe · Structuring', score: 4.1, driver: 'COUNTERPARTY' },
  { project: 'HABARI', subtitle: 'Towers · MENA · Diligence', score: 3.8, driver: 'REGULATORY' },
];

// ---------------------------------------------------------------------------
// Right sidebar — Slipping milestones
// ---------------------------------------------------------------------------

export const SLIPPING_MILESTONES: MilestoneItem[] = [
  { project: 'KESTREL', label: 'IC pack', daysLabel: '2 days' },
  { project: 'MERIDIAN', label: 'SPA mark-up', daysLabel: '4 days' },
  { project: 'ATLAS-DC', label: 'Vendor DD report', daysLabel: 'Overdue', overdue: true },
];

// ---------------------------------------------------------------------------
// Pipeline at a glance — KPIs
// ---------------------------------------------------------------------------

export const PIPELINE_KPIS: PipelineKpi[] = [
  { label: 'ACTIVE DEALS', value: '23', subtitle: 'Sourcing → Structuring' },
  { label: 'GROSS EV', value: '$4.2bn', subtitle: 'Total estimated enterprise value' },
  { label: 'PROB-WEIGHTED EV', value: '$2.6bn', subtitle: 'EV × probability of close' },
  { label: 'DIH EQUITY', value: '$0.89bn', subtitle: 'Committed across live deals' },
];

// ---------------------------------------------------------------------------
// Pipeline — Deals by stage
// ---------------------------------------------------------------------------

export const PIPELINE_STAGES: PipelineStage[] = [
  { label: 'SOURCING', count: 6, value: '$0.7bn' },
  { label: 'INVESTMENT APPRAISAL', count: 4, value: '$0.9bn' },
  { label: 'DUE DILIGENCE', count: 7, value: '$1.6bn', mostActive: true },
  { label: 'STRUCTURING', count: 3, value: '$0.6bn' },
  { label: 'IMPLEMENTATION', count: 2, value: '—' },
  { label: 'VALUE CREATION', count: 1, value: '—' },
  { label: 'REALISED', count: 0, value: '—' },
];

// ---------------------------------------------------------------------------
// Key deals by value — DataGrid rows
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Recent decisions — audit log
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Investor sidebar (hardcoded in page but exposed here for demo overrides)
// ---------------------------------------------------------------------------

export const INVESTOR_HEADLINE = {
  fundCommitted: '$1.40bn',
  calledToDate: '62%',
  reportsDue30d: '4 LPs',
} as const;

// ---------------------------------------------------------------------------
// Page header
// ---------------------------------------------------------------------------

export const HOME_HEADER = {
  title: 'Good morning, Sara.',
  subtitle: "Executive view — the AI has surfaced what it isn't sure about. You decide.",
  queueCount: 12,
  queueDescription: 'awaiting your decision · scoped to your authority · ethical walls applied',
} as const;
