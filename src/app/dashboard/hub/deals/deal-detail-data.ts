import { DEAL_RECORDS, type DealRecord } from './deal-data';

export interface DealDocumentRecord {
  id: number;
  name: string;
  type: string;
  status: string;
  filed: string;
}

export interface DealRiskScore {
  id: number;
  dimension: string;
  score: number;
  notes: string;
}

export interface DealMilestone {
  id: number;
  title: string;
  dueDate: string;
  status: string;
}

const AGNA_DOCUMENTS: Omit<DealDocumentRecord, 'id'>[] = [
  { name: 'MDI Opco - Letter from OCBC.pdf', type: '—', status: 'Filed', filed: '18 Jun 2026' },
  { name: 'Summary.pdf', type: '—', status: 'Filed', filed: '18 Jun 2026' },
  { name: 'Agna Digital Infrastructure - UFS fye 31 Mar 2023.docx', type: '—', status: 'Filed', filed: '15 Jun 2026' },
  { name: 'MANIPURA OPCO - Constitution(Final).pdf', type: '—', status: 'Filed', filed: '15 Jun 2026' },
  { name: 'AGNA - Constitution (Final).pdf', type: '—', status: 'Filed', filed: '13 Jun 2026' },
  { name: 'DIH - DIA Vistra[8].eml', type: '—', status: 'Filed', filed: '13 Jun 2026' },
  { name: 'Vistra invoices[67].eml', type: '—', status: 'Filed', filed: '12 Jun 2026' },
  { name: 'MDI Opco - Business profile dd 25.10.2023.pdf', type: '—', status: 'Filed', filed: '12 Jun 2026' },
  { name: 'MDI - Business profile dd 25.10.2023.pdf', type: '—', status: 'Filed', filed: '12 Jun 2026' },
];

const DEFAULT_DOCUMENTS: Omit<DealDocumentRecord, 'id'>[] = [
  { name: 'Investment memo draft.pdf', type: 'Memo', status: 'Filed', filed: '10 Jun 2026' },
  { name: 'NDA countersigned.pdf', type: 'Legal', status: 'Filed', filed: '08 Jun 2026' },
  { name: 'Management presentation.pptx', type: 'Presentation', status: 'Filed', filed: '05 Jun 2026' },
];

export function getDealById(dealId: number): DealRecord | undefined {
  return DEAL_RECORDS.find(deal => deal.id === dealId);
}

export function getDealDocuments(deal: DealRecord): DealDocumentRecord[] {
  const source = deal.codename === 'Agna' ? AGNA_DOCUMENTS : DEFAULT_DOCUMENTS;
  return source.map((document, index) => ({ id: index + 1, ...document }));
}

export function getDealMilestones(_deal: DealRecord): DealMilestone[] {
  return [];
}

export function getDealRiskScores(_deal: DealRecord): DealRiskScore[] {
  return [];
}

export function formatDealUpdatedLabel(deal: DealRecord): string {
  const reference = deal.lastUpdated || deal.lastTouchDate || deal.dateSourced;
  if (!reference || reference === '—') return 'UPDATED —';

  const parsed = new Date(reference);
  if (Number.isNaN(parsed.getTime())) return 'UPDATED —';

  const diffDays = Math.max(0, Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24)));
  return `UPDATED ${diffDays}D AGO`;
}

export function formatMetricValue(value: string, suffix = ''): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === '—') return '—';
  return suffix ? `${trimmed}${suffix}` : trimmed;
}

export function buildDealDetailsPath(dealId: number, from: 'pipeline' | 'overview' = 'overview'): string {
  return from === 'pipeline' ? `/dashboard/hub/deals/pipeline/${dealId}` : `/dashboard/hub/deals/${dealId}`;
}
