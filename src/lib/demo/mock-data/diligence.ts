// ---------------------------------------------------------------------------
// Diligence module -- static demo mock data
// ---------------------------------------------------------------------------

// ---- Workbench home: deal stage type & KPIs --------------------------------
export type DiligenceDealStage = 'DD' | 'AT IC' | 'SIGNED' | 'IN REVIEW' | 'SOURCED' | 'CLOSED' | 'PASSED';

export interface DiligenceWorkbenchKpi {
  label: string;
  value: string;
  subtitle: string;
  highlight?: string;
  accent: string;
}

export const DILIGENCE_WORKBENCH_KPIS: DiligenceWorkbenchKpi[] = [
  { label: 'ACTIVE · IN DD', value: '6', subtitle: 'Signal · TTS · Eureka', accent: 'secondary.main' },
  { label: 'IN REVIEW', value: '9', subtitle: 'Early assessment · Ampere-CREI · Ampere-IPT', accent: 'secondary.main' },
  { label: 'AT IC', value: '1', subtitle: 'Heirloom', highlight: 'IC this week', accent: 'warning.dark' },
  { label: 'CLOSED YTD', value: '4', subtitle: 'Enterprise value $286m', accent: 'success.main' },
];

// ---- Workbench home: deal listings ----------------------------------------
export interface DiligenceWorkbenchDealRow {
  id: string;
  deal: string;
  subtitle: string;
  stage: DiligenceDealStage;
  mnpi: string;
  ddProgress: number;
  eval: number;
  docs: number;
  drafts: number;
  lead: string;
  role: string;
  lastActivity: string;
}

export const DILIGENCE_WORKBENCH_DEALS: DiligenceWorkbenchDealRow[] = [
  { id: '1', deal: 'Signal', subtitle: 'Towers · United Arab Emirates', stage: 'DD', mnpi: 'C', ddProgress: 85, eval: 97, docs: 303, drafts: 4, lead: 'YR', role: 'MEMBER', lastActivity: 'Site visit notes · 48 min' },
  { id: '2', deal: 'TTS', subtitle: 'Towers · United Arab Emirates', stage: 'DD', mnpi: 'A', ddProgress: 68, eval: 80, docs: 302, drafts: 3, lead: 'G', role: 'LEAD', lastActivity: 'Fin DD $3.2 reviewed · 2d' },
  { id: '3', deal: 'Eureka', subtitle: 'Data Centers · United Arab Emirates', stage: 'DD', mnpi: 'C', ddProgress: 65, eval: 89, docs: 265, drafts: 1, lead: 'YR', role: 'MEMBER', lastActivity: 'Question list drafted · 48 min' },
  { id: '4', deal: 'Sager', subtitle: 'DH Software · United Arab Emirates', stage: 'DD', mnpi: 'C', ddProgress: 71, eval: 83, docs: 217, drafts: 3, lead: 'YR', role: 'MEMBER', lastActivity: 'Agent output to review · 1d' },
  { id: '5', deal: 'TPL', subtitle: 'Asset Management · United Arab Emirates', stage: 'DD', mnpi: 'B', ddProgress: 65, eval: 77, docs: 235, drafts: 5, lead: 'JM', role: 'MEMBER', lastActivity: 'Tech DD walkthrough · 2h' },
  { id: '6', deal: 'Tunisia', subtitle: 'Towers · Tunisia', stage: 'DD', mnpi: 'C', ddProgress: 54, eval: 88, docs: 64, drafts: 5, lead: 'HT', role: 'MEMBER', lastActivity: 'Agent output to review · 2d' },
  { id: '7', deal: 'Heirloom', subtitle: 'Digital Mining · Philippines', stage: 'AT IC', mnpi: 'B', ddProgress: 93, eval: 86, docs: 358, drafts: 2, lead: 'LK', role: 'MEMBER', lastActivity: 'IC memo v1.4 in review · 3h' },
  { id: '8', deal: 'Sunflower', subtitle: 'Towers · Ukraine', stage: 'SIGNED', mnpi: 'B', ddProgress: 100, eval: 91, docs: 169, drafts: 2, lead: 'JM', role: 'MEMBER', lastActivity: 'CP tracking · 3h' },
  { id: '9', deal: 'KESTREL', subtitle: 'Towers · United Kingdom', stage: 'DD', mnpi: 'B', ddProgress: 72, eval: 91, docs: 198, drafts: 3, lead: 'GH', role: 'LEAD', lastActivity: 'Site survey schedule · 4h' },
  { id: '10', deal: 'MERIDIAN', subtitle: 'Fibre · Kenya', stage: 'DD', mnpi: 'C', ddProgress: 58, eval: 84, docs: 142, drafts: 4, lead: 'TM', role: 'MEMBER', lastActivity: 'Fiber route permits · 1d' },
  { id: '11', deal: 'HABARI', subtitle: 'Submarine Cable · Tanzania', stage: 'SOURCED', mnpi: 'A', ddProgress: 12, eval: 0, docs: 28, drafts: 0, lead: 'RG', role: 'MEMBER', lastActivity: 'Teaser reviewed · 3d' },
  { id: '12', deal: 'ATLAS-DC', subtitle: 'Data Centers · UAE', stage: 'DD', mnpi: 'C', ddProgress: 78, eval: 92, docs: 287, drafts: 2, lead: 'WS', role: 'LEAD', lastActivity: 'Power capacity analysis · 6h' },
  { id: '13', deal: 'COPPER', subtitle: 'Towers · Poland', stage: 'IN REVIEW', mnpi: 'B', ddProgress: 45, eval: 74, docs: 156, drafts: 6, lead: 'PB', role: 'MEMBER', lastActivity: 'Regulatory filing draft · 2d' },
  { id: '14', deal: 'MESEC', subtitle: 'Towers · Serbia', stage: 'CLOSED', mnpi: 'A', ddProgress: 100, eval: 97, docs: 412, drafts: 0, lead: 'IM', role: 'LEAD', lastActivity: 'Post-completion · 14d' },
  { id: '15', deal: 'INORSA', subtitle: 'Towers · Nigeria', stage: 'SOURCED', mnpi: 'A', ddProgress: 8, eval: 0, docs: 15, drafts: 0, lead: 'BM', role: 'MEMBER', lastActivity: 'NDA sent · 5d' },
];

