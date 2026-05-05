import type { Meta, StoryObj } from '@storybook/react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Chart } from './chart';

const donutOptions = (labels: string[]) => ({
  chart: { sparkline: { enabled: true } },
  colors: ['#6366f1', '#22c55e', '#f97316'],
  labels,
  plotOptions: { pie: { donut: { size: '70%' } } },
  stroke: { width: 0 },
  theme: { mode: 'light' as const },
  tooltip: { enabled: true },
});

const meta: Meta<typeof Chart> = {
  title: 'Components/Chart',
  component: Chart,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Chart>;

export const Default: Story = {
  render: () => (
    <Chart
      height={220}
      type="donut"
      series={[44, 32, 24]}
      options={donutOptions(['Open', 'In progress', 'Done'])}
      sx={{ maxWidth: 280, '& .apexcharts-canvas': { margin: '0 auto' } }}
    />
  ),
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={4}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Populated donut
        </Typography>
        <Chart height={200} type="donut" series={[55, 25, 20]} options={donutOptions(['A', 'B', 'C'])} />
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Empty series (no segments)
        </Typography>
        <Chart height={200} type="donut" series={[0, 0, 0]} options={donutOptions(['X', 'Y', 'Z'])} />
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Bar chart
        </Typography>
        <Chart
          height={220}
          type="bar"
          series={[{ name: 'Total', data: [12, 18, 9, 21] }]}
          options={{
            chart: { toolbar: { show: false } },
            xaxis: { categories: ['Q1', 'Q2', 'Q3', 'Q4'] },
            plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
          }}
        />
      </Box>
    </Stack>
  ),
};
