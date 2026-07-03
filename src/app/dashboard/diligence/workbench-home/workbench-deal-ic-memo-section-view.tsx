'use client';

import { useMemo, type ReactNode } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Link,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faPlus, faSparkles } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import {
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import {
  getIcMemoSectionDetail,
  type IcMemoCitationRef,
  type IcMemoDraftBlock,
  type IcMemoSectionRow,
} from './workbench-deal-ic-memo-data';
import { getIcMemoStatusPillSx } from './workbench-deal-ic-memo-theme';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const actionButtonSx = {
  borderRadius: '6px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.button,
  fontWeight: 600,
  lineHeight: 1.25,
  minHeight: 36,
  px: 1.75,
  py: 0.75,
  textTransform: 'none',
} as const;

const contentGridSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(260px, 320px)' },
  width: '100%',
  minWidth: 0,
} as const;

function CitationChip({ label }: { label: string }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Box
      component='span'
      sx={{
        bgcolor: alpha(colors.primary, 0.08),
        border: '1px solid',
        borderColor: alpha(colors.primary, 0.25),
        borderRadius: '4px',
        color: colors.primary,
        display: 'inline',
        fontFamily: 'monospace',
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
        fontWeight: 700,
        mx: 0.25,
        px: 0.5,
        py: 0.1,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}

function DraftBody({ blocks }: { blocks: IcMemoDraftBlock[] }) {
  return (
    <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.65 }}>
      {blocks.map((block, index) =>
        block.type === 'text' ? (
          <Box component='span' key={`text-${index}`}>
            {block.value}
          </Box>
        ) : (
          <CitationChip key={`cite-${block.refId}-${index}`} label={block.refId} />
        )
      )}
    </Typography>
  );
}

function EvidenceTag({ citation }: { citation: IcMemoCitationRef }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '6px',
        minWidth: 0,
        px: 1,
        py: 0.75,
      }}
    >
      <Typography
        sx={{
          ...captionSx,
          color: 'text.secondary',
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        {citation.kind === 'FINDING' ? 'FINDING' : citation.kind}
      </Typography>
      <Typography
        sx={{
          color: colors.primary,
          fontFamily: 'monospace',
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 700,
          mt: 0.25,
        }}
      >
        {citation.label}
      </Typography>
    </Box>
  );
}

function SidebarRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1} sx={{ py: 0.35 }}>
      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0 }}>{label}</Typography>
      <Box sx={{ minWidth: 0, textAlign: 'right' }}>{value}</Box>
    </Stack>
  );
}

