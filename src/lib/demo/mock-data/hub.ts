// ---------------------------------------------------------------------------
// Hub module -- static demo mock data
// ---------------------------------------------------------------------------

// ---- Hub Dashboard KPIs ---------------------------------------------------
export interface HubQueueKpiCard {
  title: string;
  value: string;
  subtitle: string;
}

export const HUB_QUEUE_KPI_CARDS: HubQueueKpiCard[] = [
  { title: 'Total scanned', value: '123,008', subtitle: 'All documents tracked in the system' },
  { title: 'Scanned today', value: '74', subtitle: 'Documents scanned today' },
  { title: 'Open triage', value: '5,868', subtitle: 'Items needing human routing' },
  { title: 'Filed docs', value: '14,173', subtitle: 'Documents currently on SharePoint' },
  { title: 'Skipped docs', value: '102,432', subtitle: 'Screener drops + manual dismissals (admin only)' },
];

// ---- Hub Dashboard filed records ------------------------------------------
export type HubPrimaryObject = 'DEAL' | 'SUPPLIER' | 'ENTITY';
export type HubFilingSource = 'Email' | 'OneDrive';

export interface HubFiledRecord {
  id: number;
  filename: string;
  primaryObject: HubPrimaryObject;
  source: HubFilingSource;
  sourceOwner: string;
  location: string;
  arrivedAt: string;
  filedAt: string;
  interactions: number;
}

export const HUB_FILED_RECORDS: HubFiledRecord[] = [
  { id: 1, filename: 'Project_Mesec_RooftopCo_Banks_Model_v3.xlsx', primaryObject: 'DEAL', source: 'Email', sourceOwner: 'Will Stocker', location: '/DIH/Deals/Active/MESEC/Ori...', arrivedAt: '2026-07-13 15:14', filedAt: '2026-07-13 15:15', interactions: 4 },
  { id: 2, filename: 'Outlook-aei4ivo1.png', primaryObject: 'SUPPLIER', source: 'Email', sourceOwner: 'Tareq Mazhar', location: '/DIH/Suppliers/Active/Outl...', arrivedAt: '2026-07-13 14:52', filedAt: '2026-07-13 14:53', interactions: 0 },
  { id: 3, filename: 'KZ-3A.xls', primaryObject: 'ENTITY', source: 'OneDrive', sourceOwner: 'Iyad Mazhar', location: '/DIH/Entities/Active/KZ-3A...', arrivedAt: '2026-07-13 14:10', filedAt: '2026-07-13 14:12', interactions: 1 },
  { id: 4, filename: '05 - Project Heirloom - Extraction Process.pdf', primaryObject: 'DEAL', source: 'OneDrive', sourceOwner: 'Philippe Berard (OneDrive)', location: '/DIH/Deals/Active/Heirloom/...', arrivedAt: '2026-07-13 12:26', filedAt: '2026-07-13 12:30', interactions: 5 },
  { id: 5, filename: '06 - Project Heirloom - Risk Register.pdf', primaryObject: 'DEAL', source: 'OneDrive', sourceOwner: 'Philippe Berard (OneDrive)', location: '/DIH/Deals/Active/Heirloom/...', arrivedAt: '2026-07-13 12:26', filedAt: '2026-07-13 12:30', interactions: 2 },
  { id: 6, filename: '08 - Project Heirloom - CTI Purity Certificate.pdf', primaryObject: 'DEAL', source: 'OneDrive', sourceOwner: 'Philippe Berard (OneDrive)', location: '/DIH/Deals/Active/Heirloom/...', arrivedAt: '2026-07-13 12:26', filedAt: '2026-07-13 12:30', interactions: 0 },
  { id: 7, filename: 'Supplier_Quote_TelecomParser_Q2.pdf', primaryObject: 'SUPPLIER', source: 'Email', sourceOwner: 'Basit Malik', location: '/DIH/Suppliers/Active/Telec...', arrivedAt: '2026-07-13 11:44', filedAt: '2026-07-13 11:45', interactions: 3 },
  { id: 8, filename: 'DIH_Entity_Registration_Certificate.pdf', primaryObject: 'ENTITY', source: 'Email', sourceOwner: 'Philippe Berard', location: '/DIH/Entities/Active/DIH/...', arrivedAt: '2026-07-13 10:18', filedAt: '2026-07-13 10:20', interactions: 5 },
  { id: 9, filename: 'KESTREL_Tower_Site_Survey_Report_v2.pdf', primaryObject: 'DEAL', source: 'Email', sourceOwner: 'Ghalia Homsi', location: '/DIH/Deals/Active/KESTREL/...', arrivedAt: '2026-07-13 09:45', filedAt: '2026-07-13 09:47', interactions: 2 },
  { id: 10, filename: 'MERIDIAN_Fiber_Route_Map_Final.dwg', primaryObject: 'DEAL', source: 'OneDrive', sourceOwner: 'Omar (Admin)', location: '/DIH/Deals/Active/MERIDIAN/...', arrivedAt: '2026-07-13 09:12', filedAt: '2026-07-13 09:15', interactions: 1 },
  { id: 11, filename: 'HABARI_Submarine_Cable_Permit_Draft.pdf', primaryObject: 'DEAL', source: 'Email', sourceOwner: 'Raja Gedeon', location: '/DIH/Deals/Active/HABARI/...', arrivedAt: '2026-07-13 08:55', filedAt: '2026-07-13 08:58', interactions: 3 },
  { id: 12, filename: 'ATLAS-DC_Cooling_System_Specs.pdf', primaryObject: 'DEAL', source: 'OneDrive', sourceOwner: 'Will Stocker', location: '/DIH/Deals/Active/ATLAS-DC/...', arrivedAt: '2026-07-13 08:30', filedAt: '2026-07-13 08:32', interactions: 0 },
];

