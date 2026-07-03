'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  SvgIcon,
  TextField,
  Typography,
  type TextFieldProps,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faChevronDown, faChevronUp, faEnvelope, faListUl, faReply } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { getChartColors } from 'src/lib/chart/chart-colors';
import { useSettings } from 'src/lib/hooks/use-settings';
import { UiContextType } from 'src/providers/ui';
import { Scrollbar } from 'src/components/scrollbar';
import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';

type MatrixBucket = 'do-now' | 'schedule' | 'delegate' | 'drop';

interface TriageItem {
  id: string;
  title: string;
  project: string;
  owner: string;
  status: string;
  due: string;
  relativeDate: string;
  msgCount: number;
  scope: 'Internal' | 'External';
  bucket: MatrixBucket;
  fromEmail?: string;
  summary?: string;
  nextStep?: string;
  participants?: string;
}

const TRIAGE_ITEMS: TriageItem[] = [
  {
    id: '1',
    title: 'Term Sheet pricing & commercial provisions',
    project: 'Mesec',
    owner: 'Alexey',
    status: 'Awaiting you',
    due: '08 May 2026',
    relativeDate: '2d',
    msgCount: 3,
    scope: 'External',
    bucket: 'do-now',
  },
  {
    id: '2',
    title: 'PeopleCo recourse & TSA receivables security',
    project: 'Mesec',
    owner: 'Alexey',
    status: 'Awaiting you',
    due: '08 May 2026',
    relativeDate: '2d',
    msgCount: 2,
    scope: 'External',
    bucket: 'do-now',
  },
  {
    id: '3',
    title: 'Draft SPA, signing Friday or Monday',
    project: 'TPL IM',
    owner: 'Ali',
    status: 'Awaiting you',
    due: '06 May 2026',
    relativeDate: '3d',
    msgCount: 1,
    scope: 'Internal',
    bucket: 'do-now',
  },
  {
    id: '4',
    title: 'non-circumvent decision',
    project: 'Mesec',
    owner: 'Anastasia',
    status: 'Awaiting you',
    due: '04 May 2026',
    relativeDate: '5d',
    msgCount: 1,
    scope: 'External',
    bucket: 'do-now',
  },
  {
    id: '5',
    title: 'Master Services Agreement — review & sign',
    project: 'WPA',
    owner: 'Luca',
    status: 'Delegate',
    due: '30 Apr 2026',
    relativeDate: 'Jun 6',
    msgCount: 2,
    scope: 'External',
    bucket: 'schedule',
  },
  {
    id: '6',
    title: 'PWP catch-up call',
    project: 'Sunflower',
    owner: 'M. Nzerone',
    status: 'Awaiting you',
    due: '08 May 2026',
    relativeDate: 'yesterday',
    msgCount: 1,
    scope: 'Internal',
    bucket: 'schedule',
  },
  {
    id: '7',
    title: 'Convertible Note proposal',
    project: 'Inorsa',
    owner: 'Sean',
    status: 'Awaiting them',
    due: '30 Jan 2026',
    relativeDate: 'Jun 3',
    msgCount: 4,
    scope: 'External',
    bucket: 'schedule',
  },
  {
    id: '8',
    title: 'DD Report from Detecon',
    project: 'Heirloom',
    owner: 'Dalicon',
    status: 'Delegate',
    due: '07 May 2026',
    relativeDate: '3d',
    msgCount: 1,
    scope: 'Internal',
    bucket: 'schedule',
  },
  {
    id: '9',
    title: 'Model Walkthrough Mon 3pm CET',
    project: 'DIH-SignalProject',
    owner: 'Tareq',
    status: 'Delegate',
    due: '08 May 2026',
    relativeDate: 'yesterday',
    msgCount: 2,
    scope: 'External',
    bucket: 'delegate',
  },
  {
    id: '10',
    title: 'Process Agent enquiry — Law Debenture',
    project: 'Process Agent',
    owner: 'Tareq',
    status: 'Delegate',
    due: '08 May 2026',
    relativeDate: '2d',
    msgCount: 1,
    scope: 'External',
    bucket: 'delegate',
  },
  {
    id: '11',
    title: 'Office environment disabled',
    project: 'Dataverse CEO',
    owner: 'Microsoft 365',
    status: 'Awaiting you',
    due: '01 May 2026',
    relativeDate: 'yesterday',
    msgCount: 1,
    scope: 'Internal',
    bucket: 'delegate',
  },
  {
    id: '12',
    title: 'settlement agreements',
    project: 'Terra',
    owner: 'Andrea',
    status: 'Delegate',
    due: '30 Jan 2026',
    relativeDate: 'Jun 3',
    msgCount: 1,
    scope: 'External',
    bucket: 'delegate',
  },
  {
    id: '13',
    title: 'FYI forward',
    project: 'STL Deck',
    owner: 'Tareq',
    status: 'Closed',
    due: '08 May 2026',
    relativeDate: '2d',
    msgCount: 1,
    scope: 'Internal',
    bucket: 'drop',
  },
  {
    id: '14',
    title: 'subscription renewal',
    project: 'Telecomparser',
    owner: 'Shyam',
    status: 'Closed',
    due: '01 Feb 2026',
    relativeDate: 'Jun 6',
    msgCount: 1,
    scope: 'External',
    bucket: 'drop',
  },
  {
    id: '15',
    title: 'DocuSign completed',
    project: 'DIH Tax Return',
    owner: 'DocuSign',
    status: 'Closed',
    due: '31 Jan 2026',
    relativeDate: 'Jun 3',
    msgCount: 1,
    scope: 'External',
    bucket: 'drop',
  },
  {
    id: '16',
    title: 'Various newsletters (TMT, GSMA, M&A, etc.)',
    project: 'Lakers',
    owner: 'Marketing',
    status: 'Closed',
    due: 'Multiple',
    relativeDate: '5d',
    msgCount: 6,
    scope: 'Internal',
    bucket: 'drop',
  },
];

