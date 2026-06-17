'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar, Box, Card, CardContent, Divider, Link, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faChevronRight, faClock, faTag, faUser } from '@fortawesome/pro-light-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { ContactsByCategoryChart } from 'src/sections/dashboard/atlas/contacts-by-category-chart';
import { getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { paths } from '@/paths';

interface KpiCard {
  title: string;
  value: string;
  subtitle: string;
  color: string;
  icon: IconProp;
}

interface CategoryItem {
  label: string;
  value: number;
  color: string;
}

interface BarItem {
  label: string;
  value: number;
}

interface ActiveContact {
  initials: string;
  name: string;
  organization: string;
  interactions: number;
}

const KPI_CARDS: KpiCard[] = [
  {
    title: 'Total contacts',
    value: '3,959',
    subtitle: '8 categories · 8 owners',
    color: '#0284C7',
    icon: faUser,
  },
  {
    title: 'Total interactions',
    value: '153,956',
    subtitle: '39 per contact avg',
    color: '#0EA5A4',
    icon: faChartLine,
  },
  {
    title: 'Active in last 24h',
    value: '86',
    subtitle: '2% of total',
    color: '#F59E0B',
    icon: faClock,
  },
  {
    title: 'Categories',
    value: '8',
    subtitle: 'Top: Deal Counterparties (428)',
    color: '#22C55E',
    icon: faTag,
  },
];

const CATEGORIES: CategoryItem[] = [
  { label: 'Deal Counterparties', value: 428, color: '#1E40AF' },
  { label: 'Technology & Platforms', value: 391, color: '#0EA5E9' },
  { label: 'Legal Counsel', value: 342, color: '#14B8A6' },
  { label: 'Audit, Tax & Accounting', value: 214, color: '#F59E0B' },
  { label: 'Investors & Funds', value: 205, color: '#8B5CF6' },
  { label: 'Banks & Lenders', value: 204, color: '#6366F1' },
  { label: 'Financial Advisors', value: 140, color: '#22C55E' },
  { label: 'DIH Internal', value: 59, color: '#94A3B8' },
];

const OWNERS: BarItem[] = [
  { label: 'Ghalia Homsi', value: 658 },
  { label: 'Tareq Mazhar', value: 440 },
  { label: 'Iyad Mazhar', value: 400 },
  { label: 'Omar (Admin)', value: 352 },
  { label: 'Basit Malik', value: 194 },
  { label: 'Philippe Berard', value: 106 },
  { label: 'Will Stocker', value: 105 },
  { label: 'Raja Gedeon', value: 49 },
];

const PROJECTS: BarItem[] = [
  { label: 'MESEC', value: 163 },
  { label: 'COPPER', value: 108 },
  { label: 'INORSA', value: 39 },
  { label: 'TPL', value: 27 },
  { label: 'IKIGAI', value: 24 },
  { label: 'HEIRLOOM', value: 22 },
  { label: 'SUNFLOWER', value: 13 },
  { label: 'GCC TELECOM', value: 4 },
];

const ACTIVE_CONTACTS: ActiveContact[] = [
  { initials: 'DR', name: 'Dan Ryan', organization: 'Digital Infra', interactions: 8881 },
  { initials: 'DA', name: 'Dergacheva, Anastasia', organization: 'Morgan, Lewis & Bockius LLP', interactions: 3661 },
  { initials: 'PB', name: 'Philippe Berard', organization: 'PwrHouseCo', interactions: 2636 },
  { initials: 'AK', name: 'Aya Khirfan', organization: 'Digital Infra', interactions: 2478 },
  { initials: 'NW', name: 'Nick Withers', organization: 'AOShearman', interactions: 2344 },
  { initials: 'GA', name: 'Gus Atiyah', organization: 'Shearman & Sterling LLP', interactions: 2043 },
];

const CATEGORY_TOTAL = CATEGORIES.reduce((sum, item) => sum + item.value, 0);

function HorizontalBarList({ items, barColor }: { items: BarItem[]; barColor: string }) {
  const theme = useTheme();
  const max = Math.max(...items.map(item => item.value));

  return (
    <Stack spacing={1.75} divider={<Divider />}>
      {items.map(item => (
        <Stack key={item.label} direction='row' alignItems='center' spacing={2}>
          <Typography variant='body2' sx={{ minWidth: 130, fontWeight: 600 }}>
            {item.label}
          </Typography>
          <Box sx={{ flex: 1, position: 'relative', height: 8, borderRadius: 1, bgcolor: theme.palette.mode === 'dark' ? 'grey.800' : 'grey.100' }}>
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                width: `${(item.value / max) * 100}%`,
                borderRadius: 1,
                bgcolor: barColor,
              }}
            />
          </Box>
          <Typography variant='body2' sx={{ minWidth: 36, textAlign: 'right', fontWeight: 600 }}>
            {item.value.toLocaleString()}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

function WidgetHeader({ title, meta }: { title: string; meta: ReactNode }) {
  return (
    <>
      <Stack direction='row' alignItems='center' justifyContent='space-between' px={3} pt={3} pb={2}>
        <Typography variant='h6'>{title}</Typography>
        <Typography variant='caption' color='text.secondary'>
          {meta}
        </Typography>
      </Stack>
      <Divider />
    </>
  );
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const contentRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState(360);

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;

    const updateSize = () => {
      const nextHeight = Math.round(node.clientHeight);
      if (nextHeight > 0) {
        setChartSize(nextHeight);
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack>
              <Typography variant='overline' color='text.secondary'>
                DIH ATLAS Dashboard
              </Typography>
              <Typography variant='h2'>Atlas</Typography>
            </Stack>
          }
          showProjectInfo
          subTitle='Deal intelligence across the contact graph'
        />
      );
    }
  }, [isMounted, setComponent]);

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

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 1.5 }}>
        {KPI_CARDS.map(card => (
          <Card key={card.title} sx={{ borderLeft: `3px solid ${card.color}` }}>
            <CardContent sx={{ py: '14px !important' }}>
              <Stack direction='row' justifyContent='space-between' alignItems='flex-start'>
                <Box>
                  <Typography variant='overline' color='text.secondary'>
                    {card.title}
                  </Typography>
                  <Typography variant='h4' sx={{ lineHeight: 1.2 }}>
                    {card.value}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {card.subtitle}
                  </Typography>
                </Box>
                <Avatar sx={{ width: 36, height: 36, bgcolor: alpha(card.color, 0.12), color: card.color }}>
                  <FontAwesomeIcon icon={card.icon} style={{ fontSize: 16 }} />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 2 }}>
        <Box
          sx={{
            height: '100%',
            '& > .MuiCard-root': { height: '100%' },
            '& .MuiCardContent-root': { height: '100% !important' },
            '& .MuiCardContent-root > .MuiStack-root': { height: '100%', width: '100%' },
          }}
        >
          <CustomWidgetCard
            showOnlyContent
            cardHeight='100%'
            cardBackgroundColor='transparent'
            content={
              <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <WidgetHeader title='Contacts by Category' meta='1,983 categorised across 8 categories' />
                <Box
                  ref={contentRef}
                  sx={{
                    flex: 1,
                    minHeight: 360,
                    px: 2.5,
                    pt: 2.5,
                    pb: 2,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <ContactsByCategoryChart categories={CATEGORIES} total={CATEGORY_TOTAL} height={chartSize} />
                </Box>
              </Box>
            }
          />
        </Box>

        <CustomWidgetCard
          showOnlyContent
          cardHeight='auto'
          cardBackgroundColor='transparent'
          content={
            <Box sx={{ width: '100%' }}>
              <WidgetHeader title='Contacts by Owner' meta='8 owners · 2,304 assigned' />
              <Box sx={{ p: 2.5 }}>
                <HorizontalBarList items={OWNERS} barColor={theme.palette.info.main} />
              </Box>
            </Box>
          }
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 2, alignItems: 'stretch' }}>
        <CustomWidgetCard
          showOnlyContent
          cardHeight='100%'
          cardBackgroundColor='transparent'
          content={
            <Box sx={{ width: '100%' }}>
              <WidgetHeader title='Top Projects by Coverage' meta='8 projects ranked by contact count' />
              <Box sx={{ p: 2.5 }}>
                <HorizontalBarList items={PROJECTS} barColor={theme.palette.info.main} />
              </Box>
            </Box>
          }
        />

        <CustomWidgetCard
          showOnlyContent
          cardHeight='100%'
          cardBackgroundColor='transparent'
          content={
            <Box sx={{ width: '100%' }}>
              <Stack direction='row' alignItems='center' justifyContent='space-between' px={3} pt={3} pb={2}>
                <Typography variant='h6'>Most Active Contacts</Typography>
                <Typography variant='caption' color='text.secondary'>
                  Ranked by total interactions ·{' '}
                  <Link href={paths.dashboard.atlasContacts} underline='hover' color='inherit'>
                    View all →
                  </Link>
                </Typography>
              </Stack>
              <Divider />
              <Stack spacing={0} divider={<Divider />} sx={{ px: 2.5 }}>
                {ACTIVE_CONTACTS.map((contact, index) => (
                  <Stack key={contact.name} direction='row' alignItems='center' spacing={1.5} sx={{ py: 1.75 }}>
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        bgcolor: getLighterColorByIndex(index),
                        color: 'text.primary',
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      {contact.initials}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {contact.name}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' noWrap>
                        {contact.organization}
                      </Typography>
                    </Box>
                    <Stack direction='row' alignItems='center' spacing={0.5} sx={{ flexShrink: 0 }}>
                      <Typography variant='body1' sx={{ fontWeight: 700 }}>
                        {contact.interactions.toLocaleString()}
                      </Typography>
                      <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 12, opacity: 0.5 }} />
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </Box>
          }
        />
      </Box>
    </Stack>
  );
}
