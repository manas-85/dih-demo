import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height, Stack, width } from '@mui/system';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [40, 20, 5, 35];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(4);
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'pie',
      toolbar: {
        show: false,
      },
    },
    labels: ['Site Access', 'Travel Expense', 'Asset Decommissioning', 'Preventive Maintenance'],
    colors: chartColors.slice(0, 4),
    legend: {
      position: 'right',
      horizontalAlign: 'center',
      offsetY: 160,
      markers: {
        width: 16,
        height: 4,
        radius: 6,
        offsetX: -4,
      },
      labels: {
        colors:
          theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        useSeriesColors: false,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val + '%';
      },
      style: {
        fontSize: '14px',
      },
      dropShadow: {
        enabled: false,
      },
    },
    responsive: [
      {
        breakpoint: 1930,
        options: {
          chart: {
            width: isFeatureEnabled ? 690 : 750,
            height: isFeatureEnabled ? 690 : 750,
          },
          legend: {
            offsetY: isFeatureEnabled ? 150 : 190,
          },
        },
      },
      {
        breakpoint: 1601,
        options: {
          chart: {
            width: isFeatureEnabled ? 600 : 670,
            height: isFeatureEnabled ? 600 : 670,
          },
          legend: {
            offsetY: isFeatureEnabled ? 120 : 150,
          },
        },
      },
      {
        breakpoint: 1450,
        options: {
          chart: {
            width: isFeatureEnabled ? 560 : 610,
            height: isFeatureEnabled ? 560 : 610,
          },
          legend: {
            offsetY: isFeatureEnabled ? 100 : 130,
          },
        },
      },
      {
        breakpoint: 1370,
        options: {
          chart: {
            width: isFeatureEnabled ? 520 : 590,
            height: isFeatureEnabled ? 520 : 590,
          },
          plotOptions: {
            pie: {
              donut: {
                size: '70%',
              },
            },
          },
          legend: {
            offsetY: 100,
          },
        },
      },
      {
        breakpoint: 450,
        options: {
          chart: {
            width: 400,
          },
          plotOptions: {
            pie: {
              donut: {
                size: '70%',
              },
            },
          },
          legend: {
            offsetY: 60,
          },
        },
      },
    ],
    fill: {
      opacity: 1,
    },
    grid: {
      show: false,
      strokeDashArray: 4,
    },
  };
};

export const TicketsDashboardPieChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Stack
      alignItems="center"
      sx={{ width: '100%', height: '100%' }}
    >
      <Chart
        width={700}
        height={488}
        options={chartOptions}
        series={ChartSLabels}
        type="pie"
      />
    </Stack>
  );
};