const bucketLabel: Record<MatrixBucket, string> = {
  'do-now': 'Do Now',
  schedule: 'Schedule',
  delegate: 'Delegate',
  drop: 'Drop',
};

const BUCKET_ORDER: MatrixBucket[] = ['do-now', 'schedule', 'delegate', 'drop'];

const bucketQuarter: Record<MatrixBucket, string> = {
  'do-now': 'Q1',
  schedule: 'Q2',
  delegate: 'Q3',
  drop: 'Q4',
};

const bucketPriorityHint: Record<MatrixBucket, string> = {
  'do-now': 'Urgent & Important',
  schedule: 'Important, Not Urgent',
  delegate: 'Urgent, Not Important',
  drop: 'Neither Urgent nor Important',
};

const kpiCards = [
  { title: 'Awaiting your reply', value: 10, subtitle: 'Requires direct action', accent: 'secondary.main' },
  { title: 'To delegate', value: 9, subtitle: 'Can be routed to owners', accent: 'info.main' },
  { title: 'Awaiting counterparty', value: 2, subtitle: 'Monitor, chase if > 5 days', accent: 'warning.dark' },
  { title: 'Active projects', value: 14, subtitle: 'Across key workstreams', accent: 'success.main' },
  { title: 'Days without reply', value: 9, subtitle: 'Oldest thread needs follow-up', accent: 'text.disabled' },
];

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

const kpiGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(5, 1fr)' },
  gap: 1.25,
  width: '100%',
  minWidth: 0,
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

const drawerActionButtonSx = {
  ...actionButtonSx,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  minHeight: 32,
  px: 1.25,
  py: 0.5,
} as const;

const drawerValueSx = {
  ...captionSx,
  color: 'text.primary',
  fontWeight: 600,
} as const;

const DRAWER_QUADRANT_OPTIONS: { value: MatrixBucket; label: string }[] = [
  { value: 'do-now', label: 'Q1 — Do Now' },
  { value: 'schedule', label: 'Q2 — Schedule' },
  { value: 'delegate', label: 'Q3 — Delegate' },
  { value: 'drop', label: 'Q4 — Drop' },
];

const DRAWER_STATUS_OPTIONS = ['Open', 'Awaiting you', 'Awaiting them', 'Delegate', 'Closed'];

const DRAWER_STATUS_OPTIONS_LIST: DropdownOption<string>[] = DRAWER_STATUS_OPTIONS.map(option => ({
  label: option,
  value: option,
}));

const drawerSectionLabelSx = {
  ...dashboardSidebarSectionTitleSx,
  color: 'primary.main',
  display: 'block',
  mb: 0.5,
};

function getDrawerPanelSx(colors: ReturnType<typeof getExecutiveDashboardColors>) {
  return {
    bgcolor: colors.subtlePanel,
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '8px',
    p: 1.5,
  };
}

const drawerFieldInputSx = {
  backgroundColor: 'background.paper',
  '&:hover': {
    backgroundColor: 'background.paper',
  },
  '&.Mui-focused': {
    backgroundColor: 'background.paper',
  },
};

const drawerCompactControlFontSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 500,
  lineHeight: 1.25,
} as const;

const drawerLabelSx = {
  ...drawerCompactControlFontSx,
  color: 'text.secondary',
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 600,
  letterSpacing: '0.02em',
  lineHeight: 1.2,
  transform: 'translate(12px, 12px) scale(1)',
  '&.MuiInputLabel-shrink': {
    transform: 'translate(12px, 8px) scale(0.92)',
  },
} as const;

const drawerFilledInputRootSx = {
  minHeight: 40,
  pt: 1.25,
  pb: 0.625,
  ...drawerFieldInputSx,
  '& .MuiInputBase-input': {
    padding: '7px 4px 2px',
  },
  '&.MuiInputBase-multiline': {
    alignItems: 'flex-start',
    pt: 1.5,
    pb: 1,
  },
} as const;

const drawerInputSx = {
  ...drawerCompactControlFontSx,
  marginTop: '8px',
  py: 0.25,
} as const;

const createLocationInputSx = {
  flexGrow: 1,
  '& .MuiFilledInput-root': drawerFilledInputRootSx,
  '& .MuiInputBase-input': drawerInputSx,
  '& .MuiInputBase-inputMultiline': {
    marginTop: '8px',
    paddingTop: '2px',
  },
  '& .MuiInputLabel-root': drawerLabelSx,
  '& .MuiOutlinedInput-notchedOutline': {
    borderStyle: 'solid',
  },
  '&.MuiTextField-root .MuiInputBase-root:hover': {
    borderColor: 'neutral.200',
  },
  '& .MuiFormLabel-asterisk': {
    color: 'error.main',
  },
  '& .MuiInputBase-root': {
    overflow: 'hidden',
  },
};

const drawerDropdownAutocompleteSx = {
  '& .MuiFilledInput-root': drawerFilledInputRootSx,
  '& .MuiInputBase-input': drawerInputSx,
  '& .MuiInputLabel-root': drawerLabelSx,
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
};

const drawerAutocompleteListboxProps = {
  sx: {
    '& .MuiAutocomplete-option': {
      ...drawerCompactControlFontSx,
      minHeight: 32,
      py: 0.5,
    },
  },
};

type DropdownOption<T extends string> = { label: string; value: T };

function TriageFormTextField({ fieldSx, InputLabelProps, ...props }: Omit<TextFieldProps, 'sx'> & { fieldSx?: TextFieldProps['sx'] }) {
  return (
    <TextField
      {...props}
      InputLabelProps={{
        shrink: true,
        ...InputLabelProps,
      }}
      sx={{ ...createLocationInputSx, ...fieldSx }}
    />
  );
}

function TriageDropdownField<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const selectedOption = options.find(option => option.value === value);

  return (
    <Autocomplete
      fullWidth
      options={options}
      getOptionLabel={option => option.label}
      value={selectedOption ?? undefined}
      onChange={(_event, option) => {
        if (option) onChange(option.value);
      }}
      isOptionEqualToValue={(option, current) => option.value === current.value}
      disableClearable
      ListboxProps={drawerAutocompleteListboxProps}
      sx={drawerDropdownAutocompleteSx}
      renderInput={params => (
        <TextField
          {...params}
          fullWidth
          label={label}
          sx={createLocationInputSx}
          InputLabelProps={{
            ...params.InputLabelProps,
            shrink: true,
          }}
        />
      )}
    />
  );
}

function TriageProjectField({ options, value, onChange }: { options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <Autocomplete
      fullWidth
      options={options}
      value={value || null}
      onChange={(_event, option) => onChange(option ?? '')}
      getOptionLabel={option => option}
      isOptionEqualToValue={(option, current) => option === current}
      disableClearable={Boolean(value)}
      ListboxProps={drawerAutocompleteListboxProps}
      sx={drawerDropdownAutocompleteSx}
      renderInput={params => (
        <TextField
          {...params}
          fullWidth
          label='Project'
          sx={createLocationInputSx}
          placeholder={value ? undefined : 'Select project…'}
          InputLabelProps={{
            ...params.InputLabelProps,
            shrink: true,
          }}
        />
      )}
    />
  );
}

function getDrawerSummary(item: TriageItem) {
  if (item.summary) return item.summary;

  if (item.title.toLowerCase().includes('undeliverable')) {
    return 'Delivery failure notification from Microsoft Exchange. The original message could not be delivered to the intended recipient — likely a mailbox or routing issue on the internal Exchange environment.';
  }

  return `Thread regarding "${item.title}" from ${item.owner}. ${item.msgCount} message${item.msgCount === 1 ? '' : 's'} in thread; classified as ${item.scope.toLowerCase()} correspondence.`;
}

