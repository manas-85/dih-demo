'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  Typography,
  Stack,
  Chip,
  Divider,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faDatabase,
  faBrain,
  faHardHat,
  faBox,
  faChevronUp,
} from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';

interface Module {
  id: string;
  title: string;
  path: string;
  icon: any;
  isPro?: boolean;
  category?: string;
}

const modules: Module[] = [
  {
    id: 'insight',
    title: 'Insight',
    path: paths.dashboard.augmentInsight,
    icon: faDatabase,
    isPro: true,
  },
  {
    id: 'hub',
    title: 'Hub',
    path: paths.dashboard.augmentHub,
    icon: faBrain,
  },
  {
    id: 'safety',
    title: 'Safety Detection',
    path: paths.dashboard.safetyDetection,
    icon: faHardHat,
    category: 'AUGMENT VISION',
  },
  {
    id: 'assets',
    title: 'Asset Detection',
    path: paths.dashboard.assetsDetection,
    icon: faBox,
    category: 'AUGMENT VISION',
  },
];

export const AIModuleSwitcher = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const open = Boolean(anchorEl);

  // Find current module based on pathname
  const currentModule = modules.find(module => pathname === module.path) || modules[0];

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleModuleSelect = (module: Module) => {
    router.push(module.path);
    handleClose();
  };

  // Group modules by category
  const groupedModules = modules.reduce((acc, module) => {
    const category = module.category || 'MAIN MODULES';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(module);
    return acc;
  }, {} as Record<string, Module[]>);

  return (
    <Box>
      <Button
        onClick={handleClick}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 1,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          textTransform: 'none',
          minWidth: 'auto',
          '&:hover': {
            backgroundColor: 'action.hover',
          },
        }}
      >
        <FontAwesomeIcon 
          icon={currentModule.icon} 
          style={{ fontSize: '16px', color: '#666' }} 
        />
        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
          {currentModule.title}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 20,
            height: 20,
            borderRadius: '50%',
            backgroundColor: 'grey.200',
          }}
        >
          <FontAwesomeIcon 
            icon={faChevronUp} 
            style={{ fontSize: '10px', color: '#666' }} 
          />
        </Box>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
            border: '1px solid',
            borderColor: 'divider',
          },
        }}
        transformOrigin={{ horizontal: 'left', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
      >
        {Object.entries(groupedModules).map(([category, categoryModules], categoryIndex) => (
          <Box key={category}>
            {categoryIndex > 0 && <Divider sx={{ my: 1 }} />}
            
            {category !== 'MAIN MODULES' && (
              <Box sx={{ px: 2, py: 1 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 600,
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                  }}
                >
                  {category}
                </Typography>
              </Box>
            )}

            {categoryModules.map((module) => (
              <MenuItem
                key={module.id}
                onClick={() => handleModuleSelect(module)}
                selected={pathname === module.path}
                sx={{
                  py: 1.5,
                  px: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.50',
                    '&:hover': {
                      backgroundColor: 'primary.100',
                    },
                  },
                }}
              >
                <FontAwesomeIcon 
                  icon={module.icon} 
                  style={{ fontSize: '16px', color: '#666' }} 
                />
                <Typography variant="body2" sx={{ flexGrow: 1 }}>
                  {module.title}
                </Typography>
                {module.isPro && (
                  <Chip
                    label="Pro+"
                    size="small"
                    sx={{
                      backgroundColor: '#820263',
                      color: 'white',
                      fontSize: '0.7rem',
                      height: 20,
                      '& .MuiChip-label': {
                        px: 1,
                      },
                    }}
                  />
                )}
              </MenuItem>
            ))}
          </Box>
        ))}
      </Menu>
    </Box>
  );
};
