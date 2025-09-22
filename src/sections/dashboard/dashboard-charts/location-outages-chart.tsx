import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import useMediaQuery from '@mui/material/useMediaQuery';

const ChartSLabels = [
  {
    name: 'Power Failure',
    data: [
      [1, 5],
      [2, 5.5],
      [3, 6],
      [4, 4],
      [5, 6.5],
      [6, 6],
    ],
  },
  {
    name: 'Excessive IF Bit Error',
    data: [
      [1, 7],
      [2, 6],
      [3, 4.5],
      [4, 5],
      [5, 7],
      [6, 8],
    ],
  },
  {
    name: 'High Temperature',
    data: [
      [1, 7],
      [2, 8],
      [3, 10],
      [4, 9],
      [5, 8],
      [6, 9],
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
    colors: ['#EF476F', '#4CB140', '#1982C4'],
    legend: {
      show: true,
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
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      labels: {
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
      /* tickAmount: 10,
      labels: {
        show: true,
        formatter: function (val) {
          return parseFloat(val).toFixed(1);
        },
      }, */
    },
    yaxis: {
      min: 0,
      max: 10,
      title: {
        text: 'Hours',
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
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
      /* labels: {
        formatter: function (val) {
          return '$' + val + '%';
        },
        style: {
          fontSize: '12px',
          fontWeight: 400,
        },
      }, */
    },
    responsive: [
      {
        breakpoint: 1930,
        options: {
          chart: {
            width: isFeatureEnabled ? 1570 : 1780,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 100,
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
        breakpoint: 1610,
        options: {
          chart: {
            width: isFeatureEnabled ? 1250 : 1470,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 60,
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
            width: isFeatureEnabled ? 1100 : 1300,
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
        breakpoint: 1370,
        options: {
          chart: {
            width: isFeatureEnabled ? 1000 : 1240,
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

export const LocationOutagesChart: FC = () => {
  const chartOptions = useChartOptions();
  const theme = useTheme();
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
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

  const getDrawerOpenFullWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 1250;
    } else if (laptopSize && !laptopSmallSize) {
      return 1050;
    } else if (laptopSmallSize) {
      return 950;
    } else {
      return 1500;
    }
  };

  const getDrawerCloseFullWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 1450;
    } else if (laptopSize && !laptopSmallSize) {
      return 1300;
    } else if (laptopSmallSize) {
      return 1240;
    } else {
      return 1800;
    }
  };

  const drawerOpenResponsiveHalfWidth = getDrawerOpenWidth(macSize, laptopSize, laptopSmallSize);
  const drawerCloseResponsiveHalfWidth = getDrawerCloseWidth(macSize, laptopSize, laptopSmallSize);
  const drawerOpenResponsiveFullWidth = getDrawerOpenFullWidth(
    macSize,
    laptopSize,
    laptopSmallSize
  );
  const drawerCloseResponsiveFullWidth = getDrawerCloseFullWidth(
    macSize,
    laptopSize,
    laptopSmallSize
  );

  return (
    <Chart
      width={isFeatureEnabled ? drawerOpenResponsiveFullWidth : drawerCloseResponsiveFullWidth}
      height={450}
      options={chartOptions}
      series={ChartSLabels}
      type="scatter"
    />
  );
};