function getDrawerNextStep(item: TriageItem) {
  if (item.nextStep) return item.nextStep;

  if (item.bucket === 'delegate') {
    return 'Forward to IT (Exchange admin) to verify/recreate the mailbox or distribution list, then confirm delivery path is restored.';
  }

  if (item.status.toLowerCase().includes('awaiting you')) {
    return `Review and reply to ${item.owner} with a decision or next action on "${item.title}".`;
  }

  return `Assign to the ${item.project} workstream owner and update quadrant if priority has changed.`;
}

const scrollableListSx = {
  maxHeight: 280,
  overflowY: 'auto',
  bgcolor: 'background.paper',
  p: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  '&::-webkit-scrollbar': { width: 6 },
  '&::-webkit-scrollbar-thumb': {
    bgcolor: 'grey.400',
    borderRadius: 3,
  },
};

const renderActionPill = (label: string, variant: 'open' | 'muted' = 'muted') => (
  <SeverityPill
    sx={{
      bgcolor: variant === 'open' ? 'background.paper' : 'action.hover',
      border: '1px solid',
      borderColor: variant === 'open' ? 'divider' : 'transparent',
      color: 'text.secondary',
      fontFamily: DIH_FONT_FAMILY,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
      fontWeight: 700,
      letterSpacing: '0.02em',
      px: 0.75,
      py: 0.15,
    }}
  >
    {label}
  </SeverityPill>
);

const renderProjectTag = (label: string, color: string) => (
  <SeverityPill
    sx={{
      bgcolor: color,
      border: 'none',
      color: 'common.white',
      fontFamily: DIH_FONT_FAMILY,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
      fontWeight: 700,
      letterSpacing: '0.02em',
      px: 0.75,
      py: 0.15,
    }}
  >
    {label}
  </SeverityPill>
);

interface TriageItemRowProps {
  item: TriageItem;
  accentColor: string;
  projectColor: string;
  selected?: boolean;
  onSelect?: () => void;
  variant?: 'matrix' | 'list';
}

function TriageItemRow({ item, accentColor, projectColor, selected = false, onSelect, variant = 'matrix' }: TriageItemRowProps) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const isOpen = !item.status.toLowerCase().includes('closed');
  const showAccent = variant === 'matrix' || selected;
  const accentBarColor = showAccent ? accentColor : 'divider';

  return (
    <Box
      onClick={onSelect}
      sx={{
        px: 1.5,
        py: 1.1,
        cursor: 'pointer',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: selected ? accentColor : 'divider',
        borderLeft: '4px solid',
        borderLeftColor: accentBarColor,
        borderRadius: '8px',
        flexShrink: 0,
        transition: 'background-color 0.15s ease, border-color 0.15s ease',
        '&:hover': { bgcolor: colors.subtlePanel },
      }}
    >
      <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700, flex: 1, minWidth: 0 }} noWrap>
          {item.title}
        </Typography>
        <Stack alignItems='center' direction='row' spacing={0.75} sx={{ flexShrink: 0, pt: 0.15 }}>
          <Typography sx={{ ...captionSx, color: 'text.secondary', whiteSpace: 'nowrap' }}>{item.relativeDate}</Typography>
          <Box component='span' sx={{ color: selected ? accentColor : colors.primary, fontSize: 12, lineHeight: 1 }}>
            <FontAwesomeIcon icon={faEnvelope} />
          </Box>
        </Stack>
      </Stack>
      <Stack alignItems='center' direction='row' flexWrap='wrap' rowGap={0.5} spacing={0.75} sx={{ mt: 0.65 }}>
        <Typography sx={{ ...captionSx, color: 'text.secondary' }}>{item.owner}</Typography>
        <Typography sx={{ ...captionSx, color: 'text.secondary' }}>·</Typography>
        <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
          {item.msgCount} {item.msgCount === 1 ? 'msg' : 'msgs'}
        </Typography>
        {isOpen && renderActionPill('Open', 'open')}
        {renderActionPill(item.scope)}
        {renderProjectTag(item.project, projectColor)}
      </Stack>
    </Box>
  );
}

interface MatrixQuadrantProps {
  bucket: MatrixBucket;
  items: TriageItem[];
  accentColor: string;
  getProjectColor: (project: string) => string;
  onItemClick: (itemId: string) => void;
  selectedItemId: string | null;
}

