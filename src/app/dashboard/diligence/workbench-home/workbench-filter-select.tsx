'use client';

import { useMemo } from 'react';
import { Checkbox, FormControl, ListItemText, MenuItem, Select, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { SxProps, Theme } from '@mui/material/styles';

import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

export function getWorkbenchSearchFieldSx(theme: Theme): SxProps<Theme> {
  return {
    maxWidth: '100%',
    '& .MuiOutlinedInput-root': {
      bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.1) : alpha(theme.palette.common.white, 0.9),
      boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.28 : 0.08)}`,
      '& .MuiOutlinedInput-notchedOutline': {
        border: `1px solid ${theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.2) : alpha(theme.palette.common.black, 0.12)}`,
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(theme.palette.primary.main, 0.55),
      },
    },
  };
}

export function WorkbenchFilterSelect<T extends string>({
  allLabel,
  value,
  options,
  onChange,
  minWidth = 140,
}: {
  allLabel: string;
  value: T[];
  options: { key: T; label: string }[];
  onChange: (value: T[]) => void;
  minWidth?: number;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const filterFontSize = EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption;
  const controlBg = isDark ? alpha(theme.palette.common.white, 0.1) : alpha(theme.palette.common.white, 0.9);
  const controlBorder = isDark ? alpha(theme.palette.common.white, 0.2) : alpha(theme.palette.common.black, 0.12);
  const controlFontSx = {
    fontFamily: DIH_FONT_FAMILY,
    fontSize: `${filterFontSize} !important`,
    fontWeight: 500,
    lineHeight: 1.25,
  } as const;

  const labelsByValue = useMemo(() => new Map(options.map(option => [option.key, option.label])), [options]);

  const handleChange = (event: SelectChangeEvent<T[]>) => {
    const nextValue = event.target.value;
    const normalized = typeof nextValue === 'string' ? (nextValue.split(',') as T[]) : (nextValue as T[]);

    if (normalized.includes('__all__' as T)) {
      onChange([]);
      return;
    }

    onChange(normalized);
  };

  return (
    <FormControl sx={{ flexShrink: 0, minWidth: { xs: '100%', sm: minWidth }, width: { xs: '100%', sm: minWidth } }}>
      <Select
        displayEmpty
        multiple
        inputProps={{
          style: {
            fontFamily: DIH_FONT_FAMILY,
            fontSize: filterFontSize,
            fontWeight: 500,
          },
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              '& .MuiMenuItem-root': {
                fontFamily: DIH_FONT_FAMILY,
                fontSize: `${filterFontSize} !important`,
                fontWeight: 500,
                minHeight: 30,
                py: 0.5,
              },
            },
          },
        }}
        onChange={handleChange}
        renderValue={selectedValues => {
          if (!selectedValues || selectedValues.length === 0) {
            return allLabel;
          }
          return selectedValues.map(selectedValue => labelsByValue.get(selectedValue as T) ?? selectedValue).join(', ');
        }}
        value={value}
        sx={{
          bgcolor: controlBg,
          borderRadius: '8px',
          boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, isDark ? 0.28 : 0.08)}`,
          color: 'text.primary',
          height: 36,
          minWidth: 0,
          ...controlFontSx,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: controlBorder,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(theme.palette.primary.main, 0.55),
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: 'primary.main',
            borderWidth: 1,
          },
          '& .MuiSelect-select': {
            ...controlFontSx,
            boxSizing: 'border-box',
            display: 'block',
            minHeight: 'unset !important',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            py: 0.625,
            pl: 1.25,
            pr: 3.25,
            width: '100%',
          },
          '& .MuiInputBase-input': {
            ...controlFontSx,
          },
          '& .MuiSelect-icon': {
            color: 'text.secondary',
            fontSize: '0.75rem !important',
            right: 8,
            top: 'calc(50% - 0.4em)',
          },
        }}
        variant='outlined'
      >
        <MenuItem value='__all__'>
          <Checkbox checked={value.length === 0} size='small' sx={{ p: 0.5, mr: 0.75 }} />
          <ListItemText primary={allLabel} primaryTypographyProps={{ sx: controlFontSx }} />
        </MenuItem>
        {options.map(option => (
          <MenuItem
            key={option.key}
            sx={{
              ...controlFontSx,
              fontWeight: value.includes(option.key) ? 600 : 500,
            }}
            value={option.key}
          >
            <Checkbox checked={value.includes(option.key)} size='small' sx={{ p: 0.5, mr: 0.75 }} />
            <ListItemText primary={option.label} primaryTypographyProps={{ sx: controlFontSx }} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
