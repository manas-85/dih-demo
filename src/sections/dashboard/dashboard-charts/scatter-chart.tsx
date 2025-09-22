import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Chart } from 'src/components/chart';

const ChartSLabels = [
  {
    name: 'Due Payments',
    data: [
      [1, 5],
      [10, 25],
      [15, 10],
      [20, 5],
      [16, 20],
      [25, 10],
      [30, 30],
      [15, 5],
      [50, 20],
      [40, 10],
    ],
  },
  {
    name: 'Expired Leases',
    data: [
      [4, 10],
      [10, 30],
      [15, 15],
      [20, 20],
      [16, 10],
      [25, 30],
      [30, 35],
      [12, 8],
      [60, 20],
      [80, 10],
    ],
  },
  {
    name: 'Awaiting Approval',
    data: [
      [15, 10],
      [10, 10],
      [18, 20],
      [30, 22],
      [40, 30],
      [24, 16],
      [80, 20],
      [90, 10],
      [60, 28],
      [100, 16],
    ],
  },
  {
    name: 'Hold',
    data: [
      [60, 40],
      [30, 30],
      [50, 44],
      [60, 35],
      [70, 26],
      [20, 20],
      [70, 10],
      [90, 30],
      [60, 5],
      [100, 25],
    ],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  return {
    chart: {
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'scatter',
      zoom: {
        enabled: true,
        type: 'xy',
      },
      toolbar: {
        show: false,
      },
    },
    colors: ['#1566AA', '#528FC2', '#0E5896', '#73B1E9', '#98BCDB'],
    legend: {
      show: false,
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
      tickAmount: 10,
      labels: {
        show: false,
        formatter: function (val) {
          return parseFloat(val).toFixed(1);
        },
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
        style: {
          fontSize: '14px',
          fontWeight: 600,
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
      logBase: 10,
      min: 0,
      max: 80,
      labels: {
        formatter: function (val) {
          return '$' + val + '%';
        },
        style: {
          fontSize: '12px',
          fontWeight: 400,
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
    },
    responsive: [
      {
        breakpoint: 1930,
        options: {
          chart: {
            width: isFeatureEnabled ? 750 : 870,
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
            width: isFeatureEnabled ? 620 : 730,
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
            width: isFeatureEnabled ? 540 : 640,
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
            width: isFeatureEnabled ? 500 : 610,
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
      show: true,
      strokeDashArray: 4,
    },
  };
};

export const DashboardScatterChart: FC = () => {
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
      type="scatter"
    />
  );
};
