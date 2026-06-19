'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Divider,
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
import type { Theme } from '@mui/material/styles';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faChevronDown, faChevronUp, faEnvelope, faListUl, faReply } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';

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

const bucketColor: Record<MatrixBucket, string> = {
  'do-now': '#005B71',
  schedule: '#0EA5A4',
  delegate: '#F59E0B',
  drop: '#2E7D32',
};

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

const PROJECT_TAG_COLORS: Record<string, string> = {
  Mesec: '#8B1E2F',
  Habari: '#D97706',
  Lakers: '#6B7280',
  'DIH-SignalProject': '#7C3AED',
  Sunflower: '#0B7EA4',
  Inorsa: '#2563EB',
  Heirloom: '#0F766E',
  Terra: '#B34E68',
  'STL Deck': '#374151',
  Telecomparser: '#C0567A',
  'DIH Tax Return': '#8E44AD',
  'Process Agent': '#4B5563',
  'Dataverse CEO': '#1D4ED8',
  'TPL IM': '#B28900',
  WPA: '#0B7EA4',
};

const kpiCards = [
  { title: 'Awaiting your reply', value: 10, subtitle: 'Requires direct action', color: '#F59E0B' },
  { title: 'To delegate', value: 9, subtitle: 'Can be routed to owners', color: '#14B8A6' },
  { title: 'Awaiting counterparty', value: 2, subtitle: 'Monitor, chase if > 5 days', color: '#38BDF8' },
  { title: 'Active projects', value: 14, subtitle: 'Across key workstreams', color: '#22C55E' },
  { title: 'Days without reply', value: 9, subtitle: 'Oldest thread needs follow-up', color: '#F59E0B' },
];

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
  variant: 'subtitle2' as const,
  color: 'primary.main',
  fontWeight: 700,
  fontSize: '16px',
  textTransform: 'capitalize',
  display: 'block',
  mb: 0.5,
};

const drawerPanelSx = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
};

const createLocationInputSx = {
  flexGrow: 1,
  '& .MuiFilledInput-root': {
    pb: 0,
  },
  '& .MuiInputBase-input': { marginTop: '0' },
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
  '& .MuiFilledInput-root': {
    pt: 1,
    pb: 0,
  },
  '& .MuiInputBase-input': {
    marginTop: '11px',
  },
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
};

type DropdownOption<T extends string> = { label: string; value: T };

function TriageFormTextField({ fieldSx, ...props }: Omit<TextFieldProps, 'sx'> & { fieldSx?: TextFieldProps['sx'] }) {
  return <TextField {...props} sx={{ ...createLocationInputSx, ...fieldSx }} />;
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
      sx={drawerDropdownAutocompleteSx}
      renderInput={params => (
        <TextField
          {...params}
          fullWidth
          label={label}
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
      sx={drawerDropdownAutocompleteSx}
      renderInput={params => (
        <TextField
          {...params}
          fullWidth
          label='Project'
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
  bgcolor: (theme: Theme) => (theme.palette.mode === 'dark' ? 'grey.900' : '#F5F6F8'),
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
  <Box
    component='span'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      height: 22,
      px: 1.25,
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: 600,
      lineHeight: 1,
      whiteSpace: 'nowrap',
      bgcolor: variant === 'open' ? 'background.paper' : 'grey.100',
      color: 'text.primary',
      border: variant === 'open' ? '1px solid' : 'none',
      borderColor: variant === 'open' ? 'grey.300' : undefined,
    }}
  >
    {label}
  </Box>
);

const renderProjectTag = (label: string) => {
  const color = PROJECT_TAG_COLORS[label] ?? '#6B7280';
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 22,
        px: 1.25,
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: 700,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        bgcolor: color,
        color: '#fff',
      }}
    >
      {label}
    </Box>
  );
};

interface TriageItemRowProps {
  item: TriageItem;
  accentColor: string;
  selected?: boolean;
  onSelect?: () => void;
  variant?: 'matrix' | 'list';
}

