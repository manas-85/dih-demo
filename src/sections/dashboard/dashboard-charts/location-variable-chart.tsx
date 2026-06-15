import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import { height } from '@mui/system';

const ChartSLabels = [30];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(1);

  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'radialBar',
      background: 'transparent',
      redrawOnParentResize: false,
      redrawOnWindowResize: false,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      radialBar: {
        dataLabels: {
          name: {
            show: false,
            fontSize: '12px',
            fontWeight: 400,
            offsetY: 0,
            /* color: theme.palette.text.secondary, */
          },
          value: {
            fontSize: '18px',
            color:
              theme.palette.mode === 'dark'
                ? theme.palette.text.secondary
                : theme.palette.common.black,
            fontWeight: 600,
            offsetY: -10,
          },
        },
        endAngle: 90,
        hollow: {
          size: '50%',
        },
        startAngle: -90,
        track: {
          background:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.darkest
              : theme.palette.neutral[300],
          strokeWidth: '100%',
        },
      },
    },
    stroke: {
      lineCap: 'round',
    },
    /* theme: {
      mode: theme.palette.mode,
    }, */
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: false,
    },
    responsive: [
      {
        breakpoint: 1600,
        options: {
          chart: {
            width: 220,
            height: 180,
          },
        },
      },
    ],
    fill: {
      colors: [chartColors[0]],
      opacity: 1,
    },
    grid: {
      show: false,
      strokeDashArray: 4,
    },
  };
};

export const LocationVariableChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={350}
      height={250}
      options={chartOptions}
      series={ChartSLabels}
      type="radialBar"
    />
  );
};
