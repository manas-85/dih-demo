import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height } from '@mui/system';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: '',
    data: [15, 5, 6, 4],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(1);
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
        columnWidth: 10,
      },
    },
    colors: chartColors.slice(0, 1),
    legend: {
      show: true,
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
    tooltip: {
      fixed: {
        enabled: true,
        position: 'topRight',
        offsetX: 30,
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
      categories: ['Due Payments', 'Expired Leases', 'Awaiting Approval', 'Hold'],
      labels: {
        show: false,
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
      labels: {
        show: false,
      },
    },
    fill: {
      opacity: 1,
    },
    grid: {
      show: false,
      strokeDashArray: 4,
    },
  };
};

export const TicketsDashboardBarChartLeaseSmall: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Chart
      width={80}
      height={100}
      options={chartOptions}
      series={ChartSLabels}
      type="bar"
    />
  );
};