function TriageItemRow({ item, accentColor, selected = false, onSelect, variant = 'matrix' }: TriageItemRowProps) {
  const isOpen = !item.status.toLowerCase().includes('closed');
  const showAccent = variant === 'matrix' || selected;
  const accentBarColor = showAccent ? accentColor : '#e0e0e0';

  return (
    <Box
      onClick={onSelect}
      sx={{
        px: 1.75,
        py: 1.25,
        cursor: 'pointer',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: selected ? accentColor : 'divider',
        borderLeft: `4px solid ${accentBarColor}`,
        borderRadius: 1.5,
        flexShrink: 0,
        transition: 'background-color 0.15s ease, border-color 0.15s ease',
        '&:hover': { bgcolor: 'grey.50' },
      }}
    >
      <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={1}>
        <Typography
          variant='body2'
          fontWeight={700}
          sx={{
            color: 'text.primary',
            lineHeight: 1.4,
            flex: 1,
            minWidth: 0,
          }}
        >
          {item.title}
        </Typography>
        <Stack direction='row' alignItems='center' spacing={0.75} sx={{ flexShrink: 0, pt: 0.25 }}>
          <Typography variant='caption' color='text.secondary' sx={{ whiteSpace: 'nowrap', fontSize: '11px' }}>
            {item.relativeDate}
          </Typography>
          <Box component='span' sx={{ color: selected ? accentColor : 'primary.main', fontSize: 13, lineHeight: 1 }}>
            <FontAwesomeIcon icon={faEnvelope} />
          </Box>
        </Stack>
      </Stack>
      <Stack direction='row' spacing={0.75} alignItems='center' sx={{ mt: 0.75, flexWrap: 'wrap', rowGap: 0.5 }}>
        <Typography variant='caption' color='text.secondary' sx={{ fontSize: '11px' }}>
          {item.owner}
        </Typography>
        <Typography variant='caption' color='text.secondary' sx={{ fontSize: '11px' }}>
          ·
        </Typography>
        <Typography variant='caption' color='text.secondary' sx={{ fontSize: '11px' }}>
          {item.msgCount} {item.msgCount === 1 ? 'msg' : 'msgs'}
        </Typography>
        {isOpen && renderActionPill('Open', 'open')}
        {renderActionPill(item.scope)}
        {renderProjectTag(item.project)}
      </Stack>
    </Box>
  );
}

interface MatrixQuadrantProps {
  bucket: MatrixBucket;
  items: TriageItem[];
  onItemClick: (itemId: string) => void;
  selectedItemId: string | null;
}

