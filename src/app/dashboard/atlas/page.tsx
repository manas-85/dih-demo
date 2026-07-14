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
import { UiContextType } from 'src/providers/ui';
import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { ContactsByCategoryChart } from 'src/sections/dashboard/atlas/contacts-by-category-chart';
import { getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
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
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, minmax(0, 1fr))' },
  gap: 1.25,
  width: '100%',
  minWidth: 0,
} as const;

const widgetGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' },
  gap: 1.25,
  width: '100%',
  minWidth: 0,
} as const;

function HorizontalBarList({ items, barColor }: { items: BarItem[]; barColor: string }) {
  const theme = useTheme();
  const max = Math.max(...items.map(item => item.value));

  return (
    <Stack divider={<Divider />} spacing={1.25}>
      {items.map(item => (
        <Stack
          key={item.label}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 0.5, sm: 1.5 }}
        >
          <Typography sx={{ ...tableCellSx, fontWeight: 600, minWidth: { sm: 130 } }}>{item.label}</Typography>
          <Stack alignItems='center' direction='row' spacing={1.25} sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? 'grey.800' : 'grey.100', borderRadius: 1, flex: 1, height: 6, position: 'relative' }}>
              <Box
                sx={{
                  bgcolor: barColor,
                  borderRadius: 1,
                  inset: 0,
                  position: 'absolute',
                  width: `${(item.value / max) * 100}%`,
                }}
              />
            </Box>
            <Typography sx={{ ...tableCellSx, flexShrink: 0, fontWeight: 700, minWidth: 36, textAlign: 'right' }}>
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
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent='space-between'
        spacing={{ xs: 0.35, sm: 1 }}
        sx={{ minWidth: 0, px: 1.75, pt: 1.75, pb: 1.25 }}
      >
        <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>{title}</Typography>
        <Typography sx={{ ...captionSx, color: 'text.secondary', textAlign: { xs: 'left', sm: 'right' } }}>{meta}</Typography>
      </Stack>
      <Divider />
    </>
  );
}

export default function Page() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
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
      const nextHeight = Math.min(Math.round(node.clientHeight), 420);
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
            DIH Atlas Dashboard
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
            Atlas
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            Deal intelligence across the contact graph.
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.5}>
        <Box sx={kpiGridSx}>
          {KPI_CARDS.map((card, index) => (
            <Card
              key={card.title}
              sx={{
                ...dashboardElevatedCardSx,
                borderTop: '4px solid',
                borderTopColor: kpiAccentColors[index],
                height: '100%',
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
                  <Box sx={{ minWidth: 0 }}>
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
                    <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75, wordBreak: 'break-word' }}>
                      {card.subtitle}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: alpha(kpiAccentColors[index], 0.12), color: kpiAccentColors[index], height: 32, width: 32 }}>
                    <FontAwesomeIcon icon={card.icon} style={{ fontSize: 14 }} />
                  </Avatar>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Box sx={widgetGridSx}>
          <Card sx={{ ...dashboardElevatedCardSx, height: '100%', minWidth: 0 }}>
            <WidgetHeader title='Contacts by Category' meta='1,983 categorised across 8 categories' />
            <Box
              ref={contentRef}
              sx={{
                alignItems: 'center',
                display: 'flex',
                flex: 1,
                justifyContent: 'center',
                minHeight: { xs: 440, md: 360 },
                minWidth: 0,
                overflow: 'visible',
                pb: { xs: 2, sm: 2 },
                pt: { xs: 1.5, sm: 2 },
                px: { xs: 1, sm: 1.75 },
                width: '100%',
              }}
            >
              <ContactsByCategoryChart categories={CATEGORIES} total={CATEGORY_TOTAL} height={isMdDown ? 440 : chartSize} />
            </Box>
          </Card>

          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
            <WidgetHeader title='Contacts by Owner' meta='8 owners · 2,304 assigned' />
            <Box sx={{ p: 1.75 }}>
              <HorizontalBarList barColor={colors.highlight} items={OWNERS} />
            </Box>
          </Card>
        </Box>

        <Box sx={widgetGridSx}>
          <Card sx={{ ...dashboardElevatedCardSx, height: '100%', minWidth: 0 }}>
            <WidgetHeader title='Top Projects by Coverage' meta='8 projects ranked by contact count' />
            <Box sx={{ p: 1.75 }}>
              <HorizontalBarList barColor={colors.highlight} items={PROJECTS} />
            </Box>
          </Card>

          <Card sx={{ ...dashboardElevatedCardSx, height: '100%', minWidth: 0 }}>
            <Stack
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent='space-between'
              spacing={{ xs: 0.35, sm: 1 }}
              sx={{ minWidth: 0, px: 1.75, pt: 1.75, pb: 1.25 }}
            >
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Most Active Contacts</Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary', textAlign: { xs: 'left', sm: 'right' } }}>
                Ranked by total interactions ·{' '}
                <Link color='inherit' href={paths.dashboard.atlasContacts} underline='hover' sx={{ ...captionSx, fontWeight: 600 }}>
                  View all →
                </Link>
              </Typography>
            </Stack>
            <Divider />
            <Stack divider={<Divider />} spacing={0} sx={{ px: 1.75 }}>
              {ACTIVE_CONTACTS.map((contact, index) => (
                <Stack alignItems='center' direction='row' key={contact.name} spacing={1.25} sx={{ minWidth: 0, py: 1.25 }}>
                  <Avatar
                    sx={{
                      bgcolor: getLighterColorByIndex(index),
                      color: 'text.primary',
                      fontFamily: DIH_FONT_FAMILY,
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                      fontWeight: 700,
                      height: 32,
                      width: 32,
                    }}
                  >
                    {contact.initials}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ ...tableCellSx, fontWeight: 600 }}>{contact.name}</Typography>
                    <Typography noWrap sx={{ ...captionSx, color: 'text.secondary' }}>
                      {contact.organization}
                    </Typography>
                  </Box>
                  <Stack alignItems='center' direction='row' spacing={0.5} sx={{ flexShrink: 0 }}>
                    <Typography sx={{ ...tableCellSx, fontWeight: 700 }}>{contact.interactions.toLocaleString()}</Typography>
                    <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 10, opacity: 0.5 }} />
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </Card>
        </Box>
      </Stack>
    </DashboardPageShell>
  );
}