export const HUB_TOTAL_FILED_RECORDS = 14173;

// ---- Triage queue ---------------------------------------------------------
export type HubTriageSource = 'Deterministic' | 'LLM (full)' | 'LLM (mini)';
export type HubConfidenceLevel = 'Low' | 'Mid' | 'High';
export type HubTriageTab = 'open' | 'auto-filed';

export interface HubTriageRecord {
  id: number;
  filename: string;
  suggestedPath: string;
  source: HubTriageSource;
  confidencePercent: number;
  confidenceLevel: HubConfidenceLevel;
  reason: string;
  reclassifier: string;
  createdAgo: string;
  tab: HubTriageTab;
}

export const HUB_TRIAGE_RECORDS: HubTriageRecord[] = [
  { id: 1, filename: 'Philippe.xlsx', suggestedPath: '/DIH/Functions/HR/Employment', source: 'LLM (full)', confidencePercent: 65, confidenceLevel: 'Mid', reason: 'Rule/LLM disagreement', reclassifier: '', createdAgo: '2h ago', tab: 'open' },
  { id: 2, filename: '', suggestedPath: '', source: 'Deterministic', confidencePercent: 0, confidenceLevel: 'Low', reason: 'Ambiguous rules', reclassifier: '', createdAgo: '6m ago', tab: 'open' },
  { id: 3, filename: 'image007.png', suggestedPath: '', source: 'Deterministic', confidencePercent: 0, confidenceLevel: 'Low', reason: 'Unresolvable attachment', reclassifier: '', createdAgo: '12m ago', tab: 'open' },
  { id: 4, filename: 'KESTREL_Site_Photo_Batch_032.zip', suggestedPath: '/DIH/Deals/Active/KESTREL/Site-Surveys', source: 'LLM (full)', confidencePercent: 72, confidenceLevel: 'Mid', reason: 'Multi-object match', reclassifier: '', createdAgo: '1h ago', tab: 'open' },
  { id: 5, filename: 'MERIDIAN_ROW_Permit_AppA.pdf', suggestedPath: '/DIH/Deals/Active/MERIDIAN/Legal', source: 'LLM (mini)', confidencePercent: 58, confidenceLevel: 'Mid', reason: 'Low LLM confidence', reclassifier: '', createdAgo: '3h ago', tab: 'open' },
  { id: 6, filename: 'DIH_Board_Minutes_Q2_2026.pdf', suggestedPath: '/DIH/Functions/Legal/Board', source: 'Deterministic', confidencePercent: 92, confidenceLevel: 'High', reason: 'Auto-filed', reclassifier: 'system', createdAgo: '30m ago', tab: 'auto-filed' },
  { id: 7, filename: 'MESEC_Completion_Statement_Draft.xlsx', suggestedPath: '/DIH/Deals/Closed/MESEC/Completion', source: 'LLM (full)', confidencePercent: 95, confidenceLevel: 'High', reason: 'Auto-filed', reclassifier: 'system', createdAgo: '1h ago', tab: 'auto-filed' },
  { id: 8, filename: 'EY_Audit_EngagementLetter_2026.pdf', suggestedPath: '/DIH/Suppliers/Advisory/EY/Audit', source: 'Deterministic', confidencePercent: 98, confidenceLevel: 'High', reason: 'Auto-filed', reclassifier: 'system', createdAgo: '2h ago', tab: 'auto-filed' },
  { id: 9, filename: 'HABARI_EIA_Report_v3.pdf', suggestedPath: '/DIH/Deals/Active/HABARI/ESG', source: 'LLM (full)', confidencePercent: 45, confidenceLevel: 'Low', reason: 'Ambiguous: ESG vs Legal', reclassifier: '', createdAgo: '4h ago', tab: 'open' },
  { id: 10, filename: 'ATLAS-DC_Power_Purchase_Agreement.pdf', suggestedPath: '/DIH/Deals/Active/ATLAS-DC/Commercial', source: 'LLM (mini)', confidencePercent: 55, confidenceLevel: 'Mid', reason: 'Multi-object match', reclassifier: '', createdAgo: '5h ago', tab: 'open' },
];