function MatrixQuadrant({ bucket, items, onItemClick, selectedItemId }: MatrixQuadrantProps) {
  const color = bucketColor[bucket];

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 220,
      }}
    >
      <Box
        sx={{
          px: 1.75,
          py: 1.25,
          borderTop: `4px solid ${color}`,
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'grey.900' : '#F0F2F5'),
        }}
      >
        <Stack direction='row' justifyContent='space-between' alignItems='flex-start'>
          <Box>
            <Typography variant='subtitle2' fontWeight={700} sx={{ lineHeight: 1.3 }}>
              {bucketQuarter[bucket]} {bucketLabel[bucket]}
            </Typography>
            <Typography variant='caption' color='text.secondary' sx={{ fontSize: '11px' }}>
              {bucketPriorityHint[bucket]}
            </Typography>
          </Box>
          <Box
            sx={{
              minWidth: 28,
              height: 28,
              px: 0.75,
              borderRadius: '50%',
              border: '1px solid',
              borderColor: 'grey.300',
              bgcolor: 'background.paper',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant='caption' fontWeight={700} sx={{ fontSize: '12px' }}>
              {items.length}
            </Typography>
          </Box>
        </Stack>
      </Box>
      <Box sx={scrollableListSx}>
        {items.length === 0 ? (
          <Box sx={{ px: 1.75, py: 2 }}>
            <Typography variant='caption' color='text.secondary'>
              No items in this quadrant
            </Typography>
          </Box>
        ) : (
          items.map(item => (
            <TriageItemRow
              key={item.id}
              item={item}
              accentColor={color}
              variant='matrix'
              selected={selectedItemId === item.id}
              onSelect={() => onItemClick(item.id)}
            />
          ))
        )}
      </Box>
    </Box>
  );
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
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
      color: bucketColor[drawerItem.bucket],
    };
  }, [drawerItem]);

  const projectOptions = useMemo(() => [...new Set(TRIAGE_ITEMS.map(item => item.project))], []);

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
        <NavInfo
          title={
            <Stack>
              <Typography variant='overline' color='text.secondary'>
                Email Ops Suite
              </Typography>
              <Typography variant='h2'>Triage</Typography>
            </Stack>
          }
          showProjectInfo
          subTitle='Priority quadrants across the 16 highest-signal items.'
        />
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
    <Stack spacing={2.5} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mt: -2,
          mx: { xs: -1.5, md: -2.5 },
        }}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(5, 1fr)' }, gap: 1.5 }}>
        {kpiCards.map(card => (
          <Card key={card.title} sx={{ borderLeft: `3px solid ${card.color}` }}>
            <CardContent sx={{ py: '14px !important' }}>
              <Typography variant='overline' color='text.secondary'>
                {card.title}
              </Typography>
              <Typography variant='h4' sx={{ lineHeight: 1.2 }}>
                {card.value}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {card.subtitle}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <CustomWidgetCard
        showOnlyContent
        cardHeight='auto'
        cardBackgroundColor='transparent'
        content={
          <Box sx={{ width: '100%' }}>
            <Stack direction='row' alignItems='center' justifyContent='space-between' px={3} pt={3} pb={2}>
              <Typography variant='h6'>Filters</Typography>
            </Stack>
            <Divider />
            <Box sx={{ p: 2.5 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 1.5 }}>
                <FormControl size='small'>
                  <InputLabel>Project</InputLabel>
                  <Select value={projectFilter} label='Project' onChange={e => setProjectFilter(e.target.value)}>
                    {['All', ...new Set(TRIAGE_ITEMS.map(item => item.project))].map(value => (
                      <MenuItem key={value} value={value}>
                        {value}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size='small'>
                  <InputLabel>Status</InputLabel>
                  <Select value={statusFilter} label='Status' onChange={e => setStatusFilter(e.target.value)}>
                    {['All', ...new Set(TRIAGE_ITEMS.map(item => item.status))].map(value => (
                      <MenuItem key={value} value={value}>
                        {value}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size='small'>
                  <InputLabel>Counterparty</InputLabel>
                  <Select value={counterpartyFilter} label='Counterparty' onChange={e => setCounterpartyFilter(e.target.value)}>
                    {['All', ...new Set(TRIAGE_ITEMS.map(item => item.owner))].map(value => (
                      <MenuItem key={value} value={value}>
                        {value}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>
          </Box>
        }
      />

      <CustomWidgetCard
        showOnlyContent
        cardHeight='auto'
        cardBackgroundColor='transparent'
        content={
          <Box sx={{ width: '100%' }}>
            <Stack direction='row' alignItems='center' justifyContent='space-between' px={3} pt={3} pb={2}>
              <Typography variant='h6'>Eisenhower Matrix</Typography>
              <Typography variant='caption' color='text.secondary' sx={{ letterSpacing: 1 }}>
                PRIORITY · {filteredItems.length} ITEMS
              </Typography>
            </Stack>
            <Divider />
            <Box sx={{ p: 2.5 }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', lg: '28px 1fr 1fr' },
                  gap: 1.5,
                  mb: 1,
                }}
              >
                <Box sx={{ display: { xs: 'none', lg: 'block' } }} />
                <Typography variant='overline' color='text.secondary' sx={{ textAlign: 'center' }}>
                  Urgent
                </Typography>
                <Typography variant='overline' color='text.secondary' sx={{ textAlign: 'center' }}>
                  Not Urgent
                </Typography>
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
                      <Typography variant='overline' color='text.secondary' sx={{ letterSpacing: 1 }}>
                        {row.rowLabel}
                      </Typography>
                    </Box>
                    {row.buckets.map(bucket => (
                      <MatrixQuadrant key={bucket} bucket={bucket} items={matrixItems(bucket)} onItemClick={handleItemClick} selectedItemId={selectedItemId} />
                    ))}
                  </Box>
                ))}
              </Stack>
            </Box>
          </Box>
        }
      />

      <Box
        sx={{
          px: 1.5,
          py: 1,
          borderRadius: 1,
          backgroundColor: '#0EA5A4',
          color: '#FFFFFF',
        }}
      >
        <Typography variant='overline' sx={{ color: 'inherit' }}>
          CEO TAKEAWAY:
        </Typography>{' '}
        <Typography component='span' variant='caption' sx={{ color: 'inherit' }}>
          10 items require direct CEO action — Mesec workstream concentration (4 items) is the dominant signal this week.
        </Typography>
      </Box>

      <CustomWidgetCard
        showOnlyContent
        cardHeight='auto'
        cardBackgroundColor='transparent'
        content={
          <Box sx={{ width: '100%' }}>
            <Box
              onClick={() => setOpenItemsExpanded(prev => !prev)}
              sx={{
                px: 2.5,
                py: 1.5,
                borderTop: '3px solid #0EA5A4',
                bgcolor: theme => (theme.palette.mode === 'dark' ? 'grey.900' : '#F0F2F5'),
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
              }}
            >
              <Stack direction='row' alignItems='center' justifyContent='space-between'>
                <Stack direction='row' alignItems='center' spacing={1.25}>
                  <Box component='span' sx={{ color: 'text.secondary', fontSize: 16 }}>
                    <FontAwesomeIcon icon={faListUl} />
                  </Box>
                  <Typography variant='subtitle1' fontWeight={600}>
                    All Open Items
                  </Typography>
                </Stack>
                <Stack direction='row' alignItems='center' spacing={1}>
                  <Box
                    sx={{
                      minWidth: 28,
                      height: 28,
                      px: 0.75,
                      borderRadius: '50%',
                      border: '1px solid',
                      borderColor: 'grey.300',
                      bgcolor: 'background.paper',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant='caption' fontWeight={700}>
                      {openItems.length}
                    </Typography>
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
                  border: '1px solid',
                  borderTop: 'none',
                  borderColor: 'divider',
                  borderRadius: '0 0 8px 8px',
                }}
              >
                {openItems.map(item => (
                  <TriageItemRow
                    key={item.id}
                    item={item}
                    accentColor='#0EA5A4'
                    selected={selectedItemId === item.id}
                    onSelect={() => handleItemClick(item.id)}
                    variant='list'
                  />
                ))}
              </Box>
            </Collapse>
          </Box>
        }
      />

      <CustomDrawer
        isOpen={Boolean(drawerItem)}
        onClose={handleCloseDrawer}
        title='Triage'
        subTitle={drawerItem?.title ?? ''}
        drawerWidth={1000}
        contentPadding={0}
        actionButton={
          <>
            <Button onClick={handleCloseDrawer} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button variant='contained' color='primary' onClick={handleUpdateThread}>
              Update Thread
            </Button>
          </>
        }
        content={
          drawerItem && drawerBucketMeta ? (
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
              <Stack spacing={2.5} sx={{ px: 3, py: 2.5 }}>
                <Stack direction='row' alignItems='center' spacing={1} flexWrap='wrap' useFlexGap>
                  <Box
                    component='span'
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      height: 24,
                      px: 1.25,
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 700,
                      bgcolor: drawerBucketMeta.color,
                      color: '#fff',
                    }}
                  >
                    {`${drawerBucketMeta.quarter} · ${drawerBucketMeta.label}`}
                  </Box>
                  {drawerIsOpenStatus && (
                    <Box
                      component='span'
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        height: 24,
                        px: 1.25,
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 600,
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      Open
                    </Box>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    (AI)
                  </Typography>
                </Stack>

                <Box sx={drawerPanelSx}>
                  <Stack direction='row' alignItems='center' justifyContent='space-between' gap={1}>
                    <Typography variant='body2' fontWeight={600} sx={{ wordBreak: 'break-all' }}>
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
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.75, display: 'block' }}>
                    {drawerItem.relativeDate} · {drawerItem.msgCount} {drawerItem.msgCount === 1 ? 'message' : 'messages'}
                  </Typography>
                </Box>

                <Box>
                  <Typography {...drawerSectionLabelSx}>Details</Typography>
                  <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
                    Thread metadata and routing context
                  </Typography>
                  <Box sx={drawerPanelSx}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                      <Box>
                        <Typography variant='caption' color='text.secondary' display='block'>
                          Counterparty
                        </Typography>
                        <Typography variant='body2' fontWeight={600}>
                          {drawerItem.scope}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant='caption' color='text.secondary' display='block'>
                          Project
                        </Typography>
                        <Typography variant='body2' fontWeight={600}>
                          {drawerItem.project || '—'}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      <Typography variant='caption' color='text.secondary' display='block'>
                        Participants
                      </Typography>
                      <Typography variant='body2' fontWeight={600}>
                        {drawerItem.participants ?? `${drawerItem.owner} · ${drawerItem.scope}`}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box>
                  <Typography {...drawerSectionLabelSx}>Summary</Typography>
                  <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
                    AI-generated thread overview and recommended next step
                  </Typography>
                  <Box sx={drawerPanelSx}>
                    <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.6 }}>
                      {getDrawerSummary(drawerItem)}
                    </Typography>
                    <Box
                      sx={{
                        mt: 2,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: 'primary.lightest',
                        border: '1px solid',
                        borderColor: theme => (theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.light'),
                      }}
                    >
                      <Typography variant='overline' color='primary.main' fontWeight={700} display='block' sx={{ mb: 0.5 }}>
                        Next Step
                      </Typography>
                      <Typography variant='body2' sx={{ lineHeight: 1.6 }}>
                        {getDrawerNextStep(drawerItem)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box>
                  <Typography {...drawerSectionLabelSx}>Actions</Typography>
                  <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
                    Override project, quadrant, or status for this thread
                  </Typography>
                  <Box sx={drawerPanelSx}>
                    <Stack spacing={2}>
                      <TriageProjectField options={projectOptions} value={drawerProject} onChange={setDrawerProject} />

                      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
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
    </Stack>
  );
}
