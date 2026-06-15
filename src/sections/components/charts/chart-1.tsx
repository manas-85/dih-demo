import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import { useTheme } from '@mui/material/styles';

import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

type ChartSeries = {
  name: string;
  data: (number | null)[];
}[];

const chartSeries: ChartSeries = [
  {
    name: 'This week',
    data: [30, 40, 25, 50, 49, 21, 70, 51],
  },
  {
    name: 'Last week',
    data: [23, 12, 54, 61, 32, 56, 81, 19],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(2);
  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      background: 'transparent',
      toolbar: {
        show: false,
      },
    },
    colors: chartColors.slice(0, 2),
    dataLabels: {
      enabled: false,
    },
    fill: {
      opacity: 1,
      type: 'solid',
    },
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 2,
      xaxis: {
        lines: {
          show: false,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    legend: {
      labels: {
        colors: theme.palette.text.secondary,
      },
      show: true,
    },
    plotOptions: {
      bar: {
        columnWidth: '40%',
      },
    },
    stroke: {
      colors: ['transparent'],
      show: true,
      width: 2,
    },
    theme: {
      mode: theme.palette.mode,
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
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      categories: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      labels: {
        style: {
          colors: theme.palette.text.secondary,
        },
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
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          colors: theme.palette.text.secondary,
        },
      },
    },
  };
};

export const Chart1: FC = () => {
  const chartOptions = useChartOptions();

  return (
    <Box
      sx={{
        backgroundColor: (theme) => (theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.100'),
        p: 3,
      }}
    >
      <Card>
        <CardHeader title="Sales" />
        <CardContent>
          <Chart
            height={300}
            options={chartOptions}
            series={chartSeries}
            type="bar"
          />
        </CardContent>
      </Card>
    </Box>
  );
};
