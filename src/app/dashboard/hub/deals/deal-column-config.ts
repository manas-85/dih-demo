import type { GridColumnVisibilityModel } from '@mui/x-data-grid-premium';

export type DealColumnField =
  | 'codename'
  | 'aliases'
  | 'geographyLegacy'
  | 'lifecycleStatus'
  | 'sectorLegacy'
  | 'modified'
  | 'dealId'
  | 'vertical'
  | 'strategy'
  | 'country'
  | 'wbRegion'
  | 'dihSubRegion'
  | 'dealType'
  | 'sourcedBy'
  | 'lastTouchDate'
  | 'targetName'
  | 'assetClass'
  | 'subVertical'
  | 'isoCode'
  | 'dihRegion'
  | 'assetType'
  | 'sourceChannel'
  | 'dateSourced'
  | 'estimatedEv'
  | 'dihEquityPct'
  | 'valueBasis'
  | 'verticalFit'
  | 'oneLineThesis'
  | 'dihEquityCheck'
  | 'currency'
  | 'coInvestAvail'
  | 'geographicPri'
  | 'stage'
  | 'stageWeight'
  | 'probWtdEv'
  | 'entryYield'
  | 'leveredIrr'
  | 'targetMoic'
  | 'dihPhase'
  | 'probOfClosePct'
  | 'entryEvEbitda'
  | 'targetGrossIrr'
  | 'investorIrr'
  | 'investorMoic'
  | 'npv'
  | 'holdPeriodYrs'
  | 'counterpartyType'
  | 'currencyMix'
  | 'acquiringEntity'
  | 'processType'
  | 'competingBidders'
  | 'countryRisk'
  | 'regulatoryRisk'
  | 'fxRisk'
  | 'esgFlag'
  | 'sourceOfNumbers'
  | 'leadAdvisor'
  | 'expectedSignDate'
  | 'expectedCloseQtr'
  | 'targetClosingDate'
  | 'finalEv'
  | 'debtCommitted'
  | 'boardSeats'
  | 'pipelineStatus'
  | 'ownerLead'
  | 'lastUpdated'
  | 'nextStep'
  | 'notes';

export type DealColumnGroupId = 'base' | 'tier1' | 'tier2' | 'tier3' | 'tier4' | 'tier5' | 'tier6';

export interface DealColumnDefinition {
  field: DealColumnField;
  label: string;
  defaultVisible: boolean;
  locked?: boolean;
}

export interface DealColumnGroup {
  id: DealColumnGroupId;
  title: string;
  columns: DealColumnDefinition[];
}

