'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box, Card, CardContent, Chip, Divider, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';

type MatrixBucket = 'do-now' | 'schedule' | 'delegate' | 'drop';

interface TriageItem {
  id: string;
  title: string;
  project: string;
  owner: string;
  status: string;
  due: string;
  bucket: MatrixBucket;
}

const TRIAGE_ITEMS: TriageItem[] = [
  {
    id: '1',
    title: 'Term Sheet pricing & commercial provisions',
    project: 'Project Mesec',
    owner: 'Alexey',
    status: 'Awaiting you',
    due: '08 May 2026',
    bucket: 'do-now',
  },
  {
    id: '2',
    title: 'PeopleCo recourse & TSA receivables security',
    project: 'Project Mesec',
    owner: 'Alexey',
    status: 'Awaiting you',
    due: '08 May 2026',
    bucket: 'do-now',
  },
  { id: '3', title: 'Draft SPA, signing Friday or Monday', project: 'TPL IM', owner: 'Ali', status: 'Awaiting you', due: '06 May 2026', bucket: 'do-now' },
  { id: '4', title: 'non-circumvent decision', project: 'BlackRock NDA', owner: 'Anastasia', status: 'Awaiting you', due: '04 May 2026', bucket: 'do-now' },
  { id: '5', title: 'Master Services Agreement — review & sign', project: 'WPA', owner: 'Luca', status: 'Delegate', due: '30 Apr 2026', bucket: 'schedule' },
  { id: '6', title: 'PWP catch-up call', project: 'Project Sunflower', owner: 'M. Nzerone', status: 'Awaiting you', due: '08 May 2026', bucket: 'schedule' },
  { id: '7', title: 'Convertible Note proposal', project: 'Inorsa Investment', owner: 'Sean', status: 'Awaiting them', due: '30 Jan 2026', bucket: 'schedule' },
  { id: '8', title: 'DD Report from Detecon', project: 'Project Heirloom', owner: 'Dalicon', status: 'Delegate', due: '07 May 2026', bucket: 'schedule' },
  {
    id: '9',
    title: 'Model Walkthrough Mon 3pm CET',
    project: 'DIH/Citi/UniCredit',
    owner: 'Tareq',
    status: 'Delegate',
    due: '08 May 2026',
    bucket: 'delegate',
  },
  {
    id: '10',
    title: 'Process Agent enquiry — Law Debenture',
    project: 'Process Agent',
    owner: 'Tareq',
    status: 'Delegate',
    due: '08 May 2026',
    bucket: 'delegate',
  },
  {
    id: '11',
    title: 'Office environment disabled',
    project: 'Dataverse CEO',
    owner: 'Microsoft 365',
    status: 'Awaiting you',
    due: '01 May 2026',
    bucket: 'delegate',
  },
  { id: '12', title: 'settlement agreements', project: 'Project Terra', owner: 'Andrea', status: 'Delegate', due: '30 Jan 2026', bucket: 'delegate' },
  { id: '13', title: 'FYI forward', project: 'STL Deck', owner: 'Tareq', status: 'Closed', due: '08 May 2026', bucket: 'drop' },
  { id: '14', title: 'subscription renewal', project: 'Telecomparser', owner: 'Shyam', status: 'Closed', due: '01 Feb 2026', bucket: 'drop' },
  { id: '15', title: 'DocuSign completed', project: 'DIH Tax Return', owner: 'DocuSign', status: 'Closed', due: '31 Jan 2026', bucket: 'drop' },
  { id: '16', title: 'Various newsletters (TMT, GSMA, M&A, etc.)', project: 'Multiple', owner: 'Marketing', status: 'Closed', due: 'Multiple', bucket: 'drop' },
];

const bucketLabel: Record<MatrixBucket, string> = {
  'do-now': 'Do Now',
  schedule: 'Schedule',
  delegate: 'Delegate',
  drop: 'Drop / FYI',
};

const bucketColor: Record<MatrixBucket, string> = {
  'do-now': '#0284C7',
  schedule: '#0EA5A4',
  delegate: '#F59E0B',
  drop: '#14B8A6',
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
  drop: 'Low Priority',
};

