import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height } from '@mui/system';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Routine Inspections',
    data: [1200, 1420, 1210, 1230, 1500, 1650],
  },
  {
    name: 'Cleaning & Lubrication',
    data: [800, 720, 910, 950, 990, 980],
  },
  {
    name: 'Repairs',
    data: [800, 850, 860, 900, 1260, 1435],
  },
  {
    name: 'Replacement Parts',
    data: [700, 620, 820, 930, 990, 1025],
  },
  {
    name: 'Fuel',
    data: [2500, 2550, 2520, 2700, 2800, 2800],
  },
  {
    name: 'Consumables',
    data: [750, 770, 900, 940, 980, 950],
  },
  {
    name: 'Ground Maintenance',
    data: [950, 970, 980, 950, 980, 960],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(7);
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
        horizontal: true,
        columnWidth: 30,
        borderRadius: 4,
        borderRadiusApplication: 'end',
        dataLabels: {
          position: 'center', // top, center, bottom
        },
      },
    },
    colors: chartColors.slice(0, 7),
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
      textAnchor: 'middle',
      style: {
        fontSize: '12px',
        colors: [theme.palette.common.black],
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['white'],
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
      categories: ['Jan 24', 'Feb 24', 'Mar 24', 'Apr 24', 'May 24', 'Jun 24'],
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
            width: 1079,
            height: 400,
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

export const LocationMaintenanceMonthlyChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={1559}
      height={490}
      options={chartOptions}
      series={ChartSLabels}
      type="bar"
    />
  );
};
