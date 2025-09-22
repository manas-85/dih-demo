import type { ChangeEvent, FC } from 'react';
import { useCallback, useRef } from 'react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

interface Filters {
  query?: string;
}

type View = 'grid' | 'list';

type SortDir = 'asc' | 'desc';

interface SortOption {
  label: string;
  value: SortDir;
}

const sortOptions: SortOption[] = [
  {
    label: 'Project Status',
    value: 'desc',
  },
  {
    label: 'Oldest',
    value: 'asc',
  },
];

interface ActivitySearchProps {
  onFiltersChange?: (filters: Filters) => void;
  onSortChange?: (sort: SortDir) => void;
  onViewChange?: (view: View) => void;
  sortBy?: string;
  sortDir?: SortDir;
  view?: View;
}

export const ActivitySearch: FC<ActivitySearchProps> = (props) => {
  const { onSortChange, view = 'grid', sortDir = 'desc' } = props;
  const queryRef = useRef<HTMLInputElement | null>(null);

  const handleSortChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      const sortDir = event.target.value as SortDir;
      onSortChange?.(sortDir);
    },
    [onSortChange]
  );

  return (
    <Stack
      alignItems="center"
      direction="row"
      gap={2}
      sx={{ p: 2, width: '60%' }}
    >
      <DatePicker
        format="dd/MM/yyyy"
        label="Date Range"
        sx={{ flex: 1 }}
      />
      <TextField
        label="Log Type"
        name="sort"
        onChange={handleSortChange}
        select
        SelectProps={{ native: true }}
        value={sortDir}
        sx={{ flex: 1 }}
      >
        {sortOptions.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </TextField>
    </Stack>
  );
};