export const DEAL_COLUMN_GROUPS: DealColumnGroup[] = [
  {
    id: 'base',
    title: 'Base',
    columns: [
      { field: 'codename', label: 'Codename', defaultVisible: true, locked: true },
      { field: 'aliases', label: 'Aliases', defaultVisible: true },
      { field: 'geographyLegacy', label: 'Geography (legacy)', defaultVisible: true },
      { field: 'lifecycleStatus', label: 'Lifecycle Status', defaultVisible: true },
      { field: 'sectorLegacy', label: 'Sector (legacy)', defaultVisible: true },
      { field: 'modified', label: 'Modified', defaultVisible: true },
    ],
  },
  {
    id: 'tier1',
    title: 'Tier 1 — Identification',
    columns: [
      { field: 'dealId', label: 'Deal ID', defaultVisible: true },
      { field: 'vertical', label: 'Vertical', defaultVisible: true },
      { field: 'strategy', label: 'Strategy', defaultVisible: true },
      { field: 'country', label: 'Country', defaultVisible: true },
      { field: 'wbRegion', label: 'WB Region', defaultVisible: true },
      { field: 'dihSubRegion', label: 'DIH Sub-Region', defaultVisible: true },
      { field: 'dealType', label: 'Deal Type', defaultVisible: true },
      { field: 'sourcedBy', label: 'Sourced By', defaultVisible: true },
      { field: 'lastTouchDate', label: 'Last Touch Date', defaultVisible: true },
      { field: 'targetName', label: 'Target Name', defaultVisible: true },
      { field: 'assetClass', label: 'Asset Class', defaultVisible: true },
      { field: 'subVertical', label: 'Sub-Vertical', defaultVisible: true },
      { field: 'isoCode', label: 'ISO Code', defaultVisible: true },
      { field: 'dihRegion', label: 'DIH Region', defaultVisible: true },
      { field: 'assetType', label: 'Asset Type', defaultVisible: true },
      { field: 'sourceChannel', label: 'Source Channel', defaultVisible: true },
      { field: 'dateSourced', label: 'Date Sourced', defaultVisible: true },
    ],
  },
  {
    id: 'tier2',
    title: 'Tier 2 — Sizing & strategic fit',
    columns: [
      { field: 'estimatedEv', label: 'Estimated EV ($mm)', defaultVisible: false },
      { field: 'dihEquityPct', label: 'DIH Equity %', defaultVisible: false },
      { field: 'valueBasis', label: 'Value Basis', defaultVisible: false },
      { field: 'verticalFit', label: 'Vertical Fit (1-5)', defaultVisible: false },
      { field: 'oneLineThesis', label: 'One-line Thesis', defaultVisible: false },
      { field: 'dihEquityCheck', label: 'DIH Equity Check ($mm)', defaultVisible: false },
      { field: 'currency', label: 'Currency', defaultVisible: false },
      { field: 'coInvestAvail', label: 'Co-invest Avail ($mm)', defaultVisible: false },
      { field: 'geographicPri', label: 'Geographic Pri (1-5)', defaultVisible: false },
    ],
  },
  {
    id: 'tier3',
    title: 'Tier 3 — Underwriting',
    columns: [
      { field: 'stage', label: 'Stage', defaultVisible: false },
      { field: 'dihPhase', label: 'DIH Phase', defaultVisible: false },
      { field: 'stageWeight', label: 'Stage Weight', defaultVisible: false },
      { field: 'probOfClosePct', label: 'Prob. of Close %', defaultVisible: false },
      { field: 'probWtdEv', label: 'Prob-Wtd EV ($mm)', defaultVisible: false },
      { field: 'entryEvEbitda', label: 'Entry EV/EBITDA', defaultVisible: false },
      { field: 'entryYield', label: 'Entry Yield', defaultVisible: false },
      { field: 'targetGrossIrr', label: 'Target Gross IRR', defaultVisible: false },
      { field: 'leveredIrr', label: 'Levered IRR', defaultVisible: false },
      { field: 'investorIrr', label: 'Investor IRR', defaultVisible: false },
      { field: 'targetMoic', label: 'Target MoIC', defaultVisible: false },
      { field: 'investorMoic', label: 'Investor MoIC', defaultVisible: false },
      { field: 'npv', label: 'NPV ($mm)', defaultVisible: false },
      { field: 'holdPeriodYrs', label: 'Hold Period (yrs)', defaultVisible: false },
      { field: 'counterpartyType', label: 'Counterparty Type', defaultVisible: false },
      { field: 'currencyMix', label: 'Currency Mix', defaultVisible: false },
      { field: 'acquiringEntity', label: 'Acquiring Entity', defaultVisible: false },
    ],
  },
  {
    id: 'tier4',
    title: 'Tier 4 — Process & risk',
    columns: [
      { field: 'processType', label: 'Process Type', defaultVisible: false },
      { field: 'competingBidders', label: 'Competing Bidders', defaultVisible: false },
      { field: 'countryRisk', label: 'Country Risk', defaultVisible: false },
      { field: 'regulatoryRisk', label: 'Regulatory Risk', defaultVisible: false },
      { field: 'fxRisk', label: 'FX Risk', defaultVisible: false },
      { field: 'esgFlag', label: 'ESG Flag', defaultVisible: false },
      { field: 'sourceOfNumbers', label: 'Source of Numbers', defaultVisible: false },
      { field: 'leadAdvisor', label: 'Lead Advisor', defaultVisible: false },
    ],
  },
  {
    id: 'tier5',
    title: 'Tier 5 — Closing',
    columns: [
      { field: 'expectedSignDate', label: 'Expected Sign Date', defaultVisible: false },
      { field: 'expectedCloseQtr', label: 'Expected Close Qtr', defaultVisible: false },
      { field: 'targetClosingDate', label: 'Target Closing Date', defaultVisible: false },
      { field: 'finalEv', label: 'Final EV ($mm)', defaultVisible: false },
      { field: 'debtCommitted', label: 'Debt Committed ($mm)', defaultVisible: false },
      { field: 'boardSeats', label: 'Board Seats', defaultVisible: false },
    ],
  },
  {
    id: 'tier6',
    title: 'Tier 6 — Status & workflow',
    columns: [
      { field: 'pipelineStatus', label: 'Status', defaultVisible: false },
      { field: 'ownerLead', label: 'Owner / Lead', defaultVisible: false },
      { field: 'lastUpdated', label: 'Last Updated', defaultVisible: false },
      { field: 'nextStep', label: 'Next Step', defaultVisible: false },
      { field: 'notes', label: 'Notes', defaultVisible: false },
    ],
  },
];

export const DEAL_TOGGLEABLE_COLUMNS = DEAL_COLUMN_GROUPS.flatMap(group => group.columns);

export const DEAL_COLUMN_COUNT = DEAL_TOGGLEABLE_COLUMNS.length;

export function buildDefaultDealColumnVisibility(): GridColumnVisibilityModel {
  return DEAL_TOGGLEABLE_COLUMNS.reduce<GridColumnVisibilityModel>((model, column) => {
    model[column.field] = column.defaultVisible;
    return model;
  }, {});
}

export function countVisibleDealColumns(model: GridColumnVisibilityModel): number {
  return DEAL_TOGGLEABLE_COLUMNS.filter(column => model[column.field] !== false).length;
}