// ---- Workbench stage filters ----------------------------------------------
export type DiligenceStageFilter = 'sourced' | 'in-review' | 'active' | 'at-ic' | 'signed' | 'closed';

export const DILIGENCE_STAGE_FILTERS: { key: DiligenceStageFilter; label: string }[] = [
  { key: 'sourced', label: 'Sourced' },
  { key: 'in-review', label: 'In Review' },
  { key: 'active', label: 'Active' },
  { key: 'at-ic', label: 'At IC' },
  { key: 'signed', label: 'Signed' },
  { key: 'closed', label: 'Closed' },
];

// ---- My Reviews -----------------------------------------------------------
export interface DiligenceReviewQueueRow {
  id: string;
  deal: string;
  slug: string;
  vertical: string;
  region: string;
  stage: string;
  awaiting: number;
  breakdown: string;
}

export const DILIGENCE_MY_REVIEWS_TOTAL_AWAITING = 39;

export const DILIGENCE_REVIEW_QUEUE_ROWS: DiligenceReviewQueueRow[] = [
  { id: 'rq-1', deal: 'Signal', slug: 'signal', vertical: 'TOWERS', region: 'MENA', stage: 'Active Fundraising', awaiting: 4, breakdown: '1 contract · 1 financial · 1 technical · 1 legal' },
  { id: 'rq-2', deal: 'TTS', slug: 'tts', vertical: 'TOWERS', region: 'MENA', stage: 'Active Fundraising', awaiting: 3, breakdown: '1 financial · 1 commercial · 1 technical' },
  { id: 'rq-3', deal: 'Eureka', slug: 'eureka', vertical: 'DATA CENTERS', region: 'MENA', stage: 'Active Fundraising', awaiting: 3, breakdown: '1 financial · 1 technical · 1 esg' },
  { id: 'rq-4', deal: 'Sager', slug: 'sager', vertical: 'DH SOFTWARE', region: 'MENA', stage: 'Structuring', awaiting: 2, breakdown: '1 commercial · 1 legal' },
  { id: 'rq-5', deal: 'TPL', slug: 'tpl', vertical: 'ASSET MANAGEMENT', region: 'MENA', stage: 'Active Fundraising', awaiting: 2, breakdown: '1 financial · 1 technical' },
  { id: 'rq-6', deal: 'Tunisia', slug: 'tunisia', vertical: 'TOWERS', region: 'Africa', stage: 'Sourcing', awaiting: 2, breakdown: '1 commercial · 1 technical' },
  { id: 'rq-7', deal: 'Heirloom', slug: 'heirloom', vertical: 'DIGITAL MINING', region: 'Asia', stage: 'At IC', awaiting: 2, breakdown: '1 ic memo · 1 financial' },
  { id: 'rq-8', deal: 'KESTREL', slug: 'kestrel', vertical: 'TOWERS', region: 'Europe', stage: 'Active Fundraising', awaiting: 3, breakdown: '1 contract · 1 financial · 1 commercial' },
  { id: 'rq-9', deal: 'MERIDIAN', slug: 'meridian', vertical: 'FIBRE', region: 'Africa', stage: 'Active Fundraising', awaiting: 2, breakdown: '1 contract · 1 financial' },
  { id: 'rq-10', deal: 'ATLAS-DC', slug: 'atlas-dc', vertical: 'DATA CENTERS', region: 'MENA', stage: 'Active Fundraising', awaiting: 2, breakdown: '1 technical · 1 commercial' },
  { id: 'rq-11', deal: 'Sunflower', slug: 'sunflower', vertical: 'TOWERS', region: 'Europe', stage: 'Signed', awaiting: 2, breakdown: '1 legal · 1 insurance' },
  { id: 'rq-12', deal: 'COPPER', slug: 'copper', vertical: 'TOWERS', region: 'Europe', stage: 'In Review', awaiting: 2, breakdown: '1 financial · 1 regulatory' },
  { id: 'rq-13', deal: 'Nexus', slug: 'nexus', vertical: 'FIBRE', region: 'MENA', stage: 'Sourcing', awaiting: 2, breakdown: '1 commercial · 1 technical' },
  { id: 'rq-14', deal: 'Horizon', slug: 'horizon', vertical: 'DATA CENTERS', region: 'Asia', stage: 'Structuring', awaiting: 2, breakdown: '1 financial · 1 esg' },
  { id: 'rq-15', deal: 'Vertex', slug: 'vertex', vertical: 'POWER', region: 'Asia', stage: 'In Review', awaiting: 2, breakdown: '1 technical · 1 commercial' },
  { id: 'rq-16', deal: 'Crest', slug: 'crest', vertical: 'FIBRE', region: 'Europe', stage: 'Structuring', awaiting: 3, breakdown: '1 financial · 1 tax · 1 legal' },
  { id: 'rq-17', deal: 'Pinnacle', slug: 'pinnacle', vertical: 'TOWERS', region: 'MENA', stage: 'Sourcing', awaiting: 1, breakdown: '1 commercial' },
  { id: 'rq-18', deal: 'Summit', slug: 'summit', vertical: 'DATA CENTERS', region: 'Asia', stage: 'In Review', awaiting: 1, breakdown: '1 technical' },
];

