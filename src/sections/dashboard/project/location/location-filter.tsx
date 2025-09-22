import React, { ChangeEvent, FC, FormEvent, useCallback, useRef } from 'react';
import Stack from '@mui/material/Stack';
import FormLabel from '@mui/material/FormLabel';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Box from '@mui/material/Box';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';
import Button from '@mui/material/Button';
import Autocomplete from '@mui/material/Autocomplete';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import TextField from '@mui/material/TextField';
import SvgIcon from '@mui/material/SvgIcon';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

import { Scrollbar } from 'src/components/scrollbar';
import type { InvoiceStatus } from 'src/types/invoice';
import { ProjectStatus } from 'src/types/project';
import { InputAdornment, OutlinedInput } from '@mui/material';

const project_status: ProjectStatus[] = ['Not Started', 'On Hold', 'In Progress', 'Completed'];
const projects = [
  {
    id: 0,
    name: 'Testing 22',
  },
  {
    id: 1,
    name: 'Project 1',
  },
  {
    id: 2,
    name: 'Project 2',
  },
  {
    id: 3,
    name: 'Project 3',
  },
  {
    id: 4,
    name: 'Project 4',
  },
];

export interface Filters {
  query?: string;
  startDate?: Date;
  endDate?: Date;
  customers?: string[];
  status?: InvoiceStatus;
}

interface LocationFilterProps {
  container?: HTMLDivElement | null;
  filters?: Filters;
  group?: boolean;
  onClose?: () => void;
  onFiltersChange?: (filters: Filters) => void;
  onGroupChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  open?: boolean;
}

const LocationFilter: FC<LocationFilterProps> = (props) => {
  const {
    container,
    filters = {},
    group,
    onClose,
    onFiltersChange,
    onGroupChange,
    open,
    ...other
  } = props;
  const queryRef = useRef<HTMLInputElement | null>(null);
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const handleQueryChange = useCallback(
    (event: FormEvent<HTMLFormElement>): void => {
      event.preventDefault();
      onFiltersChange?.({
        ...filters,
        query: queryRef.current?.value || '',
      });
    },
    [filters, onFiltersChange]
  );

  const handleStartDateChange = useCallback(
    (date: Date | null): void => {
      const newFilters: Filters = {
        ...filters,
        startDate: date || undefined,
      };

      // Prevent end date to be before start date
      if (newFilters.endDate && date && date > newFilters.endDate) {
        newFilters.endDate = date;
      }

      onFiltersChange?.(newFilters);
    },
    [filters, onFiltersChange]
  );

  const handleEndDateChange = useCallback(
    (date: Date | null): void => {
      const newFilters: Filters = {
        ...filters,
        endDate: date || undefined,
      };

      // Prevent start date to be after end date
      if (newFilters.startDate && date && date < newFilters.startDate) {
        newFilters.startDate = date;
      }

      onFiltersChange?.(newFilters);
    },
    [filters, onFiltersChange]
  );

  const handleCustomerToggle = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      let customers: string[];

      if (event.target.checked) {
        customers = [...(filters.customers || []), event.target.value];
      } else {
        customers = (filters.customers || []).filter((customer) => customer !== event.target.value);
      }

      onFiltersChange?.({
        ...filters,
        customers: customers,
      });
    },
    [filters, onFiltersChange]
  );

  const handleStatusChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      onFiltersChange?.({
        ...filters,
        status: event.target.checked ? 'paid' : undefined,
      });
    },
    [filters, onFiltersChange]
  );

  return (
    <div>
      <Stack spacing={3}>
        <TextField
          autoFocus
          fullWidth
          label="Search"
          name="search"
          type="text"
          sx={{
            background: (theme) => theme.palette.info.contrastText,
          }}
        />
        <form onSubmit={handleQueryChange}>
          <DatePicker
            format="dd/MM/yyyy"
            label="Date Range"
            onChange={handleStartDateChange}
            value={filters.startDate || null}
            sx={{ width: '100%', background: (theme) => theme.palette.info.contrastText }}
          />
        </form>
        <div>
          <FormLabel
            sx={{
              display: 'block',
              mb: 2,
            }}
          >
            Status
          </FormLabel>
          <Box
            sx={{
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
              borderColor: 'divider',
              borderRadius: 1,
              borderStyle: 'solid',
              borderWidth: 1,
            }}
          >
            <Scrollbar sx={{ maxHeight: 200 }}>
              <FormGroup
                sx={{
                  py: 1,
                  px: 1.5,
                  background: (theme) => theme.palette.info.contrastText,
                }}
              >
                {project_status.map((status) => {
                  const isChecked = filters.customers?.includes(status);

                  return (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={isChecked}
                          onChange={handleCustomerToggle}
                        />
                      }
                      key={status}
                      label={status}
                      value={status}
                    />
                  );
                })}
              </FormGroup>
            </Scrollbar>
          </Box>
        </div>
        <div>
          <FormLabel
            sx={{
              display: 'block',
              mb: 2,
            }}
          >
            Projects
          </FormLabel>
          <Autocomplete
            multiple
            id="projects"
            options={projects}
            getOptionLabel={(project) => project.name}
            filterSelectedOptions
            sx={{
              '& .MuiFilledInput-root': {
                pt: 1,
                pb: 1,
                background: (theme) => theme.palette.info.contrastText,
              },
            }}
            ChipProps={{
              size: 'small',
              deleteIcon: (
                <SvgIcon fontSize="small">
                  <CloseRoundedIcon fontSize="large" />
                </SvgIcon>
              ),
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Projects"
              />
            )}
          />
        </div>
        <div>
          <FormLabel
            sx={{
              display: 'block',
              mb: 2,
            }}
          >
            Technology
          </FormLabel>
          <Autocomplete
            multiple
            id="projects"
            options={projects}
            getOptionLabel={(project) => project.name}
            filterSelectedOptions
            sx={{
              '& .MuiFilledInput-root': {
                pt: 1,
                pb: 1,
                background: (theme) => theme.palette.info.contrastText,
              },
            }}
            ChipProps={{
              size: 'small',
              deleteIcon: (
                <SvgIcon fontSize="small">
                  <CloseRoundedIcon fontSize="large" />
                </SvgIcon>
              ),
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Technology"
              />
            )}
          />
        </div>
      </Stack>
    </div>
  );
};

export default LocationFilter;
