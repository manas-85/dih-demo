import type { EntityBucket, GroupLifecycle, GroupLayer, GroupStructureRow, KycReviewStatus } from './group-structure-data';
import { GROUP_STRUCTURE_ROWS } from './group-structure-data';
import { buildGroupStructureDetail } from './group-structure-detail-data';

export interface GroupStructureParentFormRow {
  id: string;
  entityId: string;
  ownershipPercent: string;
  isPrimary: boolean;
  notes: string;
}

export interface GroupStructureKycDocFormRow {
  id: string;
  documentType: string;
  status: string;
  obtained: string;
  notes: string;
}

export interface GroupStructureBlockerFormRow {
  id: string;
  title: string;
  priority: string;
  status: string;
  description: string;
  resolved: boolean;
}

export interface GroupStructureEditFormState {
  canonicalName: string;
  shortCode: string;
  kind: string;
  layer: GroupLayer | '-';
  description: string;
  bucket: EntityBucket;
  lifecycle: GroupLifecycle;
  kycReview: KycReviewStatus;
  matchKeywords: string;
  registrationNo: string;
  incorporationDate: string;
  taxResidency: string;
  governingLaw: string;
  registeredOffice: string;
  jurisdictions: string[];
  parents: GroupStructureParentFormRow[];
  verticals: string[];
  directors: string;
  branches: string;
  kycDocuments: GroupStructureKycDocFormRow[];
  blockers: GroupStructureBlockerFormRow[];
  sourceReference: string;
  notes: string;
}

export const KIND_OPTIONS = [
  { label: 'Internal', value: 'Internal' },
  { label: 'External', value: 'External' },
  { label: 'Fund', value: 'Fund' },
  { label: 'SPV', value: 'SPV' },
];

export const LAYER_OPTIONS: { label: string; value: GroupLayer }[] = [
  { label: 'None', value: '-' },
  { label: 'L1 — Top holding', value: 'L1' },
  { label: 'L2 — Platform + GP chain', value: 'L2' },
  { label: 'L3 — Regional / sleeve', value: 'L3' },
  { label: 'L4 — Asset / opco', value: 'L4' },
  { label: 'L5 — Leaf entity', value: 'L5' },
];

export const BUCKET_OPTIONS: { label: string; value: EntityBucket }[] = [
  { label: 'Group', value: 'GROUP' },
  { label: 'SPVs', value: 'SPVS' },
  { label: 'Opcos', value: 'OPCOS' },
  { label: 'Wind down', value: 'WINDDOWN' },
];

export const LIFECYCLE_OPTIONS: { label: string; value: GroupLifecycle }[] = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Not incorporated', value: 'NOTINCORPORATED' },
  { label: 'Wind-down', value: 'WINDDOWN' },
];

export const KYC_REVIEW_OPTIONS: { label: string; value: KycReviewStatus }[] = [
  { label: 'Pending legal', value: 'PENDING LEGAL' },
  { label: 'Blocked', value: 'BLOCKED' },
  { label: 'None', value: '-' },
];

export const KYC_DOC_STATUS_OPTIONS = [
  { label: 'To obtain', value: 'TO OBTAIN' },
  { label: 'On file', value: 'ON FILE' },
  { label: 'Expired', value: 'EXPIRED' },
  { label: 'Not required', value: 'NOT REQUIRED' },
];

export const VERTICAL_OPTIONS = [
  'ASSET MANAGEMENT',
  'DATA CENTRES',
  'ENERGY TRANSITION',
  'FIBER',
  'POWER',
  'RECYCLING',
  'SOFTWARE',
  'SUBSEA',
  'TOWERS',
];

export function getEntitySelectOptions(rows: GroupStructureRow[] = GROUP_STRUCTURE_ROWS) {
  return rows.map(row => ({
    id: row.id,
    label: `${row.shortCode} — ${row.canonicalName}`,
  }));
}

function registrationValue(fields: { label: string; value: string }[], label: string): string {
  return fields.find(field => field.label === label)?.value ?? '';
}

function parseIncorporationDate(value: string): string {
  if (!value || value === '—') return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
}