// ---- Deal detail: tabs and types ------------------------------------------
export type DiligenceDealTab =
  | 'overview'
  | 'orchestrator'
  | 'data-room'
  | 'diligence'
  | 'ic-memo'
  | 'audit';

export interface DiligenceDdSection {
  label: string;
  progress: number;
  completed: number;
  total: number;
}

export interface DiligenceReviewItem {
  id: string;
  title: string;
  meta: string;
  status: string;
  statusTone: 'primary' | 'warning' | 'info';
  links?: string[];
}

export interface DiligenceRiskItem {
  label: string;
  score: number;
  level: 'HIGH' | 'SEVERE' | 'MODERATE';
}

export interface DiligenceDealDetailKpi {
  value: string;
  sub: string;
  accent: string;
}

export interface DiligenceDealDetail {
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
  diligenceCount: number;
  kpis: {
    ddProgress: DiligenceDealDetailKpi;
    documents: DiligenceDealDetailKpi;
    awaitingReview: DiligenceDealDetailKpi;
    evalPassRate: DiligenceDealDetailKpi;
  };
  ddSections: DiligenceDdSection[];
  reviewItems: DiligenceReviewItem[];
  stuckSummary: string;
  lowestWorkstreams: DiligenceDdSection[];
  stuckFooter: string;
  risks: DiligenceRiskItem[];
  overallRisk: string;
}

