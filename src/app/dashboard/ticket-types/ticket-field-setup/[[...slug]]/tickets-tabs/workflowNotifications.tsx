'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Switch from '@mui/material/Switch';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Divider from '@mui/material/Divider';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import SmartphoneRoundedIcon from '@mui/icons-material/SmartphoneRounded';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Skeleton from '@mui/material/Skeleton';
import { Scrollbar } from '@/components/scrollbar';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBellRing, faBellSlash, faUsers, faCloudArrowUp, faClockRotateLeft } from '@fortawesome/pro-regular-svg-icons';
import { faCheckCircle } from '@fortawesome/pro-light-svg-icons';
import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { useUI } from '@/lib/hooks/use-ui';
import { RuleType, CreateTicketTypeRuleRequest, TicketTypeRule, UpdateTicketTypeRuleRequest } from '@/types/ticket-type-rules';
import type { RbacRole } from '@/types/ticket-type-rules';
import type { TicketStatus } from '@/types/ticket-types';
import { useTheme } from '@mui/material/styles';
import { ConfigFooterBar } from '../components/ConfigFooterBar';

interface WorkflowNotificationsProps {
  ticketTypeId: string;
  onDirtyChange?: (dirty: boolean) => void;
}

interface ChannelState {
  email: boolean;
  inApp: boolean;
  push: boolean;
}

interface StatusNotificationState {
  statusId: string;
  statusName: string;
  channels: ChannelState;
  audienceRoleIds: string[];
  isAllRoles: boolean;
  priority: number;
  recurrenceEnabled: boolean;
  repeatInterval: number;
  recurrenceUnit: number; // 1=hours, 2=days, 3=weeks, 4=months
  maxOccurrences: number;
  customEmailBody: string | null;
}

// All roles option constant
const ALL_ROLES_VALUE = '__all_roles__';

const buildDefaultState = (statusId: string, statusName: string): StatusNotificationState => ({
  statusId,
  statusName,
  channels: { email: false, inApp: false, push: false },
  audienceRoleIds: [],
  isAllRoles: false,
  priority: 0,
  recurrenceEnabled: false,
  repeatInterval: 1,
  recurrenceUnit: 2, // days
  maxOccurrences: 1,
  customEmailBody: null,
});

// Parse notification rule scope JSON
const parseScope = (scope: string): { statusId: string } | null => {
  try {
    return JSON.parse(scope);
  } catch {
    return null;
  }
};

// Parse notification rule metadata JSON
interface ParsedMetadata {
  audienceType: string;
  audienceIds: string[];
  channels: string[];
  recurrenceEnabled?: boolean;
  repeatInterval?: number;
  recurrenceUnit?: number;
  maxOccurrences?: number;
  customEmailBody?: string | null;
}

const parseMetadata = (metadata: string | null): ParsedMetadata | null => {
  if (!metadata) return null;
  try {
    return JSON.parse(metadata);
  } catch {
    return null;
  }
};

// Get max repeat interval based on recurrence unit
const getMaxRepeatInterval = (unit: number): number => {
  switch (unit) {
    case 1:
      return 24; // hours: 1-24
    case 2:
      return 30; // days: 1-30
    case 3:
      return 30; // weeks: 1-30
    case 4:
      return 12; // months: 1-12
    default:
      return 30;
  }
};

// Normalize API response to TicketTypeRule[]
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

