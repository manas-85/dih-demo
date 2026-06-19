export type InvestorStatus = 'ACTIVE';

export type InvestorType = 'LP' | 'CoInvestor' | 'GP' | 'FamilyOffice';

export interface InvestorRecord {
  id: number;
  canonicalName: string;
  type: InvestorType;
  domains: string;
  status: InvestorStatus;
}

const INVESTOR_SEEDS: Omit<InvestorRecord, 'id'>[] = [
  { canonicalName: 'BlackRock', type: 'CoInvestor', domains: 'blackrock.com', status: 'ACTIVE' },
  { canonicalName: 'Gulf Capital', type: 'LP', domains: 'gulfcapital.com', status: 'ACTIVE' },
  { canonicalName: 'ADIA', type: 'LP', domains: 'adia.ae', status: 'ACTIVE' },
  { canonicalName: 'Mubadala', type: 'LP', domains: 'mubadala.com', status: 'ACTIVE' },
  { canonicalName: 'Brookfield', type: 'CoInvestor', domains: 'brookfield.com', status: 'ACTIVE' },
  { canonicalName: 'KKR', type: 'CoInvestor', domains: 'kkr.com', status: 'ACTIVE' },
  { canonicalName: 'Apollo Global', type: 'CoInvestor', domains: 'apollo.com', status: 'ACTIVE' },
  { canonicalName: 'Carlyle Group', type: 'CoInvestor', domains: 'carlyle.com', status: 'ACTIVE' },
  { canonicalName: 'Temasek', type: 'LP', domains: 'temasek.com.sg', status: 'ACTIVE' },
  { canonicalName: 'GIC', type: 'LP', domains: 'gic.com.sg', status: 'ACTIVE' },
  { canonicalName: 'Ontario Teachers', type: 'LP', domains: 'otpp.com', status: 'ACTIVE' },
  { canonicalName: 'CPPIB', type: 'LP', domains: 'cppib.com', status: 'ACTIVE' },
];

export const INVESTOR_RECORDS: InvestorRecord[] = INVESTOR_SEEDS.map((seed, index) => ({
  id: index + 1,
  ...seed,
}));
