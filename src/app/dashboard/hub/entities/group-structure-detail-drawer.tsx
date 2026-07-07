'use client';

import type { ReactNode } from 'react';
import { Box, Button, Grid, Stack, Typography } from '@mui/material';
import { getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import { convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import {
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import {
  executiveDrawerActionButtonSx,
  executiveDrawerSectionLabelSx,
  executiveDrawerValueSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { atlasContactsCaptionSx } from '../../atlas/contacts/atlas-contacts-theme';
import type { GroupStructureRow } from './group-structure-data';
import {
  buildGroupStructureDetail,
  type GroupStructureEntityDetail,
  type GroupStructureRelation,
} from './group-structure-detail-data';
import { BucketPill, KycPill, LayerPill, LifecyclePill } from './entity-pill-badges';
import { drawerPanelSx } from '../drawer-styles';

const detailFieldLabelSx = {
  ...atlasContactsCaptionSx,
  color: 'text.secondary',
  display: 'block',
  fontWeight: 600,
  letterSpacing: '0.02em',
  mb: 0.35,
} as const;

function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={{ ...executiveDrawerSectionLabelSx, mb: 0.75 }}>{title}</Typography>
      <Box sx={drawerPanelSx}>{children}</Box>
    </Box>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography sx={detailFieldLabelSx}>{label}</Typography>
      <Typography sx={executiveDrawerValueSx}>{value}</Typography>
    </Box>
  );
}

function DetailFieldValue({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={detailFieldLabelSx}>{label}</Typography>
      <Box sx={{ mt: 0.15 }}>{children}</Box>
    </Box>
  );
}

function InfoBadge({ label }: { label: string }) {
  return (
    <SeverityPill
      sx={theme => ({
        color: 'text.secondary',
        backgroundColor: theme.palette.background.paper,
        borderColor: 'divider',
        borderStyle: 'solid',
        borderWidth: 1,
      })}
    >
      {label}
    </SeverityPill>
  );
}

function AccentBadge({ label, tone }: { label: string; tone: 'info' | 'success' | 'warning' | 'error' | 'neutral' }) {
  return (
    <SeverityPill
      sx={theme => {
        const color = getSemanticToneColor(theme, tone);
        return {
          color,
          backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(color, 12),
          borderColor: color,
          borderStyle: 'solid',
          borderWidth: 1,
        };
      }}
    >
      {label}
    </SeverityPill>
  );
}

function RelationRow({ relation, onSelect }: { relation: GroupStructureRelation; onSelect?: (rowId: string) => void }) {
  return (
    <Box
      sx={{
        py: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 'none', pb: 0 },
      }}
    >
      <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={1.5}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            component={onSelect ? 'button' : 'span'}
            sx={{
              ...atlasContactsCaptionSx,
              color: 'primary.main',
              display: 'block',
              fontWeight: 700,
              textAlign: 'left',
              lineHeight: 1.4,
              background: 'none',
              border: 0,
              p: 0,
              cursor: onSelect ? 'pointer' : 'default',
              '&:hover': onSelect ? { textDecoration: 'underline' } : undefined,
            }}
            noWrap
            title={relation.canonicalName}
            onClick={onSelect ? () => onSelect(relation.id) : undefined}
          >
            {relation.canonicalName}
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap title={relation.shortCode}>
            {relation.shortCode}
          </Typography>
        </Box>
        <Stack direction='row' spacing={0.75} alignItems='center' flexShrink={0}>
          {relation.isPrimary ? <AccentBadge label='PRIMARY' tone='success' /> : null}
          <Typography sx={{ ...atlasContactsCaptionSx, fontWeight: 700, color: 'text.secondary' }}>
            {relation.ownershipPercent == null ? '—' : `${relation.ownershipPercent}%`}
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
}

function KycDocumentRow({ name, status }: { name: string; status: string }) {
  return (
    <Box
      sx={{
        py: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 'none', pb: 0 },
      }}
    >
      <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={1.5}>
        <Typography sx={{ ...executiveDrawerValueSx, lineHeight: 1.4, minWidth: 0 }}>{name}</Typography>
        <InfoBadge label={status} />
      </Stack>
    </Box>
  );
}

function DrawerBody({ detail, onSelectEntity }: { detail: GroupStructureEntityDetail; onSelectEntity?: (rowId: string) => void }) {
  const { row } = detail;

  return (
    <Stack spacing={2}>
      <DrawerSection title='Identity'>
        <Stack spacing={1.75}>
          <DetailField label='Canonical name' value={row.canonicalName} />
          <DetailField label='Short code' value={row.shortCode} />
          <DetailField label='Kind' value={detail.kind} />
          <DetailFieldValue label='Layer'>
            <LayerPill layer={row.layer} />
          </DetailFieldValue>
          <DetailField label='Description' value={detail.description} />
        </Stack>
      </DrawerSection>

      <DrawerSection title='Classification'>
        <Stack spacing={1.75}>
          <DetailFieldValue label='Bucket'>
            <BucketPill bucket={row.bucket} />
          </DetailFieldValue>
          <DetailFieldValue label='Lifecycle'>
            <LifecyclePill lifecycle={row.lifecycle} />
          </DetailFieldValue>
          <DetailFieldValue label='KYC review'>
            {row.kycReview === '-' ? (
              <Typography sx={executiveDrawerValueSx}>—</Typography>
            ) : (
              <KycPill status={row.kycReview} />
            )}
          </DetailFieldValue>
          <DetailField label='Source' value={detail.sourceConfirmed} />
        </Stack>
      </DrawerSection>

      <DrawerSection title='Registration'>
        <Grid container spacing={1.75}>
          {detail.registrationFields.map(field => (
            <Grid item xs={12} sm={field.fullWidth ? 12 : 6} key={field.label}>
              <DetailField label={field.label} value={field.value} />
            </Grid>
          ))}
        </Grid>
      </DrawerSection>

      <DrawerSection title='Jurisdictions'>
        <Stack direction='row' flexWrap='wrap' useFlexGap spacing={0.75}>
          {detail.jurisdictions.length > 0 ? (
            detail.jurisdictions.map(jurisdiction => <AccentBadge key={jurisdiction} label={jurisdiction} tone='info' />)
          ) : (
            <Typography sx={executiveDrawerValueSx}>—</Typography>
          )}
        </Stack>
      </DrawerSection>

      {detail.parents.length > 0 ? (
        <DrawerSection title={`Ownership (parents · ${detail.parents.length})`}>
          {detail.parents.map(parent => (
            <RelationRow key={parent.id} relation={parent} onSelect={onSelectEntity} />
          ))}
        </DrawerSection>
      ) : null}

      {detail.children.length > 0 ? (
        <DrawerSection title={`Holds (children · ${detail.children.length})`}>
          {detail.children.map(child => (
            <RelationRow key={child.id} relation={child} onSelect={onSelectEntity} />
          ))}
        </DrawerSection>
      ) : null}

      {detail.verticals.length > 0 ? (
        <DrawerSection title='Verticals'>
          <Stack direction='row' flexWrap='wrap' useFlexGap spacing={0.75}>
            {detail.verticals.map(vertical => (
              <AccentBadge key={vertical} label={vertical} tone='info' />
            ))}
          </Stack>
        </DrawerSection>
      ) : null}

      {detail.kycDocuments.length > 0 ? (
        <DrawerSection title={`KYC documents (${detail.kycDocuments.length})`}>
          {detail.kycDocuments.map(document => (
            <KycDocumentRow key={document.id} name={document.name} status={document.status} />
          ))}
        </DrawerSection>
      ) : null}

      <DrawerSection title='Directors / managers'>
        <DetailField label='Status' value={detail.directors} />
      </DrawerSection>

      <DrawerSection title='Notes'>
        <DetailField label='Summary' value={detail.notes} />
      </DrawerSection>
    </Stack>
  );
}

interface GroupStructureDetailDrawerProps {
  row: GroupStructureRow | null;
  rows: GroupStructureRow[];
  onClose: () => void;
  onSelectRow: (row: GroupStructureRow) => void;
}

export function GroupStructureDetailDrawer({ row, rows, onClose, onSelectRow }: GroupStructureDetailDrawerProps) {
  const detail = row ? buildGroupStructureDetail(row, rows) : null;

  const handleSelectEntity = (rowId: string) => {
    const nextRow = rows.find(candidate => candidate.id === rowId);
    if (nextRow) onSelectRow(nextRow);
  };

  return (
    <CustomDrawer
      isOpen={Boolean(row && detail)}
      onClose={onClose}
      hideHeader
      compactTypography
      headerContent={
        <Stack spacing={0.15} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...dashboardSidebarSectionTitleSx,
              color: 'text.secondary',
              fontFamily: DIH_FONT_FAMILY,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Entities
          </Typography>
          <Typography
            sx={{
              color: 'text.primary',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
              fontStyle: 'italic',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
            noWrap
          >
            {detail?.row.canonicalName ?? ''}
          </Typography>
        </Stack>
      }
      drawerWidth={1000}
      contentPadding={0}
      actionButton={
        <Button onClick={onClose} size='small' sx={{ ...executiveDrawerActionButtonSx, color: 'text.primary', fontWeight: 700 }} variant='text'>
          Cancel
        </Button>
      }
      content={
        detail ? (
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Stack spacing={2.5} sx={{ px: 3, py: 2.5 }}>
              <DrawerBody detail={detail} onSelectEntity={handleSelectEntity} />
            </Stack>
          </Scrollbar>
        ) : null
      }
    />
  );
}