function defaultKind(row: GroupStructureRow): string {
  if (row.isExternal) return 'External';
  if (row.bucket === 'SPVS') return 'SPV';
  return 'Internal';
}

function buildBlockers(row: GroupStructureRow): GroupStructureBlockerFormRow[] {
  if (row.id === 'ikigai/tasc-holdings/dih-infrastructure' || row.canonicalName === 'Digital Infrastructure Holdings') {
    return [
      {
        id: 'blocker-1',
        title: 'DIA Members Exit Agreement (Oct-2025)',
        priority: 'P1',
        status: 'OPEN',
        description:
          'Exit agreement for DIA LLP members outstanding — legal review required before chart refresh. Blocks UBO pack sign-off.',
        resolved: false,
      },
      {
        id: 'blocker-2',
        title: 'TTH cap-table reconciliation',
        priority: 'P1',
        status: 'OPEN',
        description:
          '19-May-2026 chart shows TTH at 100% but cap-table workbook differs — reconcile before investor reporting.',
        resolved: false,
      },
    ];
  }

  if (row.blockers <= 0) return [];

  return Array.from({ length: row.blockers }, (_, index) => ({
    id: `blocker-${index + 1}`,
    title: `${row.shortCode} compliance item ${index + 1}`,
    priority: index === 0 ? 'P1' : 'P2',
    status: 'OPEN',
    description: `Open blocker flagged on ${row.canonicalName} — confirm KYC pack and lifecycle status.`,
    resolved: false,
  }));
}

export function buildGroupStructureEditForm(
  row: GroupStructureRow,
  rows: GroupStructureRow[] = GROUP_STRUCTURE_ROWS
): GroupStructureEditFormState {
  const detail = buildGroupStructureDetail(row, rows);
  const regFields = detail.registrationFields;

  return {
    canonicalName: row.canonicalName,
    shortCode: row.shortCode,
    kind: defaultKind(row),
    layer: row.layer,
    description: detail.description,
    bucket: row.bucket,
    lifecycle: row.lifecycle,
    kycReview: row.kycReview,
    matchKeywords: row.shortCode,
    registrationNo: registrationValue(regFields, 'Registration no.'),
    incorporationDate: parseIncorporationDate(registrationValue(regFields, 'Incorporation date')),
    taxResidency: registrationValue(regFields, 'Tax residency'),
    governingLaw: registrationValue(regFields, 'Governing law'),
    registeredOffice: registrationValue(regFields, 'Registered office'),
    jurisdictions: detail.jurisdictions.length > 0 ? detail.jurisdictions : row.jurisdiction.split(',').map(item => item.trim()).filter(Boolean),
    parents: detail.parents.map((parent, index) => ({
      id: `parent-${index + 1}`,
      entityId: parent.id,
      ownershipPercent: parent.ownershipPercent == null ? '' : String(parent.ownershipPercent),
      isPrimary: parent.isPrimary ?? index === 0,
      notes: '',
    })),
    verticals: detail.verticals,
    directors: detail.directors === '—' ? '' : detail.directors,
    branches: '',
    kycDocuments: detail.kycDocuments.map((document, index) => ({
      id: `kyc-${index + 1}`,
      documentType: document.name,
      status: document.status,
      obtained: '',
      notes: '',
    })),
    blockers: buildBlockers(row),
    sourceReference: detail.sourceConfirmed,
    notes: detail.notes === '—' ? '' : detail.notes,
  };
}

export function createEmptyParentRow(): GroupStructureParentFormRow {
  return {
    id: `parent-${Date.now()}`,
    entityId: '',
    ownershipPercent: '',
    isPrimary: false,
    notes: '',
  };
}

export function createEmptyKycDocRow(): GroupStructureKycDocFormRow {
  return {
    id: `kyc-${Date.now()}`,
    documentType: '',
    status: 'TO OBTAIN',
    obtained: '',
    notes: '',
  };
}

export function createEmptyBlockerRow(): GroupStructureBlockerFormRow {
  return {
    id: `blocker-${Date.now()}`,
    title: '',
    priority: 'P2',
    status: 'OPEN',
    description: '',
    resolved: false,
  };
}
