'use client';

import React, { useEffect, useState } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { alpha } from '@mui/system/colorManipulator';
import { Box, Theme } from '@mui/system';
import ProjectCompletion from './project-completion';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="5G RAN Deployment"
          showProjectInfo={true}
          subTitle="Deploying 5G RAN technology to boost network speed, capacity, and connectivity for enhanced user experience"
        />
      );
    }
  }, [isMounted, setComponent]);
  return (
    <>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          paddingTop: '8px',
          mb: 2,
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          top: '72px',
          zIndex: theme.zIndex.appBar,
        }}
      />
      <ProjectCompletion />
    </>
  );
};

export default Page;