export const DILIGENCE_SIGNAL_DETAIL: DiligenceDealDetail = {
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
  diligenceCount: 39,
  kpis: {
    ddProgress: { value: '85%', sub: '54 of 63 checklist items', accent: 'secondary.main' },
    documents: { value: '303', sub: '+17 today · 88% classified', accent: 'info.main' },
    awaitingReview: { value: '4', sub: '1 contract · 1 financial · 1 legal · 1 tax', accent: 'warning.dark' },
    evalPassRate: { value: '97%', sub: 'Aggregate · 9 agents · target >=85', accent: 'success.main' },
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
    { id: '1', title: 'Contract abstraction · 303 leases', meta: 'Contract abstraction agent v0.4 · 48 min · 97% eval at run', status: 'OMAR REVIEWING', statusTone: 'primary' },
    { id: '2', title: 'Financial DD S3.2 · Revenue Build', meta: 'Financial DD agent v0.4 · yesterday · 97% eval at run', status: 'AWAITING YUSUF', statusTone: 'warning', links: ['Audited FS FY24 · p.4', 'Mgmt accounts Q1 · p.12', 'Revenue model · p.3'] },
    { id: '3', title: 'Legal opinion · sanctity', meta: 'Legal DD agent v0.3 · 2d · 91% eval at run', status: 'AWAITING KARIM', statusTone: 'warning', links: ['Draft legal opinion · p.1'] },
    { id: '4', title: 'Tax structuring memo v3', meta: 'Tax DD agent v0.2 · running · est. 20 min', status: 'AGENT RUNNING', statusTone: 'info' },
  ],
  stuckSummary: 'Integrity/KYC and IT & Cyber are the current bottlenecks. KYC documentation from 2 of 4 counterparties is outstanding. IT & Cyber pending vendor SOC 2 reports.',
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
};

export const DILIGENCE_KESTREL_DETAIL: DiligenceDealDetail = {
  slug: 'kestrel',
  deal: 'KESTREL',
  sector: 'Towers',
  region: 'Europe',
  mnpiWall: 'B',
  lead: 'Ghalia Homsi',
  members: 'Will, Philippe, Basit',
  gc: 'Karim Nasser',
  stageLabel: 'DD · 72% COMPLETE',
  ddProgress: 72,
  icDate: '28 Jul 2026',
  icDaysLabel: '(15 days)',
  diligenceCount: 31,
  kpis: {
    ddProgress: { value: '72%', sub: '45 of 63 checklist items', accent: 'secondary.main' },
    documents: { value: '198', sub: '+8 today · 82% classified', accent: 'info.main' },
    awaitingReview: { value: '3', sub: '1 contract · 1 financial · 1 commercial', accent: 'warning.dark' },
    evalPassRate: { value: '91%', sub: 'Aggregate · 7 agents · target >=85', accent: 'success.main' },
  },
  ddSections: [
    { label: 'Commercial', progress: 90, completed: 13, total: 15 },
    { label: 'Financial', progress: 60, completed: 9, total: 15 },
    { label: 'Tax', progress: 70, completed: 7, total: 10 },
    { label: 'Legal & Regulatory', progress: 75, completed: 12, total: 16 },
    { label: 'Technical', progress: 65, completed: 9, total: 15 },
    { label: 'ESG/HSE', progress: 80, completed: 6, total: 8 },
    { label: 'IT & Cyber', progress: 55, completed: 5, total: 9 },
    { label: 'Insurance', progress: 100, completed: 2, total: 2 },
    { label: 'Integrity/KYC', progress: 60, completed: 5, total: 9 },
  ],
  reviewItems: [
    { id: '1', title: 'Contract abstraction · 198 site leases', meta: 'Contract abstraction agent v0.4 · 2h · 91% eval at run', status: 'AWAITING GHALIA', statusTone: 'warning' },
    { id: '2', title: 'Financial DD S2.1 · Revenue Model', meta: 'Financial DD agent v0.4 · yesterday · 88% eval at run', status: 'WILL REVIEWING', statusTone: 'primary', links: ['Revenue model · p.1', 'Tenant schedule · p.4'] },
    { id: '3', title: 'Commercial DD · Market analysis', meta: 'Commercial agent v0.3 · 4h · 93% eval at run', status: 'AGENT COMPLETE', statusTone: 'info' },
  ],
  stuckSummary: 'IT & Cyber and Integrity/KYC are lagging. Two SOC 2 reports are outstanding from legacy infrastructure vendors. KYC clearance pending for one minority shareholder.',
  lowestWorkstreams: [
    { label: 'IT & Cyber', progress: 55, completed: 5, total: 9 },
    { label: 'Integrity/KYC', progress: 60, completed: 5, total: 9 },
  ],
  stuckFooter: '3 awaiting review · Next gate: IC 28 Jul 2026',
  risks: [
    { label: 'Country', score: 1, level: 'MODERATE' },
    { label: 'Regulatory', score: 2, level: 'MODERATE' },
    { label: 'Technical', score: 3, level: 'MODERATE' },
    { label: 'Environmental', score: 2, level: 'MODERATE' },
    { label: 'Financial', score: 2, level: 'MODERATE' },
    { label: 'Integrity/KYC', score: 3, level: 'MODERATE' },
  ],
  overallRisk: '2/5',
};