export function WorkbenchDealIcMemoSectionView({
  section,
  totalSections,
  onBack,
}: {
  section: IcMemoSectionRow;
  totalSections: number;
  onBack: () => void;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const sectionDetail = useMemo(() => getIcMemoSectionDetail(section, totalSections), [section, totalSections]);

  return (
    <Stack sx={{ flex: 1, minHeight: 0, overflow: 'auto' }} spacing={1.5}>
      <Stack spacing={1.25} sx={{ flexShrink: 0 }}>
        <Stack alignItems='center' direction='row' spacing={0.75}>
          <IconButton
            onClick={onBack}
            size='small'
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '6px',
              color: 'text.secondary',
              height: 28,
              width: 28,
            }}
          >
            <FontAwesomeIcon icon={faChevronLeft as IconProp} style={{ fontSize: 11 }} />
          </IconButton>
          <Link
            component='button'
            onClick={onBack}
            sx={{
              ...captionSx,
              alignItems: 'center',
              bgcolor: 'transparent',
              border: 'none',
              color: 'text.secondary',
              cursor: 'pointer',
              display: 'inline-flex',
              lineHeight: 1,
              p: 0,
              textDecoration: 'none',
            }}
            underline='hover'
          >
            IC Memo
          </Link>
        </Stack>

        <Stack alignItems={{ xs: 'flex-start', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
          <SeverityPill
            sx={{
              ...getIcMemoStatusPillSx(section.status, colors, theme),
              borderStyle: 'solid',
              borderWidth: 1,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
              fontWeight: 700,
              letterSpacing: '0.04em',
              px: 0.75,
              py: 0.25,
            }}
          >
            {section.status}
          </SeverityPill>
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            Section {section.index} of {totalSections}
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            Owner{' '}
            <Box component='span' sx={{ color: 'text.primary', fontWeight: 700 }}>
              {section.owner}
            </Box>
          </Typography>
        </Stack>

        <Typography
          sx={{
            color: 'primary.main',
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          {section.section}
        </Typography>

        <Stack direction='row' flexWrap='wrap' gap={0.75} useFlexGap>
          <Button
            startIcon={<FontAwesomeIcon icon={faSparkles as IconProp} style={{ fontSize: 12 }} />}
            sx={{
              ...actionButtonSx,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
            }}
            variant='contained'
          >
            Compose with agent
          </Button>
          <Button
            sx={{
              ...actionButtonSx,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'primary.main',
              color: 'primary.main',
              '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.dark', color: 'primary.dark', boxShadow: 'none' },
            }}
            variant='outlined'
          >
            Mark in review
          </Button>
          <Button
            sx={{
              ...actionButtonSx,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'primary.main',
              color: 'primary.main',
              '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.dark', color: 'primary.dark', boxShadow: 'none' },
            }}
            variant='outlined'
          >
            Approve
          </Button>
        </Stack>
      </Stack>

      <Box sx={contentGridSx}>
        <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1.25 }}>
              {sectionDetail.draftTitle}
            </Typography>
            <DraftBody blocks={sectionDetail.draftBlocks} />
            <Typography sx={{ ...captionSx, color: 'primary.main', display: 'block', lineHeight: 1.5, mt: 2 }}>
              {sectionDetail.draftFooter}
            </Typography>
          </CardContent>
        </Card>

        <Stack spacing={1.25} sx={{ minWidth: 0 }}>
          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>
                Section
              </Typography>
              <Stack spacing={0.25}>
                <SidebarRow
                  label='Section'
                  value={
                    <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700 }}>
                      {sectionDetail.sectionCode}
                    </Typography>
                  }
                />
                <SidebarRow
                  label='Status'
                  value={
                    <SeverityPill
                      sx={{
                        ...getIcMemoStatusPillSx(section.status, colors, theme),
                        borderStyle: 'solid',
                        borderWidth: 1,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        px: 0.6,
                        py: 0.15,
                      }}
                    >
                      {section.status}
                    </SeverityPill>
                  }
                />
                <SidebarRow
                  label='Owner'
                  value={
                    <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700 }}>{section.owner}</Typography>
                  }
                />
                <SidebarRow
                  label='Updated'
                  value={
                    <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600 }}>{section.updated}</Typography>
                  }
                />
                <SidebarRow
                  label='Words'
                  value={
                    <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700 }}>
                      {sectionDetail.displayWords}
                    </Typography>
                  }
                />
                <SidebarRow
                  label='Citations'
                  value={
                    <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700 }}>
                      {section.citations ?? '—'}
                    </Typography>
                  }
                />
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>
                Evidence cited
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gap: 0.75,
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                }}
              >
                {sectionDetail.evidenceCited.map(citation => (
                  <EvidenceTag citation={citation} key={citation.id} />
                ))}
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>
                Suggested facts to cite
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gap: 0.75,
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                }}
              >
                {sectionDetail.suggestedCitations.map(citation => (
                  <Button
                    key={citation.id}
                    startIcon={<FontAwesomeIcon icon={faPlus as IconProp} style={{ fontSize: 10 }} />}
                    sx={{
                      ...actionButtonSx,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      color: 'primary.main',
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                      fontWeight: 700,
                      justifyContent: 'flex-start',
                      minHeight: 32,
                      px: 1,
                      py: 0.5,
                      '&:hover': { bgcolor: alpha(colors.primary, 0.04), borderColor: 'primary.main', boxShadow: 'none' },
                    }}
                    variant='outlined'
                  >
                    CITE {citation.label}
                  </Button>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Stack>
  );
}