const kpiCards = [
  { title: 'Awaiting your reply', value: 10, subtitle: 'Requires direct action', color: '#F59E0B' },
  { title: 'To delegate', value: 9, subtitle: 'Can be routed to owners', color: '#14B8A6' },
  { title: 'Awaiting counterparty', value: 2, subtitle: 'Monitor, chase if > 5 days', color: '#38BDF8' },
  { title: 'Active projects', value: 14, subtitle: 'Across key workstreams', color: '#22C55E' },
  { title: 'Days without reply', value: 9, subtitle: 'Oldest thread needs follow-up', color: '#F59E0B' },
];

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [projectFilter, setProjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [counterpartyFilter, setCounterpartyFilter] = useState('All');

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
            <Typography variant='caption' color='text.secondary'>
              PRIORITY · 25 ITEMS
            </Typography>
          </Stack>
          <Divider />
          <Box sx={{ p: 2.5 }}>
            <Stack direction='row' justifyContent='space-between' sx={{ px: 1, mb: 1.5 }}>
              <Typography variant='overline' color='text.secondary' sx={{ textAlign: 'right', flex: 1 }}>
                Urgent
              </Typography>
              <Typography variant='overline' color='text.secondary' sx={{ textAlign: 'right', flex: 1 }}>
                Not Urgent
              </Typography>
            </Stack>
            <Stack spacing={1.5}>
              {(
                [
                  { rowLabel: 'NOT IMPORTANT', buckets: ['do-now', 'schedule'] as MatrixBucket[] },
                  { rowLabel: 'IMPORTANT', buckets: ['delegate', 'drop'] as MatrixBucket[] },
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
                    <Typography variant='overline' color='text.secondary'>
                      {row.rowLabel}
                    </Typography>
                  </Box>
                  {row.buckets.map(bucket => (
                    <Box key={bucket} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
                      <Box sx={{ px: 1.5, py: 1, borderTop: `3px solid ${bucketColor[bucket]}`, backgroundColor: 'background.default' }}>
                        <Stack direction='row' justifyContent='space-between' alignItems='center'>
                          <Stack direction='row' spacing={0.75} alignItems='center'>
                            <Chip
                              label={bucketQuarter[bucket]}
                              size='small'
                              sx={{
                                height: 20,
                                fontSize: 11,
                                fontWeight: 700,
                                bgcolor: bucketColor[bucket],
                                color: '#fff',
                              }}
                            />
                            <Typography variant='subtitle2'>{bucketLabel[bucket]}</Typography>
                          </Stack>
                          <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase' }}>
                            {bucketPriorityHint[bucket]}
                          </Typography>
                        </Stack>
                      </Box>
                      <Stack divider={<Divider flexItem />} sx={{ minHeight: 180 }}>
                        {matrixItems(bucket).map(item => (
                          <Box key={item.id} sx={{ px: 1.5, py: 1 }}>
                            <Stack direction='row' justifyContent='space-between' alignItems='center' gap={1}>
                              <Typography variant='body2' fontWeight={600}>
                                {item.title}
                              </Typography>
                              <Typography variant='caption' color='text.secondary' sx={{ whiteSpace: 'nowrap' }}>
                                {item.due}
                              </Typography>
                            </Stack>
                            <Stack direction='row' spacing={0.75} alignItems='center' sx={{ mt: 0.75, flexWrap: 'wrap' }}>
                              <Typography variant='caption' color='text.secondary'>
                                {item.owner}
                              </Typography>
                              <Chip size='small' label={item.project} variant='outlined' />
                              <Chip size='small' label={item.status} color={item.status.toLowerCase().includes('awaiting') ? 'warning' : 'info'} />
                            </Stack>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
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
          <Stack direction='row' alignItems='center' justifyContent='space-between' px={3} pt={3} pb={2}>
            <Typography variant='h6'>All Open Items</Typography>
            <Typography variant='caption' color='text.secondary'>
              Chronological list
            </Typography>
          </Stack>
          <Divider />
          <Box sx={{ px: 2.5, py: 1 }}>
            <Stack divider={<Divider flexItem />}>
              {filteredItems.map(item => (
                <Box key={item.id} sx={{ py: 1.25 }}>
                  <Stack direction='row' justifyContent='space-between' alignItems='center' gap={1}>
                    <Typography variant='body2' fontWeight={600}>
                      {item.project} — {item.title}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' sx={{ whiteSpace: 'nowrap' }}>
                      {item.due}
                    </Typography>
                  </Stack>
                  <Stack direction='row' spacing={0.75} sx={{ mt: 0.75, flexWrap: 'wrap' }}>
                    <Chip size='small' label={item.project} variant='outlined' />
                    <Chip size='small' label={item.status} color={item.status.toLowerCase().includes('awaiting') ? 'warning' : 'info'} />
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Box>
        </Box>
        }
      />
    </Stack>
  );
}
