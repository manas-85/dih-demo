import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid-premium';
import type { ReactNode } from 'react';
import type { DealRecord, LifecycleStatus } from './deal-data';

type ColumnRenderer = (params: GridRenderCellParams<DealRecord>) => ReactNode;

const EMPTY_DISPLAY = '—';

function displayValue(value: string | undefined | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : EMPTY_DISPLAY;
}

function textColumn(
  field: keyof DealRecord | string,
  headerName: string,
  options: {
    minWidth?: number;
    flex?: number;
    secondary?: boolean;
    valueGetter?: (row: DealRecord) => string;
  } = {}
): GridColDef<DealRecord> {
  return {
    field,
    headerName,
    minWidth: options.minWidth ?? 120,
    flex: options.flex ?? 0.8,
    sortable: false,
    display: 'flex',
    valueGetter: options.valueGetter ? (_value, row) => options.valueGetter!(row) : undefined,
    renderCell: params => {
      const value = options.valueGetter ? options.valueGetter(params.row) : String(params.row[field as keyof DealRecord] ?? '');
      return (
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: options.secondary ? 'var(--mui-palette-text-secondary)' : 'var(--mui-palette-text-primary)',
          }}
          title={displayValue(value)}
        >
          {displayValue(value)}
        </span>
      );
    },
  };
}

