import type { WorkbenchDealTab } from './workbench-deal-detail-data';
import type { DiligenceSubTab } from './workbench-deal-diligence-data';

const DEAL_TABS: WorkbenchDealTab[] = ['overview', 'orchestrator', 'data-room', 'diligence', 'ic-memo', 'audit'];
const DILIGENCE_SUB_TABS: DiligenceSubTab[] = ['checklist', 'facts', 'discrepancies', 'findings'];

export function parseWorkbenchDealTab(value: string | null): WorkbenchDealTab | null {
  return DEAL_TABS.includes(value as WorkbenchDealTab) ? (value as WorkbenchDealTab) : null;
}

export function parseDiligenceSubTab(value: string | null): DiligenceSubTab | null {
  return DILIGENCE_SUB_TABS.includes(value as DiligenceSubTab) ? (value as DiligenceSubTab) : null;
}