export const HUB_TOTAL_OPEN_TRIAGE = 5873;
export const HUB_AUTO_FILED_TODAY = 0;

// ---- Deal listings --------------------------------------------------------
export type HubLifecycleStatus = 'ACTIVE' | 'KILLED';

export interface HubDealRecord {
  id: number;
  codename: string;
  aliases: string;
  lifecycleStatus: HubLifecycleStatus;
  killReason: string;
  dealId: string;
  targetName: string;
  vertical: string;
  assetClass: string;
  strategy: string;
  country: string;
  dihRegion: string;
  stage: string;
  estimatedEv: string;
  dihEquityCheck: string;
  oneLineThesis: string;
  pipelineStatus: string;
  ownerLead: string;
  nextStep: string;
  dateSourced: string;
  currencyMix: string;
}

export const HUB_DEAL_RECORDS: HubDealRecord[] = [
  { id: 1, codename: 'KESTREL', aliases: 'KES_TWR_GBR_2026, Kestrel Tower Portfolio', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'KES_TWR_GBR_2026', targetName: 'Kestrel Tower Portfolio', vertical: 'Towers', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'United Kingdom', dihRegion: 'Europe', stage: 'Due Diligence', estimatedEv: '340', dihEquityCheck: '120', oneLineThesis: 'UK macro tower consolidation play with 3,200 sites across rural England and Wales', pipelineStatus: 'Active', ownerLead: 'Ghalia Homsi', nextStep: 'Confirmatory DD - site visits', dateSourced: '2026-02-10', currencyMix: 'GBP' },
  { id: 2, codename: 'MERIDIAN', aliases: 'MER_FIB_KEN_2026, Meridian Fiber Kenya', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'MER_FIB_KEN_2026', targetName: 'Meridian Fiber Kenya', vertical: 'Fibre', assetClass: 'Infrastructure', strategy: 'Greenfield', country: 'Kenya', dihRegion: 'Africa', stage: 'Due Diligence', estimatedEv: '180', dihEquityCheck: '65', oneLineThesis: 'FTTH rollout across Nairobi metro with anchor tenant commitments from 3 ISPs', pipelineStatus: 'Active', ownerLead: 'Tareq Mazhar', nextStep: 'Financial model review', dateSourced: '2026-01-22', currencyMix: 'USD' },
  { id: 3, codename: 'HABARI', aliases: 'HAB_SUB_TZA_2026, Habari Submarine Cable', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'HAB_SUB_TZA_2026', targetName: 'Habari Submarine Cable', vertical: 'Submarine Cable', assetClass: 'Infrastructure', strategy: 'Greenfield', country: 'Tanzania', dihRegion: 'Africa', stage: 'Sourcing', estimatedEv: '420', dihEquityCheck: '150', oneLineThesis: 'East Africa submarine cable system connecting Dar es Salaam to Mumbai via Oman landing', pipelineStatus: 'Active', ownerLead: 'Raja Gedeon', nextStep: 'Route survey tender', dateSourced: '2026-03-05', currencyMix: 'USD' },
  { id: 4, codename: 'ATLAS-DC', aliases: 'ATL_DC_ARE_2026, Atlas Data Center Campus', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'ATL_DC_ARE_2026', targetName: 'Atlas Data Center Campus', vertical: 'Data Centers', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'United Arab Emirates', dihRegion: 'MENA', stage: 'Due Diligence', estimatedEv: '550', dihEquityCheck: '180', oneLineThesis: 'Hyperscale-ready 60MW campus in Dubai Silicon Oasis with pre-lease from two hyperscalers', pipelineStatus: 'Active', ownerLead: 'Will Stocker', nextStep: 'IC prep - draft memo', dateSourced: '2026-01-15', currencyMix: 'USD' },
  { id: 5, codename: 'MESEC', aliases: 'MES_TWR_SRB_2026, Serbia Towers', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'MES_TWR_SRB_2026', targetName: 'Serbia Towers', vertical: 'Towers', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'Serbia', dihRegion: 'Europe', stage: 'Closed', estimatedEv: '497', dihEquityCheck: '210', oneLineThesis: 'Acquire scaled urban rooftop platform from sovereign-linked incumbent with 32-yr CPI-linked MSA', pipelineStatus: 'Closed', ownerLead: 'Iyad Mazhar', nextStep: 'Post-Completion: SBRA share-transfer filing', dateSourced: '2025-06-01', currencyMix: 'EUR' },
  { id: 6, codename: 'COPPER', aliases: 'COP_TWR_POL_2026, Copper Towers Poland', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'COP_TWR_POL_2026', targetName: 'Copper Towers Poland', vertical: 'Towers', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'Poland', dihRegion: 'Europe', stage: 'Due Diligence', estimatedEv: '280', dihEquityCheck: '95', oneLineThesis: 'Central European tower portfolio with 5,400 sites and long-dated MNO anchor contracts', pipelineStatus: 'Active', ownerLead: 'Philippe Berard', nextStep: 'Regulatory clearance filing', dateSourced: '2025-09-12', currencyMix: 'EUR' },
  { id: 7, codename: 'INORSA', aliases: 'INO_TWR_NGA_2026, Inorsa Towers Nigeria', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'INO_TWR_NGA_2026', targetName: 'Inorsa Towers Nigeria', vertical: 'Towers', assetClass: 'Infrastructure', strategy: 'Opportunistic', country: 'Nigeria', dihRegion: 'Africa', stage: 'Sourcing', estimatedEv: '220', dihEquityCheck: '75', oneLineThesis: 'Tower build-to-suit program across Lagos and Abuja with Airtel as anchor tenant', pipelineStatus: 'Active', ownerLead: 'Basit Malik', nextStep: 'NDA execution with seller', dateSourced: '2026-02-28', currencyMix: 'USD' },
  { id: 8, codename: 'HEIRLOOM', aliases: 'HRL_MIN_PHL_2026, Heirloom Mining Philippines', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'HRL_MIN_PHL_2026', targetName: 'Heirloom Mining Philippines', vertical: 'Digital Mining', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'Philippines', dihRegion: 'Asia', stage: 'At IC', estimatedEv: '310', dihEquityCheck: '110', oneLineThesis: 'Vertically integrated digital mining campus with captive renewable power and immersion cooling', pipelineStatus: 'Active', ownerLead: 'Tareq Mazhar', nextStep: 'IC vote scheduled', dateSourced: '2025-11-15', currencyMix: 'USD' },
  { id: 9, codename: 'SUNFLOWER', aliases: 'SUN_TWR_UKR_2026, Sunflower Ukraine', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'SUN_TWR_UKR_2026', targetName: 'Sunflower Towers Ukraine', vertical: 'Towers', assetClass: 'Infrastructure', strategy: 'Opportunistic', country: 'Ukraine', dihRegion: 'Europe', stage: 'Signed', estimatedEv: '95', dihEquityCheck: '35', oneLineThesis: 'Distressed tower acquisition in western Ukraine with NATO-corridor upside', pipelineStatus: 'Active', ownerLead: 'Iyad Mazhar', nextStep: 'CP tracking and completion', dateSourced: '2025-08-20', currencyMix: 'EUR' },
  { id: 10, codename: 'IKIGAI', aliases: 'IKI_DC_JPN_2026, Ikigai Data Centers', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'IKI_DC_JPN_2026', targetName: 'Ikigai Data Centers Japan', vertical: 'Data Centers', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'Japan', dihRegion: 'Asia', stage: 'Sourcing', estimatedEv: '680', dihEquityCheck: '200', oneLineThesis: 'Edge data center portfolio across Osaka-Tokyo corridor serving enterprise and cloud workloads', pipelineStatus: 'Active', ownerLead: 'Omar (Admin)', nextStep: 'Management presentation', dateSourced: '2026-04-01', currencyMix: 'JPY' },
  { id: 11, codename: 'GCC TELECOM', aliases: 'GCC_TEL_ARE_2026, GCC Telecom', lifecycleStatus: 'KILLED', killReason: 'Regulatory block', dealId: 'GCC_TEL_ARE_2026', targetName: 'GCC Telecom Holdco', vertical: 'Towers', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'United Arab Emirates', dihRegion: 'MENA', stage: 'Sourcing', estimatedEv: '150', dihEquityCheck: '50', oneLineThesis: 'Pan-GCC telecom infrastructure consolidation', pipelineStatus: 'Cancelled', ownerLead: 'Raja Gedeon', nextStep: '', dateSourced: '2025-12-01', currencyMix: 'USD' },
  { id: 12, codename: 'SOLSTICE', aliases: 'SOL_TWR_GBR_2026, Solstice Towers UK', lifecycleStatus: 'ACTIVE', killReason: '', dealId: 'SOL_TWR_GBR_2026', targetName: 'Solstice Towers UK', vertical: 'Towers', assetClass: 'Infrastructure', strategy: 'Value-Add', country: 'United Kingdom', dihRegion: 'Europe', stage: 'Sourcing', estimatedEv: '260', dihEquityCheck: '90', oneLineThesis: 'Small-cell and rooftop portfolio across Greater London for 5G densification', pipelineStatus: 'Active', ownerLead: 'Will Stocker', nextStep: 'Teaser review', dateSourced: '2026-05-10', currencyMix: 'GBP' },
];

