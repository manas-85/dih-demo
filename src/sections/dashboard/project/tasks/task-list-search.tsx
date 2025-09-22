import type { FC } from 'react';
import { ChangeEvent, FormEvent, useCallback, useRef, useState } from 'react';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tab from '@mui/material/Tab';
import FilterFunnel01Icon from '@untitled-ui/icons-react/build/esm/FilterFunnel01';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import MoreVertOutlinedIcon from '@mui/icons-material/MoreVertOutlined';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import TaskFilter from './task-filter';

import { useUpdateEffect } from 'src/lib/hooks/use-update-effect';
import { Button, Chip, IconButton } from '@mui/material';

interface Filters {
  summary?: boolean;
  my_tasks?: boolean;
  all?: boolean;
  upcoming?: boolean;
  overdue?: boolean;
  completed?: boolean;
}

type TabValue = 'summary' | 'my_tasks' | 'all' | 'upcoming' | 'overdue' | 'completed';

interface TabOption {
  label: string;
  value: TabValue;
}

const tabs: TabOption[] = [
  {
    label: 'Summary',
    value: 'summary',
  },
  {
    label: 'My tasks',
    value: 'my_tasks',
  },
  {
    label: 'All',
    value: 'all',
  },
  {
    label: 'Upcoming',
    value: 'upcoming',
  },
  {
    label: 'Overdue',
    value: 'overdue',
  },
  {
    label: 'Completed',
    value: 'completed',
  },
];

type SortValue = 'updatedAt|desc' | 'updatedAt|asc' | 'totalOrders|desc' | 'totalOrders|asc';

interface SortOption {
  label: string;
  value: SortValue;
}

const sortOptions: SortOption[] = [
  {
    label: 'Last update (newest)',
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

interface TaskListSearchProps {
  onFiltersChange?: (filters: Filters) => void;
  onSortChange?: (sort: { sortBy: string; sortDir: SortDir }) => void;
  sortBy?: string;
  sortDir?: SortDir;
  onOpen?: () => void;
}

export const TaskListSearch: FC<TaskListSearchProps> = (props) => {
  const { onFiltersChange, onSortChange, sortBy, sortDir, onOpen } = props;
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [currentTab, setCurrentTab] = useState<TabValue>('summary');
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
        summary: undefined,
        my_tasks: undefined,
        all: undefined,
        upcoming: undefined,
        overdue: undefined,
        completed: undefined,
      };

      if (value !== 'summary') {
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
      <Tabs
        indicatorColor="primary"
        onChange={handleTabsChange}
        scrollButtons="auto"
        sx={{ px: 3 }}
        textColor="primary"
        value={currentTab}
        variant="scrollable"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.value}
            label={tab.label}
            value={tab.value}
          />
        ))}
      </Tabs>
      <Divider />
      {typeof filters.summary !== 'undefined' && (
        <>
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            spacing={3}
            sx={{ p: 3 }}
          >
            <Box
              component="form"
              onSubmit={handleQueryChange}
              sx={{ flexGrow: 1 }}
            >
              <OutlinedInput
                defaultValue=""
                fullWidth
                inputProps={{ ref: queryRef }}
                placeholder="Search Task"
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

            <Button
              color="primary"
              variant="contained"
            >
              Save
            </Button>
            <Button
              color="inherit"
              variant="contained"
            >
              Discard
            </Button>
          </Stack>
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            spacing={1}
            sx={{ pr: 3, pl: 3 }}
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
      )}
    </>
  );
};