export function createDealGridColumns({
  renderCodename,
  renderLifecycleStatus,
  renderEditAction,
}: {
  renderCodename: ColumnRenderer;
  renderLifecycleStatus: ColumnRenderer;
  renderEditAction: ColumnRenderer;
}): GridColDef<DealRecord>[] {
  return [
    {
      field: 'codename',
      headerName: 'CODENAME',
      minWidth: 130,
      flex: 0.8,
      sortable: false,
      display: 'flex',
      renderCell: renderCodename,
    },
    textColumn('aliases', 'ALIASES', { minWidth: 180, flex: 1.1, secondary: true }),
    textColumn('geographyLegacy', 'GEOGRAPHY (LEGACY)', {
      minWidth: 170,
      flex: 1,
      secondary: true,
      valueGetter: row => `${row.country} / ${row.wbRegion}`,
    }),
    {
      field: 'lifecycleStatus',
      headerName: 'LIFECYCLE STATUS',
      minWidth: 140,
      flex: 0.7,
      sortable: false,
      display: 'flex',
      renderCell: renderLifecycleStatus,
    },
    textColumn('sectorLegacy', 'SECTOR (LEGACY)', {
      minWidth: 160,
      flex: 1,
      secondary: true,
      valueGetter: row => `${row.vertical} / ${row.assetClass}`,
    }),
    textColumn('modified', 'MODIFIED', {
      minWidth: 120,
      flex: 0.7,
      secondary: true,
      valueGetter: row => row.modified || row.lastUpdated || row.dateSourced,
    }),
    textColumn('dealId', 'DEAL ID', { minWidth: 160, flex: 1, secondary: true }),
    textColumn('vertical', 'VERTICAL', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('strategy', 'STRATEGY', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('country', 'COUNTRY', { minWidth: 140, flex: 0.9 }),
    textColumn('wbRegion', 'WB REGION', { minWidth: 170, flex: 1, secondary: true }),
    textColumn('dihSubRegion', 'DIH SUB-REGION', { minWidth: 160, flex: 1, secondary: true }),
    textColumn('dealType', 'DEAL TYPE', { minWidth: 110, flex: 0.7, secondary: true }),
    textColumn('sourcedBy', 'SOURCED BY', { minWidth: 120, flex: 0.8, secondary: true }),
    textColumn('lastTouchDate', 'LAST TOUCH DATE', { minWidth: 130, flex: 0.9, secondary: true }),
    textColumn('targetName', 'TARGET NAME', { minWidth: 180, flex: 1.1 }),
    textColumn('assetClass', 'ASSET CLASS', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('subVertical', 'SUB-VERTICAL', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('isoCode', 'ISO CODE', { minWidth: 90, flex: 0.5, secondary: true }),
    textColumn('dihRegion', 'DIH REGION', { minWidth: 110, flex: 0.7, secondary: true }),
    textColumn('assetType', 'ASSET TYPE', { minWidth: 120, flex: 0.7, secondary: true }),
    textColumn('sourceChannel', 'SOURCE CHANNEL', { minWidth: 160, flex: 1, secondary: true }),
    textColumn('dateSourced', 'DATE SOURCED', { minWidth: 120, flex: 0.8, secondary: true }),
    textColumn('estimatedEv', 'ESTIMATED EV ($MM)', { minWidth: 150, flex: 0.9, secondary: true }),
    textColumn('dihEquityPct', 'DIH EQUITY %', { minWidth: 120, flex: 0.7, secondary: true }),
    textColumn('valueBasis', 'VALUE BASIS', { minWidth: 120, flex: 0.7, secondary: true }),
    textColumn('verticalFit', 'VERTICAL FIT (1-5)', { minWidth: 140, flex: 0.8, secondary: true }),
    textColumn('oneLineThesis', 'ONE-LINE THESIS', { minWidth: 220, flex: 1.3, secondary: true }),
    textColumn('dihEquityCheck', 'DIH EQUITY CHECK ($MM)', { minWidth: 170, flex: 1, secondary: true }),
    textColumn('currency', 'CURRENCY', { minWidth: 100, flex: 0.6, secondary: true, valueGetter: row => row.currency || row.currencyMix }),
    textColumn('coInvestAvail', 'CO-INVEST AVAIL ($MM)', { minWidth: 170, flex: 1, secondary: true }),
    textColumn('geographicPri', 'GEOGRAPHIC PRI (1-5)', { minWidth: 160, flex: 0.9, secondary: true }),
    textColumn('stage', 'STAGE', { minWidth: 120, flex: 0.8, secondary: true }),
    textColumn('dihPhase', 'DIH PHASE', { minWidth: 200, flex: 1.1, secondary: true }),
    textColumn('stageWeight', 'STAGE WEIGHT', { minWidth: 120, flex: 0.7, secondary: true }),
    textColumn('probOfClosePct', 'PROB. OF CLOSE %', { minWidth: 140, flex: 0.8, secondary: true }),
    textColumn('probWtdEv', 'PROB-WTD EV ($MM)', { minWidth: 150, flex: 0.9, secondary: true }),
    textColumn('entryEvEbitda', 'ENTRY EV/EBITDA', { minWidth: 140, flex: 0.8, secondary: true }),
    textColumn('entryYield', 'ENTRY YIELD', { minWidth: 120, flex: 0.7, secondary: true }),
    textColumn('targetGrossIrr', 'TARGET GROSS IRR', { minWidth: 150, flex: 0.9, secondary: true }),
    textColumn('leveredIrr', 'LEVERED IRR', { minWidth: 120, flex: 0.8, secondary: true }),
    textColumn('investorIrr', 'INVESTOR IRR', { minWidth: 120, flex: 0.8, secondary: true }),
    textColumn('targetMoic', 'TARGET MOIC', { minWidth: 120, flex: 0.8, secondary: true }),
    textColumn('investorMoic', 'INVESTOR MOIC', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('npv', 'NPV ($MM)', { minWidth: 110, flex: 0.7, secondary: true }),
    textColumn('holdPeriodYrs', 'HOLD PERIOD (YRS)', { minWidth: 150, flex: 0.9, secondary: true }),
    textColumn('counterpartyType', 'COUNTERPARTY TYPE', { minWidth: 160, flex: 0.9, secondary: true }),
    textColumn('currencyMix', 'CURRENCY MIX', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('acquiringEntity', 'ACQUIRING ENTITY', { minWidth: 160, flex: 0.9, secondary: true }),
    textColumn('processType', 'PROCESS TYPE', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('competingBidders', 'COMPETING BIDDERS', { minWidth: 160, flex: 0.9, secondary: true }),
    textColumn('countryRisk', 'COUNTRY RISK', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('regulatoryRisk', 'REGULATORY RISK', { minWidth: 140, flex: 0.8, secondary: true }),
    textColumn('fxRisk', 'FX RISK', { minWidth: 100, flex: 0.6, secondary: true }),
    textColumn('esgFlag', 'ESG FLAG', { minWidth: 110, flex: 0.7, secondary: true }),
    textColumn('sourceOfNumbers', 'SOURCE OF NUMBERS', { minWidth: 160, flex: 0.9, secondary: true }),
    textColumn('leadAdvisor', 'LEAD ADVISOR', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('expectedSignDate', 'EXPECTED SIGN DATE', { minWidth: 160, flex: 0.9, secondary: true }),
    textColumn('expectedCloseQtr', 'EXPECTED CLOSE QTR', { minWidth: 160, flex: 0.9, secondary: true }),
    textColumn('targetClosingDate', 'TARGET CLOSING DATE', { minWidth: 170, flex: 1, secondary: true }),
    textColumn('finalEv', 'FINAL EV ($MM)', { minWidth: 140, flex: 0.8, secondary: true }),
    textColumn('debtCommitted', 'DEBT COMMITTED ($MM)', { minWidth: 180, flex: 1, secondary: true }),
    textColumn('boardSeats', 'BOARD SEATS', { minWidth: 120, flex: 0.7, secondary: true }),
    textColumn('pipelineStatus', 'STATUS', { minWidth: 120, flex: 0.7, secondary: true }),
    textColumn('ownerLead', 'OWNER / LEAD', { minWidth: 130, flex: 0.8, secondary: true }),
    textColumn('lastUpdated', 'LAST UPDATED', {
      minWidth: 130,
      flex: 0.8,
      secondary: true,
      valueGetter: row => row.lastUpdated || row.lastTouchDate || row.dateSourced,
    }),
    textColumn('nextStep', 'NEXT STEP', { minWidth: 180, flex: 1.1, secondary: true }),
    textColumn('notes', 'NOTES', { minWidth: 200, flex: 1.2, secondary: true }),
    {
      field: 'actions',
      headerName: '',
      width: 56,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      display: 'flex',
      align: 'center',
      headerAlign: 'center',
      renderCell: renderEditAction,
    },
  ];
}

export type { LifecycleStatus };
