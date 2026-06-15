import type { FC } from 'react';
import type { ApexOptions } from 'apexcharts';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Chart } from 'src/components/chart';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

export const useChartOptions = (labels: string[]): ApexOptions => {
  const theme = useTheme();
  const chartColors = useChartColors(3);
  return {
    chart: {
      background: 'transparent',
      stacked: false,
      toolbar: {
        show: false,
      },
    },
    colors: chartColors.slice(0, 3),
    dataLabels: {
      enabled: false,
    },
    fill: {
      opacity: 1,
      type: 'solid',
    },
    labels,
    legend: {
      show: false,
    },
    plotOptions: {
      pie: {
        expandOnClick: false,
      },
    },
    states: {
      active: {
        filter: {
          type: 'none',
        },
      },
      hover: {
        filter: {
          type: 'none',
        },
      },
    },
    stroke: {
      width: 0,
    },
    theme: {
      mode: theme.palette.mode,
    },
    tooltip: {
      fillSeriesColor: false,
    },
  };
};

type ChartSeries = number[];

interface AnalyticsDonutChartProps {
  chartSeries: ChartSeries;
  showResponsiveValue?: boolean;
  responsiveValue?: string;
  labels: string[];
  size?: number;
}

export const AnalyticsDonutChart: FC<AnalyticsDonutChartProps> = (props) => {
  const { chartSeries, labels, showResponsiveValue = false, responsiveValue, size = 200 } = props;
  const chartOptions = useChartOptions(labels);
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1835));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const macSize = useMediaQuery(theme.breakpoints.down(1440));

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
      >
        {/* {!macSize && (
          <Chart
            height={size}
            options={chartOptions}
            series={chartSeries}
            type="donut"
            sx={{ mt: 1, mr: 0, '& .apexcharts-canvas': { width: '120px !important' } }}
          />
        )} */}
        <Chart
          height={size}
          options={chartOptions}
          series={chartSeries}
          type="donut"
          sx={{ mt: 1, mr: 0, '& .apexcharts-canvas': { width: '120px !important' } }}
        />
        <Stack
          // width={!laptopSize ? 'auto' : chartResponsive ? 'auto' : 115}
          width={115}
          gap={0.25}
        >
          {showResponsiveValue && (
            <Typography
              color="text.secondary"
              variant="overline"
              ml={2}
              mb={-0.5}
            >
              {responsiveValue}
            </Typography>
          )}

          {chartSeries.map((item, index) => (
            <Stack
              key={index}
              alignItems="center"
              direction="row"
              spacing={1}
            >
              <Box
                sx={{
                  backgroundColor: chartOptions.colors![index],
                  borderRadius: '50%',
                  height: 8,
                  width: 8,
                }}
              />
              <Stack
                direction="row"
                gap={1}
              >
                <Typography variant="caption">{chartSeries[index]}</Typography>
                <Typography variant="caption">{labels[index]}</Typography>
              </Stack>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </>
  );
};
