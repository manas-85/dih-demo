import { useMemo, type FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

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
  const chartColors = useChartColors(categories.length);
  const textColor = theme.palette.mode === 'dark' ? theme.palette.text.primary : theme.palette.common.black;

  const chartOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        fontFamily: theme.typography.fontFamily,
        type: 'donut',
        toolbar: { show: false },
        height,
        redrawOnParentResize: true,
      },
      labels: categories.map(item => item.label),
      colors: chartColors,
      legend: {
        show: true,
        position: 'right',
        offsetY: Math.round(height * 0.12),
        markers: {
          width: 16,
          height: 4,
          radius: 6,
          offsetX: -4,
        },
        itemMargin: {
          horizontal: 12,
          vertical: 6,
        },
        labels: {
          colors: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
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
              name: { show: true },
              value: {
                show: true,
                color: textColor,
                formatter: (val: string) => Math.round(Number(val)).toLocaleString(),
              },
              total: {
                label: 'Total Count',
                showAlways: true,
                show: true,
                color: textColor,
                formatter(w: { globals: { seriesTotals: number[] } }) {
                  return w.globals.seriesTotals.reduce((sum, value) => sum + value, 0).toLocaleString();
                },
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
    [categories, chartColors, height, textColor, theme.palette.common.black, theme.palette.mode, theme.palette.text.secondary, theme.typography.fontFamily, total]
  );

  return (
    <Box sx={{ position: 'relative', width: '100%', height }}>
      <Chart
        width='100%'
        height={height}
        options={chartOptions}
        series={categories.map(item => item.value)}
        type='donut'
        sx={{
          width: '100%',
          height,
          '& .apexcharts-legend-text': {
            width: '100%',
          },
        }}
      />
    </Box>
  );
};
