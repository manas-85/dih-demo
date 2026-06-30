'use client';

import type { FC } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';
import { OutlinedInput, InputAdornment, Box, useTheme } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { alpha } from '@mui/material/styles';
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
  const isPill = variant === 'pill' || variant === 'header';
  const isHeader = variant === 'header';
  const isDark = theme.palette.mode === 'dark';
  const searchFill = isHeader
    ? isDark
      ? alpha(theme.palette.common.white, 0.06)
      : alpha(theme.palette.common.black, 0.04)
    : isPill
      ? isDark
        ? alpha(theme.palette.common.white, 0.08)
        : alpha(theme.palette.common.black, 0.05)
      : theme.palette.action.hover;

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
        sx={{
          bgcolor: searchFill,
          borderRadius: isHeader ? '8px' : isPill ? '999px' : '8px',
          color: 'text.primary',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
          height: isHeader ? 36 : isPill ? 40 : 44,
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
            py: isHeader ? 0.75 : isPill ? 1 : 1.25,
            '&::placeholder': {
              color: theme.palette.text.secondary,
              opacity: 1,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
            },
          },
        }}
      />
    </Box>
  );
};
