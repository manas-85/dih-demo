'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';

interface DynamicErrorBoundaryProps {
  componentName: string;
  children: React.ReactNode;
}

interface DynamicErrorBoundaryState {
  error: Error | null;
}

export default class DynamicErrorBoundary extends React.Component<
  DynamicErrorBoundaryProps,
  DynamicErrorBoundaryState
> {
  state: DynamicErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): DynamicErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(
      `[DynamicComponent] render failed in ${this.props.componentName}`,
      error,
      info,
    );
  }

  render() {
    if (this.state.error) {
      return (
        <Box
          sx={{
            mt: 1,
            px: 2,
            py: 1.5,
            borderRadius: 2,
            border: (t) => `1px dashed ${t.palette.error.main}`,
            background: (t) => t.palette.error.main + '14',
          }}
        >
          <Typography variant="body2" color="error" sx={{ fontWeight: 600 }}>
            Failed to render {this.props.componentName}
          </Typography>
          <Typography variant="caption" color="error.dark" sx={{ display: 'block', mt: 0.5 }}>
            {this.state.error.message}
          </Typography>
        </Box>
      );
    }
    return this.props.children;
  }
}
