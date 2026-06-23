'use client';

import { Typography } from '@mui/material';
import { SeverityPill } from 'src/components/severity-pill';
import { convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import type { EntityBucket, GroupLifecycle, GroupLayer, KycReviewStatus } from './group-structure-data';

export type EntityStatus = 'ACTIVE' | 'NOTINCORPORATED' | 'WINDDOWN';

export const BUCKET_COLORS: Record<EntityBucket, string> = {
  SPVS: '#0F766E',
  OPCOS: '#334155',
  GROUP: '#0369A1',
  WINDDOWN: '#C2410C',
};

export const STATUS_COLORS: Record<EntityStatus, string> = {
  ACTIVE: '#16A34A',
  NOTINCORPORATED: '#64748B',
  WINDDOWN: '#C2410C',
};

export const LIFECYCLE_LABELS: Record<GroupLifecycle, string> = {
  ACTIVE: 'ACTIVE',
  NOTINCORPORATED: 'NOT INC.',
  WINDDOWN: 'WIND-DOWN',
};

export const KYC_COLORS: Record<Exclude<KycReviewStatus, '-'>, string> = {
  'PENDING LEGAL': '#0F766E',
  BLOCKED: '#C2410C',
};

export const LAYER_COLOR = '#475569';

export function renderAccentPill(label: string, accentColor: string) {
  return (
    <SeverityPill
      sx={theme => ({
        color: accentColor,
        backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(accentColor, 12),
        borderColor: accentColor,
        borderStyle: 'solid',
        borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
      })}
    >
      {label}
    </SeverityPill>
  );
}

export function BucketPill({ bucket }: { bucket: EntityBucket }) {
  return renderAccentPill(bucket, BUCKET_COLORS[bucket]);
}

export function EntityStatusPill({ status }: { status: EntityStatus }) {
  return renderAccentPill(status, STATUS_COLORS[status]);
}

export function LifecyclePill({ lifecycle }: { lifecycle: GroupLifecycle }) {
  return renderAccentPill(LIFECYCLE_LABELS[lifecycle], STATUS_COLORS[lifecycle]);
}

export function KycPill({ status }: { status: KycReviewStatus }) {
  if (status === '-') {
    return (
      <Typography variant='body2' color='text.secondary'>
        —
      </Typography>
    );
  }

  return renderAccentPill(status, KYC_COLORS[status]);
}

export function LayerPill({ layer }: { layer: GroupLayer }) {
  if (layer === '-') {
    return (
      <Typography variant='body2' color='text.secondary'>
        —
      </Typography>
    );
  }

  return renderAccentPill(layer, LAYER_COLOR);
}