function MatrixQuadrant({ bucket, items, accentColor, getProjectColor, onItemClick, selectedItemId }: MatrixQuadrantProps) {
  return (
    <Card sx={{ ...dashboardElevatedCardSx, display: 'flex', flexDirection: 'column', minHeight: 220, overflow: 'hidden' }}>
      <Box
        sx={{
          px: 1.5,
          py: 1.1,
          borderTop: '4px solid',
          borderTopColor: accentColor,
          bgcolor: 'action.hover',
        }}
      >
        <Stack alignItems='flex-start' direction='row' justifyContent='space-between'>
          <Box>
            <Typography sx={{ ...tableCellSx, color: 'primary.main', fontWeight: 700, lineHeight: 1.3 }}>
              {bucketQuarter[bucket]} {bucketLabel[bucket]}
            </Typography>
            <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', mt: 0.2 }}>{bucketPriorityHint[bucket]}</Typography>
          </Box>
          <Box
            sx={{
              alignItems: 'center',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '50%',
              display: 'flex',
              flexShrink: 0,
              height: 28,
              justifyContent: 'center',
              minWidth: 28,
              px: 0.75,
            }}
          >
            <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700 }}>{items.length}</Typography>
          </Box>
        </Stack>
      </Box>
      <Box sx={scrollableListSx}>
        {items.length === 0 ? (
          <Box sx={{ px: 1.5, py: 1.5 }}>
            <Typography sx={{ ...captionSx, color: 'text.secondary' }}>No items in this quadrant</Typography>
          </Box>
        ) : (
          items.map(item => (
            <TriageItemRow
              accentColor={accentColor}
              item={item}
              key={item.id}
              onSelect={() => onItemClick(item.id)}
              projectColor={getProjectColor(item.project)}
              selected={selectedItemId === item.id}
              variant='matrix'
            />
          ))
        )}
      </Box>
    </Card>
  );
}

