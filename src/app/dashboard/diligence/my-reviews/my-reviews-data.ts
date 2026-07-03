export type ReviewQueueRow = {
  id: string;
  deal: string;
  slug: string;
  vertical: string;
  region: string;
  stage: string;
  awaiting: number;
  breakdown: string;
};

export const MY_REVIEWS_TOTAL_AWAITING = 39;

export const REVIEW_QUEUE_ROWS: ReviewQueueRow[] = [
  {
    id: 'rq-1',
    deal: 'Signal',
    slug: 'signal',
    vertical: 'TOWERS',
    region: 'MENA',
    stage: 'Active Fundraising',
    awaiting: 4,
    breakdown: '1 contract · 1 financial · 1 technical · 1 legal',
  },
  {
    id: 'rq-2',
    deal: 'TTS',
    slug: 'tts',
    vertical: 'TOWERS',
    region: 'MENA',
    stage: 'Active Fundraising',
    awaiting: 3,
    breakdown: '1 financial · 1 commercial · 1 technical',
  },
  {
    id: 'rq-3',
    deal: 'Eureka',
    slug: 'eureka',
    vertical: 'DATA CENTERS',
    region: 'MENA',
    stage: 'Active Fundraising',
    awaiting: 3,
    breakdown: '1 financial · 1 technical · 1 esg',
  },
  {
    id: 'rq-4',
    deal: 'Sager',
    slug: 'sager',
    vertical: 'DH SOFTWARE',
    region: 'MENA',
    stage: 'Structuring',
    awaiting: 2,
    breakdown: '1 commercial · 1 legal',
  },
  {
    id: 'rq-5',
    deal: 'TPL',
    slug: 'tpl',
    vertical: 'ASSET MANAGEMENT',
    region: 'MENA',
    stage: 'Active Fundraising',
    awaiting: 2,
    breakdown: '1 financial · 1 technical',
  },
  {
    id: 'rq-6',
    deal: 'Tunisia',
    slug: 'tunisia',
    vertical: 'TOWERS',
    region: 'Africa',
    stage: 'Sourcing',
    awaiting: 2,
    breakdown: '1 commercial · 1 technical',
  },
  {
    id: 'rq-7',
    deal: 'Heirloom',
    slug: 'heirloom',
    vertical: 'DIGITAL MINING',
    region: 'Asia',
    stage: 'At IC',
    awaiting: 2,
    breakdown: '1 ic memo · 1 financial',
  },
  {
    id: 'rq-8',
    deal: 'Ampere-CREI',
    slug: 'ampere-crei',
    vertical: 'POWER',
    region: 'Europe',
    stage: 'In Review',
    awaiting: 2,
    breakdown: '1 financial · 1 legal',
  },
  {
    id: 'rq-9',
    deal: 'Ampere-IPT',
    slug: 'ampere-ipt',
    vertical: 'POWER',
    region: 'Europe',
    stage: 'In Review',
    awaiting: 2,
    breakdown: '1 technical · 1 tax',
  },
  {
    id: 'rq-10',
    deal: 'Sunflower',
    slug: 'sunflower',
    vertical: 'TOWERS',
    region: 'Europe',
    stage: 'Signed',
    awaiting: 2,
    breakdown: '1 legal · 1 insurance',
  },
  {
    id: 'rq-11',
    deal: 'Nexus',
    slug: 'nexus',
    vertical: 'FIBRE',
    region: 'MENA',
    stage: 'Sourcing',
    awaiting: 2,
    breakdown: '1 commercial · 1 technical',
  },
  {
    id: 'rq-12',
    deal: 'Horizon',
    slug: 'horizon',
    vertical: 'DATA CENTERS',
    region: 'Asia',
    stage: 'Structuring',
    awaiting: 2,
    breakdown: '1 financial · 1 esg',
  },
  {
    id: 'rq-13',
    deal: 'Meridian',
    slug: 'meridian',
    vertical: 'TOWERS',
    region: 'Africa',
    stage: 'Active Fundraising',
    awaiting: 2,
    breakdown: '1 contract · 1 financial',
  },
  {
    id: 'rq-14',
    deal: 'Atlas',
    slug: 'atlas',
    vertical: 'ASSET MANAGEMENT',
    region: 'MENA',
    stage: 'Sourcing',
    awaiting: 2,
    breakdown: '1 legal · 1 integrity',
  },
  {
    id: 'rq-15',
    deal: 'Vertex',
    slug: 'vertex',
    vertical: 'POWER',
    region: 'Asia',
    stage: 'In Review',
    awaiting: 2,
    breakdown: '1 technical · 1 commercial',
  },
  {
    id: 'rq-16',
    deal: 'Crest',
    slug: 'crest',
    vertical: 'FIBRE',
    region: 'Europe',
    stage: 'Structuring',
    awaiting: 3,
    breakdown: '1 financial · 1 tax · 1 legal',
  },
  {
    id: 'rq-17',
    deal: 'Pinnacle',
    slug: 'pinnacle',
    vertical: 'TOWERS',
    region: 'MENA',
    stage: 'Sourcing',
    awaiting: 1,
    breakdown: '1 commercial',
  },
  {
    id: 'rq-18',
    deal: 'Summit',
    slug: 'summit',
    vertical: 'DATA CENTERS',
    region: 'Asia',
    stage: 'In Review',
    awaiting: 1,
    breakdown: '1 technical',
  },
];

export function filterReviewQueue(rows: ReviewQueueRow[], query: string): ReviewQueueRow[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return rows;
  }

  return rows.filter(
    row =>
      row.deal.toLowerCase().includes(trimmed) ||
      row.vertical.toLowerCase().includes(trimmed) ||
      row.region.toLowerCase().includes(trimmed) ||
      row.stage.toLowerCase().includes(trimmed) ||
      row.breakdown.toLowerCase().includes(trimmed)
  );
}
