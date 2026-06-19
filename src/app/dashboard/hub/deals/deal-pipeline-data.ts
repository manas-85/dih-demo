import type { DealRecord } from './deal-data';

const EMPTY = '—';

export interface PipelineMetricCard {
  label: string;
  value: string;
  subtext: string;
  accent: string;
}

export interface PipelineBarRow {
  id: string;
  label: string;
  value: number;
  displayValue: string;
}

export interface PipelineClosingRow {
  id: number;
  codename: string;
  expectedClose: string;
  amount: string;
  probability: string;
  statusLabel: string;
  secondaryLabel?: string;
  description: string;
  sortKey: number;
}

export interface PipelineDashboardData {
  metrics: PipelineMetricCard[];
  stageFunnel: PipelineBarRow[];
  evByVertical: PipelineBarRow[];
  closings: PipelineClosingRow[];
}

const STAGE_ORDER = ['Sourcing', 'Due Diligence', 'Execution', 'Structuring', 'Closed', 'Other'] as const;

function parseNumeric(value: string | undefined): number | null {
  if (!value || value === EMPTY) return null;
  const parsed = Number.parseFloat(value.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatPipelineMillions(value: number): string {
  if (value >= 1000) {
    return `$${(value / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })}b`;
  }

  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}m`;
}

function formatCurrencyAmount(amountMm: number, currency: string): string {
  const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  return `${symbol}${amountMm.toLocaleString('en-US', { maximumFractionDigits: 0 })}m`;
}

function formatDealAmount(deal: DealRecord): string {
  const amount = parseNumeric(deal.estimatedEv);
  if (amount == null) return EMPTY;

  const currency = deal.currencyMix !== EMPTY ? deal.currencyMix : 'USD';
  return formatCurrencyAmount(amount, currency);
}

function parseQuarterSortKey(quarter: string): number {
  const firstToken = quarter.split('-')[0]?.trim() ?? quarter;
  const match = firstToken.match(/Q(\d)\s+(\d{4})/i);
  if (!match) return 99999;

  return Number.parseInt(match[2], 10) * 10 + Number.parseInt(match[1], 10);
}

function buildStageLabel(stage: string, count: number): string {
  return `${stage} (${count})`;
}

function buildStatusLabel(deal: DealRecord): string {
  if (deal.pipelineStatus.toLowerCase() === 'cancelled' || deal.lifecycleStatus === 'KILLED') {
    return 'CLOSED';
  }

  return deal.stage.toUpperCase();
}

function buildSecondaryLabel(deal: DealRecord): string | undefined {
  if (deal.valueBasis && deal.valueBasis !== EMPTY) {
    return deal.valueBasis.toUpperCase();
  }

  if (parseNumeric(deal.estimatedEv) == null) {
    return 'TBC';
  }

  if (deal.sourceOfNumbers === 'Advisor model') {
    return 'ILLUSTRATIVE';
  }

  return undefined;
}

function buildBarRows(
  entries: { label: string; value: number; displayValue: string }[],
  maxSlots = 6
): PipelineBarRow[] {
  const sorted = [...entries].sort((a, b) => b.value - a.value);
  const rows: PipelineBarRow[] = sorted.slice(0, maxSlots).map(entry => ({
    id: entry.label,
    label: entry.label,
    value: entry.value,
    displayValue: entry.displayValue,
  }));

  while (rows.length < maxSlots) {
    rows.push({
      id: `empty-${rows.length}`,
      label: '',
      value: 0,
      displayValue: EMPTY,
    });
  }

  return rows;
}

export function buildPipelineDashboardData(activeDeals: DealRecord[]): PipelineDashboardData {
  const sizedDeals = activeDeals.filter(deal => parseNumeric(deal.estimatedEv) != null);
  const pipelineEv = sizedDeals.reduce((sum, deal) => sum + (parseNumeric(deal.estimatedEv) ?? 0), 0);
  const probWeightedEv = activeDeals.reduce((sum, deal) => sum + (parseNumeric(deal.probWtdEv) ?? 0), 0);
  const equityCommitted = activeDeals.reduce((sum, deal) => sum + (parseNumeric(deal.dihEquityCheck) ?? 0), 0);

  const stageMap = new Map<string, { count: number; weightedEv: number }>();
  activeDeals.forEach(deal => {
    const stage = STAGE_ORDER.includes(deal.stage as (typeof STAGE_ORDER)[number]) ? deal.stage : 'Other';
    const current = stageMap.get(stage) ?? { count: 0, weightedEv: 0 };
    current.count += 1;
    current.weightedEv += parseNumeric(deal.probWtdEv) ?? 0;
    stageMap.set(stage, current);
  });

  const stageFunnelEntries = STAGE_ORDER.flatMap(stage => {
    const entry = stageMap.get(stage);
    if (!entry || entry.count === 0) return [];

    return [
      {
        label: buildStageLabel(stage, entry.count),
        value: entry.weightedEv,
        displayValue: entry.weightedEv > 0 ? `${formatPipelineMillions(entry.weightedEv)} wtd` : EMPTY,
      },
    ];
  });

  const verticalMap = new Map<string, { sizedEv: number; totalCount: number }>();
  activeDeals.forEach(deal => {
    const vertical = deal.vertical || 'Other';
    const current = verticalMap.get(vertical) ?? { sizedEv: 0, totalCount: 0 };
    current.totalCount += 1;
    current.sizedEv += parseNumeric(deal.estimatedEv) ?? 0;
    verticalMap.set(vertical, current);
  });

  const evByVerticalEntries = [...verticalMap.entries()]
    .map(([vertical, entry]) => ({
      label: vertical,
      value: entry.sizedEv,
      displayValue: entry.sizedEv > 0 ? formatPipelineMillions(entry.sizedEv) : EMPTY,
    }))
    .filter(entry => entry.value > 0);

  const closings = activeDeals
    .filter(deal => deal.expectedCloseQtr && deal.expectedCloseQtr !== EMPTY)
    .map(deal => ({
      id: deal.id,
      codename: deal.codename,
      expectedClose: deal.expectedCloseQtr,
      amount: formatDealAmount(deal),
      probability: parseNumeric(deal.probOfClosePct) != null ? `${deal.probOfClosePct}% prob` : EMPTY,
      statusLabel: buildStatusLabel(deal),
      secondaryLabel: buildSecondaryLabel(deal),
      description: deal.targetName || deal.oneLineThesis || EMPTY,
      sortKey: parseQuarterSortKey(deal.expectedCloseQtr),
    }))
    .sort((a, b) => a.sortKey - b.sortKey);

  return {
    metrics: [
      {
        label: 'Active deals',
        value: String(activeDeals.length),
        subtext: `${sizedDeals.length} with sized financials`,
        accent: '#1E3A5F',
      },
      {
        label: 'Pipeline EV (USD)',
        value: formatPipelineMillions(pipelineEv),
        subtext: 'Sum of estimated EV',
        accent: '#38BDF8',
      },
      {
        label: 'Prob-weighted EV',
        value: formatPipelineMillions(probWeightedEv),
        subtext: 'EV × probability of close',
        accent: '#EA580C',
      },
      {
        label: 'Equity committed',
        value: formatPipelineMillions(equityCommitted),
        subtext: 'Sum of DIH equity checks',
        accent: '#0E7490',
      },
    ],
    stageFunnel: buildBarRows(stageFunnelEntries),
    evByVertical: buildBarRows(evByVerticalEntries),
    closings,
  };
}
