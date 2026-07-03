import { useMemo, type FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

interface CategoryItem {
  label: string;
  value: number;
  color?: string;
}

interface ContactsByCategoryChartProps {
  categories: CategoryItem[];
  total: number;
  height?: number;
}

export const ContactsByCategoryChart: FC<ContactsByCategoryChartProps> = ({ categories, total, height = 360 }) => {
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down('md'));
  const chartColors = useChartColors(categories.length);
  const textColor = theme.palette.mode === 'dark' ? theme.palette.text.primary : theme.palette.common.black;
  const chartHeight = isCompact ? Math.max(height, 380) : height;

  const chartOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        fontFamily: theme.typography.fontFamily,
        type: 'donut',
        toolbar: { show: false },
        height: chartHeight,
        redrawOnParentResize: true,
      },
      labels: categories.map(item => item.label),
      colors: chartColors,
      legend: {
        show: true,
        position: isCompact ? 'bottom' : 'right',
        horizontalAlign: isCompact ? 'center' : undefined,
        offsetY: isCompact ? 4 : Math.round(chartHeight * 0.12),
        markers: {
          width: 16,
          height: 4,
          radius: 6,
          offsetX: -4,
        },
        itemMargin: {
          horizontal: isCompact ? 8 : 12,
          vertical: isCompact ? 4 : 6,
        },
        labels: {
          colors: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          useSeriesColors: false,
        },
        formatter: (seriesName, opts) => {
          const value = categories[opts.seriesIndex]?.value ?? 0;
          return `${seriesName}<span style="display:inline-block;margin-left:12px;font-weight:700;">${value.toLocaleString()}</span>`;
        },
      },
      dataLabels: { enabled: false },
      stroke: {
        width: 2,
        colors: [theme.palette.background.paper],
      },
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              name: {
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
              },
              value: {
                color: textColor,
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
                fontWeight: 700,
                formatter: (val: string) => Math.round(Number(val)).toLocaleString(),
              },
              total: {
                color: textColor,
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                formatter(w: { globals: { seriesTotals: number[] } }) {
                  return w.globals.seriesTotals.reduce((sum, value) => sum + value, 0).toLocaleString();
                },
                label: 'Total Count',
                show: true,
                showAlways: true,
              },
            },
          },
        },
      },
      tooltip: {
        theme: theme.palette.mode,
        y: {
          formatter: value => value.toLocaleString(),
        },
      },
    }),
    [categories, chartColors, chartHeight, isCompact, textColor, theme.palette.common.black, theme.palette.mode, theme.palette.text.secondary, theme.typography.fontFamily, total]
  );

  return (
    <Box sx={{ position: 'relative', width: '100%', height: chartHeight, minWidth: 0 }}>
      <Chart
        width='100%'
        height={chartHeight}
        options={chartOptions}
        series={categories.map(item => item.value)}
        type='donut'
        sx={{
          width: '100%',
          height: chartHeight,
          minWidth: 0,
          '& .apexcharts-legend': {
            maxHeight: isCompact ? 'none' : undefined,
            overflow: isCompact ? 'visible' : undefined,
          },
          '& .apexcharts-legend-text': {
            width: '100%',
          },
        }}
      />
    </Box>
  );
};
