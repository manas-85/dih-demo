import type { GroupStructureRow } from './group-structure-data';
import { GROUP_STRUCTURE_ROWS } from './group-structure-data';

export interface GroupStructureDetailField {
  label: string;
  value: string;
  fullWidth?: boolean;
}

export interface GroupStructureRelation {
  id: string;
  canonicalName: string;
  shortCode: string;
  ownershipPercent: number | null;
  isPrimary?: boolean;
}

export interface GroupStructureKycDocument {
  id: number;
  name: string;
  status: string;
}

export interface GroupStructureEntityDetail {
  row: GroupStructureRow;
  kind: string;
  description: string;
  sourceConfirmed: string;
  registrationFields: GroupStructureDetailField[];
  jurisdictions: string[];
  parents: GroupStructureRelation[];
  children: GroupStructureRelation[];
  verticals: string[];
  kycDocuments: GroupStructureKycDocument[];
  directors: string;
  notes: string;
  registeredOfficeSubtitle?: string;
}

const DEFAULT_KYC_DOCUMENTS: Omit<GroupStructureKycDocument, 'id'>[] = [
  { name: 'Articles of Association', status: 'TO OBTAIN' },
  { name: 'Certificate of Incorporation', status: 'TO OBTAIN' },
  { name: 'Commercial Licence', status: 'TO OBTAIN' },
  { name: 'DIFC Incumbency Certificate', status: 'TO OBTAIN' },
  { name: 'UBO Pack', status: 'TO OBTAIN' },
];

const DIH_VERTICALS = [
  'TOWERS',
  'FIBER',
  'POWER',
  'RECYCLING',
  'DATA CENTRES',
  'SOFTWARE',
  'SUBSEA',
  'ENERGY TRANSITION',
  'ASSET MANAGEMENT',
];

function bucketKind(bucket: GroupStructureRow['bucket']): string {
  switch (bucket) {
    case 'GROUP':
      return 'Group holding company';
    case 'SPVS':
      return 'SPV';
    case 'OPCOS':
      return 'Operating company';
    case 'WINDDOWN':
      return 'Wind-down entity';
    default:
      return 'Entity';
  }
}

function formatOwnership(value: number | null): string {
  if (value == null) return '—';
  return value % 1 === 0 ? `${value}%` : `${value}%`;
}

function getDirectChildren(row: GroupStructureRow, rows: GroupStructureRow[]): GroupStructureRelation[] {
  return rows
    .filter(candidate => candidate.hierarchy.length === row.hierarchy.length + 1 && candidate.hierarchy.slice(0, -1).join('/') === row.id)
    .map(child => ({
      id: child.id,
      canonicalName: child.canonicalName,
      shortCode: child.shortCode,
      ownershipPercent: child.ownerPercent,
    }));
}

function getParents(row: GroupStructureRow, rows: GroupStructureRow[]): GroupStructureRelation[] {
  if (row.hierarchy.length <= 1) return [];

  const parentId = row.hierarchy.slice(0, -1).join('/');
  const parent = rows.find(candidate => candidate.id === parentId);
  if (!parent) return [];

  return [
    {
      id: parent.id,
      canonicalName: parent.canonicalName,
      shortCode: parent.shortCode,
      ownershipPercent: row.ownerPercent,
      isPrimary: true,
    },
  ];
}

function defaultDescription(row: GroupStructureRow): string {
  if (row.isExternal) {
    return `${row.canonicalName} is tracked as an external counterparty in the group structure chart.`;
  }

  return `${row.canonicalName} (${row.shortCode}) — ${bucketKind(row.bucket).toLowerCase()} in the Ikigai group structure, layer ${row.layer}.`;
}

function defaultRegistrationFields(row: GroupStructureRow): GroupStructureDetailField[] {
  return [
    { label: 'Registration no.', value: '—' },
    { label: 'Incorporation date', value: '—' },
    { label: 'Tax residency', value: row.jurisdiction },
    { label: 'Governing law', value: '—' },
    { label: 'Registered office', value: '—', fullWidth: true },
  ];
}

