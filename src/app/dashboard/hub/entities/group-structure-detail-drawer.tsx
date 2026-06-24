'use client';

import type { ReactNode } from 'react';
import { Box, Button, Grid, Stack, Typography, useTheme } from '@mui/material';
import {
  getEntityBucketTone,
  getEntityStatusTone,
  getKycStatusTone,
  getSemanticBadgeStyle,
  type SemanticTone,
} from '@/lib/theme/dashboard-module-theme';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import type { EntityBucket, GroupLifecycle, GroupLayer, GroupStructureRow, KycReviewStatus } from './group-structure-data';
import {
  buildGroupStructureDetail,
  type GroupStructureDetailField,
  type GroupStructureEntityDetail,
  type GroupStructureRelation,
} from './group-structure-detail-data';
import { drawerPanelSx } from '../drawer-styles';

const drawerSectionLabelSx = {
  variant: 'subtitle2' as const,
  color: 'primary.main',
  fontWeight: 700,
  fontSize: '16px',
  textTransform: 'capitalize',
  display: 'block',
  mb: 1,
};

function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box>
      <Typography {...drawerSectionLabelSx}>{title}</Typography>
      <Box sx={drawerPanelSx}>{children}</Box>
    </Box>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant='caption' color='text.secondary' display='block' sx={{ fontSize: '12px', mb: 0.25 }}>
        {label}
      </Typography>
      <Typography variant='body2' fontWeight={700} sx={{ color: 'text.primary', lineHeight: 1.4 }}>
        {value}
      </Typography>
    </Box>
  );
}

function DetailFieldValue({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant='caption' color='text.secondary' display='block' sx={{ fontSize: '12px', mb: 0.25 }}>
        {label}
      </Typography>
      <Box sx={{ mt: 0.25 }}>{children}</Box>
    </Box>
  );
}

function OutlineBadge({ label, color, bg, border }: { label: string; color: string; bg: string; border: string }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 20,
        px: 0.75,
        borderRadius: 1,
        border: '1px solid',
        borderColor: border,
        bgcolor: bg,
        color,
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: 0.4,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}

function ThemedOutlineBadge({ label, tone }: { label: string; tone: SemanticTone }) {
  const theme = useTheme();
  const style = getSemanticBadgeStyle(theme, tone);
  return <OutlineBadge label={label} {...style} />;
}

function StatusPill({ label }: { label: string }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 20,
        px: 0.75,
        borderRadius: 1,
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: 0.4,
        color: 'text.secondary',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        flexShrink: 0,
      }}
    >
      {label}
    </Box>
  );
}

function BucketBadge({ bucket }: { bucket: EntityBucket }) {
  return <ThemedOutlineBadge label={bucket} tone={getEntityBucketTone(bucket)} />;
}

function LifecycleBadge({ lifecycle }: { lifecycle: GroupLifecycle }) {
  const labels: Record<GroupLifecycle, string> = {
    ACTIVE: 'ACTIVE',
    NOTINCORPORATED: 'NOT INC.',
    WINDDOWN: 'WIND-DOWN',
  };
  return <ThemedOutlineBadge label={labels[lifecycle]} tone={getEntityStatusTone(lifecycle)} />;
}

function KycBadge({ status }: { status: KycReviewStatus }) {
  if (status === '-') return null;
  return <ThemedOutlineBadge label={status} tone={getKycStatusTone(status)} />;
}

function LayerBadge({ layer }: { layer: GroupLayer }) {
  if (layer === '-') {
    return (
      <Typography variant='body2' fontWeight={700} color='text.primary'>
        —
      </Typography>
    );
  }
  return <ThemedOutlineBadge label={layer} tone='neutral' />;
}

function RelationRow({ relation, onSelect }: { relation: GroupStructureRelation; onSelect?: (rowId: string) => void }) {
  return (
    <Box
      sx={{
        py: 1.25,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 'none', pb: 0 },
      }}
    >
      <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={1.5}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            component={onSelect ? 'button' : 'span'}
            variant='body2'
            fontWeight={700}
            color='primary.main'
            noWrap
            title={relation.canonicalName}
            onClick={onSelect ? () => onSelect(relation.id) : undefined}
            sx={{
              display: 'block',
              textAlign: 'left',
              lineHeight: 1.4,
              background: 'none',
              border: 0,
              p: 0,
              cursor: onSelect ? 'pointer' : 'default',
              '&:hover': onSelect ? { textDecoration: 'underline' } : undefined,
            }}
          >
            {relation.canonicalName}
          </Typography>
          <Typography variant='caption' color='text.secondary' noWrap title={relation.shortCode}>
            {relation.shortCode}
          </Typography>
        </Box>
        <Stack direction='row' spacing={0.75} alignItems='center' flexShrink={0}>
          {relation.isPrimary ? <ThemedOutlineBadge label='PRIMARY' tone='success' /> : null}
          <Typography variant='body2' fontWeight={700} color='text.secondary'>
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
        py: 1.25,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 'none', pb: 0 },
      }}
    >
      <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={1.5}>
        <Typography variant='body2' fontWeight={700} sx={{ lineHeight: 1.4, minWidth: 0 }}>
          {name}
        </Typography>
        <StatusPill label={status} />
      </Stack>
    </Box>
  );
}

function DrawerBody({ detail, onSelectEntity }: { detail: GroupStructureEntityDetail; onSelectEntity?: (rowId: string) => void }) {
  const { row } = detail;

  return (
    <Stack spacing={2}>
      <DrawerSection title='Identity'>
        <Stack spacing={2}>
          <DetailField label='Canonical name' value={row.canonicalName} />
          <DetailField label='Short code' value={row.shortCode} />
          <DetailField label='Kind' value={detail.kind} />
          <DetailFieldValue label='Layer'>
            <LayerBadge layer={row.layer} />
          </DetailFieldValue>
          <DetailField label='Description' value={detail.description} />
        </Stack>
      </DrawerSection>

      <DrawerSection title='Classification'>
        <Stack spacing={2}>
          <DetailFieldValue label='Bucket'>
            <BucketBadge bucket={row.bucket} />
          </DetailFieldValue>
          <DetailFieldValue label='Lifecycle'>
            <LifecycleBadge lifecycle={row.lifecycle} />
          </DetailFieldValue>
          <DetailFieldValue label='KYC review'>
            {row.kycReview === '-' ? (
              <Typography variant='body2' fontWeight={700} color='text.primary'>
                —
              </Typography>
            ) : (
              <KycBadge status={row.kycReview} />
            )}
          </DetailFieldValue>
          <DetailField label='Source' value={detail.sourceConfirmed} />
        </Stack>
      </DrawerSection>

      <DrawerSection title='Registration'>
        <Grid container spacing={2}>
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
            detail.jurisdictions.map(jurisdiction => <ThemedOutlineBadge key={jurisdiction} label={jurisdiction} tone='info' />)
          ) : (
            <Typography variant='body2' fontWeight={700} color='text.primary'>
              —
            </Typography>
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
              <ThemedOutlineBadge key={vertical} label={vertical} tone='info' />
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
      title='Entities'
      subTitle={detail?.row.canonicalName ?? ''}
      drawerWidth={1000}
      contentPadding={0}
      actionButton={
        <Button onClick={onClose} variant='text' sx={{ color: 'inherit' }}>
          Cancel
        </Button>
      }
      content={
        detail ? (
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 84px)' }}>
            <Stack spacing={3} sx={{ px: 3, py: 2.5 }}>
              <DrawerBody detail={detail} onSelectEntity={handleSelectEntity} />
            </Stack>
          </Scrollbar>
        ) : null
      }
    />
  );
}
