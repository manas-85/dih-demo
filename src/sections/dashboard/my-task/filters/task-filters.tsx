import {
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  Stack,
  SvgIcon,
} from '@mui/material';
import React, { ChangeEvent, FC, FormEvent, useCallback, useRef } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import FilterFunnel01Icon from '@untitled-ui/icons-react/build/esm/FilterFunnel01';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpArrowDown,
  faCircleCheck,
  faFilter,
  faTableColumns,
} from '@fortawesome/pro-light-svg-icons';
import MoreVertSharpIcon from '@mui/icons-material/MoreVertSharp';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { TaskCreateDrawer } from './task-create-drawer';
import { FilterDrawer } from './filter-drawer';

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

interface TaskListSearchProps {
  onSortChange?: (sort: { sortBy: string; sortDir: SortDir }) => void;
  sortBy?: string;
  sortDir?: SortDir;
  onFilterDrawerOpen?: () => void;
}

const TaskFilterBar: FC<TaskListSearchProps> = (props) => {
  const { onSortChange, sortBy, sortDir, onFilterDrawerOpen } = props;
  const [anchorCreateBtn, setAnchorCreateBtn] = React.useState<null | HTMLElement>(null);
  const openCreateBtn = Boolean(anchorCreateBtn);
  const queryRef = useRef<HTMLInputElement | null>(null);

  const handleCreateBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorCreateBtn(event.currentTarget);
  };

  const [anchorExportBtn, setAnchorExportBtn] = React.useState<null | HTMLElement>(null);
  const openExportBtn = Boolean(anchorExportBtn);

  const [anchorSortBtn, setAnchorSortBtn] = React.useState<null | HTMLElement>(null);
  const openSortBtn = Boolean(anchorSortBtn);

  const handleExportBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorExportBtn(event.currentTarget);
  };

  const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorSortBtn(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorCreateBtn(null);
    setAnchorExportBtn(null);
    setAnchorSortBtn(null);
  };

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

  const TaskCreateDialog = useDialog();
  const filterDialog = useDialog();
  return (
    <>
      <Grid
        container
        spacing={2}
      >
        <Grid
          xs={12}
          md={12}
          lg={12}
          xl={8}
          item
        >
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            spacing={2}
          >
            <Button
              id="create-button"
              aria-controls={openCreateBtn ? 'create-button' : undefined}
              aria-haspopup="true"
              aria-expanded={openCreateBtn ? 'true' : undefined}
              variant="contained"
              size="small"
              disableElevation
              onClick={handleCreateBtn}
              endIcon={<KeyboardArrowDownIcon />}
            >
              Create Task
            </Button>
            <Menu
              id="create-button"
              anchorEl={anchorCreateBtn}
              open={openCreateBtn}
              onClose={handleClose}
              MenuListProps={{
                'aria-labelledby': 'create-button',
              }}
            >
              <MenuItem
                onClick={() => {
                  TaskCreateDialog.handleOpen();
                  handleClose();
                }}
              >
                Create
              </MenuItem>
            </Menu>
            <Box
              component="form"
              onSubmit={handleQueryChange}
              sx={{ width: '300px' }}
            >
              <OutlinedInput
                defaultValue=""
                fullWidth
                inputProps={{ ref: queryRef, sx: { py: '12px' } }}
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
              onClick={filterDialog.handleOpen}
              variant="contained"
              size="small"
              color="inherit"
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'neutral.200' : 'neutral.500',
                color: (theme) => (theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50'),
                '&:hover': {
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'neutral.300' : 'neutral.600',
                },
              }}
              startIcon={
                <SvgIcon>
                  <FilterFunnel01Icon />
                </SvgIcon>
              }
            >
              Filter
            </Button>
            <Chip
              onClick={handleChipClick}
              onDelete={handleChipDelete}
              label="Rooftop"
            />
            {/* <Chip
              onClick={handleChipClick}
              label="+3 more"
            /> */}
          </Stack>
        </Grid>
        <Grid
          xs={12}
          md={12}
          lg={12}
          xl={4}
          item
          sx={{
            textAlign: 'right',
          }}
        >
          <Button
            color="inherit"
            size="small"
            startIcon={<FontAwesomeIcon icon={faCircleCheck} />}
          >
            <b>My Tasks</b>
          </Button>
          <Button
            color="inherit"
            size="small"
            startIcon={<FontAwesomeIcon icon={faFilter} />}
          >
            Group by:&nbsp;<b>Default</b>
          </Button>
          {/* <Button
            id="export-menu"
            aria-controls={openSortBtn ? 'Sort-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={openSortBtn ? 'true' : undefined}
            onClick={handleSortBtn}
            color="inherit"
            size="small"
            disableElevation
            startIcon={<FontAwesomeIcon icon={faArrowUpArrowDown} />}
          >
            Sort
          </Button>
          <Menu
            id="export-menu"
            anchorEl={anchorSortBtn}
            open={openSortBtn}
            onClose={handleClose}
            MenuListProps={{
              'aria-labelledby': 'export-menu',
            }}
          >
            <MenuItem onClick={handleClose}>Date</MenuItem>
            <MenuItem onClick={handleClose}>Last update (oldest)</MenuItem>
            <MenuItem onClick={handleClose}>Total orders (highest)</MenuItem>
            <MenuItem onClick={handleClose}>Total orders (lowest)</MenuItem>
          </Menu> */}
          <IconButton>
            <SvgIcon sx={{ fontSize: 18 }}>
              <FontAwesomeIcon icon={faTableColumns} />
            </SvgIcon>
          </IconButton>
          <IconButton
            id="export-menu"
            aria-controls={openExportBtn ? 'export-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={openExportBtn ? 'true' : undefined}
            onClick={handleExportBtn}
          >
            <SvgIcon>
              <MoreVertSharpIcon />
            </SvgIcon>
          </IconButton>
          <Menu
            id="export-menu"
            anchorEl={anchorExportBtn}
            open={openExportBtn}
            onClose={handleClose}
            MenuListProps={{
              'aria-labelledby': 'export-menu',
            }}
          >
            <MenuItem onClick={handleClose}>Export</MenuItem>
          </Menu>
        </Grid>
      </Grid>
      <TaskCreateDrawer
        onClose={TaskCreateDialog.handleClose}
        open={TaskCreateDialog.open}
      />
      <FilterDrawer
        onClose={filterDialog.handleClose}
        open={filterDialog.open}
      />
    </>
  );
};

export default TaskFilterBar;

function setFilters(arg0: (prevState: any) => any) {
  throw new Error('Function not implemented.');
}
