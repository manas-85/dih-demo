import type { WorkbenchDealDetail } from './workbench-deal-detail-data';

export type IcMemoSectionStatus = 'AGENT DRAFT' | 'APPROVED' | 'IN REVIEW' | 'DRAFTING' | 'NOT STARTED';

export type IcMemoCitationKind = 'FACT' | 'FINDING' | 'DISC';

export type IcMemoCitationRef = {
  id: string;
  kind: IcMemoCitationKind;
  label: string;
};

export type IcMemoDraftBlock =
  | { type: 'text'; value: string }
  | { type: 'citation'; refId: string };

export type IcMemoSectionRow = {
  id: string;
  index: number;
  section: string;
  status: IcMemoSectionStatus;
  citations: number | null;
  words: number;
  owner: string;
  updated: string;
};

export type IcMemoSectionDetail = {
  section: IcMemoSectionRow;
  sectionCode: string;
  totalSections: number;
  draftTitle: string;
  draftBlocks: IcMemoDraftBlock[];
  draftFooter: string;
  evidenceCited: IcMemoCitationRef[];
  suggestedCitations: IcMemoCitationRef[];
  displayWords: number;
};

export type IcMemoKpi = {
  key: string;
  label: string;
  value: string;
  sub: string;
  accent: string;
  valueColor?: string;
  subHighlight?: string;
};

export type WorkbenchDealIcMemo = {
  kpis: IcMemoKpi[];
  statusSummary: string;
  sections: IcMemoSectionRow[];
  totalSections: number;
  draftedPercent: number;
  recommendation: string;
  footerSource: string;
};

const SIGNAL_IC_MEMO_SECTIONS: IcMemoSectionRow[] = [
  { id: 'memo-1', index: 1, section: 'Recommendation & ask', status: 'AGENT DRAFT', citations: 4, words: 620, owner: 'Yusuf', updated: '8 May' },
  { id: 'memo-2', index: 2, section: 'Executive summary', status: 'APPROVED', citations: 8, words: 480, owner: 'Omar', updated: '7 May' },
  { id: 'memo-3', index: 3, section: 'Transaction overview', status: 'IN REVIEW', citations: 6, words: 540, owner: 'Lina', updated: '6 May' },
  { id: 'memo-4', index: 4, section: 'Value creation thesis', status: 'APPROVED', citations: 5, words: 410, owner: 'Omar', updated: '5 May' },
  { id: 'memo-5', index: 5, section: 'Commercial DD', status: 'DRAFTING', citations: 4, words: 380, owner: 'Ghalia', updated: '4 May' },
  { id: 'memo-6', index: 6, section: 'Financial DD', status: 'IN REVIEW', citations: 12, words: 920, owner: 'Yusuf', updated: '3 May' },
  { id: 'memo-7', index: 7, section: 'Tax', status: 'APPROVED', citations: 3, words: 290, owner: 'Karim', updated: '2 May' },
  { id: 'memo-8', index: 8, section: 'Legal & regulatory', status: 'DRAFTING', citations: 7, words: 650, owner: 'Karim', updated: '1 May' },
  { id: 'memo-9', index: 9, section: 'Technical', status: 'IN REVIEW', citations: 2, words: 210, owner: 'Omar', updated: '30 Apr' },
  { id: 'memo-10', index: 10, section: 'ESG / HSE', status: 'APPROVED', citations: 1, words: 180, owner: 'Lina', updated: '29 Apr' },
  { id: 'memo-11', index: 11, section: 'Integrity / KYC', status: 'DRAFTING', citations: null, words: 140, owner: 'Omar', updated: '28 Apr' },
];

const SIGNAL_IC_MEMO: WorkbenchDealIcMemo = {
  totalSections: 11,
  draftedPercent: 73,
  recommendation: 'Proceed — conditions',
  footerSource: 'composed from verified facts',
  statusSummary: '4 approved · 4 in draft/review · 3 not started · 11 citations',
  kpis: [
    { key: 'completeness', label: 'Completeness', value: '73%', sub: '8 of 11 sections · 4 approved', accent: 'info.main' },
    {
      key: 'factsCited',
      label: 'Facts Cited',
      value: '11',
      sub: 'cite open conflicts',
      subHighlight: '5',
      accent: 'secondary.main',
    },
    { key: 'openCriticals', label: 'Open Criticals', value: '0', sub: 'must clear before IC', accent: 'warning.dark' },
    {
      key: 'recommendation',
      label: 'Recommendation',
      value: 'Proceed — conditions',
      sub: 'IC 9 Jun 2026',
      accent: 'success.main',
      valueColor: 'warning.dark',
    },
  ],
  sections: SIGNAL_IC_MEMO_SECTIONS,
};

function buildGenericIcMemo(detail: WorkbenchDealDetail): WorkbenchDealIcMemo {
  const sections = SIGNAL_IC_MEMO_SECTIONS.slice(0, 8).map(section => ({ ...section }));
  return {
    ...SIGNAL_IC_MEMO,
    sections,
    totalSections: sections.length,
    statusSummary: `IC memo for ${detail.deal} — representative mock sections`,
    kpis: SIGNAL_IC_MEMO.kpis.map(kpi =>
      kpi.key === 'completeness'
        ? { ...kpi, sub: `${sections.length} sections scoped to ${detail.deal}` }
        : kpi
    ),
  };
}

