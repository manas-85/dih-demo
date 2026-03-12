'use client';

import React from 'react';
import { Box, Stack, Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDatabase, faBrain, faHardHat, faBoxOpen, faFileContract } from '@fortawesome/pro-regular-svg-icons';

interface ModuleToggleButtonsProps {
  selectedModule: string;
  onModuleChange: (module: string) => void;
  isMobileScreen: boolean;
  isDihDomain?: boolean;
}

function ModuleToggleButtons({
  selectedModule,
  onModuleChange,
  isMobileScreen,
  isDihDomain = false,
}: ModuleToggleButtonsProps) {
  const theme = useTheme();

  // All available modules
  const allModules = [
    { name: 'Insight', icon: faDatabase, label: 'insight' },
    { name: 'Hub', icon: faBrain, label: 'hub' },
    { name: 'Safety', icon: faHardHat, label: 'safety detection' },
    { name: 'Asset', icon: faBoxOpen, label: 'asset detection' },
    { name: 'Lease', icon: faFileContract, label: 'lease' },
  ];

  // Filter modules based on domain
  const modules = isDihDomain
    ? allModules.filter(m => ['Insight', 'Asset', 'Lease'].includes(m.name))
    : allModules;

  const getButtonStyles = (moduleName: string) => ({
    minWidth: isMobileScreen ? '140px' : 'auto',
    fontSize: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid',
    borderColor: selectedModule === moduleName ? '#ec4899' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.23)' : '#e0e0e0',
    borderRadius: '10px',
    px: 3,
    py: moduleName === 'Safety' || moduleName === 'Asset' || moduleName === 'Lease' ? 1 : undefined,
    textTransform: 'none',
    fontWeight: 500,
    backgroundColor: selectedModule === moduleName ? 'primary.main' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
    color: selectedModule === moduleName ? '#ffffff' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#666666',
    '&:hover': {
      backgroundColor: selectedModule === moduleName ? 'primary.main' : theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
      borderColor: selectedModule === moduleName ? 'transparent' : 'primary.main',
      color: selectedModule === moduleName ? '#ffffff' : 'primary.main',
    },
  });

  return (
    <Box
      sx={{
        width: '100%',
        mx: 'auto',
        px: isMobileScreen ? 2 : 0,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Stack
        direction='row'
        justifyContent={isMobileScreen ? 'flex-start' : 'center'}
        alignItems='center'
        gap={2}
        sx={{
          flexWrap: isMobileScreen ? 'nowrap' : 'wrap',
          overflowX: isMobileScreen ? 'auto' : 'visible',
          overflowY: 'hidden',
          width: '100%',
          '&::-webkit-scrollbar': { display: 'none' },
          '-ms-overflow-style': 'none',
          scrollbarWidth: 'none',
        }}
      >
        {modules.map((module) => (
          <Button
            key={module.name}
            onClick={() => onModuleChange(module.name)}
            aria-label={module.label}
            startIcon={<FontAwesomeIcon icon={module.icon} />}
            sx={getButtonStyles(module.name)}
          >
            {module.name}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}

export default React.memo(ModuleToggleButtons);

