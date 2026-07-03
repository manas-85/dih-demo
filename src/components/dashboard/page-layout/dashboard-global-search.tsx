'use client';

import type { FC } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';
import { OutlinedInput, InputAdornment, Box, useTheme, alpha } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveHeaderSearchOutlinedInputSx } from './executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from './tokens';

export interface DashboardGlobalSearchProps {
  placeholder?: string;
  maxWidth?: number | string;
  fullWidth?: boolean;
  variant?: 'default' | 'pill' | 'header';
  onChange?: (value: string) => void;
  value?: string;
  sx?: SxProps<Theme>;
}

export const DashboardGlobalSearch: FC<DashboardGlobalSearchProps> = ({
  placeholder = 'Search deals, documents, findings, clauses, agents…',
  maxWidth = 520,
  fullWidth = false,
  variant = 'default',
  onChange,
  value,
  sx,
}) => {
  const theme = useTheme();
  const isPill = variant === 'pill';
  const isHeader = variant === 'header';

  return (
    <Box
      sx={{
        maxWidth: fullWidth ? 'none' : maxWidth,
        width: '100%',
        ...sx,
      }}
    >
      <OutlinedInput
        fullWidth
        placeholder={placeholder}
        value={value}
        onChange={event => onChange?.(event.target.value)}
        startAdornment={
          <InputAdornment position='start'>
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              style={{ color: theme.palette.text.secondary, fontSize: 12 }}
            />
          </InputAdornment>
        }
        sx={
          isHeader
            ? getExecutiveHeaderSearchOutlinedInputSx(theme)
            : (() => {
                const isDark = theme.palette.mode === 'dark';
                const searchFill = isPill
                  ? isDark
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.05)
                  : theme.palette.action.hover;

                return {
                  bgcolor: searchFill,
                  borderRadius: isPill ? '999px' : '8px',
                  color: 'text.primary',
                  fontFamily: DIH_FONT_FAMILY,
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
                  height: isPill ? 40 : 44,
                  '& .MuiOutlinedInput-notchedOutline': {
                    border: 'none',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    border: 'none',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    border: `1px solid ${theme.palette.primary.main}`,
                  },
                  '& .MuiOutlinedInput-input': {
                    py: isPill ? 1 : 1.25,
                    '&::placeholder': {
                      color: theme.palette.text.secondary,
                      opacity: 1,
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
                    },
                  },
                };
              })()
        }
      />
    </Box>
  );
};
