import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Due Payments',
    data: [
      [1, 5],
      [10, 25],
      [15, 10],
      [20, 5],
      [16, 20],
      [25, 10],
      [30, 30],
      [15, 5],
      [50, 20],
      [40, 10],
    ],
  },
  {
    name: 'Expired Leases',
    data: [
      [4, 10],
      [10, 30],
      [15, 15],
      [20, 20],
      [16, 10],
      [25, 30],
      [30, 35],
      [12, 8],
      [60, 20],
      [80, 10],
    ],
  },
  {
    name: 'Awaiting Approval',
    data: [
      [15, 10],
      [10, 10],
      [18, 20],
      [30, 22],
      [40, 30],
      [24, 16],
      [80, 20],
      [90, 10],
      [60, 28],
      [100, 16],
    ],
  },
  {
    name: 'Hold',
    data: [
      [60, 40],
      [30, 30],
      [50, 44],
      [60, 35],
      [70, 26],
      [20, 20],
      [70, 10],
      [90, 30],
      [60, 5],
      [100, 25],
    ],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(5);
  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'scatter',
      zoom: {
        enabled: true,
        type: 'xy',
      },
      toolbar: {
        show: false,
      },
    },
    colors: chartColors.slice(0, 5),
    legend: {
      show: false,
      height: 22,
      position: 'bottom',
      horizontalAlign: 'center',
      offsetY: 10,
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
      tickAmount: 10,
      labels: {
        show: false,
        formatter: function (val) {
          return parseFloat(val).toFixed(1);
        },
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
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
      logBase: 10,
      min: 0,
      max: 80,
      labels: {
        formatter: function (val) {
          return '$' + val + '%';
        },
        style: {
          fontSize: '12px',
          fontWeight: 400,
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
            height: 320,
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

export const TicketsDashboardScatterChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={775}
      height={436}
      options={chartOptions}
      series={ChartSLabels}
      type="scatter"
    />
  );
};