export const DILIGENCE_MERIDIAN_DETAIL: DiligenceDealDetail = {
  slug: 'meridian',
  deal: 'MERIDIAN',
  sector: 'Fibre',
  region: 'Africa',
  mnpiWall: 'C',
  lead: 'Tareq Mazhar',
  members: 'Raja, Omar, Basit',
  gc: 'Karim Nasser',
  stageLabel: 'DD · 58% COMPLETE',
  ddProgress: 58,
  icDate: '15 Aug 2026',
  icDaysLabel: '(33 days)',
  diligenceCount: 24,
  kpis: {
    ddProgress: { value: '58%', sub: '37 of 63 checklist items', accent: 'secondary.main' },
    documents: { value: '142', sub: '+5 today · 76% classified', accent: 'info.main' },
    awaitingReview: { value: '4', sub: '1 contract · 1 financial · 1 technical · 1 esg', accent: 'warning.dark' },
    evalPassRate: { value: '84%', sub: 'Aggregate · 6 agents · target >=85', accent: 'success.main' },
  },
  ddSections: [
    { label: 'Commercial', progress: 75, completed: 11, total: 15 },
    { label: 'Financial', progress: 50, completed: 7, total: 15 },
    { label: 'Tax', progress: 55, completed: 5, total: 10 },
    { label: 'Legal & Regulatory', progress: 60, completed: 9, total: 16 },
    { label: 'Technical', progress: 45, completed: 6, total: 15 },
    { label: 'ESG/HSE', progress: 65, completed: 5, total: 8 },
    { label: 'IT & Cyber', progress: 35, completed: 3, total: 9 },
    { label: 'Insurance', progress: 50, completed: 1, total: 2 },
    { label: 'Integrity/KYC', progress: 40, completed: 3, total: 9 },
  ],
  reviewItems: [
    { id: '1', title: 'ROW permit analysis · 87 permits', meta: 'Legal DD agent v0.3 · 3h · 84% eval at run', status: 'AWAITING TAREQ', statusTone: 'warning' },
    { id: '2', title: 'Fiber route cost model v2', meta: 'Financial DD agent v0.4 · yesterday · 81% eval at run', status: 'RAJA REVIEWING', statusTone: 'primary', links: ['Route cost model · p.1', 'Contractor quotes · p.8'] },
    { id: '3', title: 'Technical DD · Network topology', meta: 'Technical agent v0.2 · running · est. 45 min', status: 'AGENT RUNNING', statusTone: 'info' },
    { id: '4', title: 'ESG impact assessment · draft', meta: 'ESG agent v0.1 · 1d · 79% eval at run', status: 'AWAITING OMAR', statusTone: 'warning' },
  ],
  stuckSummary: 'IT & Cyber and Integrity/KYC are significantly below target. The Nairobi fiber route requires additional environmental clearances. KYC on two local JV partners is outstanding.',
  lowestWorkstreams: [
    { label: 'IT & Cyber', progress: 35, completed: 3, total: 9 },
    { label: 'Integrity/KYC', progress: 40, completed: 3, total: 9 },
  ],
  stuckFooter: '4 awaiting review · Next gate: IC 15 Aug 2026',
  risks: [
    { label: 'Country', score: 3, level: 'MODERATE' },
    { label: 'Regulatory', score: 4, level: 'HIGH' },
    { label: 'Technical', score: 4, level: 'HIGH' },
    { label: 'Environmental', score: 3, level: 'MODERATE' },
    { label: 'Financial', score: 3, level: 'MODERATE' },
    { label: 'Integrity/KYC', score: 4, level: 'HIGH' },
  ],
  overallRisk: '4/5',
};

