'use client';

import React, { Suspense } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import DynamicErrorBoundary from './error-boundary';
import { getDynamicComponent } from './registry';

interface DynamicComponentRendererProps {
  name: string;
  props: Record<string, unknown>;
  blockId: string;
  animate?: boolean;
}

function UnknownComponentFallback({ name }: { name: string }) {
  return (
    <Box
      sx={{
        mt: 1,
        px: 2,
        py: 1.5,
        borderRadius: 2,
        border: (t) => `1px dashed ${t.palette.warning.main}`,
        background: (t) => t.palette.warning.main + '14',
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        Unknown component: {name}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
        This component is not registered in the frontend. Update the registry.
      </Typography>
    </Box>
  );
}

function PropsErrorFallback({ name, message }: { name: string; message: string }) {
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
        Invalid props for {name}
      </Typography>
      <Typography variant="caption" color="error.dark" sx={{ display: 'block', mt: 0.5 }}>
        {message}
      </Typography>
    </Box>
  );
}

const DynamicComponentRenderer: React.FC<DynamicComponentRendererProps> = ({
  name,
  props,
  blockId,
  animate,
}) => {
  const entry = getDynamicComponent(name);
  if (!entry) return <UnknownComponentFallback name={name} />;

  const parsed = entry.schema.safeParse(props);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((i) => `${i.path.join('.') || '<root>'}: ${i.message}`)
      .join('; ');
    return <PropsErrorFallback name={name} message={message} />;
  }

  const { Component } = entry;
  const validatedProps = parsed.data as Record<string, unknown>;
  return (
    <DynamicErrorBoundary componentName={name} key={blockId}>
      <Suspense
        fallback={
          <Box sx={{ mt: 1 }}>
            <Skeleton variant="rounded" height={120} />
          </Box>
        }
      >
        <Component {...validatedProps} animate={animate} />
      </Suspense>
    </DynamicErrorBoundary>
  );
};

export default DynamicComponentRenderer;
