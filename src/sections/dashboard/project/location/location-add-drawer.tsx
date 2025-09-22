import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Box, Button, InputAdornment, OutlinedInput, SvgIcon } from '@mui/material';
import { LocationListTable } from './location-list-table';
import type { ChangeEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useMemo, useState, useRef, FC, FormEvent } from 'react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useSelection } from 'src/lib/hooks/use-selection';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { projectsApi } from 'src/app/api/projects';
import { Project } from 'src/types/project';
import { useDialog } from 'src/lib/hooks/use-dialog';

interface LocationAddDrawerProps {
  LocDrawerClose?: () => void;
  LocDrawerOpen?: boolean;
}

interface Filters {
  query?: string;
  hasAcceptedMarketing?: boolean;
  isProspect?: boolean;
  isReturning?: boolean;
}

interface ProjectSearchState {
  filters: Filters;
  page: number;
  rowsPerPage: number;
  sortBy: string;
  sortDir: 'asc' | 'desc';
}

const useCustomersSearch = () => {
  const [state, setState] = useState<ProjectSearchState>({
    filters: {
      query: undefined,
      hasAcceptedMarketing: undefined,
      isProspect: undefined,
      isReturning: undefined,
    },
    page: 0,
    rowsPerPage: 10,
    sortBy: 'updatedAt',
    sortDir: 'desc',
  });

  const handleFiltersChange = useCallback((filters: Filters): void => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));
  }, []);

  const handleSortChange = useCallback(
    (sort: { sortBy: string; sortDir: 'asc' | 'desc' }): void => {
      setState((prevState) => ({
        ...prevState,
        sortBy: sort.sortBy,
        sortDir: sort.sortDir,
      }));
    },
    []
  );

  const handlePageChange = useCallback(
    (event: MouseEvent<HTMLButtonElement> | null, page: number): void => {
      setState((prevState) => ({
        ...prevState,
        page,
      }));
    },
    []
  );

  const handleRowsPerPageChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setState((prevState) => ({
      ...prevState,
      rowsPerPage: parseInt(event.target.value, 10),
    }));
  }, []);

  return {
    handleFiltersChange,
    handleSortChange,
    handlePageChange,
    handleRowsPerPageChange,
    state,
  };
};

interface CustomersStoreState {
  projects: Project[];
  projectsCount: number;
}

const useProjectsStore = (searchState: ProjectSearchState) => {
  const isMounted = useMounted();
  const [state, setState] = useState<CustomersStoreState>({
    projects: [],
    projectsCount: 0,
  });

  const handleCustomersGet = useCallback(async () => {
    try {
      const response = await projectsApi.getProjects(searchState);

      if (isMounted()) {
        setState({
          projects: response.data,
          projectsCount: response.count,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, [searchState, isMounted]);

  useEffect(
    () => {
      handleCustomersGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchState]
  );

  return {
    ...state,
  };
};

const useCustomersIds = (projects: Project[] = []) => {
  return useMemo(() => {
    return projects.map((customer) => customer.id);
  }, [projects]);
};

export const LocationAddDrawer: FC<LocationAddDrawerProps> = (props) => {
  const { LocDrawerClose, LocDrawerOpen = false } = props;
  const customersSearch = useCustomersSearch();
  const customersStore = useProjectsStore(customersSearch.state);
  const customersIds = useCustomersIds(customersStore.projects);
  const customersSelection = useSelection<number>(customersIds);
  const detailsDialog = useDialog();
  const locationAddDialog = useDialog();
  const queryRef = useRef<HTMLInputElement | null>(null);

  function handleQueryChange(event: FormEvent<HTMLFormElement>): void {
    throw new Error('Function not implemented.');
  }

  return (
    <Drawer
      anchor="right"
      ModalProps={{
        sx: {
          [`& .${backdropClasses.root}`]: {
            background: 'rgba(17, 25, 39, 0.4)',
          },
        },
      }}
      onClose={LocDrawerClose}
      open={LocDrawerOpen}
      PaperProps={{
        sx: {
          background: (theme) => theme.palette.common.white,
          maxWidth: '100%',
          width: '60%',
        },
      }}
    >
      <div>
        <Stack
          alignItems="center"
          direction="row"
          justifyContent="space-between"
          sx={{ px: 3, py: 2 }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{
                [`& small`]: {
                  color: (theme) => theme.palette.primary.main,
                  display: 'block',
                },
              }}
            >
              Add Locations
              <small>Project 1</small>
            </Typography>
          </Box>
          <Stack
            direction="row"
            gap={2}
          >
            <Button
              size="small"
              variant="contained"
              onClick={LocDrawerClose}
            >
              Add
            </Button>
            <Button
              size="small"
              variant="contained"
              color="inherit"
              onClick={LocDrawerClose}
            >
              Close
            </Button>
          </Stack>
        </Stack>
        <Divider />
        <Stack
          spacing={2}
          sx={{ p: 3 }}
        >
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            spacing={3}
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
                placeholder="Search by Location ID or City"
                startAdornment={
                  <InputAdornment position="start">
                    <SvgIcon>
                      <SearchMdIcon />
                    </SvgIcon>
                  </InputAdornment>
                }
              />
            </Box>
          </Stack>
          <LocationListTable
            count={customersStore.projectsCount}
            items={customersStore.projects}
            onDeselectAll={customersSelection.handleDeselectAll}
            onDeselectOne={customersSelection.handleDeselectOne}
            onPageChange={customersSearch.handlePageChange}
            onRowsPerPageChange={customersSearch.handleRowsPerPageChange}
            onSelectAll={customersSelection.handleSelectAll}
            onSelectOne={customersSelection.handleSelectOne}
            page={customersSearch.state.page}
            rowsPerPage={customersSearch.state.rowsPerPage}
            selected={customersSelection.selected}
          />
        </Stack>
      </div>
    </Drawer>
  );
};
