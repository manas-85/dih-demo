import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

const ChartSLabels = [
  {
    name: 'Created',
    data: [1, 0, 2, 4, 3, 2],
  },
  {
    name: 'Approved',
    data: [3, 2, 4, 6, 5, 4],
  },
  {
    name: 'Rejected',
    data: [2, 1, 3, 5, 4, 3],
  },
  {
    name: 'Completed',
    data: [5, 4, 6, 8, 7, 6],
  },
];

const useChartOptions = (): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(4);
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  return {
    chart: {
      width: '100%',
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
      type: 'line',
      group: 'social',
      toolbar: {
        show: false,
      },
    },
    colors: chartColors.slice(0, 4),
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
      categories: ['1 Jul', '2 Jul', '3 Jul', '4 Jul', '5 Jul', '6 Jul'],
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
        breakpoint: 1930,
        options: {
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
            height: 500,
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
            height: 450,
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
            height: 400,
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
        breakpoint: 1030,
        options: {
          chart: {
            height: 350,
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

export const DashboardLineChartDaily: FC = () => {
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
      width='100%'
      sx={{width: '100%'}}
      height={isFeatureEnabled ? 510 : 588}
      options={chartOptions}
      series={ChartSLabels}
      type="line"
    />
  );
};
