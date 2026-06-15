import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'AT&T',
    data: [5200, 5100, 5250, 4900, 5000, 5120],
  },
  {
    name: 'Verizon',
    data: [4200, 4100, 4000, 4250, 4500, 4300],
  },
  {
    name: 'Dish',
    data: [4507, 4510, 4600, 4400, 4350, 4000],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(3);
  return {
    chart: {
      width: '100%',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'line',
      group: 'social',
      toolbar: {
        show: false,
      },
    },
    colors: chartColors.slice(0, 3),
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
        colors: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        useSeriesColors: false,
      },
    },
    markers: {
      size: 6,
      shape: 'circle',
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'straight',
      width: 2,
    },
    xaxis: {
      title: {
        style: {
          fontSize: '14px',
          fontWeight: 600,
          color: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        },
      },
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      labels: {
        style: {
          colors: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        },
      },
    },
    yaxis: {
      min: 1000,
      max: 6000,
      title: {
        text: 'USD',
        style: {
          fontSize: '14px',
          fontWeight: 600,
          color: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        },
      },
      labels: {
        style: {
          colors: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        },
      },
    },
    responsive: [
      {
        breakpoint: 1610,
        options: {
          chart: {
            width: '100%',
          },
          legend: {
            itemMargin: {
              horizontal: 10,
            },
          },
        },
      },
      {
        breakpoint: 450,
        options: {
          chart: {
            width: '100%',
          },
          legend: {
            width: '100%',
            itemMargin: {
              horizontal: 10,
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

export const LocationProfitabilityChart: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Box
      sx={{
        width: '100%',
        height: { xl: 'calc(100% - 84px)', md: '474px', xs: '474px' },
        '& .apexcharts-canvas': {
          width: '100% !important',
        },
      }}
    >
      <Chart width='100%' height='100%' sx={{ width: '100%', height: '100%' }} options={chartOptions} series={ChartSLabels} type='line' />
    </Box>
  );
};
