import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

type ChartSeries = number[];

const chartSeries: ChartSeries = [100, 0]; // Two values: Completed (70) and Not Completed (30)

type DonutProgressProps = {};

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(1);

  return {
    chart: {
      background: 'transparent', // Ensure the chart background is transparent
      redrawOnParentResize: false,
      redrawOnWindowResize: false,
    },
    colors: [chartColors[0], theme.palette.grey[300]], // Colors for Completed and Not Completed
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
    legend: {
      show: false, // Hide the legend
    },
    plotOptions: {
      pie: {
        donut: {
          size: '60%',
        },
      },
    },
    stroke: {
      lineCap: 'round',
    },
    theme: {
      mode: theme.palette.mode,
    },
    tooltip: {
      enabled: false, // Disable the tooltip
    },
    dataLabels: {
      enabled: false,
      style: {
        fontSize: '14px',
        fontFamily: 'Helvetica, Arial, sans-serif',
        fontWeight: 'bold',
        colors: undefined,
      },
    },
  };
};

export const DonutProgress: FC<DonutProgressProps> = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      options={chartOptions}
      series={chartSeries}
      type="donut"
      width={50}
      height={50}
    />
  );
};
