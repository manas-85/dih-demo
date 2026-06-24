'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar, Box, Card, CardContent, Divider, Link, Stack, Typography, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { alpha, useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faChevronRight, faClock, faTag, faUser } from '@fortawesome/pro-light-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useChartColors } from 'src/lib/hooks/use-chart-colors';
import { pageTopDividerInsetSx } from '@/lib/theme/dashboard-module-theme';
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
  icon: IconProp;
}

interface CategoryItem {
  label: string;
  value: number;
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
    icon: faUser,
  },
  {
    title: 'Total interactions',
    value: '153,956',
    subtitle: '39 per contact avg',
    icon: faChartLine,
  },
  {
    title: 'Active in last 24h',
    value: '86',
    subtitle: '2% of total',
    icon: faClock,
  },
  {
    title: 'Categories',
    value: '8',
    subtitle: 'Top: Deal Counterparties (428)',
    icon: faTag,
  },
];

const CATEGORIES: CategoryItem[] = [
  { label: 'Deal Counterparties', value: 428 },
  { label: 'Technology & Platforms', value: 391 },
  { label: 'Legal Counsel', value: 342 },
  { label: 'Audit, Tax & Accounting', value: 214 },
  { label: 'Investors & Funds', value: 205 },
  { label: 'Banks & Lenders', value: 204 },
  { label: 'Financial Advisors', value: 140 },
  { label: 'DIH Internal', value: 59 },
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
        <Stack
          key={item.label}
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={{ xs: 0.75, sm: 2 }}
        >
          <Typography variant='body2' sx={{ minWidth: { sm: 130 }, fontWeight: 600 }}>
            {item.label}
          </Typography>
          <Stack direction='row' alignItems='center' spacing={2} sx={{ flex: 1, minWidth: 0 }}>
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
            <Typography variant='body2' sx={{ minWidth: 36, textAlign: 'right', fontWeight: 600, flexShrink: 0 }}>
              {item.value.toLocaleString()}
            </Typography>
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}

function WidgetHeader({ title, meta }: { title: string; meta: ReactNode }) {
  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent='space-between'
        spacing={{ xs: 0.5, sm: 1 }}
        px={{ xs: 2, sm: 3 }}
        pt={3}
        pb={2}
        sx={{ minWidth: 0 }}
      >
        <Typography variant='h6' sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
          {title}
        </Typography>
        <Typography variant='caption' color='text.secondary' sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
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
  const isMdDown = useMediaQuery((muiTheme: Theme) => muiTheme.breakpoints.down('md'));
  const { setComponent } = useUI<UiContextType>();
  const kpiAccentColors = useChartColors(KPI_CARDS.length);
  const contentRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState(360);

  useEffect(() => {
    if (isMdDown) return;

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
  }, [isMdDown]);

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
    <Stack
      spacing={2.5}
      sx={{
        px: { xs: 1.5, md: 2.5 },
        py: { xs: 1.5, md: 2 },
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        overflowX: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      <Box sx={pageTopDividerInsetSx} />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 1.5, width: '100%', minWidth: 0 }}>
        {KPI_CARDS.map((card, index) => (
          <Card key={card.title} sx={{ borderLeft: `3px solid ${kpiAccentColors[index]}`, minWidth: 0 }}>
            <CardContent sx={{ py: '14px !important', px: { xs: 2, sm: 2.5 } }}>
              <Stack direction='row' justifyContent='space-between' alignItems='flex-start' spacing={1}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant='overline' color='text.secondary'>
                    {card.title}
                  </Typography>
                  <Typography variant='h4' sx={{ lineHeight: 1.2, fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
                    {card.value}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' sx={{ wordBreak: 'break-word' }}>
                    {card.subtitle}
                  </Typography>
                </Box>
                <Avatar sx={{ width: 36, height: 36, bgcolor: alpha(kpiAccentColors[index], 0.12), color: kpiAccentColors[index] }}>
                  <FontAwesomeIcon icon={card.icon} style={{ fontSize: 16 }} />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 2, width: '100%', minWidth: 0 }}>
        <Box
          sx={{
            height: '100%',
            minWidth: 0,
            '& > .MuiCard-root': { height: '100%' },
            '& .MuiCardContent-root': { height: { md: '100% !important' } },
            '& .MuiCardContent-root > .MuiStack-root': { height: { md: '100%' }, width: '100%' },
          }}
        >
          <CustomWidgetCard
            showOnlyContent
            cardHeight='100%'
            cardBackgroundColor='transparent'
            content={
              <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <WidgetHeader title='Contacts by Category' meta='1,983 categorised across 8 categories' />
                <Box
                  ref={contentRef}
                  sx={{
                    flex: 1,
                    minHeight: { xs: 440, md: 360 },
                    px: { xs: 1, sm: 2.5 },
                    pt: { xs: 1.5, sm: 2.5 },
                    pb: { xs: 2, sm: 2 },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    minWidth: 0,
                    overflow: 'visible',
                  }}
                >
                  <ContactsByCategoryChart
                    categories={CATEGORIES}
                    total={CATEGORY_TOTAL}
                    height={isMdDown ? 440 : chartSize}
                  />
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
            <Box sx={{ width: '100%', minWidth: 0 }}>
              <WidgetHeader title='Contacts by Owner' meta='8 owners · 2,304 assigned' />
              <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                <HorizontalBarList items={OWNERS} barColor={theme.palette.info.main} />
              </Box>
            </Box>
          }
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' }, gap: 2, alignItems: 'stretch', width: '100%', minWidth: 0 }}>
        <CustomWidgetCard
          showOnlyContent
          cardHeight='100%'
          cardBackgroundColor='transparent'
          content={
            <Box sx={{ width: '100%', minWidth: 0 }}>
              <WidgetHeader title='Top Projects by Coverage' meta='8 projects ranked by contact count' />
              <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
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
            <Box sx={{ width: '100%', minWidth: 0 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent='space-between'
                spacing={{ xs: 0.5, sm: 1 }}
                px={{ xs: 2, sm: 3 }}
                pt={3}
                pb={2}
              >
                <Typography variant='h6' sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  Most Active Contacts
                </Typography>
                <Typography variant='caption' color='text.secondary' sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                  Ranked by total interactions ·{' '}
                  <Link href={paths.dashboard.atlasContacts} underline='hover' color='inherit'>
                    View all →
                  </Link>
                </Typography>
              </Stack>
              <Divider />
              <Stack spacing={0} divider={<Divider />} sx={{ px: { xs: 2, sm: 2.5 } }}>
                {ACTIVE_CONTACTS.map((contact, index) => (
                  <Stack
                    key={contact.name}
                    direction='row'
                    alignItems='center'
                    spacing={1.5}
                    sx={{ py: 1.75, minWidth: 0 }}
                  >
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