export const DILIGENCE_ATLAS_DC_DETAIL: DiligenceDealDetail = {
  slug: 'atlas-dc',
  deal: 'ATLAS-DC',
  sector: 'Data Centers',
  region: 'MENA',
  mnpiWall: 'C',
  lead: 'Will Stocker',
  members: 'Omar, Ghalia, Philippe',
  gc: 'Karim Nasser',
  stageLabel: 'DD · 78% COMPLETE',
  ddProgress: 78,
  icDate: '21 Jul 2026',
  icDaysLabel: '(8 days)',
  diligenceCount: 35,
  kpis: {
    ddProgress: { value: '78%', sub: '49 of 63 checklist items', accent: 'secondary.main' },
    documents: { value: '287', sub: '+12 today · 85% classified', accent: 'info.main' },
    awaitingReview: { value: '2', sub: '1 technical · 1 commercial', accent: 'warning.dark' },
    evalPassRate: { value: '92%', sub: 'Aggregate · 8 agents · target >=85', accent: 'success.main' },
  },
  ddSections: [
    { label: 'Commercial', progress: 95, completed: 14, total: 15 },
    { label: 'Financial', progress: 75, completed: 11, total: 15 },
    { label: 'Tax', progress: 85, completed: 8, total: 10 },
    { label: 'Legal & Regulatory', progress: 80, completed: 12, total: 16 },
    { label: 'Technical', progress: 60, completed: 9, total: 15 },
    { label: 'ESG/HSE', progress: 75, completed: 6, total: 8 },
    { label: 'IT & Cyber', progress: 70, completed: 6, total: 9 },
    { label: 'Insurance', progress: 100, completed: 2, total: 2 },
    { label: 'Integrity/KYC', progress: 55, completed: 5, total: 9 },
  ],
  reviewItems: [
    { id: '1', title: 'Power capacity analysis · 60MW campus', meta: 'Technical agent v0.3 · 6h · 92% eval at run', status: 'WILL REVIEWING', statusTone: 'primary' },
    { id: '2', title: 'Hyperscaler pre-lease analysis', meta: 'Commercial agent v0.4 · 1d · 94% eval at run', status: 'AWAITING GHALIA', statusTone: 'warning', links: ['Pre-lease terms · p.1', 'Pricing comparables · p.6'] },
  ],
  stuckSummary: 'Integrity/KYC clearance on the land-owning entity is delayed pending ADGM regulatory response. Technical DD on cooling systems needs vendor confirmation.',
  lowestWorkstreams: [
    { label: 'Integrity/KYC', progress: 55, completed: 5, total: 9 },
    { label: 'Technical', progress: 60, completed: 9, total: 15 },
  ],
  stuckFooter: '2 awaiting review · Next gate: IC 21 Jul 2026',
  risks: [
    { label: 'Country', score: 2, level: 'MODERATE' },
    { label: 'Regulatory', score: 3, level: 'MODERATE' },
    { label: 'Technical', score: 4, level: 'HIGH' },
    { label: 'Environmental', score: 3, level: 'MODERATE' },
    { label: 'Financial', score: 2, level: 'MODERATE' },
    { label: 'Integrity/KYC', score: 3, level: 'MODERATE' },
  ],
  overallRisk: '3/5',
};

export const DILIGENCE_DEAL_DETAILS: DiligenceDealDetail[] = [
  DILIGENCE_SIGNAL_DETAIL,
  DILIGENCE_KESTREL_DETAIL,
  DILIGENCE_MERIDIAN_DETAIL,
  DILIGENCE_ATLAS_DC_DETAIL,
];

// ---- Data Room (overview per deal) ----------------------------------------
export interface DiligenceDataRoomFolder {
  id: string;
  name: string;
  fileCount: number;
  lastUpdated: string;
  children?: DiligenceDataRoomFolder[];
}

