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
import { RuleType, type CreateTicketTypeRuleRequest, type TicketTypeRule, type UpdateTicketTypeRuleRequest } from '@/types/ticket-type-rules';

interface TicketLinkagesProps {
  ticketTypeId: string;
}

interface LinkageOption {
  id: string;
  linkType: string;
  title: string;
  description: string;
  icon: () => ReactNode;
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
      marginBottom: '8px',
    },
  },
} as const;

export const TicketLinkages = ({ ticketTypeId: _ticketTypeId }: TicketLinkagesProps) => {
  const { showSnackbar } = useUI();
  const ticketTypeId = _ticketTypeId;
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [configuredLinkagesCount, setConfiguredLinkagesCount] = useState(0);
  const savedRulesByOptionRef = useRef<Record<string, TicketTypeRule | null>>({});
  const initialEnabledMapRef = useRef<Record<string, boolean> | null>(null);
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(() =>
    linkageOptions.reduce<Record<string, boolean>>((acc, item) => {
      acc[item.id] = false;
      return acc;
    }, {})
  );

  const hasChanges = useMemo(() => {
    if (!initialEnabledMapRef.current) return false;
    return linkageOptions.some(option => enabledMap[option.id] !== initialEnabledMapRef.current?.[option.id]);
  }, [enabledMap]);

  const getDefaultEnabledMap = useCallback(
    () =>
      linkageOptions.reduce<Record<string, boolean>>((acc, item) => {
        acc[item.id] = false;
        return acc;
      }, {}),
    []
  );

  const parseLinkTypeMetadata = (metadata: string | null): { linkType?: string } | null => {
    if (!metadata) return null;
    try {
      return JSON.parse(metadata);
    } catch {
      return null;
    }
  };

  const normalizeRulesResponse = (response: unknown): TicketTypeRule[] => {
    if (Array.isArray(response)) {
      return response.map(entry => (entry as { rule?: TicketTypeRule })?.rule ?? (entry as TicketTypeRule));
    }
    if (response && typeof response === 'object') {
      const obj = response as Record<string, unknown>;
      if (Array.isArray(obj.rules)) return obj.rules as TicketTypeRule[];
      if (Array.isArray(obj.data)) return obj.data as TicketTypeRule[];
    }
    return [];
  };

  const buildBaseState = useCallback(() => getDefaultEnabledMap(), [getDefaultEnabledMap]);

  const getOptionByLinkType = useCallback(
    (linkType: string) => linkageOptions.find(option => option.linkType === linkType),
    []
  );

  const fetchLinkingRule = useCallback(async () => {
    if (!ticketTypeId) return;
    setIsLoading(true);
    try {
      const response = await accessControlApi.getRules(ticketTypeId, {
        isActive: true,
        ruleType: RuleType.Linking.toString(),
      });
      const rules = normalizeRulesResponse(response);
      const linkingRules = rules.filter(rule => {
        const metadata = parseLinkTypeMetadata(rule.metadata);
        return rule.targetEntityType === 'link_type' && Boolean(metadata?.linkType);
      });
      setConfiguredLinkagesCount(linkingRules.length);

      const nextState = buildBaseState();
      const nextSavedMap: Record<string, TicketTypeRule | null> = linkageOptions.reduce<Record<string, TicketTypeRule | null>>((acc, option) => {
        acc[option.id] = null;
        return acc;
      }, {});

      for (const rule of linkingRules) {
        const metadata = parseLinkTypeMetadata(rule.metadata);
        const linkType = metadata?.linkType;
        if (!linkType) continue;

        const option = getOptionByLinkType(linkType);
        if (!option) continue;

        nextSavedMap[option.id] = rule;
        nextState[option.id] = rule.action === 'allow';
      }

      savedRulesByOptionRef.current = nextSavedMap;
      initialEnabledMapRef.current = nextState;
      setEnabledMap(nextState);
    } catch (error) {
      console.error('❌ Error fetching linking rule:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to fetch linkages');
      const fallback = buildBaseState();
      setConfiguredLinkagesCount(0);
      initialEnabledMapRef.current = fallback;
      setEnabledMap(fallback);
    } finally {
      setIsLoading(false);
    }
  }, [buildBaseState, getOptionByLinkType, showSnackbar, ticketTypeId]);

  useEffect(() => {
    fetchLinkingRule();
  }, [fetchLinkingRule]);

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
          await accessControlApi.updateRule(ticketTypeId, savedRule.id, updatePayload);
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
          await accessControlApi.createRule(ticketTypeId, createPayload);
        }
      }

      await fetchLinkingRule();
      showSnackbar('success', 'Linkage rules saved');
    } catch (error) {
      console.error('❌ Error saving linkage rule:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to save linkage rule');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Scrollbar sx={{ height: 'calc(100vh - 170px)', mt: 0, overflowX: 'hidden' }} autoHide={true}>
        <Grid container spacing={2} rowSpacing={2} mt={2}>
          <Grid
            xl={8}
            lg={8}
            md={12}
            sx={{
              margin: '0 auto',
              padding: '0 !important',
            }}
          >
            <Card>
              <CardHeader
                sx={cardHeaderSx}
                title='Linkages'
                subheader={`Control how this ticket type connects to other entities across the platform. ${configuredLinkagesCount} linkage rule(s) configured.`}
                titleTypographyProps={{
                  color: 'text.primary',
                  fontWeight: '600',
                  fontSize: '1.25rem',
                  variant: 'h6',
                }}
                subheaderTypographyProps={{
                  color: 'text.secondary',
                  variant: 'h6',
                }}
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
          <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
            <Button variant='text' color='inherit' onClick={handleCancel} disabled={isSaving || isLoading}>
              Cancel
            </Button>
            <Button variant='contained' color='primary' type='button' onClick={handleSave} disabled={!hasChanges || isSaving || isLoading}>
              Save
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};
