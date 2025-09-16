import type { FC } from 'react';
import { ChangeEvent, FormEvent, useCallback, useRef, useState } from 'react';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FilterFunnel01Icon from '@untitled-ui/icons-react/build/esm/FilterFunnel01';
import MoreVertOutlinedIcon from '@mui/icons-material/MoreVertOutlined';
import IconButton from '@mui/material/IconButton';

import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import TextField from '@mui/material/TextField';

import { useUpdateEffect } from 'src/lib/hooks/use-update-effect';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGear } from '@fortawesome/pro-solid-svg-icons';
import React from 'react';
import {
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  FormGroup,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';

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

interface WorkorderListSearchProps {
  onFiltersChange?: (filters: Filters) => void;
  onSortChange?: (sort: { sortBy: string; sortDir: SortDir }) => void;
  sortBy?: string;
  sortDir?: SortDir;
  onOpen?: () => void;
}

export const WorkorderListSearch: FC<WorkorderListSearchProps> = (props) => {
  const { onFiltersChange, onSortChange, sortBy, sortDir, onOpen } = props;
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [currentTab, setCurrentTab] = useState<TabValue>('all');
  const [filters, setFilters] = useState<Filters>({});
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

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
            placeholder="Search by WO ID or Location ID"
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
        <Tooltip title="Configurable Columns">
          <IconButton
            onClick={handleClick}
            aria-controls={open ? 'account-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
          >
            <FontAwesomeIcon
              fontSize="large"
              icon={faGear}
            />
          </IconButton>
        </Tooltip>
        <Menu
          anchorEl={anchorEl}
          id="account-menu"
          open={open}
          onClose={handleClose}
          PaperProps={{
            elevation: 0,
            sx: {
              overflow: 'visible',
              filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
              mt: 1.5,
              '& .MuiAvatar-root': {
                width: 32,
                height: 32,
                ml: -0.5,
                mr: 1,
              },
              '&:before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 14,
                width: 10,
                height: 10,
                bgcolor: 'background.paper',
                transform: 'translateY(-50%) rotate(45deg)',
                zIndex: 0,
              },
            },
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box
            sx={{
              width: '100%',
              padding: 1.4,
              marginTop: -1,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
              backgroundColor: (theme) => theme.palette.primary.main,
            }}
          >
            <Typography
              sx={{
                color: (theme) => theme.palette.common.white,
              }}
            >
              Configurable Columns
            </Typography>
          </Box>
          <Box
            sx={{
              width: '100%',
              padding: 1.4,
            }}
          >
            <FormGroup>
              <OutlinedInput
                placeholder="Search"
                fullWidth
                inputProps={{ sx: { py: '12px' } }}
              />
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Column 1"
              />
              <FormControlLabel
                control={<Checkbox />}
                label="Column 2"
              />
              <FormControlLabel
                control={<Checkbox />}
                label="Column 3"
              />
            </FormGroup>
          </Box>
          <Divider />
          <Stack
            alignItems="center"
            direction="row"
            justifyContent="space-between"
            padding={1.4}
          >
            <Button
              size="small"
              color="primary"
              variant="contained"
              onClick={handleClose}
            >
              Apply
            </Button>
            <Button
              size="small"
              color="inherit"
              variant="contained"
              onClick={handleClose}
            >
              Cancel
            </Button>
          </Stack>
        </Menu>
        <IconButton>
          <SvgIcon sx={{ fontSize: 28 }}>
            <MoreVertOutlinedIcon />
          </SvgIcon>
        </IconButton>
      </Stack>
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