export const DILIGENCE_DATA_ROOM_SIGNAL: DiligenceDataRoomFolder[] = [
  {
    id: 'dr-1',
    name: '01 - Commercial',
    fileCount: 48,
    lastUpdated: '2026-07-12',
    children: [
      { id: 'dr-1-1', name: 'Market analysis', fileCount: 12, lastUpdated: '2026-07-10' },
      { id: 'dr-1-2', name: 'Lease abstracts', fileCount: 24, lastUpdated: '2026-07-12' },
      { id: 'dr-1-3', name: 'Revenue model', fileCount: 8, lastUpdated: '2026-07-08' },
      { id: 'dr-1-4', name: 'Competitive landscape', fileCount: 4, lastUpdated: '2026-07-05' },
    ],
  },
  {
    id: 'dr-2',
    name: '02 - Financial',
    fileCount: 62,
    lastUpdated: '2026-07-11',
    children: [
      { id: 'dr-2-1', name: 'Audited financials', fileCount: 18, lastUpdated: '2026-07-11' },
      { id: 'dr-2-2', name: 'Management accounts', fileCount: 15, lastUpdated: '2026-07-09' },
      { id: 'dr-2-3', name: 'Financial model', fileCount: 12, lastUpdated: '2026-07-10' },
      { id: 'dr-2-4', name: 'Working capital', fileCount: 9, lastUpdated: '2026-07-07' },
      { id: 'dr-2-5', name: 'Capex schedule', fileCount: 8, lastUpdated: '2026-07-06' },
    ],
  },
  {
    id: 'dr-3',
    name: '03 - Legal & Regulatory',
    fileCount: 85,
    lastUpdated: '2026-07-12',
    children: [
      { id: 'dr-3-1', name: 'Corporate docs', fileCount: 22, lastUpdated: '2026-07-12' },
      { id: 'dr-3-2', name: 'Licenses & permits', fileCount: 31, lastUpdated: '2026-07-11' },
      { id: 'dr-3-3', name: 'Litigation', fileCount: 8, lastUpdated: '2026-07-04' },
      { id: 'dr-3-4', name: 'Contracts', fileCount: 24, lastUpdated: '2026-07-10' },
    ],
  },
  {
    id: 'dr-4',
    name: '04 - Tax',
    fileCount: 34,
    lastUpdated: '2026-07-09',
    children: [
      { id: 'dr-4-1', name: 'Tax returns', fileCount: 12, lastUpdated: '2026-07-09' },
      { id: 'dr-4-2', name: 'Transfer pricing', fileCount: 8, lastUpdated: '2026-07-06' },
      { id: 'dr-4-3', name: 'Structuring memos', fileCount: 14, lastUpdated: '2026-07-08' },
    ],
  },
  {
    id: 'dr-5',
    name: '05 - Technical',
    fileCount: 42,
    lastUpdated: '2026-07-10',
  },
  {
    id: 'dr-6',
    name: '06 - ESG & HSE',
    fileCount: 18,
    lastUpdated: '2026-07-07',
  },
  {
    id: 'dr-7',
    name: '07 - IT & Cyber',
    fileCount: 8,
    lastUpdated: '2026-07-05',
  },
  {
    id: 'dr-8',
    name: '08 - Insurance',
    fileCount: 4,
    lastUpdated: '2026-07-03',
  },
  {
    id: 'dr-9',
    name: '09 - Integrity & KYC',
    fileCount: 6,
    lastUpdated: '2026-07-04',
  },
];

// ---- Diligence checklist / findings ---------------------------------------
export type DiligenceFindingSeverity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
export type DiligenceFindingStatus = 'Open' | 'In Progress' | 'Resolved' | 'Accepted';

export interface DiligenceFinding {
  id: string;
  section: string;
  title: string;
  severity: DiligenceFindingSeverity;
  status: DiligenceFindingStatus;
  assignee: string;
  createdAt: string;
  updatedAt: string;
  description: string;
}

export const DILIGENCE_FINDINGS_SIGNAL: DiligenceFinding[] = [
  { id: 'f-1', section: 'Commercial', title: 'Anchor tenant concentration > 40%', severity: 'High', status: 'Open', assignee: 'Yusuf Rahman', createdAt: '2026-06-28', updatedAt: '2026-07-10', description: 'Top 3 tenants represent 62% of contracted revenue. Concentration risk needs mitigation strategy.' },
  { id: 'f-2', section: 'Financial', title: 'Working capital adjustment dispute', severity: 'Medium', status: 'In Progress', assignee: 'Omar', createdAt: '2026-06-30', updatedAt: '2026-07-11', description: 'Seller disputes $2.3m working capital adjustment related to deferred maintenance provisions.' },
  { id: 'f-3', section: 'Legal & Regulatory', title: 'License renewal pending for 12 sites', severity: 'High', status: 'Open', assignee: 'Karim Nasser', createdAt: '2026-07-02', updatedAt: '2026-07-12', description: 'Telecom licenses for 12 of 303 sites expire within 6 months of close. Regulatory pre-approval needed.' },
  { id: 'f-4', section: 'Technical', title: 'Structural assessment gaps on 8 rooftop sites', severity: 'Medium', status: 'In Progress', assignee: 'Lina', createdAt: '2026-07-05', updatedAt: '2026-07-10', description: 'Independent structural surveys incomplete for 8 urban rooftop installations. Engineer access scheduling in progress.' },
  { id: 'f-5', section: 'Tax', title: 'Transfer pricing documentation incomplete', severity: 'Medium', status: 'Open', assignee: 'Omar', createdAt: '2026-07-01', updatedAt: '2026-07-09', description: 'Intercompany service agreements lack contemporaneous TP documentation for FY23 and FY24.' },
  { id: 'f-6', section: 'ESG/HSE', title: 'EMF compliance certification expired', severity: 'Low', status: 'Resolved', assignee: 'Ghalia', createdAt: '2026-06-25', updatedAt: '2026-07-08', description: 'EMF measurement certifications expired for 4 sites. Renewed certifications received and filed.' },
  { id: 'f-7', section: 'IT & Cyber', title: 'SOC 2 Type II report not available', severity: 'High', status: 'Open', assignee: 'Lina', createdAt: '2026-07-03', updatedAt: '2026-07-12', description: 'Target has not undergone SOC 2 Type II audit. Vendor has committed to audit completion by Q3 2026.' },
  { id: 'f-8', section: 'Integrity/KYC', title: 'UBO verification incomplete for 2 shareholders', severity: 'Critical', status: 'Open', assignee: 'Karim Nasser', createdAt: '2026-07-04', updatedAt: '2026-07-12', description: 'Ultimate beneficial ownership verification outstanding for 2 of 4 minority shareholders. Sanctions screening paused.' },
  { id: 'f-9', section: 'Insurance', title: 'D&O coverage below threshold', severity: 'Low', status: 'Accepted', assignee: 'Ghalia', createdAt: '2026-06-20', updatedAt: '2026-07-05', description: 'Current D&O limit is $5m vs DIH minimum of $10m. Post-close insurance uplift budgeted.' },
  { id: 'f-10', section: 'Commercial', title: 'CPI escalation clause missing in 14 leases', severity: 'Medium', status: 'In Progress', assignee: 'Yusuf Rahman', createdAt: '2026-07-06', updatedAt: '2026-07-11', description: '14 of 303 tower lease contracts lack CPI-linked escalation. Renegotiation feasibility being assessed.' },
];

