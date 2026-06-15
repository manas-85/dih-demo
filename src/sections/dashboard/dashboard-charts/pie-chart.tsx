import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import useMediaQuery from '@mui/material/useMediaQuery';
import { height } from '@mui/system';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [120, 160, 190, 90];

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
    labels: ['Mid-Atlantic', 'Southeast', 'Great Lakes', 'Northeast'],
    colors: chartColors.slice(0, 4),
    legend: {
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
      labels: {
        colors:
          theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black,
        useSeriesColors: false,
      },
    },
    responsive: [
      {
        breakpoint: 1930,
        options: {
          chart: {
            width: isFeatureEnabled ? 500 : 600,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 100,
            },
          },
          legend: {
            itemMargin: {
              horizontal: 15,
            },
          },
        },
      },
      {
        breakpoint: 1610,
        options: {
          chart: {
            width: isFeatureEnabled ? 450 : 500,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 90,
            },
          },
          legend: {
            itemMargin: {
              horizontal: 10,
            },
          },
        },
      },
      {
        breakpoint: 1450,
        options: {
          chart: {
            width: isFeatureEnabled ? 540 : 500,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 80,
            },
          },
          legend: {
            width: '100%',
            itemMargin: {
              horizontal: 10,
            },
          },
        },
      },
      {
        breakpoint: 1370,
        options: {
          chart: {
            width: isFeatureEnabled ? 500 : 500,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 60,
            },
          },
          legend: {
            width: '100%',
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
            width: 400,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 40,
            },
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
      show: false,
      strokeDashArray: 4,
    },
  };
};

export const DashboardPieChart: FC = () => {
  const chartOptions = useChartOptions();
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  const getDrawerOpenWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 620;
    } else if (laptopSize && !laptopSmallSize) {
      return 540;
    } else if (laptopSmallSize) {
      return 490;
    } else {
      return 750;
    }
  };

  const getDrawerCloseWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 730;
    } else if (laptopSize && !laptopSmallSize) {
      return 640;
    } else if (laptopSmallSize) {
      return 610;
    } else {
      return 870;
    }
  };

  const drawerOpenResponsiveHalfWidth = getDrawerOpenWidth(macSize, laptopSize, laptopSmallSize);
  const drawerCloseResponsiveHalfWidth = getDrawerCloseWidth(macSize, laptopSize, laptopSmallSize);

  return (
    <Chart
      width={isFeatureEnabled ? drawerCloseResponsiveHalfWidth : drawerOpenResponsiveHalfWidth}
      height={'auto'}
      options={chartOptions}
      series={ChartSLabels}
      type="pie"
    />
  );
};