// ---- Entities -------------------------------------------------------------
export type HubEntityBucket = 'SPVS' | 'OPCOS' | 'GROUP' | 'WINDDOWN';
export type HubEntityStatus = 'ACTIVE' | 'NOTINCORPORATED' | 'WINDDOWN';

export interface HubEntityRecord {
  id: number;
  canonicalName: string;
  bucket: HubEntityBucket;
  jurisdictions: string;
  keywords: string;
  status: HubEntityStatus;
}

export const HUB_ENTITY_RECORDS: HubEntityRecord[] = [
  { id: 1, canonicalName: 'ADGM Feeder Fund', bucket: 'SPVS', jurisdictions: 'AE', keywords: 'ADGM, Feeder Fund', status: 'ACTIVE' },
  { id: 2, canonicalName: 'Towers Holding Limited', bucket: 'OPCOS', jurisdictions: 'AE', keywords: 'TTH', status: 'ACTIVE' },
  { id: 3, canonicalName: 'Infra', bucket: 'GROUP', jurisdictions: 'JO', keywords: 'Infrastructure group', status: 'ACTIVE' },
  { id: 4, canonicalName: 'Telecom Assets Europe sarl', bucket: 'OPCOS', jurisdictions: 'Luxembourg', keywords: 'Telecom Assets Europe sarl, TAE', status: 'ACTIVE' },
  { id: 5, canonicalName: 'Infrastructure Property Company Limited', bucket: 'SPVS', jurisdictions: 'Jersey', keywords: 'TASC Infrastructure Property Company Limited, TIPCO', status: 'ACTIVE' },
  { id: 6, canonicalName: 'Infrastructure Property Europe Limited', bucket: 'SPVS', jurisdictions: 'England & Wales', keywords: 'TASC Infrastructure Property Europe Limited, TIPE', status: 'ACTIVE' },
  { id: 7, canonicalName: 'Infrastructure Property Italy LLP', bucket: 'WINDDOWN', jurisdictions: 'Spain', keywords: 'Infrastructure Property Italy', status: 'WINDDOWN' },
  { id: 8, canonicalName: 'TT KSA Dubai', bucket: 'OPCOS', jurisdictions: 'AE', keywords: 'TT KSA, Dubai', status: 'ACTIVE' },
  { id: 9, canonicalName: 'TASC Infrastructure Holdings Limited', bucket: 'GROUP', jurisdictions: 'KY', keywords: 'TASC, Holdings', status: 'ACTIVE' },
  { id: 10, canonicalName: 'Digital Infrastructure Holdings', bucket: 'GROUP', jurisdictions: 'GB', keywords: 'DIH, Holdings', status: 'ACTIVE' },
  { id: 11, canonicalName: 'Mesec RooftopCo SPV', bucket: 'SPVS', jurisdictions: 'RS', keywords: 'Mesec, RooftopCo', status: 'ACTIVE' },
  { id: 12, canonicalName: 'Project Heirloom SPV', bucket: 'SPVS', jurisdictions: 'AE', keywords: 'Heirloom, SPV', status: 'NOTINCORPORATED' },
  { id: 13, canonicalName: 'Kestrel TowerCo Limited', bucket: 'SPVS', jurisdictions: 'GB', keywords: 'Kestrel, TowerCo', status: 'ACTIVE' },
  { id: 14, canonicalName: 'Meridian Fiber Kenya Limited', bucket: 'OPCOS', jurisdictions: 'KE', keywords: 'Meridian, Fiber, Kenya', status: 'NOTINCORPORATED' },
  { id: 15, canonicalName: 'ATLAS Data Center Holdings LLC', bucket: 'OPCOS', jurisdictions: 'AE', keywords: 'Atlas, DC, Data Center', status: 'ACTIVE' },
];