// ---- Provisioning ---------------------------------------------------------
export type DiligenceProvisioningTabKey = 'ready' | 'in-setup' | 'terminated';

export interface DiligenceProvisioningReadyDeal {
  id: string;
  name: string;
  sector: string;
  region: string;
  authorizationId: string;
  authorizationNote: string;
  residency: string;
}

export interface DiligenceProvisioningInSetupDeal {
  id: string;
  name: string;
  sector: string;
  region: string;
  geo: string;
  progressCurrent: number;
  progressTotal: number;
  statusMessage: string;
}

export interface DiligenceProvisioningTerminatedDeal {
  id: string;
  name: string;
  sector: string;
  country: string;
  region: string;
  note: string;
}

export const DILIGENCE_PROVISIONING_TABS: { key: DiligenceProvisioningTabKey; label: string }[] = [
  { key: 'ready', label: 'Ready to provision' },
  { key: 'in-setup', label: 'In setup' },
  { key: 'terminated', label: 'Terminated' },
];

export const DILIGENCE_READY_TO_PROVISION: DiligenceProvisioningReadyDeal[] = [
  { id: 'solstice', name: 'Solstice', sector: 'Towers', region: 'United Kingdom', authorizationId: 'IC-2026-041', authorizationNote: 'pre-filled', residency: 'UK' },
  { id: 'cobalt', name: 'Cobalt', sector: 'Towers', region: 'United Kingdom', authorizationId: 'IC-2026-038', authorizationNote: 'pre-filled', residency: 'UK' },
  { id: 'pioneer', name: 'Pioneer', sector: 'Towers', region: 'United Kingdom', authorizationId: 'IC-2026-035', authorizationNote: 'pre-filled', residency: 'UK' },
  { id: 'habari', name: 'HABARI', sector: 'Submarine Cable', region: 'Tanzania', authorizationId: 'IC-2026-044', authorizationNote: 'pending GC', residency: 'TZ' },
];

export const DILIGENCE_IN_SETUP: DiligenceProvisioningInSetupDeal[] = [
  { id: 'harbor', name: 'Harbor', sector: 'Towers', region: 'Kenya', geo: 'SSA', progressCurrent: 3, progressTotal: 6, statusMessage: 'awaiting GC sign-off' },
  { id: 'verde', name: 'Verde', sector: 'Power', region: 'Poland', geo: 'Europe', progressCurrent: 5, progressTotal: 6, statusMessage: '2 dimension leads to confirm' },
  { id: 'kestrel-prov', name: 'KESTREL', sector: 'Towers', region: 'United Kingdom', geo: 'Europe', progressCurrent: 4, progressTotal: 6, statusMessage: 'data room structure pending' },
];

export const DILIGENCE_TERMINATED: DiligenceProvisioningTerminatedDeal[] = [
  { id: 'orion', name: 'Orion', sector: 'Data Centres', country: 'Germany', region: 'Europe', note: 'KYC no-go · read-only, retained for the record' },
  { id: 'gcc-telecom', name: 'GCC TELECOM', sector: 'Towers', country: 'United Arab Emirates', region: 'MENA', note: 'Regulatory block · deal killed' },
];
