import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [{ name: '', data: [100, 90, 78, 64, 46, 37, 29, 18] }];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(1);
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));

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
        borderRadius: 8,
        barHeight: 16,
        borderRadiusApplication: 'end',
        horizontal: true,
        dataLabels: {
          position: 'top', // top, center, bottom
        },
      },
    },
    dataLabels: {
      enabled: true,
      offsetX: 30,
      style: {
        fontSize: '12px',
        colors: [
          theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        ],
      },
    },
    xaxis: {
      min: 0,
      max: 110,
      categories: [
        'Site & Structural',
        'Power',
        'Regulatory',
        'Leasing',
        'Zoning & Permits',
        'Equipment',
        'NTP',
        'Construction',
      ],
      title: {
        text: 'Percentage',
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
        show: true,
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
    },
    yaxis: {
      title: {
        text: 'Milestone',
        offsetX: 4,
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
        show: true,
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
    },
    colors: chartColors.slice(0, 1),
    responsive: [
      {
        breakpoint: 1600,
        options: {
          chart: {
            width: tabletSize && !mobileSize ? 425 : mobileSize ? 375 : 500,
            height: 300,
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

export const TicketsDashboardHorizantalBarChart: FC = () => {
  const chartOptions = useChartOptions();
  const theme = useTheme();
  const macSize = useMediaQuery(theme.breakpoints.up(1601));

  return (
    <Chart
      width={macSize ? '750px' : '600px'}
      height={400}
      options={chartOptions}
      series={ChartSLabels}
      type="bar"
    />
  );
};
