import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height } from '@mui/system';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Q3 2023',
    data: [200, 100, 400, 300, 500, 150, 250],
  },
  {
    name: 'Q4 2023',
    data: [220, 120, 450, 320, 550, 160, 270],
  },
  {
    name: 'Q1 2024',
    data: [210, 110, 420, 310, 520, 155, 260],
  },
  {
    name: 'Q2 2024',
    data: [230, 115, 430, 330, 540, 165, 275],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(4);
  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'bar',
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: 20,
        borderRadius: 8,
        borderRadiusApplication: 'end',
        dataLabels: {
          position: 'top', // top, center, bottom
        },
      },
    },
    colors: chartColors.slice(0, 4),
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
      enabled: false,
      offsetY: -20,
      style: {
        fontSize: '12px',
        colors: ['#304758'],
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
        'Routine inspections',
        'Cleaning & Lubrication',
        'Rapairs',
        'Replacement Parts',
        'Fuel',
        'Consumables',
        'Ground Maintenance',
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
      max: 600,
      stepSize: 100,
      title: {
        text: 'Values are in Dollars ($)',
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

export const LocationMaintenanceChart: FC = () => {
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
