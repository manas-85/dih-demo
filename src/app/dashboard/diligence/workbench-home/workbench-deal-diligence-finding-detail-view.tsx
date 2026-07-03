'use client';

import { useCallback, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Link,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import {
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type {
  FindingActivityItem,
  FindingDetail,
  FindingEvidenceRef,
  FindingStatus,
} from './workbench-deal-diligence-findings-data';
import { getFindingSeverityPillSx, getFindingStatusPillSx } from './workbench-deal-diligence-findings-theme';

const ACTOR_NAME = 'Yusuf';
const REJECT_REASON = 'not material';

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

function formatActivityDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Stack direction='row' justifyContent='space-between' spacing={1} sx={{ py: 0.45 }}>
      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, fontWeight: 600 }}>{label}</Typography>
      <Box sx={{ minWidth: 0, textAlign: 'right' }}>{value}</Box>
    </Stack>
  );
}

function EvidenceChip({ evidence }: { evidence: FindingEvidenceRef }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '6px',
        color: colors.primary,
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
        fontWeight: 700,
        px: 0.9,
        py: 0.45,
      }}
    >
      {evidence.type} {evidence.label}
    </Box>
  );
}

function ActivityTimeline({ items }: { items: FindingActivityItem[] }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Stack spacing={0}>
      {items.map((item, index) => (
        <Stack key={`${item.date}-${item.label}-${index}`} direction='row' spacing={1.25} sx={{ minHeight: 52 }}>
          <Stack alignItems='center' sx={{ flexShrink: 0, width: 12 }}>
            <Box
              sx={{
                bgcolor: colors.primary,
                borderRadius: '50%',
                flexShrink: 0,
                height: 8,
                mt: 0.35,
                width: 8,
              }}
            />
            {index < items.length - 1 ? (
              <Box
                sx={{
                  bgcolor: alpha(colors.primary, 0.2),
                  flex: 1,
                  minHeight: 28,
                  mt: 0.35,
                  width: 2,
                }}
              />
            ) : null}
          </Stack>
          <Box sx={{ minWidth: 0, pb: index < items.length - 1 ? 1.25 : 0 }}>
            <Typography
              sx={{
                ...captionSx,
                color: 'text.secondary',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {item.date}
            </Typography>
            <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600, lineHeight: 1.45, mt: 0.15 }}>
              {item.label}
            </Typography>
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}

export function WorkbenchDealDiligenceFindingDetailView({
  finding,
  onBack,
}: {
  finding: FindingDetail;
  onBack: () => void;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  const [status, setStatus] = useState<FindingStatus>(finding.status);
  const [recommendation, setRecommendation] = useState(finding.recommendation);
  const [activity, setActivity] = useState<FindingActivityItem[]>([...finding.activity].reverse());
  const [isEditingRecommendation, setIsEditingRecommendation] = useState(false);
  const [recommendationDraft, setRecommendationDraft] = useState(finding.recommendation);

  const prependActivity = useCallback((label: string) => {
    setActivity(current => [{ date: formatActivityDate(new Date()), label }, ...current]);
  }, []);

  const handleAccept = useCallback(() => {
    setStatus('ACCEPTED');
    prependActivity(`Accepted by ${ACTOR_NAME}`);
  }, [prependActivity]);

  const handleReject = useCallback(() => {
    prependActivity(`Rejected by ${ACTOR_NAME} — ${REJECT_REASON}`);
  }, [prependActivity]);

  const handleStartEdit = useCallback(() => {
    setRecommendationDraft(recommendation);
    setIsEditingRecommendation(true);
  }, [recommendation]);

  const handleSaveRecommendation = useCallback(() => {
    const trimmed = recommendationDraft.trim();
    if (!trimmed) {
      return;
    }

    setRecommendation(trimmed);
    setIsEditingRecommendation(false);
  }, [recommendationDraft]);

  const handleCancelEdit = useCallback(() => {
    setRecommendationDraft(recommendation);
    setIsEditingRecommendation(false);
  }, [recommendation]);

  return (
    <Stack spacing={1.5}>
      <Stack spacing={1.25}>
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
              bgcolor: 'transparent',
              border: 'none',
              color: 'text.secondary',
              cursor: 'pointer',
              p: 0,
              textDecoration: 'none',
            }}
            underline='hover'
          >
            Findings register
          </Link>
        </Stack>

        <Stack alignItems='center' direction='row' flexWrap='wrap' gap={0.75} useFlexGap>
          <SeverityPill
            sx={{
              ...getFindingSeverityPillSx(finding.severity, colors, theme),
              borderStyle: 'solid',
              borderWidth: 1,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
              fontWeight: 700,
              letterSpacing: '0.04em',
              px: 0.6,
              py: 0.15,
            }}
          >
            • {finding.severity}
          </SeverityPill>
          <SeverityPill
            sx={{
              ...getFindingStatusPillSx(status, colors, theme),
              borderStyle: 'solid',
              borderWidth: 1,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
              fontWeight: 700,
              letterSpacing: '0.04em',
              px: 0.6,
              py: 0.15,
            }}
          >
            • {status}
          </SeverityPill>
          <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 600, letterSpacing: '0.04em' }}>
            {finding.workstream} · {finding.priorityLevel}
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
          {finding.finding}
        </Typography>

        <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{finding.summary}</Typography>

        <Stack alignItems={{ xs: 'stretch', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
          <Stack direction='row' flexWrap='wrap' gap={0.75} useFlexGap>
            <Button
              onClick={handleAccept}
              sx={{
                ...actionButtonSx,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
              }}
              variant='contained'
            >
              Accept finding
            </Button>
            <Button
              onClick={handleStartEdit}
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
              Edit
            </Button>
            <Button
              onClick={handleReject}
              sx={{
                ...actionButtonSx,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main', color: 'primary.main', boxShadow: 'none' },
              }}
              variant='outlined'
            >
              Reject
            </Button>
          </Stack>
        </Stack>
      </Stack>

      <Box sx={contentGridSx}>
        <Stack spacing={1.25}>
          <Card sx={dashboardElevatedCardSx}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>Description</Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.65 }}>{finding.description}</Typography>
            </CardContent>
          </Card>

          <Card sx={dashboardElevatedCardSx}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>Impact & rationale</Typography>
              <Typography
                sx={{
                  color: colors.accent,
                  fontFamily: DIH_FONT_FAMILY,
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.stat,
                  fontWeight: 700,
                  lineHeight: 1.1,
                }}
              >
                {finding.impactMetric}
              </Typography>
              <Typography
                sx={{
                  ...captionSx,
                  color: 'text.secondary',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  mt: 0.5,
                  textTransform: 'uppercase',
                }}
              >
                {finding.impactCategory}
              </Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.65, mt: 1 }}>{finding.summary}</Typography>
            </CardContent>
          </Card>

          <Card sx={dashboardElevatedCardSx}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>
                Recommendation & mitigation
                {isEditingRecommendation ? (
                  <Box component='span' sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {' '}
                    · editing
                  </Box>
                ) : null}
              </Typography>

              {isEditingRecommendation ? (
                <Stack spacing={1.25}>
                  <TextField
                    fullWidth
                    minRows={4}
                    multiline
                    onChange={event => setRecommendationDraft(event.target.value)}
                    sx={{
                      '& .MuiInputBase-input': {
                        ...captionSx,
                        color: 'text.primary',
                        lineHeight: 1.65,
                      },
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        fontFamily: DIH_FONT_FAMILY,
                      },
                    }}
                    value={recommendationDraft}
                  />
                  <Stack direction='row' flexWrap='wrap' gap={0.75} useFlexGap>
                    <Button
                      onClick={handleSaveRecommendation}
                      sx={{
                        ...actionButtonSx,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
                      }}
                      variant='contained'
                    >
                      Save
                    </Button>
                    <Button
                      onClick={handleCancelEdit}
                      sx={{
                        ...actionButtonSx,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        color: 'text.secondary',
                        '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main', color: 'primary.main', boxShadow: 'none' },
                      }}
                      variant='outlined'
                    >
                      Cancel
                    </Button>
                  </Stack>
                </Stack>
              ) : (
                <>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.65 }}>{recommendation}</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 1 }}>
                    Proposed deal protection:{' '}
                    <Box component='span' sx={{ color: 'text.primary', fontWeight: 700 }}>
                      {finding.dealProtection}
                    </Box>
                  </Typography>
                </>
              )}
            </CardContent>
          </Card>

          <Card sx={dashboardElevatedCardSx}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>Evidence</Typography>
              <Stack direction='row' flexWrap='wrap' gap={0.75} useFlexGap>
                {finding.evidenceRefs.map(ref => (
                  <EvidenceChip evidence={ref} key={`${ref.type}-${ref.label}`} />
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        <Stack spacing={1.25}>
          <Card sx={dashboardElevatedCardSx}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>Details</Typography>
              <DetailRow
                label='Finding'
                value={
                  <Typography sx={{ ...captionSx, color: 'text.primary', fontFamily: 'monospace', fontWeight: 700 }}>
                    {finding.findingId}
                  </Typography>
                }
              />
              <DetailRow
                label='Workstream'
                value={
                  <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600 }}>
                    {finding.workstream} · {finding.priorityLevel}
                  </Typography>
                }
              />
              <DetailRow
                label='Severity'
                value={
                  <SeverityPill
                    sx={{
                      ...getFindingSeverityPillSx(finding.severity, colors, theme),
                      borderStyle: 'solid',
                      borderWidth: 1,
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                      fontWeight: 700,
                      px: 0.6,
                      py: 0.15,
                    }}
                  >
                    {finding.severity}
                  </SeverityPill>
                }
              />
              <DetailRow
                label='Status'
                value={
                  <SeverityPill
                    sx={{
                      ...getFindingStatusPillSx(status, colors, theme),
                      borderStyle: 'solid',
                      borderWidth: 1,
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                      fontWeight: 700,
                      px: 0.6,
                      py: 0.15,
                    }}
                  >
                    {status}
                  </SeverityPill>
                }
              />
              <DetailRow label='Owner' value={<Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600 }}>{finding.owner}</Typography>} />
              <DetailRow
                label='Raised by'
                value={<Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600 }}>{finding.raisedBy}</Typography>}
              />
              <DetailRow
                label='Raised'
                value={<Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600 }}>{finding.raised}</Typography>}
              />
              <DetailRow
                label='Target resolution'
                value={<Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600 }}>{finding.targetResolution}</Typography>}
              />
              <DetailRow
                label='IC reference'
                value={<Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600 }}>{finding.icReference}</Typography>}
              />
            </CardContent>
          </Card>

          <Card sx={dashboardElevatedCardSx}>
            <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>Activity</Typography>
              <ActivityTimeline items={activity} />
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Stack>
  );
}
