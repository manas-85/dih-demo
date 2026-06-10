'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxesStacked, faClipboardListCheck, faTruckArrowRight } from '@fortawesome/pro-light-svg-icons';
import Grid from '@mui/material/Unstable_Grid2';
import { Scrollbar } from '@/components/scrollbar';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { useUI } from '@/lib/hooks/use-ui';
import {
  RuleType,
  type CreateTicketTypeRuleRequest,
  type TicketTypeRule,
  type TicketTypeRuleWithVersions,
  type UpdateTicketTypeRuleRequest,
} from '@/types/ticket-type-rules';
import { ConfigFooterBar } from '../components/ConfigFooterBar';

/**
 * Module: Dashboard/TicketTypes/TicketFieldSetup/TicketLinkages
 * Manages which entity types (assets, move requests, tickets) a ticket type
 * can link to. Each linkage is backed by a Linking-type access control rule
 * persisted via the rules API. The UI renders toggle cards and syncs
 * allow/deny rule state on save.
 */

interface TicketLinkagesProps {
  ticketTypeId: string;
}

interface LinkageOption {
  id: string;
  linkType: string;
  title: string;
  description: string;
  icon: () => ReactNode;
  /** Whether this linkage can be toggled — only options with backend rule support are editable */
  supportsBackendRule: boolean;
}

const linkageOptions: LinkageOption[] = [
  {
    id: 'assets',
    linkType: 'assets',
    title: 'Assets',
    description: 'Link this ticket type to assets in your inventory for lifecycle tracking',
    icon: () => <FontAwesomeIcon icon={faBoxesStacked} style={{ fontSize: '20px' }} />,
    supportsBackendRule: false,
  },
  {
    id: 'asset-move-requests',
    linkType: 'asset_move_requests',
    title: 'Move Requests',
    description: 'Track asset movements and transfers initiated from this ticket type',
    icon: () => <FontAwesomeIcon icon={faTruckArrowRight} style={{ fontSize: '20px' }} />,
    supportsBackendRule: false,
  },
  {
    id: 'tickets',
    linkType: 'relates_to',
    title: 'Tickets',
    description: 'Associate other tickets with this ticket type for execution and follow-up',
    icon: () => <FontAwesomeIcon icon={faClipboardListCheck} style={{ fontSize: '20px' }} />,
    supportsBackendRule: true,
  },
];

const cardHeaderSx = {
  p: 3,
  '& .MuiCardHeader-content': {
    '& .MuiCardHeader-title': {
      mb: 1,
    },
  },
} as const;

const titleTypographyProps = {
  color: 'text.primary',
  fontWeight: '600',
  fontSize: '1.25rem',
  variant: 'h6',
} as const;

const subheaderTypographyProps = {
  color: 'text.secondary',
  variant: 'h6',
} as const;

const createDefaultEnabledMap = (): Record<string, boolean> =>
  linkageOptions.reduce<Record<string, boolean>>((acc, item) => {
    acc[item.id] = false;
    return acc;
  }, {});

const parseLinkTypeMetadata = (metadata: string | null): { linkType?: string } | null => {
  if (!metadata) return null;
  try {
    return JSON.parse(metadata) as { linkType?: string };
  } catch {
    return null;
  }
};

const isTicketTypeRule = (value: unknown): value is TicketTypeRule =>
  value !== null &&
  typeof value === 'object' &&
  'id' in value &&
  'action' in value &&
  'targetEntityType' in value &&
  'metadata' in value;

const isRuleWithVersions = (value: unknown): value is TicketTypeRuleWithVersions =>
  value !== null &&
  typeof value === 'object' &&
  'rule' in value &&
  isTicketTypeRule((value as { rule?: unknown }).rule);

/** The rules API may wrap entries in `{ rules: [] }`, `{ data: [] }`, or return a flat array */
const extractRuleEntries = (response: unknown): unknown[] => {
  if (Array.isArray(response)) return response;
  if (response === null || typeof response !== 'object') return [];

  const maybeRules = (response as { rules?: unknown }).rules;
  if (Array.isArray(maybeRules)) return maybeRules;

  const maybeData = (response as { data?: unknown }).data;
  if (Array.isArray(maybeData)) return maybeData;

  return [];
};