export default function Page() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const { colorPreset } = useSettings();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const projectOptions = useMemo(() => [...new Set(TRIAGE_ITEMS.map(item => item.project))], []);
  const bucketColors = useMemo(
    () =>
      ({
        'do-now': colors.accent,
        schedule: colors.primary,
        delegate: colors.highlight,
        drop: colors.textSecondary,
      }) satisfies Record<MatrixBucket, string>,
    [colors.accent, colors.highlight, colors.primary, colors.textSecondary]
  );
  const projectColorMap = useMemo(() => {
    const tagColors = getChartColors(theme, colorPreset, projectOptions.length);
    return Object.fromEntries(projectOptions.map((project, index) => [project, tagColors[index] ?? theme.palette.neutral[500]]));
  }, [colorPreset, projectOptions, theme]);
  const getProjectColor = (project: string) => projectColorMap[project] ?? theme.palette.neutral[500];
  const listAccentColor = bucketColors.schedule;
  const [projectFilter, setProjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [counterpartyFilter, setCounterpartyFilter] = useState('All');
  const [selectedItemId, setSelectedItemId] = useState<string | null>('2');
  const [drawerItemId, setDrawerItemId] = useState<string | null>(null);
  const [openItemsExpanded, setOpenItemsExpanded] = useState(true);
  const [drawerProject, setDrawerProject] = useState('');
  const [drawerQuadrant, setDrawerQuadrant] = useState<MatrixBucket>('delegate');
  const [drawerStatus, setDrawerStatus] = useState('Open');
  const [drawerReason, setDrawerReason] = useState('');

  const handleItemClick = (itemId: string) => {
    setSelectedItemId(itemId);
    setDrawerItemId(itemId);
  };

  const handleCloseDrawer = () => {
    setDrawerItemId(null);
  };

  const handleUpdateThread = () => {
    showSnackbar('success', 'Thread updated successfully.');
    handleCloseDrawer();
  };

  const drawerItem = useMemo(() => TRIAGE_ITEMS.find(item => item.id === drawerItemId) ?? null, [drawerItemId]);

  const drawerBucketMeta = useMemo(() => {
    if (!drawerItem) return null;
    return {
      quarter: bucketQuarter[drawerItem.bucket],
      label: bucketLabel[drawerItem.bucket],
    };
  }, [drawerItem]);

  useEffect(() => {
    if (!drawerItem) return;
    setDrawerProject(drawerItem.project || '');
    setDrawerQuadrant(drawerItem.bucket);
    setDrawerStatus(drawerItem.status.toLowerCase().includes('closed') ? 'Closed' : 'Open');
    setDrawerReason('');
  }, [drawerItem]);

  const drawerIsOpenStatus = useMemo(() => !drawerItem?.status.toLowerCase().includes('closed'), [drawerItem]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <Stack spacing={0.35} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...dashboardSectionTitleSx,
              color: 'text.secondary',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.sectionLabel,
              letterSpacing: '0.08em',
              lineHeight: 1.3,
              textTransform: 'uppercase',
            }}
          >
            Email Ops Suite
          </Typography>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
              fontWeight: 700,
              letterSpacing: '-0.01em',
              lineHeight: 1.2,
            }}
          >
            Triage
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            Priority quadrants across the 16 highest-signal items.
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

  const filteredItems = useMemo(() => {
    return TRIAGE_ITEMS.filter(item => {
      const byProject = projectFilter === 'All' || item.project === projectFilter;
      const byStatus = statusFilter === 'All' || item.status === statusFilter;
      const byCounterparty = counterpartyFilter === 'All' || item.owner === counterpartyFilter;
      return byProject && byStatus && byCounterparty;
    });
  }, [projectFilter, statusFilter, counterpartyFilter]);

  const matrixItems = (bucket: MatrixBucket) => filteredItems.filter(item => item.bucket === bucket);

  const openItems = useMemo(() => filteredItems.filter(item => !item.status.toLowerCase().includes('closed')), [filteredItems]);

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.5}>
        <Box sx={kpiGridSx}>
          {kpiCards.map(card => (
            <Card key={card.title} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: card.accent, height: '100%' }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography
                  sx={{
                    ...captionSx,
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  {card.title}
                </Typography>
                <Typography
                  sx={{
                    color: 'primary.main',
                    fontFamily: DIH_FONT_FAMILY,
                    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
                    fontWeight: 700,
                    lineHeight: 1.1,
                    mt: 0.75,
                  }}
                >
                  {card.value}
                </Typography>
                <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>{card.subtitle}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Card sx={dashboardElevatedCardSx}>
          <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1.25 }}>Filters</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 1.25 }}>
              <FormControl size='small'>
                <InputLabel sx={{ ...captionSx }}>Project</InputLabel>
                <Select label='Project' onChange={e => setProjectFilter(e.target.value)} sx={{ ...tableCellSx }} value={projectFilter}>
                  {['All', ...new Set(TRIAGE_ITEMS.map(item => item.project))].map(value => (
                    <MenuItem key={value} sx={{ ...tableCellSx }} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size='small'>
                <InputLabel sx={{ ...captionSx }}>Status</InputLabel>
                <Select label='Status' onChange={e => setStatusFilter(e.target.value)} sx={{ ...tableCellSx }} value={statusFilter}>
                  {['All', ...new Set(TRIAGE_ITEMS.map(item => item.status))].map(value => (
                    <MenuItem key={value} sx={{ ...tableCellSx }} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size='small'>
                <InputLabel sx={{ ...captionSx }}>Counterparty</InputLabel>
                <Select label='Counterparty' onChange={e => setCounterpartyFilter(e.target.value)} sx={{ ...tableCellSx }} value={counterpartyFilter}>
                  {['All', ...new Set(TRIAGE_ITEMS.map(item => item.owner))].map(value => (
                    <MenuItem key={value} sx={{ ...tableCellSx }} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </CardContent>
        </Card>

        <Box sx={{ width: '100%' }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '28px 1fr 1fr' },
              gap: 1.5,
              mb: 1,
            }}
          >
            <Box sx={{ display: { xs: 'none', lg: 'block' } }} />
            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'text.secondary', textAlign: 'center' }}>Urgent</Typography>
            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'text.secondary', textAlign: 'center' }}>Not Urgent</Typography>
          </Box>
          <Stack spacing={1.5}>
            {(
              [
                { rowLabel: 'IMPORTANT', buckets: ['do-now', 'schedule'] as MatrixBucket[] },
                { rowLabel: 'NOT IMPORTANT', buckets: ['delegate', 'drop'] as MatrixBucket[] },
              ] as const
            ).map(row => (
              <Box
                key={row.rowLabel}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', lg: '28px 1fr 1fr' },
                  gap: 1.5,
                  alignItems: 'stretch',
                }}
              >
                <Box
                  sx={{
                    display: { xs: 'none', lg: 'flex' },
                    alignItems: 'center',
                    justifyContent: 'center',
                    writingMode: 'vertical-rl',
                    textOrientation: 'mixed',
                    transform: 'rotate(180deg)',
                  }}
                >
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'text.secondary', letterSpacing: '0.08em' }}>{row.rowLabel}</Typography>
                </Box>
                {row.buckets.map(bucket => (
                  <MatrixQuadrant
                    key={bucket}
                    bucket={bucket}
                    items={matrixItems(bucket)}
                    accentColor={bucketColors[bucket]}
                    getProjectColor={getProjectColor}
                    onItemClick={handleItemClick}
                    selectedItemId={selectedItemId}
                  />
                ))}
              </Box>
            ))}
          </Stack>
        </Box>

        <Box
          sx={{
            px: 1.5,
            py: 1,
            borderRadius: '8px',
            bgcolor: alpha(colors.primary, 0.08),
            border: '1px solid',
            borderColor: alpha(colors.primary, 0.16),
          }}
        >
          <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', display: 'inline' }}>CEO TAKEAWAY:</Typography>{' '}
          <Typography component='span' sx={{ ...captionSx, color: 'text.secondary' }}>
            10 items require direct CEO action — Mesec workstream concentration (4 items) is the dominant signal this week.
          </Typography>
        </Box>

        <Card sx={{ ...dashboardElevatedCardSx, overflow: 'hidden' }}>
          <Box
            onClick={() => setOpenItemsExpanded(prev => !prev)}
            sx={{
              px: 1.5,
              py: 1.1,
              borderTop: '4px solid',
              borderTopColor: listAccentColor,
              bgcolor: 'action.hover',
              cursor: 'pointer',
            }}
          >
            <Stack alignItems='center' direction='row' justifyContent='space-between'>
              <Stack alignItems='center' direction='row' spacing={1}>
                <Box component='span' sx={{ color: 'text.secondary', fontSize: 14 }}>
                  <FontAwesomeIcon icon={faListUl} />
                </Box>
                <Typography sx={{ ...tableCellSx, color: 'primary.main', fontWeight: 700 }}>All Open Items</Typography>
              </Stack>
              <Stack alignItems='center' direction='row' spacing={1}>
                <Box
                  sx={{
                    alignItems: 'center',
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '50%',
                    display: 'flex',
                    height: 28,
                    justifyContent: 'center',
                    minWidth: 28,
                    px: 0.75,
                  }}
                >
                  <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700 }}>{openItems.length}</Typography>
                </Box>
                <IconButton size='small' sx={{ color: 'text.secondary' }}>
                  <FontAwesomeIcon icon={openItemsExpanded ? faChevronUp : faChevronDown} />
                </IconButton>
              </Stack>
            </Stack>
          </Box>
          <Collapse in={openItemsExpanded}>
            <Box
              sx={{
                ...scrollableListSx,
                maxHeight: 420,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              {openItems.map(item => (
                <TriageItemRow
                  accentColor={listAccentColor}
                  item={item}
                  key={item.id}
                  onSelect={() => handleItemClick(item.id)}
                  projectColor={getProjectColor(item.project)}
                  selected={selectedItemId === item.id}
                  variant='list'
                />
              ))}
            </Box>
          </Collapse>
        </Card>
      </Stack>

      <CustomDrawer
        isOpen={Boolean(drawerItem)}
        onClose={handleCloseDrawer}
        drawerWidth={1000}
        contentPadding={0}
        hideHeader
        compactTypography
        headerContent={
          <Stack spacing={0.25} sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                ...dashboardSidebarSectionTitleSx,
                color: 'text.secondary',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Triage
            </Typography>
            <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1.35 }} noWrap>
              {drawerItem?.title ?? ''}
            </Typography>
          </Stack>
        }
        actionButton={
          <Stack direction='row' spacing={0.75} useFlexGap>
            <Button
              onClick={handleCloseDrawer}
              size='small'
              sx={{
                ...drawerActionButtonSx,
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
            <Button
              onClick={handleUpdateThread}
              size='small'
              sx={{
                ...drawerActionButtonSx,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
              }}
              variant='contained'
            >
              Update Thread
            </Button>
          </Stack>
        }
        content={
          drawerItem && drawerBucketMeta ? (
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
              <Stack spacing={1.5} sx={{ px: 2, py: 2 }}>
                <Stack alignItems='center' direction='row' flexWrap='wrap' spacing={0.75} useFlexGap>
                  <SeverityPill
                    sx={{
                      bgcolor: alpha(colors.primary, 0.08),
                      border: '1px solid',
                      borderColor: alpha(colors.primary, 0.2),
                      color: colors.primary,
                      fontFamily: DIH_FONT_FAMILY,
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                      fontWeight: 700,
                      px: 0.75,
                      py: 0.15,
                    }}
                  >
                    {drawerBucketMeta.quarter} — {drawerBucketMeta.label}
                  </SeverityPill>
                  {drawerIsOpenStatus ? (
                    <SeverityPill
                      sx={{
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        color: 'text.secondary',
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                        fontWeight: 700,
                        px: 0.75,
                        py: 0.15,
                      }}
                    >
                      Open
                    </SeverityPill>
                  ) : null}
                  <Typography sx={{ ...captionSx, color: 'text.secondary' }}>(AI)</Typography>
                </Stack>

                <Box sx={getDrawerPanelSx(colors)}>
                  <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={1}>
                    <Typography sx={{ ...drawerValueSx, wordBreak: 'break-all' }}>
                      From: {drawerItem.fromEmail ?? `${drawerItem.owner.toLowerCase().replace(/[^a-z0-9]/g, '')}@mail.example.com`}
                    </Typography>
                    <Stack direction='row' spacing={0.5}>
                      <IconButton size='small' sx={{ color: 'text.secondary', p: 0.5 }}>
                        <SvgIcon sx={{ fontSize: 16 }}>
                          <FontAwesomeIcon icon={faReply} />
                        </SvgIcon>
                      </IconButton>
                      <IconButton size='small' sx={{ color: 'text.secondary', p: 0.5 }}>
                        <SvgIcon sx={{ fontSize: 16 }}>
                          <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                        </SvgIcon>
                      </IconButton>
                    </Stack>
                  </Stack>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', mt: 0.75 }}>
                    {drawerItem.relativeDate} · {drawerItem.msgCount} {drawerItem.msgCount === 1 ? 'message' : 'messages'}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={drawerSectionLabelSx}>Details</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', mb: 1 }}>Thread metadata and routing context</Typography>
                  <Box sx={getDrawerPanelSx(colors)}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                      <Box>
                        <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block' }}>Counterparty</Typography>
                        <Typography sx={{ ...drawerValueSx, mt: 0.25 }}>{drawerItem.scope}</Typography>
                      </Box>
                      <Box>
                        <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block' }}>Project</Typography>
                        <Typography sx={{ ...drawerValueSx, mt: 0.25 }}>{drawerItem.project || '—'}</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 1.5 }}>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block' }}>Participants</Typography>
                      <Typography sx={{ ...drawerValueSx, mt: 0.25 }}>{drawerItem.participants ?? `${drawerItem.owner} · ${drawerItem.scope}`}</Typography>
                    </Box>
                  </Box>
                </Box>

                <Box>
                  <Typography sx={drawerSectionLabelSx}>Summary</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', mb: 1 }}>
                    AI-generated thread overview and recommended next step
                  </Typography>
                  <Box sx={getDrawerPanelSx(colors)}>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.65 }}>{getDrawerSummary(drawerItem)}</Typography>
                    <Box
                      sx={{
                        mt: 1.5,
                        p: 1.5,
                        borderRadius: '8px',
                        bgcolor: alpha(colors.primary, 0.08),
                        border: '1px solid',
                        borderColor: alpha(colors.primary, 0.16),
                      }}
                    >
                      <Typography
                        sx={{
                          ...dashboardSidebarSectionTitleSx,
                          color: 'primary.main',
                          display: 'block',
                          mb: 0.5,
                        }}
                      >
                        Next Step
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.primary', lineHeight: 1.65 }}>{getDrawerNextStep(drawerItem)}</Typography>
                    </Box>
                  </Box>
                </Box>

                <Box>
                  <Typography sx={drawerSectionLabelSx}>Actions</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', mb: 1 }}>
                    Override project, quadrant, or status for this thread
                  </Typography>
                  <Box sx={getDrawerPanelSx(colors)}>
                    <Stack spacing={1.5}>
                      <TriageProjectField options={projectOptions} value={drawerProject} onChange={setDrawerProject} />

                      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                        <TriageDropdownField label='Quadrant' options={DRAWER_QUADRANT_OPTIONS} value={drawerQuadrant} onChange={setDrawerQuadrant} />
                        <TriageDropdownField label='Status' options={DRAWER_STATUS_OPTIONS_LIST} value={drawerStatus} onChange={setDrawerStatus} />
                      </Box>

                      <TriageFormTextField
                        fullWidth
                        multiline
                        minRows={4}
                        label='Reason (optional)'
                        placeholder='Why are you overriding?'
                        value={drawerReason}
                        onChange={e => setDrawerReason(e.target.value)}
                      />
                    </Stack>
                  </Box>
                </Box>
              </Stack>
            </Scrollbar>
          ) : null
        }
      />
    </DashboardPageShell>
  );
}
