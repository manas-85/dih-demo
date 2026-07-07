export type ProvisionPipelineDeal = {
  id: string;
  label: string;
  sector: string;
  region: string;
  geo?: string;
  target?: string;
  vertical?: string;
};

export const PROVISION_PIPELINE_DEALS: ProvisionPipelineDeal[] = [
  { id: 'solstice', label: 'Solstice', sector: 'Towers', region: 'United Kingdom', geo: 'Europe', target: 'Solstice HoldCo', vertical: 'Towers' },
  { id: 'cobalt', label: 'Cobalt', sector: 'Data Centres', region: 'Spain', geo: 'Europe', target: 'Cobalt HoldCo', vertical: 'Towers' },
  { id: 'athena', label: 'Athena', sector: 'Fibre', region: 'Portugal', geo: 'Europe' },
  { id: 'helix', label: 'Helix', sector: 'Power', region: 'Kenya', geo: 'SSA' },
  { id: 'other', label: 'Other', sector: 'proprietary', region: '', geo: '', target: '', vertical: '' },
];

export const PROVISION_STEPS = [
  { title: 'Intake', subtitle: 'pick deal · draft record' },
  { title: 'Deal record', subtitle: 'reconcile, not re-key' },
  { title: 'Classify & wall', subtitle: 'GC · residency · KYC' },
  { title: 'Team & access', subtitle: 'leads per dimension' },
  { title: 'Scope', subtitle: 'population · thesis · 9 dims' },
  { title: 'Review & run', subtitle: 'minuted kickoff' },
] as const;

export const VERTICAL_OPTIONS = ['Towers', 'Data Centres', 'Fibre', 'Power', 'Small Cells', 'Ground Leases'] as const;

export const DEAL_TYPE_OPTIONS = [
  'Sale & leaseback',
  'Acquisition',
  'Build-to-suit',
  'Portfolio acquisition',
] as const;

export const MNPI_OPTIONS = ['Confidential — MNPI', 'Restricted'] as const;

export const WALL_TEMPLATE_OPTIONS = [
  'Towers · acquisition (pre-approved)',
  'Generic — full GC review',
] as const;

export const RESIDENCY_OPTIONS = ['UK', 'EU', 'US', 'APAC'] as const;

export const COVERAGE_DIMENSIONS = [
  'Commercial',
  'Financial',
  'Tax',
  'Legal & Regulatory',
  'Technical',
  'ESG / HSE',
  'IT & Cyber',
  'Insurance',
  'Integrity / KYC',
] as const;

export type TeamPerson = { name: string; role: string; group: string };

export const PROVISION_TEAM_OPTIONS: TeamPerson[] = [
  { name: 'Yusuf Rahman', role: 'Deal Lead', group: 'Deal team' },
  { name: 'Omar Said', role: 'Senior Associate', group: 'Deal team' },
  { name: 'Lina Khoury', role: 'Associate', group: 'Deal team' },
  { name: 'Marco Rossi', role: 'Investment Director', group: 'Deal team' },
  { name: 'Sofia Almeida', role: 'Vice President', group: 'Deal team' },
  { name: 'Tomasz Nowak', role: 'Associate', group: 'Deal team' },
  { name: 'Compliance desk', role: 'Integrity & Compliance', group: 'Compliance' },
  { name: 'Aisha Bello', role: 'Head of Compliance', group: 'Compliance' },
  { name: 'Daniel Cohen', role: 'KYC / Integrity Officer', group: 'Compliance' },
  { name: 'Priya Nair', role: 'Financial Crime Lead', group: 'Compliance' },
  { name: 'Kroll', role: 'Integrity / background advisor', group: 'External advisor' },
  { name: 'Control Risks', role: 'Integrity / background advisor', group: 'External advisor' },
];

export const AI_DIMENSION_LEADS: Record<string, string> = {
  Commercial: 'Marco Rossi',
  Financial: 'Sofia Almeida',
  Tax: 'Sofia Almeida',
  'Legal & Regulatory': 'Lina Khoury',
  Technical: 'Tomasz Nowak',
  'ESG / HSE': 'Control Risks',
  'IT & Cyber': 'Kroll',
  Insurance: 'Lina Khoury',
  'Integrity / KYC': 'Compliance desk',
};

export const REVIEW_CHECKLIST_ITEMS = [
  'Deal ID binding + entry attestation',
  'MNPI classification + wall membership, GC-signed',
  'Data-residency zone locked',
  'Integrity / KYC screening initiated',
  'In-scope population + deal thesis',
  'Deal-lead scope approval',
] as const;

export type ProvisionDealFormState = {
  dealId: string;
  cimFileName: string | null;
  recordDrafted: boolean;
  target: string;
  vertical: string;
  region: string;
  dealType: string;
  counterparty: string;
  recordPopulatedByAi: boolean;
  mnpiClassification: string;
  wallTemplate: string;
  dataResidencyZone: string;
  kycStatus: 'none' | 'initiated';
  gcSignoffStatus: 'awaiting' | 'requested' | 'signed';
  dealLead: string;
  kycOwner: string;
  dimensionLeads: Record<string, string>;
  teamSuggestedByAi: boolean;
  dealThesis: string;
  sitePopulation: string;
  materialityThreshold: string;
  coverageDimensions: string[];
  scopeDraftedByAi: boolean;
};

export const EMPTY_PROVISION_FORM: ProvisionDealFormState = {
  dealId: '',
  cimFileName: null,
  recordDrafted: false,
  target: '',
  vertical: '',
  region: '',
  dealType: '',
  counterparty: '',
  recordPopulatedByAi: false,
  mnpiClassification: '',
  wallTemplate: '',
  dataResidencyZone: '',
  kycStatus: 'none',
  gcSignoffStatus: 'awaiting',
  dealLead: '',
  kycOwner: '',
  dimensionLeads: {},
  teamSuggestedByAi: false,
  dealThesis: '',
  sitePopulation: '',
  materialityThreshold: '',
  coverageDimensions: [...COVERAGE_DIMENSIONS],
  scopeDraftedByAi: false,
};

export function getPipelineDealLabel(deal: ProvisionPipelineDeal): string {
  if (deal.id === 'other') {
    return 'Other — proprietary (creates the pipeline record)';
  }
  const geo = deal.geo ? ` · ${deal.geo}` : '';
  return `${deal.label} — ${deal.sector} · ${deal.region}${geo}`;
}

export function getCimFileNameForDeal(dealId: string): string {
  const deal = PROVISION_PIPELINE_DEALS.find(d => d.id === dealId);
  return deal && deal.id !== 'other' ? `CIM_${deal.label}.pdf` : 'CIM_upload.pdf';
}