export const HUB_TOTAL_ENTITIES = 57;

// ---- Suppliers ------------------------------------------------------------
export type HubSupplierStatus = 'ACTIVE';

export interface HubSupplierRecord {
  id: number;
  canonicalName: string;
  type: string;
  subtype: string;
  domains: string;
  status: HubSupplierStatus;
}

export const HUB_SUPPLIER_RECORDS: HubSupplierRecord[] = [
  { id: 1, canonicalName: 'Regus', type: 'Business-Services', subtype: 'Office / Facilities', domains: 'regus.com', status: 'ACTIVE' },
  { id: 2, canonicalName: 'SG LLP', type: 'Legal', subtype: 'Deal Counsel', domains: 'shearman.com', status: 'ACTIVE' },
  { id: 3, canonicalName: 'Vistra', type: 'Legal', subtype: 'Corporate Services', domains: 'vistra.com', status: 'ACTIVE' },
  { id: 4, canonicalName: 'Kirkland & Ellis LLP', type: 'Legal', subtype: 'Deal Counsel', domains: 'kirkland.com', status: 'ACTIVE' },
  { id: 5, canonicalName: 'NEO', type: 'Advisory', subtype: '', domains: 'neo.com', status: 'ACTIVE' },
  { id: 6, canonicalName: 'CBRE', type: 'Business-Services', subtype: 'Advisory', domains: 'cbre.com', status: 'ACTIVE' },
  { id: 7, canonicalName: 'DLA Piper', type: 'Legal', subtype: 'Deal Counsel', domains: 'dlapiper.com', status: 'ACTIVE' },
  { id: 8, canonicalName: 'Mitsubishi UFJ Financial Group', type: 'Banking', subtype: 'Lender / Corporate Bank', domains: 'mufg.jp, mufgamericas.com', status: 'ACTIVE' },
  { id: 9, canonicalName: 'RSM', type: 'Advisory', subtype: 'Audit / Tax', domains: 'rsm.global', status: 'ACTIVE' },
  { id: 10, canonicalName: 'EY', type: 'Advisory', subtype: 'Audit / Tax', domains: 'ey.com', status: 'ACTIVE' },
  { id: 11, canonicalName: 'KPMG', type: 'Advisory', subtype: 'Audit / Tax', domains: 'kpmg.com', status: 'ACTIVE' },
  { id: 12, canonicalName: 'Clifford Chance', type: 'Legal', subtype: 'Deal Counsel', domains: 'cliffordchance.com', status: 'ACTIVE' },
  { id: 13, canonicalName: 'Citi', type: 'Banking', subtype: 'Lender / Corporate Bank', domains: 'citi.com, citibank.com', status: 'ACTIVE' },
  { id: 14, canonicalName: 'HSBC', type: 'Banking', subtype: 'Lender / Corporate Bank', domains: 'hsbc.com', status: 'ACTIVE' },
  { id: 15, canonicalName: 'PwC', type: 'Advisory', subtype: 'Audit / Tax', domains: 'pwc.com', status: 'ACTIVE' },
  { id: 16, canonicalName: 'Deloitte', type: 'Advisory', subtype: 'Audit / Tax', domains: 'deloitte.com', status: 'ACTIVE' },
  { id: 17, canonicalName: 'Allen & Overy', type: 'Legal', subtype: 'Deal Counsel', domains: 'allenovery.com', status: 'ACTIVE' },
  { id: 18, canonicalName: 'Linklaters', type: 'Legal', subtype: 'Deal Counsel', domains: 'linklaters.com', status: 'ACTIVE' },
  { id: 19, canonicalName: 'Marsh', type: 'Insurance', subtype: 'Broker', domains: 'marsh.com', status: 'ACTIVE' },
  { id: 20, canonicalName: 'Aon', type: 'Insurance', subtype: 'Broker', domains: 'aon.com', status: 'ACTIVE' },
];