/** Unwraps versioned rule wrappers into plain TicketTypeRule[], handling both formats */
const normalizeRulesResponse = (response: unknown): TicketTypeRule[] => {
  const entries = extractRuleEntries(response);
  const normalized: TicketTypeRule[] = [];
  for (const entry of entries) {
    if (isRuleWithVersions(entry)) {
      normalized.push(entry.rule);
      continue;
    }
    if (isTicketTypeRule(entry)) {
      normalized.push(entry);
    }
  }
  return normalized;
};

const getOptionByLinkType = (linkType: string): LinkageOption | undefined =>
  linkageOptions.find(option => option.linkType === linkType);

const createInitialSavedMap = (): Record<string, TicketTypeRule | null> =>
  linkageOptions.reduce<Record<string, TicketTypeRule | null>>((acc, option) => {
    acc[option.id] = null;
    return acc;
  }, {});

/**
 * Toggle-card UI for configuring which entity types a ticket type can link to.
 * Fetches existing Linking rules on mount, tracks local toggle state, and
 * persists changes as allow/deny rules via `@/app/api/ticket-types/access-control`.
 */
export const TicketLinkages = ({ ticketTypeId }: TicketLinkagesProps) => {
  const { showSnackbar } = useUI();

  // ── State & Refs ──────────────────────────────────────────
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // Maps option ID → its persisted backend rule (used to decide update vs. create on save)
  const savedRulesByOptionRef = useRef<Record<string, TicketTypeRule | null>>({});
  // Snapshot of server state after last fetch — compared against enabledMap to derive hasChanges
  const initialEnabledMapRef = useRef<Record<string, boolean> | null>(null);
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(() => createDefaultEnabledMap());

  const hasChanges = useMemo(() => {
    if (!initialEnabledMapRef.current) return false;
    return linkageOptions.some(option => enabledMap[option.id] !== initialEnabledMapRef.current?.[option.id]);
  }, [enabledMap]);

  // ── Data Fetching ─────────────────────────────────────────
  const fetchLinkingRule = useCallback(async (signal?: AbortSignal) => {
    if (!ticketTypeId) return;
    if (signal?.aborted) return;
    setIsLoading(true);
    try {
      const response = await accessControlApi.getRules(ticketTypeId, {
        isActive: true,
        ruleType: RuleType.Linking.toString(),
      }, signal);
      if (signal?.aborted) return;

      const rules = normalizeRulesResponse(response);
      // Single-pass: filter to link_type rules and extract parsed linkType in one traversal
      const linkingRules = rules.flatMap(rule => {
        const metadata = parseLinkTypeMetadata(rule.metadata);
        if (rule.targetEntityType !== 'link_type' || !metadata?.linkType) {
          return [];
        }
        return [{ rule, linkType: metadata.linkType }];
      });

      const nextState = createDefaultEnabledMap();
      const nextSavedMap = createInitialSavedMap();
      for (const { rule, linkType } of linkingRules) {
        const option = getOptionByLinkType(linkType);
        if (!option) continue;

        nextSavedMap[option.id] = rule;
        // Backend represents enabled/disabled as allow/deny action strings
        nextState[option.id] = rule.action === 'allow';
      }

      savedRulesByOptionRef.current = nextSavedMap;
      initialEnabledMapRef.current = nextState;
      setEnabledMap(nextState);
    } catch (error) {
      if (signal?.aborted) return;
      console.error('Error fetching linking rule:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to fetch linkages');
      const fallback = createDefaultEnabledMap();
      initialEnabledMapRef.current = fallback;
      setEnabledMap(fallback);
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, [showSnackbar, ticketTypeId]);

  useEffect(() => {
    const controller = new AbortController();
    fetchLinkingRule(controller.signal);
    return () => {
      controller.abort();
    };
  }, [fetchLinkingRule]);

  // ── Event Handlers ────────────────────────────────────────
  const handleToggle = (id: string) => {
    const option = linkageOptions.find(item => item.id === id);
    if (!option?.supportsBackendRule) return;
    setEnabledMap(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCancel = () => {
    if (!initialEnabledMapRef.current) return;
    setEnabledMap(initialEnabledMapRef.current);
  };

  const handleSave = async () => {
    if (!ticketTypeId || !hasChanges) return;
    setIsSaving(true);
    try {
      const changedOptions = linkageOptions.filter(option => enabledMap[option.id] !== initialEnabledMapRef.current?.[option.id]);

      const savePromises: Promise<unknown>[] = [];
      for (const option of changedOptions) {
        if (!option.supportsBackendRule) continue;
        const shouldAllow = Boolean(enabledMap[option.id]);
        const action = shouldAllow ? 'allow' : 'deny';
        const savedRule = savedRulesByOptionRef.current[option.id];
        const priority = savedRule?.priority ?? 0;

        if (savedRule) {
          const updatePayload: UpdateTicketTypeRuleRequest = {
            ruleType: RuleType.Linking,
            scope: '{}',
            condition: null,
            action,
            targetEntityType: 'link_type',
            targetEntityId: null,
            metadata: JSON.stringify({ linkType: option.linkType }),
            priority,
            isActive: true,
          };
          savePromises.push(accessControlApi.updateRule(ticketTypeId, savedRule.id, updatePayload));
        } else {
          const createPayload: CreateTicketTypeRuleRequest = {
            ruleType: RuleType.Linking,
            scope: '{}',
            condition: null,
            action,
            targetEntityType: 'link_type',
            targetEntityId: null,
            metadata: JSON.stringify({ linkType: option.linkType }),
            priority,
          };
          savePromises.push(accessControlApi.createRule(ticketTypeId, createPayload));
        }
      }
      await Promise.all(savePromises);

      // Re-fetch without abort signal — this is user-initiated, should always complete
      await fetchLinkingRule();
      showSnackbar('success', 'Linkage rules saved');
    } catch (error) {
      console.error('Error saving linkage rule:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to save linkage rule');
    } finally {
      setIsSaving(false);
    }
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <>
      <Scrollbar sx={{ height: 'calc(100dvh - 180px)', mt: 0, overflowX: 'hidden' }} autoHide={true}>
        <Grid container rowSpacing={2} mt={2}>
          <Grid
            xl={8}
            lg={8}
            md={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardHeader
                sx={cardHeaderSx}
                title='Linkages'
                subheader='Control how this ticket type connects to other entities across the platform.'
                titleTypographyProps={titleTypographyProps}
                subheaderTypographyProps={subheaderTypographyProps}
              />
              <Divider />
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      md: 'repeat(2, minmax(0, 1fr))',
                      xl: 'repeat(3, minmax(0, 1fr))',
                    },
                    gap: 2,
                  }}
                >
                  {linkageOptions.map(option => {
                    const isEnabled = enabledMap[option.id];
                    const isSupported = option.supportsBackendRule;

                    return (
                      <Card
                        key={option.id}
                        variant='outlined'
                        onClick={() => handleToggle(option.id)}
                        sx={theme => ({
                          p: 2.5,
                          cursor: isSupported ? 'pointer' : 'not-allowed',
                          opacity: isSupported ? 1 : 0.6,
                          borderColor: isEnabled ? 'primary.main' : 'divider',
                          backgroundColor: isEnabled ? alpha(theme.palette.primary.main, 0.03) : 'background.paper',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            borderColor: isSupported ? (isEnabled ? 'primary.main' : 'grey.300') : 'divider',
                          },
                        })}
                      >
                        <Stack spacing={2}>
                          <Stack direction='row' justifyContent='space-between' alignItems='flex-start'>
                            <Box
                              sx={theme => ({
                                width: 40,
                                height: 40,
                                borderRadius: 1.5,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: isEnabled ? 'primary.main' : alpha(theme.palette.text.primary, 0.06),
                                color: isEnabled ? 'primary.contrastText' : 'text.secondary',
                              })}
                            >
                              {option.icon()}
                            </Box>
                            {/* stopPropagation prevents the card's onClick from double-toggling */}
                            <Switch size='small' checked={isEnabled} disabled={!isSupported} onClick={event => event.stopPropagation()} onChange={() => handleToggle(option.id)} />
                          </Stack>

                          <Box>
                            <Typography variant='subtitle1' sx={{ fontWeight: 600, fontSize: '1.15rem' }}>
                              {option.title}
                            </Typography>
                            <Typography variant='body2' sx={{ mt: 0.5, color: 'text.secondary' }}>
                              {option.description}
                            </Typography>
                          </Box>
                        </Stack>
                      </Card>
                    );
                  })}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Scrollbar>

      <Grid container spacing={0} mt={2}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <ConfigFooterBar>
            <Button variant='text' color='inherit' onClick={handleCancel} disabled={isSaving || isLoading}>
              Cancel
            </Button>
            <Button variant='contained' color='primary' type='button' onClick={handleSave} disabled={!hasChanges || isSaving || isLoading}>
              Save
            </Button>
          </ConfigFooterBar>
        </Grid>
      </Grid>
    </>
  );
};
