import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: '',
    data: [30, 40, 30, 50, 20, 35, 30, 40, 20, 30],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(1);
  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'area',
      sparkline: {
        enabled: true,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'straight',
      width: 1,
    },
    colors: chartColors.slice(0, 1),
    fill: {
      opacity: 0.1,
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
      crosshairs: {
        width: 1,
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
      min: 0,
    },
    responsive: [
      {
        breakpoint: 1600,
        options: {
          chart: {
            width: 200,
            height: 70,
          },
        },
      },
    ],
  };
};

export const LocationAvailabilityChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={250}
      height={80}
      options={chartOptions}
      series={ChartSLabels}
      type="area"
    />
  );
};