function buildDihDetail(row: GroupStructureRow, rows: GroupStructureRow[]): GroupStructureEntityDetail {
  const parents = getParents(row, rows);
  const treeChildren = getDirectChildren(row, rows);

  const children: GroupStructureRelation[] =
    treeChildren.length > 0
      ? treeChildren
      : [
          { id: 'dih-europe', canonicalName: 'Digital Infrastructure Holdings Europe Ltd', shortCode: 'DIH Europe', ownershipPercent: 100 },
          { id: 'dih-asia', canonicalName: 'Digital Infrastructure Holdings Asia Ltd', shortCode: 'DIH Asia', ownershipPercent: 100 },
          { id: 'dih-africa', canonicalName: 'Digital Infrastructure Holdings Africa Ltd', shortCode: 'DIH Africa', ownershipPercent: 100 },
          { id: 'dih-me', canonicalName: 'Digital Infrastructure Holdings Middle East Ltd', shortCode: 'DIH ME', ownershipPercent: 100 },
          { id: 'dih-americas', canonicalName: 'DIH Americas', shortCode: 'DIH Americas', ownershipPercent: 100 },
          { id: 'dia', canonicalName: 'Digital Infrastructure Assets LLP', shortCode: 'DIA', ownershipPercent: 25 },
        ];

  return {
    row,
    kind: 'Group holding company (L2)',
    description:
      'Global holding structure headquartering DIH subsidiaries across MENA and Europe. Owns regional infrastructure companies.',
    sourceConfirmed: 'PPT 23-May-2028 · Ikigai chart 19-May-2028',
    registrationFields: [
      { label: 'Registration no.', value: '1557904' },
      { label: 'Incorporation date', value: '11 Mar 2024' },
      { label: 'Tax residency', value: 'UAE' },
      { label: 'Governing law', value: 'DIFC' },
      { label: 'Registered office', value: 'DIFC Dubai UAE (suite IBC)', fullWidth: true },
    ],
    jurisdictions: ['AE'],
    parents,
    children,
    verticals: DIH_VERTICALS,
    kycDocuments: DEFAULT_KYC_DOCUMENTS.map((document, index) => ({ id: index + 1, ...document })),
    directors: 'To confirm via DIFC incumbency refresh',
    notes: 'Cert of Inc on file; AoA to obtain; Trade Licence to refresh; DIFC Incumbency refresh required',
    registeredOfficeSubtitle: 'DIFC Dubai UAE (suite IBC)',
  };
}

export function buildGroupStructureDetail(row: GroupStructureRow, rows: GroupStructureRow[] = GROUP_STRUCTURE_ROWS): GroupStructureEntityDetail {
  if (row.id === 'ikigai/tasc-holdings/dih-infrastructure' || row.canonicalName === 'Digital Infrastructure Holdings') {
    return buildDihDetail(row, rows);
  }

  const parents = getParents(row, rows);
  const children = getDirectChildren(row, rows);
  const jurisdictions = row.jurisdiction
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

  return {
    row,
    kind: `${bucketKind(row.bucket)}${row.layer !== '-' ? ` (${row.layer})` : ''}`,
    description: defaultDescription(row),
    sourceConfirmed: 'PPT 23-May-2028 · Ikigai chart 19-May-2028',
    registrationFields: defaultRegistrationFields(row),
    jurisdictions,
    parents,
    children,
    verticals: row.bucket === 'GROUP' ? ['ASSET MANAGEMENT'] : [],
    kycDocuments:
      row.kycReview === 'PENDING LEGAL'
        ? DEFAULT_KYC_DOCUMENTS.map((document, index) => ({ id: index + 1, ...document }))
        : [],
    directors: row.kycReview === 'PENDING LEGAL' ? 'To confirm via incumbency refresh' : '—',
    notes:
      row.blockers > 0
        ? `${row.blockers} blocker(s) flagged on this entity — review KYC and lifecycle status.`
        : row.lifecycle === 'WINDDOWN'
          ? 'Entity in wind-down — confirm remaining obligations and document pack.'
          : '—',
  };
}
