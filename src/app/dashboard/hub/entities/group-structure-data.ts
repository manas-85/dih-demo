export type EntityBucket = 'SPVS' | 'OPCOS' | 'GROUP' | 'WINDDOWN';
export type GroupLifecycle = 'ACTIVE' | 'NOTINCORPORATED' | 'WINDDOWN';
export type GroupLayer = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | '-';
export type KycReviewStatus = 'PENDING LEGAL' | 'BLOCKED' | '-';

export interface GroupStructureRow {
  id: string;
  hierarchy: string[];
  canonicalName: string;
  shortCode: string;
  layer: GroupLayer;
  bucket: EntityBucket;
  jurisdiction: string;
  ownerPercent: number | null;
  lifecycle: GroupLifecycle;
  kycReview: KycReviewStatus;
  blockers: number;
  isExternal?: boolean;
}

type GroupStructureSeed = Omit<GroupStructureRow, 'id' | 'hierarchy'> & { path: string[] };

const seeds: GroupStructureSeed[] = [
  { path: ['ikigai'], canonicalName: 'Ikigai Holdings Ltd', shortCode: 'Ikigai', layer: 'L1', bucket: 'GROUP', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings'], canonicalName: 'TASC Infrastructure Holdings Limited', shortCode: 'TASC Holdings', layer: 'L2', bucket: 'GROUP', jurisdiction: 'KY', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe'], canonicalName: 'Digital Infrastructure Holdings Europe Ltd', shortCode: 'DIH Europe', layer: 'L4', bucket: 'GROUP', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 1 },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe', 'tasc-poland'], canonicalName: 'TASC Infrastructure Assets Poland Sp. z o.o.', shortCode: 'TASC Poland', layer: 'L5', bucket: 'OPCOS', jurisdiction: 'PL', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe', 'tasc-spain'], canonicalName: 'TASC Infrastructure Property Spain SL', shortCode: 'TASC Spain', layer: 'L5', bucket: 'OPCOS', jurisdiction: 'ES', ownerPercent: 60, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe', 'telecom-italy'], canonicalName: 'Telecom Assets Italy Srl', shortCode: 'Telecom Italy', layer: 'L5', bucket: 'GROUP', jurisdiction: 'IT', ownerPercent: 75, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure'], canonicalName: 'Digital Infrastructure Holdings', shortCode: 'DIH', layer: 'L2', bucket: 'GROUP', jurisdiction: 'GB', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 2 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'adgm-feeder'], canonicalName: 'ADGM Feeder Fund', shortCode: 'ADGM Feeder', layer: 'L4', bucket: 'SPVS', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'tth'], canonicalName: 'Towers Holding Limited', shortCode: 'TTH', layer: 'L4', bucket: 'OPCOS', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'telecom-europe'], canonicalName: 'Telecom Assets Europe sarl', shortCode: 'TAE', layer: 'L4', bucket: 'OPCOS', jurisdiction: 'LU', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'tipco'], canonicalName: 'Infrastructure Property Company Limited', shortCode: 'TIPCO', layer: 'L4', bucket: 'SPVS', jurisdiction: 'JE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'tipe'], canonicalName: 'Infrastructure Property Europe Limited', shortCode: 'TIPE', layer: 'L4', bucket: 'SPVS', jurisdiction: 'GB', ownerPercent: 100, lifecycle: 'WINDDOWN', kycReview: 'BLOCKED', blockers: 2 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'tipe', 'tipe-spain'], canonicalName: 'TASC Infrastructure Property Spain SL', shortCode: 'TASC Spain', layer: 'L5', bucket: 'WINDDOWN', jurisdiction: 'ES', ownerPercent: 0.36, lifecycle: 'WINDDOWN', kycReview: 'BLOCKED', blockers: 1 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'infra-italy'], canonicalName: 'Infrastructure Property Italy LLP', shortCode: 'Infra Italy', layer: 'L4', bucket: 'WINDDOWN', jurisdiction: 'IT', ownerPercent: null, lifecycle: 'WINDDOWN', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'mesec'], canonicalName: 'Mesec RooftopCo SPV', shortCode: 'Mesec', layer: 'L2', bucket: 'SPVS', jurisdiction: 'RS', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'mesec', 'tt-ksa'], canonicalName: 'TT KSA Dubai', shortCode: 'TT KSA', layer: 'L3', bucket: 'OPCOS', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'heirloom'], canonicalName: 'Heirloom SPV', shortCode: 'Heirloom', layer: 'L2', bucket: 'SPVS', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'hayatcom'], canonicalName: 'HayatCom', shortCode: 'HayatCom', layer: 'L2', bucket: 'OPCOS', jurisdiction: 'GB', ownerPercent: null, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0, isExternal: true },
  { path: ['ikigai', 'terra'], canonicalName: 'Terra Unison', shortCode: 'Terra', layer: 'L2', bucket: 'GROUP', jurisdiction: 'IT', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'gulf-capital'], canonicalName: 'Gulf Capital', shortCode: 'Gulf Capital', layer: 'L2', bucket: 'GROUP', jurisdiction: 'KY', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0, isExternal: true },
  { path: ['ikigai', 'bnp'], canonicalName: 'BNP Custody', shortCode: 'BNP', layer: 'L2', bucket: 'OPCOS', jurisdiction: 'FR', ownerPercent: null, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0, isExternal: true },
  { path: ['ikigai', 'redis'], canonicalName: 'Redis', shortCode: 'Redis', layer: 'L2', bucket: 'OPCOS', jurisdiction: 'US', ownerPercent: null, lifecycle: 'NOTINCORPORATED', kycReview: '-', blockers: 0, isExternal: true },
  { path: ['ikigai', 'dih-signal'], canonicalName: 'DIH Signal', shortCode: 'DIH Signal', layer: 'L2', bucket: 'GROUP', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'lakers'], canonicalName: 'Lakers Tower SPV', shortCode: 'Lakers', layer: 'L2', bucket: 'SPVS', jurisdiction: 'GR', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'winddown-legacy'], canonicalName: 'Wind Down Legacy SPV', shortCode: 'Legacy WD', layer: 'L2', bucket: 'WINDDOWN', jurisdiction: 'AE', ownerPercent: null, lifecycle: 'WINDDOWN', kycReview: 'BLOCKED', blockers: 1 },
  { path: ['ikigai', 'inorsa'], canonicalName: 'Inorsa Inc.', shortCode: 'Inorsa', layer: '-', bucket: 'OPCOS', jurisdiction: 'Delaware', ownerPercent: null, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0, isExternal: true },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe', 'dih-serbia'], canonicalName: 'DIH Serbia d.o.o.', shortCode: 'DIH Serbia', layer: 'L5', bucket: 'OPCOS', jurisdiction: 'RS', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe', 'dih-netherlands'], canonicalName: 'DIH Netherlands BV', shortCode: 'DIH NL', layer: 'L5', bucket: 'OPCOS', jurisdiction: 'NL', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'infra-group'], canonicalName: 'Infra', shortCode: 'Infra group', layer: 'L3', bucket: 'GROUP', jurisdiction: 'JO', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'stl-deck'], canonicalName: 'STL Deck', shortCode: 'STL Deck', layer: 'L3', bucket: 'OPCOS', jurisdiction: 'AE, SA', ownerPercent: null, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'wpa'], canonicalName: 'WPA', shortCode: 'WPA', layer: 'L3', bucket: 'SPVS', jurisdiction: 'Jersey', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'tpl-im'], canonicalName: 'TPL IM', shortCode: 'TPL IM', layer: 'L3', bucket: 'OPCOS', jurisdiction: 'England & Wales', ownerPercent: null, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'process-agent'], canonicalName: 'Process Agent Co', shortCode: 'Process Agent', layer: 'L3', bucket: 'OPCOS', jurisdiction: 'GB', ownerPercent: null, lifecycle: 'NOTINCORPORATED', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'dataverse'], canonicalName: 'Dataverse CEO', shortCode: 'Dataverse', layer: 'L3', bucket: 'GROUP', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'telecomparser'], canonicalName: 'Telecomparser', shortCode: 'Telecomparser', layer: 'L3', bucket: 'OPCOS', jurisdiction: 'PL', ownerPercent: null, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'dih-tax'], canonicalName: 'DIH Tax Return SPV', shortCode: 'DIH Tax', layer: 'L3', bucket: 'SPVS', jurisdiction: 'AE', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'tipe', 'tipe-ew'], canonicalName: 'TASC Infrastructure Property Europe Limited', shortCode: 'TIPE', layer: 'L5', bucket: 'WINDDOWN', jurisdiction: 'England & Wales', ownerPercent: 100, lifecycle: 'WINDDOWN', kycReview: 'BLOCKED', blockers: 1 },
  { path: ['ikigai', 'tasc-holdings', 'dih-infrastructure', 'tipe', 'tipe-co'], canonicalName: 'TASC Infrastructure Property Company Limited', shortCode: 'TIPCO', layer: 'L5', bucket: 'SPVS', jurisdiction: 'Jersey', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe', 'dih-us'], canonicalName: 'DIH US Holdings LLC', shortCode: 'DIH US', layer: 'L5', bucket: 'GROUP', jurisdiction: 'US', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: 'PENDING LEGAL', blockers: 0 },
  { path: ['ikigai', 'tasc-holdings', 'dih-europe', 'dih-gb'], canonicalName: 'DIH UK Opco Ltd', shortCode: 'DIH UK', layer: 'L5', bucket: 'OPCOS', jurisdiction: 'GB', ownerPercent: 100, lifecycle: 'ACTIVE', kycReview: '-', blockers: 0 },
];

export const GROUP_STRUCTURE_ROWS: GroupStructureRow[] = seeds.map(seed => ({
  id: seed.path.join('/'),
  hierarchy: seed.path,
  canonicalName: seed.canonicalName,
  shortCode: seed.shortCode,
  layer: seed.layer,
  bucket: seed.bucket,
  jurisdiction: seed.jurisdiction,
  ownerPercent: seed.ownerPercent,
  lifecycle: seed.lifecycle,
  kycReview: seed.kycReview,
  blockers: seed.blockers,
  isExternal: seed.isExternal,
}));

export const GROUP_STRUCTURE_TOTAL_ENTITIES = 57;

export const getTreeDataPath = (row: GroupStructureRow) => row.hierarchy;
