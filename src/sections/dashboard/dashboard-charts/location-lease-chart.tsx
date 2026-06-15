import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height } from '@mui/system';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Lease Revenue',
    data: [35000, 35000, 35000, 35000, 35000, 35000, 35000, 35000, 35000, 35000, 35000, 35000],
  },
  {
    name: 'Maintenance fees',
    data: [9600, 9850, 9800, 8500, 8250, 8000, 7700, 7900, 8200, 8600, 9500, 9800],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(2);
  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'bar',
      stacked: true,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: 40,
        borderRadius: 4,
        borderRadiusApplication: 'end',
        dataLabels: {
          position: 'center', // top, center, bottom
        },
      },
    },
    colors: chartColors.slice(0, 2),
    legend: {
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
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '12px',
        colors: ['white'],
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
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
      categories: [
        'Jul 23',
        'Aug 23',
        'Sep 23',
        'Oct 23',
        'Nov 23',
        'Dec 23',
        'Jan 24',
        'Feb 24',
        'Mar 24',
        'Apr 24',
        'May 24',
        'Jun 24',
      ],
      labels: {
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
    },
    yaxis: {
      min: 0,
      max: 50000,
      stepSize: 5000,
      title: {
        text: 'USD',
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
              borderRadius: 4,
              columnWidth: 30,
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

export const LocationLeaseChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={775}
      height={'auto'}
      options={chartOptions}
      series={ChartSLabels}
      type="bar"
    />
  );
};
