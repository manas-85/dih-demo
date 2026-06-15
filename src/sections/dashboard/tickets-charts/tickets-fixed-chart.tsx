import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height, Stack } from '@mui/system';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [12, 9, 9];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(3);
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'donut',
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '60%',
          labels: {
            show: true,
            name: { show: true },
            value: {
              show: true,
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.text.secondary
                  : theme.palette.common.black,
            },
            total: {
              label: 'Tickets Count',
              showAlways: true,
              show: true,
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.text.secondary
                  : theme.palette.common.black,
              formatter: function (w) {
                return w.globals.seriesTotals.reduce((a: any, b: any) => {
                  return a + b;
                }, 0);
              },
            },
          },
        },
      },
    },
    labels: ['High', 'Medium', 'Low'],
    colors: chartColors.slice(0, 3),
    legend: {
      // height: 40,
      position: 'right',
      offsetY: 190,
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
            width: isFeatureEnabled ? 620 : 680,
            height: isFeatureEnabled ? 620 : 680,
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
            width: isFeatureEnabled ? 550 : 580,
            height: isFeatureEnabled ? 550 : 580,
          },
          legend: {
            offsetY: 150,
          },
        },
      },
      {
        breakpoint: 1450,
        options: {
          chart: {
            width: isFeatureEnabled ? 490 : 540,
            height: isFeatureEnabled ? 490 : 540,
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
            width: isFeatureEnabled ? 500 : 530,
            height: isFeatureEnabled ? 500 : 530,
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

export const TicketsFixedChart: FC = () => {
  const theme = useTheme();
  const chartOptions = useChartOptions();

  return (
    <Stack
      alignItems="center"
      sx={{ width: '100%', height: '100%' }}
    >
      <Chart
        width={700}
        height={460}
        options={chartOptions}
        series={ChartSLabels}
        type="donut"
      />
    </Stack>
  );
};
