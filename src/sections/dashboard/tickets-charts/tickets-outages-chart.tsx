import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Power Failure',
    data: [
      [1, 5],
      [2, 5.5],
      [3, 6],
      [4, 4],
      [5, 6.5],
      [6, 6],
    ],
  },
  {
    name: 'Excessive IF Bit Error',
    data: [
      [1, 7],
      [2, 6],
      [3, 4.5],
      [4, 5],
      [5, 7],
      [6, 8],
    ],
  },
  {
    name: 'High Temperature',
    data: [
      [1, 7],
      [2, 8],
      [3, 10],
      [4, 9],
      [5, 8],
      [6, 9],
    ],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(3);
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
    colors: chartColors.slice(0, 3),
    legend: {
      show: true,
      height: 40,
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
      labels: {
        colors:
          theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        useSeriesColors: false,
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
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      labels: {
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
      /* tickAmount: 10,
      labels: {
        show: true,
        formatter: function (val) {
          return parseFloat(val).toFixed(1);
        },
      }, */
    },
    yaxis: {
      min: 0,
      max: 10,
      title: {
        text: 'Hours',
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
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
      /* labels: {
        formatter: function (val) {
          return '$' + val + '%';
        },
        style: {
          fontSize: '12px',
          fontWeight: 400,
        },
      }, */
    },
    responsive: [
      {
        breakpoint: 1600,
        options: {
          chart: {
            width: 1096,
            height: 400,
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

export const TicketsOutagesChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={1576}
      height={500}
      options={chartOptions}
      series={ChartSLabels}
      type="scatter"
    />
  );
};
