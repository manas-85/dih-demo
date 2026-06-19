export type SupplierStatus = 'ACTIVE';

export interface SupplierRecord {
  id: number;
  canonicalName: string;
  type: string;
  subtype: string;
  domains: string;
  status: SupplierStatus;
}

export interface LlmSuggestedSupplier {
  id: number;
  proposed: string;
  suggestedPath: string;
  keywords: string;
  suggestedAt: string;
}

const SUPPLIER_SEEDS: Omit<SupplierRecord, 'id'>[] = [
  { canonicalName: 'Regus', type: 'Business-Services', subtype: 'Office / Facilities', domains: 'regus.com', status: 'ACTIVE' },
  { canonicalName: 'SG LLP', type: 'Legal', subtype: 'Deal Counsel', domains: 'shearman.com', status: 'ACTIVE' },
  { canonicalName: 'Vistra', type: 'Legal', subtype: 'Corporate Services', domains: 'vistra.com', status: 'ACTIVE' },
  { canonicalName: 'Kirkland & Ellis LLP', type: 'Legal', subtype: 'Deal Counsel', domains: 'kirkland.com', status: 'ACTIVE' },
  { canonicalName: 'NEO', type: 'Advisory', subtype: '—', domains: 'neo.com', status: 'ACTIVE' },
  { canonicalName: 'CBRE', type: 'Business-Services', subtype: 'Advisory', domains: 'cbre.com', status: 'ACTIVE' },
  { canonicalName: 'DLA Piper', type: 'Legal', subtype: 'Deal Counsel', domains: 'dlapiper.com', status: 'ACTIVE' },
  {
    canonicalName: 'Mitsubishi UFJ Financial Group',
    type: 'Banking',
    subtype: 'Lender / Corporate Bank',
    domains: 'mufg.jp, mufgamericas.com',
    status: 'ACTIVE',
  },
  { canonicalName: 'Moro (AXA IM)', type: 'Advisory', subtype: 'Fund / LP', domains: 'moro.com', status: 'ACTIVE' },
  { canonicalName: 'Segregated', type: 'Advisory', subtype: '—', domains: '—', status: 'ACTIVE' },
  { canonicalName: 'RSM', type: 'Advisory', subtype: 'Audit / Tax', domains: 'rsm.global', status: 'ACTIVE' },
  { canonicalName: 'EY', type: 'Advisory', subtype: 'Audit / Tax', domains: 'ey.com', status: 'ACTIVE' },
  { canonicalName: 'KPMG', type: 'Advisory', subtype: 'Audit / Tax', domains: 'kpmg.com', status: 'ACTIVE' },
  { canonicalName: 'Clifford Chance', type: 'Legal', subtype: 'Deal Counsel', domains: 'cliffordchance.com', status: 'ACTIVE' },
  { canonicalName: 'Sanford', type: 'Advisory', subtype: '—', domains: '—', status: 'ACTIVE' },
  { canonicalName: 'Citi', type: 'Banking', subtype: 'Lender / Corporate Bank', domains: 'citi.com, citibank.com', status: 'ACTIVE' },
  { canonicalName: 'HSBC', type: 'Banking', subtype: 'Lender / Corporate Bank', domains: 'hsbc.com', status: 'ACTIVE' },
  { canonicalName: 'PwC', type: 'Advisory', subtype: 'Audit / Tax', domains: 'pwc.com', status: 'ACTIVE' },
  { canonicalName: 'Deloitte', type: 'Advisory', subtype: 'Audit / Tax', domains: 'deloitte.com', status: 'ACTIVE' },
  { canonicalName: 'Allen & Overy', type: 'Legal', subtype: 'Deal Counsel', domains: 'allenovery.com', status: 'ACTIVE' },
  { canonicalName: 'Linklaters', type: 'Legal', subtype: 'Deal Counsel', domains: 'linklaters.com', status: 'ACTIVE' },
  { canonicalName: 'Marsh', type: 'Insurance', subtype: 'Broker', domains: 'marsh.com', status: 'ACTIVE' },
  { canonicalName: 'Aon', type: 'Insurance', subtype: 'Broker', domains: 'aon.com', status: 'ACTIVE' },
  { canonicalName: 'Accenture', type: 'Technology', subtype: 'Systems Integrator', domains: 'accenture.com', status: 'ACTIVE' },
  { canonicalName: 'TCS', type: 'Technology', subtype: 'Managed Services', domains: 'tcs.com', status: 'ACTIVE' },
  { canonicalName: 'WeWork', type: 'Business-Services', subtype: 'Office / Facilities', domains: 'wework.com', status: 'ACTIVE' },
  { canonicalName: 'JLL', type: 'Business-Services', subtype: 'Advisory', domains: 'jll.com', status: 'ACTIVE' },
  { canonicalName: 'Cushman & Wakefield', type: 'Business-Services', subtype: 'Advisory', domains: 'cushmanwakefield.com', status: 'ACTIVE' },
  { canonicalName: 'BNP Paribas', type: 'Banking', subtype: 'Custody', domains: 'bnpparibas.com', status: 'ACTIVE' },
  { canonicalName: 'State Street', type: 'Banking', subtype: 'Custody', domains: 'statestreet.com', status: 'ACTIVE' },
  { canonicalName: 'Maples Group', type: 'Corporate-Services', subtype: 'Fund Admin', domains: 'maples.com', status: 'ACTIVE' },
  { canonicalName: 'Intertrust', type: 'Corporate-Services', subtype: 'Fund Admin', domains: 'intertrustgroup.com', status: 'ACTIVE' },
  { canonicalName: 'Appleby', type: 'Legal', subtype: 'Corporate Services', domains: 'applebyglobal.com', status: 'ACTIVE' },
  { canonicalName: 'Walkers', type: 'Legal', subtype: 'Corporate Services', domains: 'walkersglobal.com', status: 'ACTIVE' },
  { canonicalName: 'Ogier', type: 'Legal', subtype: 'Corporate Services', domains: 'ogier.com', status: 'ACTIVE' },
  { canonicalName: 'TMF Group', type: 'Corporate-Services', subtype: 'Fund Admin', domains: 'tmf-group.com', status: 'ACTIVE' },
  { canonicalName: 'IQ-EQ', type: 'Corporate-Services', subtype: 'Fund Admin', domains: 'iqeq.com', status: 'ACTIVE' },
  { canonicalName: 'Mazars', type: 'Audit-Tax', subtype: 'Audit / Tax', domains: 'mazars.com', status: 'ACTIVE' },
  { canonicalName: 'Grant Thornton', type: 'Audit-Tax', subtype: 'Audit / Tax', domains: 'grantthornton.com', status: 'ACTIVE' },
  { canonicalName: 'BDO', type: 'Audit-Tax', subtype: 'Audit / Tax', domains: 'bdo.com', status: 'ACTIVE' },
];

