import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height } from '@mui/system';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [40, 30, 30];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(3);
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));

  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'donut',
      toolbar: {
        show: false,
      },
    },
    labels: ['Completed', 'In Progress', 'TO DO'],
    colors: chartColors.slice(0, 3),
    legend: {
      height: 40,
      position: 'bottom',
      horizontalAlign: 'center',
      offsetY: 16,
      /* formatter: function (seriesName, opts) {
        return [seriesName, '<strong>', opts.w.globals.series[opts.seriesIndex], '</strong>'];
      }, */
      markers: {
        width: 16,
        height: 4,
        radius: 6,
        offsetX: -4,
      },
      itemMargin: {
        horizontal: 20,
        vertical: 0,
      },
      labels: {
        colors:
          theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        useSeriesColors: false,
      },
    },
    responsive: [
      {
        breakpoint: 1600,
        options: {
          chart: {
            width: tabletSize && !mobileSize ? 475 : mobileSize ? 375 : 500,
            height: 300,
          },
          legend: {
            height: 40,
          },
        },
      },
    ],
    fill: {
      opacity: 1,
    },
    grid: {
      show: false,
      strokeDashArray: 4,
    },
  };
};

export const TicketsDashboardDonutChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={500}
      height={400}
      sx={{ mx: 'auto' }}
      options={chartOptions}
      series={ChartSLabels}
      type="donut"
    />
  );
};
