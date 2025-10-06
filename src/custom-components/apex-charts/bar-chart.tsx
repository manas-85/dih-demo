import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBarsFilter,
  faListCheck,
  faClock,
  faFileCircleQuestion,
  faCircleCheck,
  faCirclePlus,
  faCircleMinus,
  faHand,
  faMagnifyingGlassPlus,
  faBars,
} from '@fortawesome/pro-light-svg-icons';

interface BarChartProps {
  Categories: Array<string>;
  BarColors: Array<string>;
  BarData: {
    name: string;
    data: number[];
  }[];
  ResponsiveSize?: ApexOptions['responsive'];
  Width?: number | string;
  Height?: number | string;
  showToolbar?: boolean;
  ShowBarNumber?: boolean;
  ShowBarNumberFormat?: (val: string | number | number[], opts?: any) => string | number;
  BarNumberPosition?: 'top' | 'center' | 'bottom';
  BarNumberColor?: string;
  BarNumberOffsetY?: number;
  BarNumberOffsetX?: number;
  BarWidth?: number;
  BarRadius?: number;
  BarHeight?: number | string;
  XaxisTitle?: string;
  XaxisMin?: number;
  XaxisMax?: number;
  XaxisType?: 'category' | 'datetime' | 'numeric' | undefined;
  YaxisMin?: number;
  YaxisMax?: number;
  YaxisSteps?: number;
  YaxisTitle?: string;
  HorizantalBars?: boolean;
  ShowGrid?: boolean;
  StackedBars?: boolean;
  ShowLegend?: boolean;
  ShowLablesXaxis?: boolean;
  ShowLablesYaxis?: boolean;
  FixesTooltip?: boolean;
  StrokeColors?: Array<string>;
  StrokeSize?: number;
  distributedValue?: boolean;
}

const BarCharts: FC<BarChartProps> = ({
  Categories,
  Width,
  Height,
  showToolbar = false,
  BarColors,
  BarData,
  ShowBarNumber = false,
  ShowBarNumberFormat = function (val: number) {
    return val;
  },
  BarNumberPosition = 'top',
  BarNumberColor,
  BarWidth = 30,
  BarRadius = 4,
  XaxisTitle,
  YaxisTitle,
  BarHeight,
  HorizantalBars = false,
  BarNumberOffsetX,
  BarNumberOffsetY,
  ShowGrid = true,
  StackedBars = false,
  ResponsiveSize,
  XaxisMin = undefined,
  XaxisMax = undefined,
  XaxisType = undefined,
  YaxisMin = undefined,
  YaxisMax = undefined,
  YaxisSteps = undefined,
  ShowLegend = true,
  ShowLablesXaxis = true,
  ShowLablesYaxis = true,
  FixesTooltip = false,
  StrokeColors = ['transparent'],
  StrokeSize = 2,
  distributedValue = false,
}) => {
  const ChartSLabels = BarData;

  const useChartOptions = (): ApexOptions => {
    const theme = useTheme();

    return {
      chart: {
        type: 'bar',
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji',
        stacked: StackedBars,
        toolbar: {
          show: showToolbar,
          offsetX: 0,
          offsetY: 0,
          export: {
            csv: {
              filename: 'bar_chart_data',
              columnDelimiter: ',',
              headerCategory: 'category',
              headerValue: 'value',
            },
            svg: {
              filename: 'bar_chart_graph',
            },
            png: {
              filename: 'bar_chart_graph',
            },
          },
          autoSelected: 'zoom',
        },
      },
      plotOptions: {
        bar: {
          distributed: distributedValue,
          horizontal: HorizantalBars,
          barHeight: BarHeight != null ? BarHeight : '70%',
          columnWidth: BarWidth,
          borderRadius: BarRadius,
          borderRadiusApplication: 'end',
          dataLabels: {
            position: BarNumberPosition, // top, center, bottom
          },
        },
      },
      colors: BarColors,
      legend: {
        show: ShowLegend,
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
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
          useSeriesColors: false,
        },
      },
      dataLabels: {
        enabled: ShowBarNumber,
        offsetY: BarNumberOffsetY != null ? BarNumberOffsetY : 0,
        offsetX: BarNumberOffsetX != null ? BarNumberOffsetX : 0,
        formatter: ShowBarNumberFormat,
        style: {
          fontSize: '14px',
          colors: [
            BarNumberColor == null
              ? theme.palette.mode === 'dark'
                ? theme.palette.text.secondary
                : theme.palette.common.black
              : BarNumberColor,
          ],
        },
      },
      tooltip: {
        fixed: {
          enabled: FixesTooltip,
          position: 'topRight',
          offsetX: 30,
        },
      },
      stroke: {
        show: true,
        width: StrokeSize,
        colors: StrokeColors,
      },
      yaxis: {
        min: YaxisMin,
        max: YaxisMax,
        stepSize: YaxisSteps,
        title: {
          text: YaxisTitle,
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
          show: ShowLablesYaxis,
          style: {
            colors:
              theme.palette.mode === 'dark'
                ? theme.palette.text.secondary
                : theme.palette.common.black,
          },
        },
      },
      xaxis: {
        type: XaxisType,
        min: XaxisMin,
        max: XaxisMax,
        categories: Categories,
        title: {
          text: XaxisTitle,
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
          show: ShowLablesXaxis,
          rotate: 0,
          hideOverlappingLabels: false,
          trim: true,
          style: {
            colors:
              theme.palette.mode === 'dark'
                ? theme.palette.text.secondary
                : theme.palette.common.black,
          },
        },
      },
      responsive:
        ResponsiveSize != null
          ? ResponsiveSize
          : [
              {
                breakpoint: 1600,
              },
            ],
      fill: {
        opacity: 1,
      },
      grid: {
        show: ShowGrid,
        strokeDashArray: 4,
      },
    };
  };

  const chartOptions = useChartOptions();

  return (
    <Chart
      style={{ width: '100%' }}
      width={Width ? Width : '100%'}
      height={Height ? Height : 'auto'}
      options={chartOptions}
      series={ChartSLabels}
      type="bar"
    />
  );
};

export default BarCharts;
