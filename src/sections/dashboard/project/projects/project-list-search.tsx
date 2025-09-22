import type { FC } from 'react';
import { ChangeEvent, FormEvent, useCallback, useRef, useState } from 'react';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FilterFunnel01Icon from '@untitled-ui/icons-react/build/esm/FilterFunnel01';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import MoreVertOutlinedIcon from '@mui/icons-material/MoreVertOutlined';
import IconButton from '@mui/material/IconButton';

import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import TextField from '@mui/material/TextField';

import { useUpdateEffect } from 'src/lib/hooks/use-update-effect';
import { Chip, Divider } from '@mui/material';

interface Filters {
  query?: string;
  hasAcceptedMarketing?: boolean;
  isProspect?: boolean;
  isReturning?: boolean;
}

type TabValue = 'all' | 'hasAcceptedMarketing' | 'isProspect' | 'isReturning';

interface TabOption {
  label: string;
  value: TabValue;
}

const tabs: TabOption[] = [
  {
    label: 'All',
    value: 'all',
  },
  {
    label: 'Accepts Marketing',
    value: 'hasAcceptedMarketing',
  },
  {
    label: 'Prospect',
    value: 'isProspect',
  },
  {
    label: 'Returning',
    value: 'isReturning',
  },
];

type SortValue = 'updatedAt|desc' | 'updatedAt|asc' | 'totalOrders|desc' | 'totalOrders|asc';

interface SortOption {
  label: string;
  value: SortValue;
}

const sortOptions: SortOption[] = [
  {
    label: 'Date',
    value: 'updatedAt|desc',
  },
  {
    label: 'Last update (oldest)',
    value: 'updatedAt|asc',
  },
  {
    label: 'Total orders (highest)',
    value: 'totalOrders|desc',
  },
  {
    label: 'Total orders (lowest)',
    value: 'totalOrders|asc',
  },
];

type SortDir = 'asc' | 'desc';

interface ProjectListSearchProps {
  onFiltersChange?: (filters: Filters) => void;
  onSortChange?: (sort: { sortBy: string; sortDir: SortDir }) => void;
  sortBy?: string;
  sortDir?: SortDir;
  onOpen?: () => void;
}

export const ProjectListSearch: FC<ProjectListSearchProps> = (props) => {
  const { onFiltersChange, onSortChange, sortBy, sortDir, onOpen } = props;
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [currentTab, setCurrentTab] = useState<TabValue>('all');
  const [filters, setFilters] = useState<Filters>({});

  const handleFiltersUpdate = useCallback(() => {
    onFiltersChange?.(filters);
  }, [filters, onFiltersChange]);

  useUpdateEffect(() => {
    handleFiltersUpdate();
  }, [filters, handleFiltersUpdate]);

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: TabValue): void => {
    setCurrentTab(value);
    setFilters((prevState) => {
      const updatedFilters: Filters = {
        ...prevState,
        hasAcceptedMarketing: undefined,
        isProspect: undefined,
        isReturning: undefined,
      };

      if (value !== 'all') {
        updatedFilters[value] = true;
      }

      return updatedFilters;
    });
  }, []);

  const handleQueryChange = useCallback((event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setFilters((prevState) => ({
      ...prevState,
      query: queryRef.current?.value,
    }));
  }, []);

  const handleSortChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      const [sortBy, sortDir] = event.target.value.split('|') as [string, SortDir];

      onSortChange?.({
        sortBy,
        sortDir,
      });
    },
    [onSortChange]
  );

  const handleChipClick = () => {
    console.info('You clicked the Chip.');
  };

  const handleChipDelete = () => {
    console.info('You clicked the delete icon.');
  };

  return (
    <>
      <Stack
        alignItems="center"
        direction="row"
        flexWrap="wrap"
        spacing={3}
        sx={{ py: 1, px: 2 }}
      >
        <Box
          component="form"
          onSubmit={handleQueryChange}
          sx={{ flexGrow: 1 }}
        >
          <OutlinedInput
            defaultValue=""
            fullWidth
            inputProps={{ ref: queryRef, sx: { py: '12px' } }}
            placeholder="Search customers"
            startAdornment={
              <InputAdornment position="start">
                <SvgIcon>
                  <SearchMdIcon />
                </SvgIcon>
              </InputAdornment>
            }
          />
        </Box>
        <Button
          onClick={onOpen}
          color="inherit"
          startIcon={
            <SvgIcon>
              <FilterFunnel01Icon />
            </SvgIcon>
          }
        >
          Filter
        </Button>
        <TextField
          label="Sort By"
          name="sort"
          onChange={handleSortChange}
          select
          SelectProps={{ native: true }}
          value={`${sortBy}|${sortDir}`}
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
        <IconButton>
          <SvgIcon sx={{ fontSize: 28 }}>
            <TableChartOutlinedIcon />
          </SvgIcon>
        </IconButton>
        <IconButton>
          <SvgIcon sx={{ fontSize: 28 }}>
            <MoreVertOutlinedIcon />
          </SvgIcon>
        </IconButton>
      </Stack>
      <Divider sx={{ mb: 1 }} />
      <Stack
        alignItems="center"
        direction="row"
        flexWrap="wrap"
        spacing={1}
        sx={{ pb: 3, pr: 3, pl: 3 }}
      >
        <Chip
          onClick={handleChipClick}
          onDelete={handleChipDelete}
          variant="outlined"
          label="Date Rage: 12/12/2023 - 14/12/2023"
        />
        <Chip
          onClick={handleChipClick}
          onDelete={handleChipDelete}
          variant="outlined"
          label="City: Kashmir"
        />
        <Chip
          onClick={handleChipClick}
          onDelete={handleChipDelete}
          variant="outlined"
          label="State: California"
        />
      </Stack>
    </>
  );
};
