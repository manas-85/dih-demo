import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import useMediaQuery from '@mui/material/useMediaQuery';

const ChartSLabels = [4500, 200, 300, 150, 500, 400, 250, 300];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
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
          size: '80%',
          labels: {
            show: true,
            value: {
              show: true,
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.text.secondary
                  : theme.palette.common.black,
            },
            total: {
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
    labels: [
      'Site Lease',
      'Permits and Licenses',
      'Insurance',
      'Property Taxes',
      'Maintenance Contracts',
      'Monitoring and Security',
      'Utility Costs (Base Charges)',
      'Administrative Overheads',
    ],
    colors: [
      '#F77F00',
      '#F4C145',
      '#EF476F',
      '#4CB140',
      '#9B5DE5',
      '#1982C4',
      '#6366F1',
      '#06AED4',
    ],
    legend: {
      position: 'right',
      horizontalAlign: 'center',
      offsetY: 30,
      offsetX: 60,
      markers: {
        width: 8,
        height: 8,
        radius: 20,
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
    },
    responsive: [
      {
        breakpoint: 1930,
        options: {
          chart: {
            width: isFeatureEnabled ? 600 : 650,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 45,
            },
          },
          legend: {
            offsetY: 55,
            offsetX: 0,
            width: '100%',
            itemMargin: {
              horizontal: 25,
            },
          },
        },
      },
      {
        breakpoint: 1610,
        options: {
          chart: {
            width: isFeatureEnabled ? 500 : 585,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 45,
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
            width: isFeatureEnabled ? 540 : 560,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 45,
            },
          },
          legend: {
            offsetY: 30,
            offsetX: 0,
            width: '100%',
            itemMargin: {
              horizontal: 25,
            },
          },
        },
      },
      {
        breakpoint: 1370,
        options: {
          chart: {
            width: isFeatureEnabled ? 500 : 540,
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: 45,
            },
          },
          legend: {
            offsetY: 25,
            offsetX: 0,
            width: '100%',
            itemMargin: {
              horizontal: 25,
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
              columnWidth: 45,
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

export const LocationFixedChart: FC = () => {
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
      width={isFeatureEnabled ? drawerOpenResponsiveHalfWidth : drawerCloseResponsiveHalfWidth}
      height={'auto'}
      options={chartOptions}
      series={ChartSLabels}
      type="donut"
    />
  );
};
