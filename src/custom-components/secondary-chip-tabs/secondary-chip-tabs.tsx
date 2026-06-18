import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';

export type SecondaryChipTabItem<T extends string> = {
  value: T;
  label: string;
};

type SecondaryChipTabsProps<T extends string> = {
  value: T;
  items: SecondaryChipTabItem<T>[];
  onChange: (value: T) => void;
  'aria-label'?: string;
};

export function getSecondaryChipTabSx(selected: boolean): SxProps<Theme> {
  return {
    backgroundColor: selected ? 'primary.main' : 'transparent',
    color: selected ? 'common.white' : 'text.secondary',
    borderColor: selected ? 'primary.main' : 'divider',
    '&:hover': {
      backgroundColor: selected ? 'primary.dark' : 'action.hover',
    },
    fontWeight: selected ? 600 : 400,
    borderRadius: '20px',
    px: 2,
    py: 1,
    height: '36px',
    textTransform: 'uppercase',
  };
}

export function SecondaryChipTabs<T extends string>({
  value,
  items,
  onChange,
  'aria-label': ariaLabel,
}: SecondaryChipTabsProps<T>) {
  return (
    <Stack direction='row' spacing={2} alignItems='center' role='tablist' aria-label={ariaLabel}>
      {items.map(item => {
        const selected = value === item.value;

        return (
          <Chip
            key={item.value}
            role='tab'
            aria-selected={selected}
            label={item.label}
            size='small'
            onClick={() => onChange(item.value)}
            variant={selected ? 'filled' : 'outlined'}
            sx={getSecondaryChipTabSx(selected)}
          />
        );
      })}
    </Stack>
  );
}