export const WorkflowNotifications = ({ ticketTypeId, onDirtyChange }: WorkflowNotificationsProps) => {
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Data state
  const [statuses, setStatuses] = useState<TicketStatus[]>([]);
  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [rules, setRules] = useState<TicketTypeRule[]>([]);
  const [isLoadingStatuses, setIsLoadingStatuses] = useState(true);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [isLoadingRules, setIsLoadingRules] = useState(true);

  // UI state
  const [expandedStatus, setExpandedStatus] = useState<string>('');
  const [statusConfig, setStatusConfig] = useState<Record<string, StatusNotificationState>>({});

  // Publishing state
  const [isPublishing, setIsPublishing] = useState(false);
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [publishedCount, setPublishedCount] = useState({ added: 0, updated: 0, deactivated: 0 });
  const [publishProgress, setPublishProgress] = useState({ current: 0, total: 0, currentStatusName: '' });

  // Email template dialog state
  const [emailTemplateDialogOpen, setEmailTemplateDialogOpen] = useState(false);
  const [emailTemplateStatusId, setEmailTemplateStatusId] = useState<string>('');
  const [emailTemplateValue, setEmailTemplateValue] = useState<string>('');

  // Abort controller for cleanup
  const componentAbortRef = useRef<AbortController>(new AbortController());

  // Cleanup on unmount
  useEffect(() => {
    const controller = componentAbortRef.current;
    return () => controller.abort();
  }, []);

  // Fetch statuses
  const fetchStatuses = useCallback(
    async (signal?: AbortSignal) => {
      if (!ticketTypeId) return;
      setIsLoadingStatuses(true);
      try {
        const response = await ticketStatusesApi.getTicketStatusesByType(ticketTypeId, signal);
        if (signal?.aborted) return;

        // Flatten statuses from all categories
        const allStatuses: TicketStatus[] = [];
        for (const category of response.categories) {
          allStatuses.push(...category.statuses);
        }
        setStatuses(allStatuses);

        // Set first status as expanded by default
        if (allStatuses.length > 0) {
          setExpandedStatus(prev => prev || allStatuses[0].id);
        }
      } catch (error) {
        if (signal?.aborted) return;
        console.error('Error fetching statuses:', error);
        showSnackbar('error', 'Failed to fetch statuses');
      } finally {
        if (!signal?.aborted) setIsLoadingStatuses(false);
      }
    },
    [ticketTypeId, showSnackbar]
  );

  // Fetch roles
  const fetchRoles = useCallback(
    async (signal?: AbortSignal) => {
      if (!ticketTypeId) return;
      setIsLoadingRoles(true);
      try {
        const data = await accessControlApi.getRbacRoles(ticketTypeId, signal);
        if (signal?.aborted) return;
        setRoles(data);
      } catch (error) {
        if (signal?.aborted) return;
        console.error('Error fetching roles:', error);
        showSnackbar('error', 'Failed to fetch roles');
      } finally {
        if (!signal?.aborted) setIsLoadingRoles(false);
      }
    },
    [ticketTypeId, showSnackbar]
  );

  // Fetch existing notification rules
  const fetchRules = useCallback(
    async (signal?: AbortSignal) => {
      if (!ticketTypeId) return;
      setIsLoadingRules(true);
      try {
        const response = await accessControlApi.getRules(
          ticketTypeId,
          {
            isActive: true,
            ruleType: RuleType.NotificationTrigger.toString(),
          },
          signal
        );
        if (signal?.aborted) return;

        const data = normalizeRulesResponse(response);
        setRules(data);
      } catch (error) {
        if (signal?.aborted) return;
        console.error('Error fetching notification rules:', error);
        showSnackbar('error', 'Failed to fetch notification rules');
      } finally {
        if (!signal?.aborted) setIsLoadingRules(false);
      }
    },
    [ticketTypeId, showSnackbar]
  );

  // Initial data fetch
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchStatuses(controller.signal), fetchRoles(controller.signal), fetchRules(controller.signal)]);
    return () => controller.abort();
  }, [fetchStatuses, fetchRoles, fetchRules]);

  // Initialize status config from rules and statuses
  useEffect(() => {
    if (statuses.length === 0) return;

    const config: Record<string, StatusNotificationState> = {};

    // Initialize all statuses with defaults
    for (const status of statuses) {
      config[status.id] = buildDefaultState(status.id, status.statusName);
    }

    // Overlay existing rules
    for (const rule of rules) {
      const scope = parseScope(rule.scope);
      if (!scope?.statusId) continue;

      const metadata = parseMetadata(rule.metadata);
      if (!metadata) continue;

      const statusId = scope.statusId;
      if (!config[statusId]) continue;

      // Parse channels
      const channels: ChannelState = { email: false, inApp: false, push: false };
      if (metadata.channels.includes('email')) channels.email = true;
      if (metadata.channels.includes('in_app')) channels.inApp = true;
      if (metadata.channels.includes('push')) channels.push = true;

      // Check if all roles are selected
      const isAllRoles = roles.length > 0 && metadata.audienceIds.length === roles.length;

      config[statusId] = {
        ...config[statusId],
        channels,
        audienceRoleIds: metadata.audienceIds,
        isAllRoles,
        priority: rule.priority,
        recurrenceEnabled: metadata.recurrenceEnabled ?? false,
        repeatInterval: metadata.repeatInterval ?? 1,
        recurrenceUnit: metadata.recurrenceUnit ?? 2,
        maxOccurrences: metadata.maxOccurrences ?? 1,
        customEmailBody: metadata.customEmailBody ?? null,
      };
    }

    setStatusConfig(config);
  }, [statuses, rules, roles]);

  // Create roles map for quick lookup
  const rolesMap = useMemo(() => new Map(roles.map(r => [r.id, r.name])), [roles]);

  // Create rules map by statusId for O(1) lookups (instead of O(n) find)
  const rulesByStatusId = useMemo(() => {
    const map = new Map<string, TicketTypeRule>();
    for (const rule of rules) {
      const scope = parseScope(rule.scope);
      if (scope?.statusId) {
        map.set(scope.statusId, rule);
      }
    }
    return map;
  }, [rules]);

  // Dirty state detection
  const hasUnsavedChanges = useMemo(() => {
    // Build current rules from status config and compare
    for (const [statusId, config] of Object.entries(statusConfig)) {
      const hasSelectedChannel = config.channels.email || config.channels.inApp || config.channels.push;
      const existingRule = rulesByStatusId.get(statusId); // O(1) lookup

      // Case 1: Existing rule but all channels OR all roles removed -> needs to deactivate
      if (existingRule && (!hasSelectedChannel || config.audienceRoleIds.length === 0)) {
        return true;
      }

      // Case 2: No channels selected and no existing rule -> skip
      if (!hasSelectedChannel) continue;

      if (!existingRule) {
        // New rule needed
        if (config.audienceRoleIds.length > 0) return true;
      } else {
        // Check if modified
        const metadata = parseMetadata(existingRule.metadata);
        if (!metadata) continue;

        const currentChannels: string[] = [];
        if (config.channels.email) currentChannels.push('email');
        if (config.channels.inApp) currentChannels.push('in_app');
        if (config.channels.push) currentChannels.push('push');

        const channelsChanged = JSON.stringify(currentChannels.sort()) !== JSON.stringify(metadata.channels.sort());
        const audienceChanged = JSON.stringify(config.audienceRoleIds.sort()) !== JSON.stringify(metadata.audienceIds.sort());
        const recurrenceChanged =
          config.recurrenceEnabled !== (metadata.recurrenceEnabled ?? false) ||
          config.repeatInterval !== (metadata.repeatInterval ?? 1) ||
          config.recurrenceUnit !== (metadata.recurrenceUnit ?? 2) ||
          config.maxOccurrences !== (metadata.maxOccurrences ?? 1);
        const emailTemplateChanged = (config.customEmailBody ?? null) !== (metadata.customEmailBody ?? null);

        if (channelsChanged || audienceChanged || recurrenceChanged || emailTemplateChanged) return true;
      }
    }

    return false;
  }, [statusConfig, rulesByStatusId]);

  // Notify parent of dirty state
  useEffect(() => {
    onDirtyChange?.(hasUnsavedChanges);
  }, [hasUnsavedChanges, onDirtyChange]);

  // Browser beforeunload guard
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Update status config
  const updateStatus = useCallback(
    (statusId: string, updates: Partial<StatusNotificationState>) => {
      setStatusConfig(prev => {
        const existing = prev[statusId] || buildDefaultState(statusId, statuses.find(s => s.id === statusId)?.statusName || '');
        return {
          ...prev,
          [statusId]: {
            ...existing,
            ...updates,
          },
        };
      });
    },
    [statuses]
  );

  // Toggle channel for a status
  const toggleStatusChannel = useCallback((statusId: string, channel: keyof ChannelState) => {
    setStatusConfig(prev => {
      const current = prev[statusId]?.channels || { email: false, inApp: false, push: false };
      return {
        ...prev,
        [statusId]: {
          ...prev[statusId],
          channels: {
            ...current,
            [channel]: !current[channel],
          },
        },
      };
    });
  }, []);

  // Handle audience selection change
  const handleAudienceChange = useCallback(
    (statusId: string, selectedValues: string[]) => {
      const isAllRoles = selectedValues.includes(ALL_ROLES_VALUE);
      setStatusConfig(prev => ({
        ...prev,
        [statusId]: {
          ...prev[statusId],
          audienceRoleIds: isAllRoles ? roles.map(r => r.id) : selectedValues,
          isAllRoles,
        },
      }));
    },
    [roles]
  );

  // Get display value for audience selector
  const getAudienceDisplayValue = useCallback((config: StatusNotificationState): string[] => {
    if (config.isAllRoles) {
      return [ALL_ROLES_VALUE];
    }
    return config.audienceRoleIds;
  }, []);

  // Handle save/publish
  const handlePublish = async () => {
    setIsPublishConfirmOpen(false);
    setIsPublishing(true);

    try {
      let addedCount = 0;
      let updatedCount = 0;

      // Build rules to save
      const rulesToSave: Array<{
        statusId: string;
        statusName: string;
        config: StatusNotificationState;
        existingRuleId?: string;
      }> = [];

      // Track rules to deactivate (existing rules with all channels removed)
      const rulesToDeactivate: Array<{
        statusId: string;
        statusName: string;
        ruleId: string;
      }> = [];

      for (const [statusId, config] of Object.entries(statusConfig)) {
        const hasSelectedChannel = config.channels.email || config.channels.inApp || config.channels.push;
        const existingRule = rulesByStatusId.get(statusId); // O(1) lookup

        // Check if rule needs to be deactivated (channels removed OR roles removed)
        if (existingRule && (!hasSelectedChannel || config.audienceRoleIds.length === 0)) {
          rulesToDeactivate.push({
            statusId,
            statusName: config.statusName,
            ruleId: existingRule.id,
          });
          continue;
        }

        if (!hasSelectedChannel || config.audienceRoleIds.length === 0) continue;

        // Only save if dirty (new rule or modified existing rule)
        let isDirty = false;
        if (!existingRule) {
          // New rule - always dirty
          isDirty = true;
        } else {
          // Check if modified from original
          const metadata = parseMetadata(existingRule.metadata);
          if (metadata) {
            const currentChannels: string[] = [];
            if (config.channels.email) currentChannels.push('email');
            if (config.channels.inApp) currentChannels.push('in_app');
            if (config.channels.push) currentChannels.push('push');

            const channelsChanged = JSON.stringify(currentChannels.sort()) !== JSON.stringify(metadata.channels.sort());
            const audienceChanged = JSON.stringify(config.audienceRoleIds.sort()) !== JSON.stringify(metadata.audienceIds.sort());
            const recurrenceChanged =
              config.recurrenceEnabled !== (metadata.recurrenceEnabled ?? false) ||
              config.repeatInterval !== (metadata.repeatInterval ?? 1) ||
              config.recurrenceUnit !== (metadata.recurrenceUnit ?? 2) ||
              config.maxOccurrences !== (metadata.maxOccurrences ?? 1);
            const emailTemplateChanged = (config.customEmailBody ?? null) !== (metadata.customEmailBody ?? null);

            isDirty = channelsChanged || audienceChanged || recurrenceChanged || emailTemplateChanged;
          }
        }

        if (!isDirty) continue;

        rulesToSave.push({
          statusId,
          statusName: config.statusName,
          config,
          existingRuleId: existingRule?.id,
        });
      }

      if (rulesToSave.length === 0 && rulesToDeactivate.length === 0) {
        showSnackbar('info', 'No notification rules to save');
        setIsPublishing(false);
        return;
      }

      const totalOperations = rulesToSave.length + rulesToDeactivate.length;
      setPublishProgress({ current: 0, total: totalOperations, currentStatusName: '' });

      const BATCH_SIZE = 5;
      let completed = 0;
      let deactivatedCount = 0;

      // First, deactivate rules with removed channels
      for (let batchStart = 0; batchStart < rulesToDeactivate.length; batchStart += BATCH_SIZE) {
        const batch = rulesToDeactivate.slice(batchStart, batchStart + BATCH_SIZE);

        for (const item of batch) {
          setPublishProgress({
            current: completed,
            total: totalOperations,
            currentStatusName: `Deactivating ${item.statusName}...`,
          });

          await accessControlApi.deleteRule(ticketTypeId, item.ruleId);
          deactivatedCount += 1;
          completed += 1;
        }
      }

      // Process save/update in batches of 5
      for (let batchStart = 0; batchStart < rulesToSave.length; batchStart += BATCH_SIZE) {
        const batch = rulesToSave.slice(batchStart, batchStart + BATCH_SIZE);
        const batchNames = batch.map(r => r.statusName);

        setPublishProgress({
          current: completed,
          total: rulesToSave.length,
          currentStatusName: `Processing ${batchNames.join(', ')}...`,
        });

        // Process each rule in batch sequentially (one by one as requested)
        for (const item of batch) {
          const { statusId, config, existingRuleId } = item;

          // Build channels array
          const channels: string[] = [];
          if (config.channels.email) channels.push('email');
          if (config.channels.inApp) channels.push('in_app');
          if (config.channels.push) channels.push('push');

          // Build rule payload
          const scope = JSON.stringify({ statusId });
          const metadata = JSON.stringify({
            audienceType: 'roles',
            audienceIds: config.audienceRoleIds,
            channels,
            // recurrenceUnit values: 1=hours, 2=days, 3=weeks, 4=months
            recurrenceEnabled: config.recurrenceEnabled,
            repeatInterval: config.repeatInterval,
            recurrenceUnit: config.recurrenceUnit,
            maxOccurrences: config.maxOccurrences,
            customEmailBody: config.customEmailBody,
          });

          if (existingRuleId) {
            // Update existing rule
            const updateRequest: UpdateTicketTypeRuleRequest = {
              ruleType: RuleType.NotificationTrigger,
              scope,
              condition: null,
              action: 'notify',
              targetEntityType: 'notification',
              targetEntityId: null,
              metadata,
              priority: config.priority,
              isActive: true,
            };
            await accessControlApi.updateRule(ticketTypeId, existingRuleId, updateRequest);
            updatedCount += 1;
          } else {
            // Create new rule
            const createRequest: CreateTicketTypeRuleRequest = {
              ruleType: RuleType.NotificationTrigger,
              scope,
              condition: null,
              action: 'notify',
              targetEntityType: 'notification',
              targetEntityId: null,
              metadata,
              priority: config.priority,
            };
            await accessControlApi.createRule(ticketTypeId, createRequest);
            addedCount += 1;
          }

          completed += 1;
          setPublishProgress({
            current: completed,
            total: rulesToSave.length,
            currentStatusName: item.statusName,
          });
        }
      }

      // Refresh rules after save
      await fetchRules();

      setPublishedCount({ added: addedCount, updated: updatedCount, deactivated: deactivatedCount });
      setIsSuccessDialogOpen(true);
      const totalChanged = addedCount + updatedCount + deactivatedCount;
      showSnackbar('success', `Saved ${totalChanged} notification rule(s)`);
    } catch (error) {
      console.error('Error publishing notification rules:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to publish notification rules');
    } finally {
      setIsPublishing(false);
    }
  };

  // Handle cancel
  const handleCancel = useCallback(() => {
    // Abort any in-flight request, then fetch fresh
    componentAbortRef.current.abort();
    componentAbortRef.current = new AbortController();
    fetchRules(componentAbortRef.current.signal);
  }, [fetchRules]);

  // Progress bar styling
  const progressBarSx = useMemo(
    () => ({
      height: 8,
      borderRadius: 4,
      backgroundColor: isDark ? 'grey.800' : 'grey.200',
      '& .MuiLinearProgress-bar': { borderRadius: 4 },
    }),
    [isDark]
  );

  // Loading state
  const isLoading = isLoadingStatuses || isLoadingRoles || isLoadingRules;

  return (
    <>
      <Card
        variant='outlined'
        sx={{
          borderColor: 'divider',
          borderRadius: 2.5,
          overflow: 'hidden',
          height: 'calc(100dvh - 240px)',
        }}
      >
        <CardHeader
          title='Notification Settings'
          subheader='Configure delivery channels and target audiences for each status.'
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
          sx={{
            padding: 3,
            '& .MuiCardHeader-action': {
              margin: 0,
              alignSelf: 'center',
            },
            '& .MuiCardHeader-content': {
              '& .MuiCardHeader-title': {
                marginBottom: '8px',
              },
            },
          }}
        />

        <Divider />

        <Scrollbar sx={{ height: 'calc(100dvh - 340px)', marginTop: '0 !important', overflowX: 'hidden' }} autoHide={true}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            {isLoading ? (
              <Stack spacing={1.5}>
                {[1, 2, 3, 4].map(i => (
                  <Skeleton key={i} animation='wave' variant='rounded' height={58} sx={{ borderRadius: '12px' }} />
                ))}
              </Stack>
            ) : statuses.length === 0 ? (
              <Stack alignItems='center' justifyContent='center' sx={{ py: 8 }}>
                <Typography color='text.secondary'>No statuses configured for this ticket type.</Typography>
              </Stack>
            ) : (
              <Stack spacing={1.5}>
                {statuses.map(status => {
                  const state = statusConfig[status.id] || buildDefaultState(status.id, status.statusName);
                  const audienceRoleIds = state.audienceRoleIds || [];
                  const audienceLabels = state.isAllRoles ? ['All roles'] : audienceRoleIds.map(id => rolesMap.get(id) || 'Unknown role');
                  const visibleAudienceLabels = audienceLabels.slice(0, 2);
                  const hiddenAudienceLabels = audienceLabels.slice(2);
                  const remainingAudienceCount = Math.max(audienceLabels.length - visibleAudienceLabels.length, 0);
                  const hasSelectedChannel = state.channels.email || state.channels.inApp || state.channels.push;

                  return (
                    <Accordion
                      key={status.id}
                      disableGutters
                      expanded={expandedStatus === status.id}
                      onChange={(_, expanded) => setExpandedStatus(expanded ? status.id : '')}
                      sx={{
                        borderRadius: '12px !important',
                        border: theme => `1px solid ${theme.palette.grey[300]}`,
                        opacity: !hasSelectedChannel ? 0.5 : 1,
                        filter: !hasSelectedChannel ? 'contrast(0.5)' : 'none',
                        transition: 'all 0.3s ease',
                        boxShadow: 'none',
                        '&:before': { display: 'none' },
                        '&:hover': {
                          border: theme => `1px solid ${theme.palette.primary.main}`,
                        },
                        '&.Mui-expanded': {
                          border: theme => `1px solid ${theme.palette.primary.main}`,
                          opacity: !hasSelectedChannel ? 1 : 1,
                          filter: !hasSelectedChannel ? 'none' : 'none',
                        },
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMoreRoundedIcon />}
                        sx={{
                          minHeight: 58,
                          px: 2,
                          flexDirection: 'row-reverse',
                          '& .MuiAccordionSummary-expandIconWrapper': {
                            mr: 1.25,
                          },
                          '& .MuiAccordionSummary-content': { my: 1, alignItems: 'center' },
                        }}
                      >
                        <Grid container spacing={1} alignItems='center' sx={{ width: '100%' }}>
                          <Grid xs={12} md={4}>
                            <Stack direction='row' spacing={1.5} alignItems='center' useFlexGap flexWrap='wrap'>
                              <Typography variant='subtitle2' sx={{ color: !hasSelectedChannel ? 'text.secondary' : 'text.primary' }}>
                                {status.statusName}
                              </Typography>
                              <Stack direction='row' spacing={1} alignItems='center' ml={3}>
                                {hasSelectedChannel && (
                                  <Stack direction='row' alignItems='center' color='text.secondary'>
                                    <Tooltip title='CHANNELS'>
                                      <FontAwesomeIcon icon={faBellRing} fontSize='16px' />
                                    </Tooltip>
                                  </Stack>
                                )}
                                {state.channels.email && <Chip variant='outlined' sx={{ lineHeight: 1 }} label='Email' size='small' color='primary' />}
                                {state.channels.inApp && <Chip variant='outlined' sx={{ lineHeight: 1 }} label='In-App' size='small' color='primary' />}
                                {state.channels.push && <Chip variant='outlined' sx={{ lineHeight: 1 }} label='Push' size='small' color='primary' />}
                                {!hasSelectedChannel && (
                                  <Stack direction='row' alignItems='center' color='text.secondary'>
                                    <Tooltip title='Off'>
                                      <FontAwesomeIcon icon={faBellSlash} fontSize='16px' />
                                    </Tooltip>
                                  </Stack>
                                )}
                              </Stack>
                            </Stack>
                          </Grid>
                          {hasSelectedChannel && audienceRoleIds.length > 0 && (
                            <Grid xs={12} md={4}>
                              <Stack direction='row' spacing={1.5} alignItems='center' useFlexGap flexWrap='wrap'>
                                <Stack direction='row' alignItems='center' color='text.secondary'>
                                  <Tooltip title='AUDIENCE'>
                                    <FontAwesomeIcon icon={faUsers} fontSize='16px' />
                                  </Tooltip>
                                </Stack>
                                <Stack direction='row' spacing={0.75} alignItems='center' useFlexGap flexWrap='wrap'>
                                  {visibleAudienceLabels.map(label => (
                                    <Chip key={`${status.id}-${label}`} variant='outlined' color='primary' sx={{ lineHeight: 1 }} size='small' label={label} />
                                  ))}
                                  {remainingAudienceCount > 0 && (
                                    <Tooltip title={hiddenAudienceLabels.join(', ')}>
                                      <Chip size='small' color='primary' label={`+${remainingAudienceCount}`} />
                                    </Tooltip>
                                  )}
                                </Stack>
                              </Stack>
                            </Grid>
                          )}
                          {hasSelectedChannel && (
                            <Grid xs={12} md={4}>
                              <Stack direction='row' spacing={1.5} alignItems='center' useFlexGap flexWrap='wrap'>
                                <Stack direction='row' alignItems='center' color='text.secondary'>
                                  <Tooltip title='RECURRENCE'>
                                    <FontAwesomeIcon icon={faClockRotateLeft} fontSize='16px' />
                                  </Tooltip>
                                </Stack>
                                <Typography variant='body2' color='text.primary'>
                                  {state.recurrenceEnabled
                                    ? `Every ${state.repeatInterval} ${state.recurrenceUnit === 1 ? 'hour' : state.recurrenceUnit === 2 ? 'day' : state.recurrenceUnit === 3 ? 'week' : 'month'}${state.repeatInterval > 1 ? 's' : ''}, ${state.maxOccurrences} time${state.maxOccurrences > 1 ? 's' : ''}`
                                    : 'Off'}
                                </Typography>
                              </Stack>
                            </Grid>
                          )}
                        </Grid>
                      </AccordionSummary>

                      <AccordionDetails sx={{ px: 2, py: 2 }}>
                        <Grid container spacing={8}>
                          <Grid xs={12} md={6}>
                            <Stack spacing={2.5}>
                              <Box>
                                <Typography variant='subtitle2' sx={{ mb: 1.25, fontWeight: 700 }}>
                                  CHANNELS
                                </Typography>
                                <ToggleButtonGroup
                                  aria-label='notification channels'
                                  value={[]}
                                  sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 1.5,
                                    '& .MuiToggleButtonGroup-grouped': {
                                      m: 0,
                                      borderRadius: '50% !important',
                                      height: '40px',
                                      width: '40px',
                                      border: theme => `1px solid ${theme.palette.text.secondary}`,
                                      '&:not(.Mui-selected)': {
                                        backgroundColor: theme => theme.palette.background.paper,
                                        color: theme => theme.palette.text.secondary,
                                      },
                                      '&.Mui-selected': {
                                        borderColor: theme => theme.palette.primary.main,
                                        backgroundColor: theme => theme.palette.background.paper,
                                        color: theme => theme.palette.primary.main,
                                        '&+.MuiToggleButtonGroup-grouped.Mui-selected': {
                                          borderLeft: '1px solid',
                                        },
                                        '&:hover': {
                                          borderColor: theme => theme.palette.primary.dark,
                                          color: theme => theme.palette.primary.dark,
                                        },
                                      },
                                      '&:hover': {
                                        borderColor: theme => theme.palette.primary.main,
                                        color: theme => theme.palette.primary.main,
                                      },
                                    },
                                  }}
                                >
                                  <Tooltip title='Email'>
                                    <ToggleButton
                                      value='email'
                                      selected={state.channels.email}
                                      onChange={() => toggleStatusChannel(status.id, 'email')}
                                      sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                                    >
                                      <MailOutlineRoundedIcon sx={{ fontSize: 18 }} />
                                    </ToggleButton>
                                  </Tooltip>
                                  <Tooltip title='In-App'>
                                    <ToggleButton
                                      value='in-app'
                                      selected={state.channels.inApp}
                                      onChange={() => toggleStatusChannel(status.id, 'inApp')}
                                      sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                                    >
                                      <NotificationsOutlinedIcon sx={{ fontSize: 19 }} />
                                    </ToggleButton>
                                  </Tooltip>
                                  <Tooltip title='Push'>
                                    <ToggleButton
                                      value='push'
                                      selected={state.channels.push}
                                      onChange={() => toggleStatusChannel(status.id, 'push')}
                                      sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                                    >
                                      <SmartphoneRoundedIcon sx={{ fontSize: 18 }} />
                                    </ToggleButton>
                                  </Tooltip>
                                </ToggleButtonGroup>
                              </Box>

                              <Box sx={{ mt: '32px !important' }}>
                                <Stack direction='column' alignItems='flex-start' justifyContent='space-between' sx={{ '& .MuiInputBase-input': { py: 1 } }}>
                                  <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                                    AUDIENCE
                                  </Typography>
                                  <TextField
                                    select
                                    disabled={!hasSelectedChannel || roles.length === 0}
                                    SelectProps={{
                                      multiple: true,
                                      renderValue: selected => {
                                        const selectedValues = selected as string[];
                                        if (selectedValues.length === 0) return 'Select roles';
                                        if (selectedValues.includes(ALL_ROLES_VALUE)) {
                                          return (
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                              <Chip
                                                size='small'
                                                label='All roles'
                                                sx={{ height: 22 }}
                                                onDelete={() => handleAudienceChange(status.id, [])}
                                                onMouseDown={event => {
                                                  event.stopPropagation();
                                                }}
                                              />
                                            </Box>
                                          );
                                        }
                                        return (
                                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {selectedValues.map(value => (
                                              <Chip
                                                key={value}
                                                size='small'
                                                label={rolesMap.get(value) ?? 'Unknown role'}
                                                sx={{ height: 22 }}
                                                onDelete={() =>
                                                  handleAudienceChange(
                                                    status.id,
                                                    selectedValues.filter(selectedValue => selectedValue !== value)
                                                  )
                                                }
                                                onMouseDown={event => {
                                                  event.stopPropagation();
                                                }}
                                              />
                                            ))}
                                          </Box>
                                        );
                                      },
                                    }}
                                    sx={{ width: '80%', mt: '10px !important' }}
                                    size='small'
                                    value={getAudienceDisplayValue(state)}
                                    onChange={event => {
                                      const value = event.target.value;
                                      handleAudienceChange(status.id, typeof value === 'string' ? value.split(',') : value);
                                    }}
                                  >
                                    <MenuItem value={ALL_ROLES_VALUE}>
                                      <Checkbox
                                        size='small'
                                        checked={state.isAllRoles}
                                        sx={{ mr: 1 }}
                                      />
                                      <strong>All roles</strong>
                                    </MenuItem>
                                    <Divider />
                                    {roles.map(role => (
                                      <MenuItem key={role.id} value={role.id}>
                                        <Checkbox
                                          size='small'
                                          checked={state.audienceRoleIds.includes(role.id)}
                                          sx={{ mr: 1 }}
                                        />
                                        {role.name}
                                      </MenuItem>
                                    ))}
                                  </TextField>
                                  {roles.length === 0 && !isLoadingRoles && (
                                    <Typography variant='caption' color='text.secondary' sx={{ mt: 1 }}>
                                      No roles configured. Add roles in Access Control tab first.
                                    </Typography>
                                  )}
                                </Stack>
                              </Box>
                            </Stack>
                          </Grid>

                          <Grid xs={12} md={6}>
                            <Stack spacing={2}>
                              {/* RECURRENCE */}
                              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mt: '-7px !important' }}>
                                <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                                  RECURRENCE
                                </Typography>
                                <Switch
                                  checked={state.recurrenceEnabled}
                                  disabled={!hasSelectedChannel}
                                  onChange={e => updateStatus(status.id, { recurrenceEnabled: e.target.checked })}
                                />
                              </Stack>
                              <Stack
                                direction='row'
                                alignItems='center'
                                spacing={1.5}
                                useFlexGap
                                flexWrap='wrap'
                                sx={{ '& .MuiInputBase-input': { py: 1 }, mt: '3px !important', opacity: state.recurrenceEnabled ? 1 : 0.5 }}
                              >
                                <Typography variant='body2' color='text.secondary'>
                                  Repeat Every
                                </Typography>
                                <TextField
                                  size='small'
                                  type='number'
                                  disabled={!state.recurrenceEnabled}
                                  value={state.repeatInterval}
                                  onChange={e => {
                                    const max = getMaxRepeatInterval(state.recurrenceUnit);
                                    const val = Math.min(max, Math.max(1, parseInt(e.target.value) || 1));
                                    updateStatus(status.id, { repeatInterval: val });
                                  }}
                                  inputProps={{ min: 1, max: getMaxRepeatInterval(state.recurrenceUnit) }}
                                  sx={{ width: 72 }}
                                />
                                <TextField
                                  select
                                  size='small'
                                  disabled={!state.recurrenceEnabled}
                                  value={state.recurrenceUnit}
                                  onChange={e => {
                                    const newUnit = parseInt(e.target.value);
                                    const max = getMaxRepeatInterval(newUnit);
                                    updateStatus(status.id, {
                                      recurrenceUnit: newUnit,
                                      repeatInterval: Math.min(state.repeatInterval, max),
                                    });
                                  }}
                                  sx={{ minWidth: 120 }}
                                >
                                  <MenuItem value={1}>Hour(s)</MenuItem>
                                  <MenuItem value={2}>Day(s)</MenuItem>
                                  <MenuItem value={3}>Week(s)</MenuItem>
                                  <MenuItem value={4}>Month(s)</MenuItem>
                                </TextField>
                                <Typography variant='body2' color='text.secondary'>
                                  Occurrences
                                </Typography>
                                <TextField
                                  size='small'
                                  type='number'
                                  disabled={!state.recurrenceEnabled}
                                  value={state.maxOccurrences}
                                  onChange={e => {
                                    const val = Math.min(10, Math.max(1, parseInt(e.target.value) || 1));
                                    updateStatus(status.id, { maxOccurrences: val });
                                  }}
                                  inputProps={{ min: 1, max: 10 }}
                                  sx={{ width: 72 }}
                                />
                              </Stack>

                              {/* CUSTOM EMAIL TEMPLATE */}
                              <Box sx={{ mt: '32px !important' }}>
                                <Stack direction='column' alignItems='flex-start' justifyContent='space-between' spacing={1.5}>
                                  <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                                    CUSTOM EMAIL TEMPLATE
                                  </Typography>
                                  <Stack direction='row' spacing={1} alignItems='center'>
                                    <Button
                                      variant='outlined'
                                      size='small'
                                      onClick={() => {
                                        setEmailTemplateStatusId(status.id);
                                        setEmailTemplateValue(state.customEmailBody || '');
                                        setEmailTemplateDialogOpen(true);
                                      }}
                                      sx={{ mt: '10px !important' }}
                                    >
                                      {state.customEmailBody ? 'Edit' : 'Configure'}
                                    </Button>
                                    {state.customEmailBody && (
                                      <Chip size='small' label='Custom' color='primary' variant='outlined' sx={{ mt: '10px !important' }} />
                                    )}
                                  </Stack>
                                </Stack>
                              </Box>
                            </Stack>
                          </Grid>
                        </Grid>
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Scrollbar>
      </Card>

      {/* Action Buttons */}
      <Grid container spacing={0} mt={'16px !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <ConfigFooterBar>
            <Button variant='text' color='inherit' onClick={handleCancel} disabled={isPublishing}>
              Cancel
            </Button>
            <Button
              variant='contained'
              color='primary'
              onClick={() => setIsPublishConfirmOpen(true)}
              disabled={isPublishing || !hasUnsavedChanges}
              startIcon={isPublishing ? <CircularProgress size={16} color='inherit' /> : undefined}
            >
              {isPublishing ? 'Saving...' : 'Save'}
            </Button>
          </ConfigFooterBar>
        </Grid>
      </Grid>

      {/* Publish Confirmation Dialog */}
      <Dialog
        open={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        PaperProps={{ sx: { borderRadius: 3, minWidth: { xs: '90vw', sm: 400 }, maxWidth: { xs: '95vw', sm: 460 }, p: 4, textAlign: 'center' } }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, p: 0 }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '16px',
              backgroundColor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FontAwesomeIcon icon={faCloudArrowUp} fontSize='32px' color='white' />
          </Box>
          <Typography variant='h6' fontWeight={600}>
            Save Notification Rules?
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Are you sure you want to save the notification rules? This action will update the notification settings for the selected statuses.
          </Typography>
          <Stack direction='row' spacing={2} sx={{ mt: 1 }}>
            <Button variant='outlined' onClick={() => setIsPublishConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant='contained' onClick={handlePublish}>
              Save
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Publishing Progress Dialog */}
      <Dialog open={isPublishing} PaperProps={{ sx: { borderRadius: 3, minWidth: { xs: '90vw', sm: 400 }, maxWidth: { xs: '95vw', sm: 460 }, p: 4, textAlign: 'center' } }}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, p: 0 }}>
          <CircularProgress size={48} />
          <Typography variant='h6' fontWeight={600}>
            Saving Notification Rules...
          </Typography>
          <Box sx={{ width: '100%' }}>
            <LinearProgress
              variant='determinate'
              value={publishProgress.total > 0 ? (publishProgress.current / publishProgress.total) * 100 : 0}
              sx={progressBarSx}
            />
            <Typography variant='caption' color='text.secondary' sx={{ mt: 1, display: 'block' }}>
              {publishProgress.currentStatusName || 'Preparing...'}
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog
        open={isSuccessDialogOpen}
        onClose={() => setIsSuccessDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 3, minWidth: { xs: '90vw', sm: 400 }, maxWidth: { xs: '95vw', sm: 460 }, p: 4, textAlign: 'center' } }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, p: 0 }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '16px',
              backgroundColor: 'success.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FontAwesomeIcon icon={faCheckCircle} fontSize='32px' color='white' />
          </Box>
          <Typography variant='h6' fontWeight={600}>
            Success!
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {(() => {
              const parts: string[] = [];
              if (publishedCount.added > 0) parts.push(`${publishedCount.added} added`);
              if (publishedCount.updated > 0) parts.push(`${publishedCount.updated} updated`);
              if (publishedCount.deactivated > 0) parts.push(`${publishedCount.deactivated} deactivated`);
              return `${parts.join(', ')} successfully.`;
            })()}
          </Typography>
          <Button variant='contained' onClick={() => setIsSuccessDialogOpen(false)} sx={{ mt: 1 }}>
            Done
          </Button>
        </DialogContent>
      </Dialog>

      {/* Email Template Dialog */}
      <Dialog open={emailTemplateDialogOpen} onClose={() => setEmailTemplateDialogOpen(false)} maxWidth='md' fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogContent sx={{ p: 3 }}>
          <Typography variant='h6' fontWeight={600} sx={{ mb: 2 }}>
            Custom Email Template
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            Customize the email body for this notification. Leave empty to use the default template.
          </Typography>
          <TextField
            multiline
            rows={10}
            fullWidth
            placeholder='Enter custom email body content...'
            value={emailTemplateValue}
            onChange={e => setEmailTemplateValue(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Stack direction='row' spacing={2} justifyContent='flex-end'>
            <Button variant='text' color='inherit' onClick={() => setEmailTemplateDialogOpen(false)}>
              Cancel
            </Button>
            {emailTemplateValue && (
              <Button
                variant='outlined'
                color='error'
                onClick={() => {
                  setEmailTemplateValue('');
                  updateStatus(emailTemplateStatusId, { customEmailBody: null });
                  setEmailTemplateDialogOpen(false);
                }}
              >
                Clear Template
              </Button>
            )}
            <Button
              variant='contained'
              onClick={() => {
                updateStatus(emailTemplateStatusId, {
                  customEmailBody: emailTemplateValue.trim() || null,
                });
                setEmailTemplateDialogOpen(false);
              }}
            >
              Save
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
};
