import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

type ChartSeries = number[];

const chartSeries: ChartSeries = [25];

type ProjectProgressProps = {
  label?: string;
};

const useChartOptions = (label: string = 'Completed'): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(1);
  return {
    chart: {
      background: 'transparent',
      redrawOnParentResize: false,
      redrawOnWindowResize: false,
    },
    colors: chartColors.slice(0, 1),
    fill: {
      opacity: 1,
      type: 'solid',
    },
    grid: {
      padding: {
        bottom: 0,
        left: 0,
        right: 0,
        top: 0,
      },
    },
    labels: [label],
    plotOptions: {
      radialBar: {
        dataLabels: {
          name: {
            fontSize: '12px',
            fontWeight: 400,
            offsetY: 0,
            /* color: theme.palette.text.secondary, */
          },
          value: {
            fontSize: '24px',
            fontWeight: 600,
            offsetY: -40,
          },
        },
        endAngle: 90,
        hollow: {
          size: '60%',
        },
        startAngle: -90,
        track: {
          background:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.dark
              : theme.palette.primary.light,
          strokeWidth: '100%',
        },
      },
    },
    states: {
      active: {
        filter: {
          type: 'none',
        },
      },
      hover: {
        filter: {
          type: 'none',
        },
      },
    },
    stroke: {
      lineCap: 'round',
    },
    theme: {
      mode: theme.palette.mode,
    },
  };
};

export const ProjectProgress: FC<ProjectProgressProps> = ({ label = 'Completed' }) => {
  const chartOptions = useChartOptions(label);

  return (
    <Chart
      width={200}
      height={220}
      options={chartOptions}
      series={chartSeries}
      type="radialBar"
    />
  );
};