export function getWorkbenchDealIcMemo(detail: WorkbenchDealDetail): WorkbenchDealIcMemo {
  if (detail.slug === 'signal') {
    return SIGNAL_IC_MEMO;
  }
  return buildGenericIcMemo(detail);
}

export function filterIcMemoSections(
  sections: IcMemoSectionRow[],
  statusFilters: IcMemoSectionStatus[],
  query: string
): IcMemoSectionRow[] {
  const trimmed = query.trim().toLowerCase();

  return sections.filter(section => {
    if (statusFilters.length > 0 && !statusFilters.includes(section.status)) {
      return false;
    }
    if (!trimmed) {
      return true;
    }
    return (
      section.section.toLowerCase().includes(trimmed) ||
      section.owner.toLowerCase().includes(trimmed) ||
      section.status.toLowerCase().includes(trimmed)
    );
  });
}

const SIGNAL_SECTION_DETAILS: Record<string, Omit<IcMemoSectionDetail, 'section' | 'sectionCode' | 'totalSections'>> = {
  'memo-1': {
    draftTitle: 'Section draft',
    displayWords: 80,
    draftFooter: 'Drafted by IC Memo agent just now · cites 4 verified facts',
    draftBlocks: [
      {
        type: 'text',
        value:
          'We recommend proceeding to IC subject to the conditions below. Management guidance of AED 412m FY25E revenue is supported by verified tower NOI and contract review. NRR of 97.2% (3-tenant blended) is within market range per ',
      },
      { type: 'citation', refId: 'FACT-005' },
      { type: 'text', value: ' and ' },
      { type: 'citation', refId: 'FND-010' },
      { type: 'text', value: '.' },
      {
        type: 'text',
        value:
          ' Open commercial risk remains material: 58% lease volatility and customer concentration (108 sites, top-3 42% revenue) flagged in ',
      },
      { type: 'citation', refId: 'FND-009' },
      { type: 'text', value: ' and ' },
      { type: 'citation', refId: 'DISC-004' },
      { type: 'text', value: '.' },
      {
        type: 'text',
        value:
          ' Proposed conditions: (1) CPCV completion by 14 May 2026, (2) Seller warranty on site count and revenue bridge, (3) Technical site visit notes incorporated into S8 findings register.',
      },
    ],
    evidenceCited: [
      { id: 'FACT-005', kind: 'FACT', label: 'FACT-005' },
      { id: 'FND-010', kind: 'FINDING', label: 'FND-010' },
      { id: 'FND-009', kind: 'FINDING', label: 'FND-009' },
      { id: 'DISC-004', kind: 'DISC', label: 'DISC-004' },
    ],
    suggestedCitations: [
      { id: 'FACT-002', kind: 'FACT', label: 'FACT-002' },
      { id: 'FACT-003', kind: 'FACT', label: 'FACT-003' },
      { id: 'FACT-004', kind: 'FACT', label: 'FACT-004' },
      { id: 'FACT-007', kind: 'FACT', label: 'FACT-007' },
      { id: 'FACT-008', kind: 'FACT', label: 'FACT-008' },
      { id: 'FACT-009', kind: 'FACT', label: 'FACT-009' },
      { id: 'FACT-010', kind: 'FACT', label: 'FACT-010' },
    ],
  },
};

function buildGenericSectionDetail(section: IcMemoSectionRow, totalSections: number): IcMemoSectionDetail {
  const citationCount = section.citations ?? 0;
  const evidenceCited = Array.from({ length: Math.min(citationCount, 3) }, (_, index) => ({
    id: `FACT-${100 + section.index + index}`,
    kind: 'FACT' as const,
    label: `FACT-${100 + section.index + index}`,
  }));

  return {
    section,
    sectionCode: `S${section.index}`,
    totalSections,
    draftTitle: 'Section draft',
    displayWords: Math.min(section.words, 120),
    draftFooter: `Draft scoped to ${section.section} · cites ${citationCount} verified facts`,
    draftBlocks: [
      {
        type: 'text',
        value: `Representative draft for ${section.section}. This section summarizes verified diligence outputs and cites supporting evidence from the deal data room.`,
      },
      ...(evidenceCited[0] ? ([{ type: 'citation' as const, refId: evidenceCited[0].id }] as IcMemoDraftBlock[]) : []),
      {
        type: 'text',
        value: ' Review status and citations before IC submission.',
      },
    ],
    evidenceCited,
    suggestedCitations: [
      { id: 'FACT-002', kind: 'FACT', label: 'FACT-002' },
      { id: 'FACT-003', kind: 'FACT', label: 'FACT-003' },
      { id: 'FACT-004', kind: 'FACT', label: 'FACT-004' },
    ],
  };
}

export function getIcMemoSectionDetail(section: IcMemoSectionRow, totalSections: number): IcMemoSectionDetail {
  const preset = SIGNAL_SECTION_DETAILS[section.id];
  if (preset) {
    return {
      section,
      sectionCode: `S${section.index}`,
      totalSections,
      ...preset,
    };
  }
  return buildGenericSectionDetail(section, totalSections);
}
