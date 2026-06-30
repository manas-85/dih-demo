export type ProvisioningTabKey = 'ready' | 'in-setup' | 'terminated';

export interface ProvisioningReadyDeal {
  id: string;
  name: string;
  sector: string;
  region: string;
  authorizationId: string;
  authorizationNote: string;
  residency: string;
}

export interface ProvisioningInSetupDeal {
  id: string;
  name: string;
  sector: string;
  region: string;
  geo: string;
  progressCurrent: number;
  progressTotal: number;
  statusMessage: string;
}

export interface ProvisioningTerminatedDeal {
  id: string;
  name: string;
  sector: string;
  country: string;
  region: string;
  note: string;
}

export const PROVISIONING_TABS: { key: ProvisioningTabKey; label: string }[] = [
  { key: 'ready', label: 'Ready to provision' },
  { key: 'in-setup', label: 'In setup' },
  { key: 'terminated', label: 'Terminated' },
];

export const READY_TO_PROVISION_DEALS: ProvisioningReadyDeal[] = [
  {
    id: 'solstice',
    name: 'Solstice',
    sector: 'Towers',
    region: 'United Kingdom',
    authorizationId: 'IC-2026-041',
    authorizationNote: 'pre-filled',
    residency: 'UK',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    sector: 'Towers',
    region: 'United Kingdom',
    authorizationId: 'IC-2026-038',
    authorizationNote: 'pre-filled',
    residency: 'UK',
  },
  {
    id: 'pioneer',
    name: 'Pioneer',
    sector: 'Towers',
    region: 'United Kingdom',
    authorizationId: 'IC-2026-035',
    authorizationNote: 'pre-filled',
    residency: 'UK',
  },
];

export const IN_SETUP_DEALS: ProvisioningInSetupDeal[] = [
  {
    id: 'harbor',
    name: 'Harbor',
    sector: 'Towers',
    region: 'Kenya',
    geo: 'SSA',
    progressCurrent: 3,
    progressTotal: 6,
    statusMessage: 'awaiting GC sign-off',
  },
  {
    id: 'verde',
    name: 'Verde',
    sector: 'Power',
    region: 'Poland',
    geo: 'Europe',
    progressCurrent: 5,
    progressTotal: 6,
    statusMessage: '2 dimension leads to confirm',
  },
];

export const TERMINATED_DEALS: ProvisioningTerminatedDeal[] = [
  {
    id: 'orion',
    name: 'Orion',
    sector: 'Data Centres',
    country: 'Germany',
    region: 'Europe',
    note: 'KYC no-go · read-only, retained for the record',
  },
];

export function getProvisioningTabCount(key: ProvisioningTabKey): number {
  switch (key) {
    case 'ready':
      return READY_TO_PROVISION_DEALS.length;
    case 'in-setup':
      return IN_SETUP_DEALS.length;
    case 'terminated':
      return TERMINATED_DEALS.length;
    default:
      return 0;
  }
}