export interface HubLlmSuggestedSupplier {
  id: number;
  proposed: string;
  suggestedPath: string;
  keywords: string;
  suggestedAt: string;
}

export const HUB_LLM_SUGGESTED_SUPPLIERS: HubLlmSuggestedSupplier[] = [
  { id: 1, proposed: 'Morgan Stanley', suggestedPath: '/DIH/Suppliers/Banking/Morgan Stanley/KYC', keywords: '', suggestedAt: '2026-07-13' },
  { id: 2, proposed: 'Latham & Watkins', suggestedPath: '/DIH/Suppliers/Legal/Latham & Watkins/Correspondence', keywords: '', suggestedAt: '2026-07-12' },
  { id: 3, proposed: 'Freshfields', suggestedPath: '/DIH/Suppliers/Legal/Freshfields/KYC', keywords: '', suggestedAt: '2026-07-11' },
  { id: 4, proposed: 'Barclays', suggestedPath: '/DIH/Suppliers/Banking/Barclays/KYC', keywords: '', suggestedAt: '2026-07-10' },
  { id: 5, proposed: 'Deutsche Bank', suggestedPath: '/DIH/Suppliers/Banking/Deutsche Bank/KYC', keywords: '', suggestedAt: '2026-07-09' },
];

// ---- Investors ------------------------------------------------------------
export type HubInvestorStatus = 'ACTIVE';
export type HubInvestorType = 'LP' | 'CoInvestor' | 'GP' | 'FamilyOffice';

