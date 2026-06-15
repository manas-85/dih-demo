import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Created',
    data: [1, 0, 2, 4, 3, 2],
  },
  {
    name: 'Approved',
    data: [3, 2, 4, 6, 5, 4],
  },
  {
    name: 'Rejected',
    data: [2, 1, 3, 5, 4, 3],
  },
  {
    name: 'Completed',
    data: [5, 4, 6, 8, 7, 6],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(4);
  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'line',
      group: 'social',
      toolbar: {
        show: false,
      },
    },
    colors: chartColors.slice(0, 4),
    legend: {
      height: 40,
      position: 'bottom',
      horizontalAlign: 'center',
      offsetY: 20,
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
    markers: {
      size: 6,
      shape: 'circle',
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'straight',
      width: 2,
    },
    yaxis: {
      title: {
        style: {
          fontSize: '14px',
          fontWeight: 600,
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
      labels: {
        show: true,
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
    },
    xaxis: {
      title: {
        style: {
          fontSize: '14px',
          fontWeight: 600,
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
      categories: ['1 Jul', '2 Jul', '3 Jul', '4 Jul', '5 Jul', '6 Jul'],
      labels: {
        show: true,
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
    },
    responsive: [
      {
        breakpoint: 1600,
        options: {
          chart: {
            width: 500,
          },
          plotOptions: {
            bar: {
              borderRadius: 6,
              columnWidth: 14,
            },
          },
        },
      },
    ],
    fill: {
      opacity: 1,
    },
    grid: {
      show: true,
      strokeDashArray: 4,
    },
  };
};

export const TicketsDashboardLineChartDaily: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={775}
      height={'auto'}
      options={chartOptions}
      series={ChartSLabels}
      type="line"
    />
  );
};
