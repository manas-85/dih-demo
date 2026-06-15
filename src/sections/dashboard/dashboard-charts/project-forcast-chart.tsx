import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { height } from '@mui/system';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Forecast Start Date',
    data: [1, 2, 3, 4, 5, 6, 7, 7, 9, 10],
  },
  {
    name: 'Actual Start Date',
    data: [2, 3, 2, 5, 6, 8, 6, 8, 10, 11],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(2);
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));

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
        columnWidth: 40,
        borderRadius: 4,
        borderRadiusApplication: 'end',
        dataLabels: {
          position: 'top', // top, center, bottom
        },
      },
    },
    colors: chartColors.slice(0, 2),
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
        colors:
          theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        useSeriesColors: false,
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
      categories: [
        'RAD Center Information',
        'RFDS',
        'Colo App Submission',
        'Colo App Acceptance',
        'Mod Design',
        'Stampted/Final CD',
        'Power Design',
        'Power Walk',
        'Power Installation',
        'Legal Review',
      ],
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
      min: 0,
      max: 12,
      stepSize: 1,
      title: {
        text: 'Week(s)',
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
    responsive: [
      {
        // breakpoint: 1601,
        options: {
          chart: {
            width:
              tabletSize && !macSize && !laptopSize ? 930 : macSize && !laptopSize ? 900 : 1080,
            height: 335,
          },
          markers: {
            size: 12,
          },
          plotOptions: {
            bar: {
              columnWidth: 30,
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

export const ProjectForcastChart: FC = () => {
  const chartOptions = useChartOptions();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  return (
    <Chart
      width={
        macSize && !laptopSize ? 1230 : laptopSize && !tabletSize ? 1070 : tabletSize ? 930 : 1560
      }
      height={436}
      options={chartOptions}
      series={ChartSLabels}
      type="bar"
    />
  );
};
