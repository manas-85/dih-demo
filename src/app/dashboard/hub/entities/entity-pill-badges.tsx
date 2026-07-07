'use client';

import { Typography, useTheme } from '@mui/material';
import { SeverityPill } from 'src/components/severity-pill';
import { convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import {
  getEntityBucketTone,
  getEntityStatusTone,
  getKycStatusTone,
  getSemanticBadgeStyle,
  getSemanticToneColor,
  type SemanticTone,
} from '@/lib/theme/dashboard-module-theme';
import { atlasContactsCaptionSx } from '../../atlas/contacts/atlas-contacts-theme';
import type { EntityBucket, GroupLifecycle, GroupLayer, KycReviewStatus } from './group-structure-data';

export type EntityStatus = 'ACTIVE' | 'NOTINCORPORATED' | 'WINDDOWN';

export const LIFECYCLE_LABELS: Record<GroupLifecycle, string> = {
  ACTIVE: 'ACTIVE',
  NOTINCORPORATED: 'NOT INC.',
  WINDDOWN: 'WIND-DOWN',
};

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

function useToneAccentColor(tone: SemanticTone): string {
  const theme = useTheme();
  return getSemanticToneColor(theme, tone);
}

function ToneAccentPill({ label, tone }: { label: string; tone: SemanticTone }) {
  const accentColor = useToneAccentColor(tone);
  return renderAccentPill(label, accentColor);
}

export function BucketPill({ bucket }: { bucket: EntityBucket }) {
  return <ToneAccentPill label={bucket} tone={getEntityBucketTone(bucket)} />;
}

export function EntityStatusPill({ status }: { status: EntityStatus }) {
  return <ToneAccentPill label={status} tone={getEntityStatusTone(status)} />;
}

export function LifecyclePill({ lifecycle }: { lifecycle: GroupLifecycle }) {
  return <ToneAccentPill label={LIFECYCLE_LABELS[lifecycle]} tone={getEntityStatusTone(lifecycle)} />;
}

export function KycPill({ status }: { status: KycReviewStatus }) {
  if (status === '-') {
    return (
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
        —
      </Typography>
    );
  }

  return <ToneAccentPill label={status} tone={getKycStatusTone(status)} />;
}

export function LayerPill({ layer }: { layer: GroupLayer }) {
  if (layer === '-') {
    return (
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
        —
      </Typography>
    );
  }

  return <ToneAccentPill label={layer} tone='neutral' />;
}

export function getEntityBadgeStyle(tone: SemanticTone) {
  const theme = useTheme();
  return getSemanticBadgeStyle(theme, tone);
}
