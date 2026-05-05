import type { Meta, StoryObj } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';

import BannerComponent from './banner-component';

const meta: Meta<typeof BannerComponent> = {
  title: 'Components/BannerComponent',
  component: BannerComponent,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof BannerComponent>;

export const Default: Story = {
  args: {
    alwaysVisible: true,
    isButtonsVisible: true,
    title: 'Information',
    bannerText: 'This is a default informational banner with optional actions.',
    showShadow: true,
    bannerBorderColor: 'info.main',
  },
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={3} sx={{ maxWidth: 640 }}>
      <Typography variant="subtitle2">With title and actions</Typography>
      <BannerComponent
        alwaysVisible
        isButtonsVisible
        title="Heads up"
        bannerText="Review the dependency mapping before publishing."
        bannerBorderColor="warning.main"
      />
      <Typography variant="subtitle2">Minimal (no title, no buttons)</Typography>
      <BannerComponent alwaysVisible isButtonsVisible={false} bannerText="Short inline notice without header row." />
      <Typography variant="subtitle2">Custom icon</Typography>
      <BannerComponent
        alwaysVisible
        isButtonsVisible={false}
        bannerText="Custom leading icon slot."
        customIcon={<ReportGmailerrorredIcon fontSize="inherit" />}
        customIconColor="error.main"
        bannerBorderColor="error.main"
      />
    </Stack>
  ),
};