export interface HubInvestorRecord {
  id: number;
  canonicalName: string;
  type: HubInvestorType;
  domains: string;
  status: HubInvestorStatus;
}

export const HUB_INVESTOR_RECORDS: HubInvestorRecord[] = [
  { id: 1, canonicalName: 'BlackRock', type: 'CoInvestor', domains: 'blackrock.com', status: 'ACTIVE' },
  { id: 2, canonicalName: 'Gulf Capital', type: 'LP', domains: 'gulfcapital.com', status: 'ACTIVE' },
  { id: 3, canonicalName: 'ADIA', type: 'LP', domains: 'adia.ae', status: 'ACTIVE' },
  { id: 4, canonicalName: 'Mubadala', type: 'LP', domains: 'mubadala.com', status: 'ACTIVE' },
  { id: 5, canonicalName: 'Brookfield', type: 'CoInvestor', domains: 'brookfield.com', status: 'ACTIVE' },
  { id: 6, canonicalName: 'KKR', type: 'CoInvestor', domains: 'kkr.com', status: 'ACTIVE' },
  { id: 7, canonicalName: 'Apollo Global', type: 'CoInvestor', domains: 'apollo.com', status: 'ACTIVE' },
  { id: 8, canonicalName: 'Carlyle Group', type: 'CoInvestor', domains: 'carlyle.com', status: 'ACTIVE' },
  { id: 9, canonicalName: 'Temasek', type: 'LP', domains: 'temasek.com.sg', status: 'ACTIVE' },
  { id: 10, canonicalName: 'GIC', type: 'LP', domains: 'gic.com.sg', status: 'ACTIVE' },
  { id: 11, canonicalName: 'Ontario Teachers', type: 'LP', domains: 'otpp.com', status: 'ACTIVE' },
  { id: 12, canonicalName: 'CPPIB', type: 'LP', domains: 'cppib.com', status: 'ACTIVE' },
  { id: 13, canonicalName: 'Al Rajhi Family Office', type: 'FamilyOffice', domains: 'alrajhi-fo.com', status: 'ACTIVE' },
  { id: 14, canonicalName: 'Olayan Group', type: 'FamilyOffice', domains: 'olayan.com', status: 'ACTIVE' },
  { id: 15, canonicalName: 'DIH GP Holdings', type: 'GP', domains: 'dih.com', status: 'ACTIVE' },
];