const LLM_SEEDS: Omit<LlmSuggestedSupplier, 'id'>[] = [
  { proposed: 'Unknown Firm', suggestedPath: '/DIH/Suppliers/Advisory/Unknown Firm/KYC', keywords: '—', suggestedAt: '6/15/2026' },
  { proposed: 'IDS', suggestedPath: '/DIH/Suppliers/Advisory/IDS/Correspondence', keywords: '—', suggestedAt: '6/15/2026' },
  { proposed: 'MEDA', suggestedPath: '/DIH/Suppliers/Banking/MEDA/KYC', keywords: '—', suggestedAt: '6/15/2026' },
  { proposed: 'Erste Bank Polska', suggestedPath: '/DIH/Suppliers/Banking/Erste Bank Polska/KYC', keywords: '—', suggestedAt: '6/15/2026' },
  { proposed: 'Morgan Stanley', suggestedPath: '/DIH/Suppliers/Banking/Morgan Stanley/KYC', keywords: '—', suggestedAt: '6/15/2026' },
  { proposed: 'Unknown UK Entity', suggestedPath: '/DIH/Suppliers/Advisory/Unknown UK Entity/KYC', keywords: '—', suggestedAt: '6/15/2026' },
  { proposed: 'Pomerantz LLP', suggestedPath: '/DIH/Suppliers/Legal/Pomerantz LLP/KYC', keywords: '—', suggestedAt: '6/15/2026' },
  {
    proposed: 'RB Markets Limited',
    suggestedPath: '/DIH/Suppliers/Business-Services/RB Markets Limited/Invoices',
    keywords: '—',
    suggestedAt: '6/14/2026',
  },
  { proposed: 'Telecompaper', suggestedPath: '/DIH/Suppliers/Business-Services/Telecompaper/Invoices', keywords: '—', suggestedAt: '6/12/2026' },
  { proposed: 'Atlas', suggestedPath: '/DIH/Suppliers/Business-Services/Atlas/Invoices', keywords: '—', suggestedAt: '6/12/2026' },
  { proposed: 'A2D Incorporated', suggestedPath: '/DIH/Suppliers/Technology/A2D Incorporated/Correspondence', keywords: '—', suggestedAt: '6/11/2026' },
  { proposed: 'Extensia', suggestedPath: '/DIH/Suppliers/Technology/Extensia/Correspondence', keywords: '—', suggestedAt: '6/11/2026' },
  {
    proposed: 'Toro Blanco Group, LLC',
    suggestedPath: '/DIH/Suppliers/Business-Services/Toro Blanco Group, LLC/KYC',
    keywords: '—',
    suggestedAt: '6/11/2026',
  },
  { proposed: 'Nordic Capital', suggestedPath: '/DIH/Suppliers/Advisory/Nordic Capital/KYC', keywords: '—', suggestedAt: '6/10/2026' },
  { proposed: 'Latham & Watkins', suggestedPath: '/DIH/Suppliers/Legal/Latham & Watkins/Correspondence', keywords: '—', suggestedAt: '6/10/2026' },
  { proposed: 'Freshfields', suggestedPath: '/DIH/Suppliers/Legal/Freshfields/KYC', keywords: '—', suggestedAt: '6/9/2026' },
  { proposed: 'White & Case', suggestedPath: '/DIH/Suppliers/Legal/White & Case/KYC', keywords: '—', suggestedAt: '6/9/2026' },
  { proposed: 'Skadden', suggestedPath: '/DIH/Suppliers/Legal/Skadden/Correspondence', keywords: '—', suggestedAt: '6/8/2026' },
  { proposed: 'Barclays', suggestedPath: '/DIH/Suppliers/Banking/Barclays/KYC', keywords: '—', suggestedAt: '6/8/2026' },
  { proposed: 'Deutsche Bank', suggestedPath: '/DIH/Suppliers/Banking/Deutsche Bank/KYC', keywords: '—', suggestedAt: '6/7/2026' },
  { proposed: 'UBS', suggestedPath: '/DIH/Suppliers/Banking/UBS/KYC', keywords: '—', suggestedAt: '6/7/2026' },
  { proposed: 'Credit Suisse', suggestedPath: '/DIH/Suppliers/Banking/Credit Suisse/KYC', keywords: '—', suggestedAt: '6/6/2026' },
  { proposed: 'Nomura', suggestedPath: '/DIH/Suppliers/Banking/Nomura/KYC', keywords: '—', suggestedAt: '6/6/2026' },
  { proposed: 'Infosys', suggestedPath: '/DIH/Suppliers/Technology/Infosys/Invoices', keywords: '—', suggestedAt: '6/5/2026' },
  { proposed: 'Wipro', suggestedPath: '/DIH/Suppliers/Technology/Wipro/Invoices', keywords: '—', suggestedAt: '6/5/2026' },
  { proposed: 'Cognizant', suggestedPath: '/DIH/Suppliers/Technology/Cognizant/Invoices', keywords: '—', suggestedAt: '6/4/2026' },
  { proposed: 'Capgemini', suggestedPath: '/DIH/Suppliers/Technology/Capgemini/Correspondence', keywords: '—', suggestedAt: '6/4/2026' },
  { proposed: 'Sodexo', suggestedPath: '/DIH/Suppliers/Business-Services/Sodexo/Invoices', keywords: '—', suggestedAt: '6/3/2026' },
  { proposed: 'ISS', suggestedPath: '/DIH/Suppliers/Business-Services/ISS/Invoices', keywords: '—', suggestedAt: '6/3/2026' },
];

export const SUPPLIER_RECORDS: SupplierRecord[] = SUPPLIER_SEEDS.map((seed, index) => ({
  id: index + 1,
  ...seed,
}));

export const LLM_SUGGESTED_SUPPLIERS: LlmSuggestedSupplier[] = LLM_SEEDS.map((seed, index) => ({
  id: index + 1,
  ...seed,
}));

export const TOTAL_SUPPLIERS = SUPPLIER_RECORDS.length;
export const TOTAL_LLM_PENDING = LLM_SUGGESTED_SUPPLIERS.length;