// ---- Functions (routing rules) --------------------------------------------
export interface HubFunctionRuleRecord {
  id: number;
  functionName: string;
  subFolder: string;
  keywords: string;
}

export const HUB_FUNCTION_RULE_RECORDS: HubFunctionRuleRecord[] = [
  { id: 1, functionName: 'Finance', subFolder: 'Audit-Coord', keywords: 'audit-plan, audit-timeline, audit-kickoff, group-audit' },
  { id: 2, functionName: 'Finance', subFolder: 'Tax', keywords: 'VAT, corporate-tax, transfer-pricing, tax-return, tax-residency' },
  { id: 3, functionName: 'Finance', subFolder: 'Treasury', keywords: 'bank-statement, FX, hedging, treasury, cash-pool' },
  { id: 4, functionName: 'HR', subFolder: 'Employment', keywords: 'offer-letter, employment-contract, contractor-agreement, resignation, termination, leaver' },
  { id: 5, functionName: 'HR', subFolder: 'Incentives', keywords: 'carry, MIP, LTIP, incentive-plan, vesting, performance-share' },
  { id: 6, functionName: 'HR', subFolder: 'Payroll', keywords: 'payroll, payslip, salary, P60, P11D, gratuity' },
  { id: 7, functionName: 'HR', subFolder: 'Training', keywords: 'training, course, certification, CPD, e-learning' },
  { id: 8, functionName: 'IR', subFolder: 'Comms', keywords: 'LP-list, investor update' },
  { id: 9, functionName: 'IR', subFolder: 'Fundraising', keywords: 'fundraise, pitch, deck, marketing-pack, NDA-prospect' },
  { id: 10, functionName: 'IT', subFolder: 'Access', keywords: 'access-request, permission, account-creation, account-removal, leaver, joiner' },
  { id: 11, functionName: 'IT', subFolder: 'DataRoom-Admin', keywords: 'dataroom-admin, VDR-admin, VDR-setup, intralinks.com, drooms.com, datasite.com, sharefile.com' },
  { id: 12, functionName: 'IT', subFolder: 'Policies', keywords: 'IT-policy, InfoSec, security-policy, ISMS' },
  { id: 13, functionName: 'Legal', subFolder: 'KYC-Framework', keywords: 'KYC-framework, KYC-policy, AML-policy, framework-update' },
  { id: 14, functionName: 'Legal', subFolder: 'Policies', keywords: 'policy, code-of-conduct, conflict-of-interest, anti-bribery, anti-corruption, COI' },
  { id: 15, functionName: 'Legal', subFolder: 'Templates', keywords: 'template' },
  { id: 16, functionName: 'Ops', subFolder: 'Asset-Reports', keywords: 'KPI, performance, monthly-report, operational-update' },
  { id: 17, functionName: 'Ops', subFolder: 'Insurance', keywords: 'insurance, D&O, liability, policy-renewal, premium' },
];
