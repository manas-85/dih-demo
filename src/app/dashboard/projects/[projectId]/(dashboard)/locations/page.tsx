'use client';

import type { ChangeEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';

import { invoicesApi } from 'src/api/invoices';
import { Seo } from 'src/components/seo';
import { useMounted } from 'src/hooks/use-mounted';
import { usePageView } from 'src/hooks/use-page-view';
import type { Invoice, InvoiceStatus } from 'src/types/invoice';
import { useSelection } from 'src/hooks/use-selection';
import { LocationListSearch } from 'src/sections/dashboard/project/location/location-list-search';
import { LocationListTable } from 'src/sections/dashboard/project/location/location-list-table';
import { projectsApi } from 'src/api/projects';
import { Project } from 'src/types/project';
import { FilterDrawer } from 'src/sections/dashboard/project/filters/filter-drawer';
import { useDialog } from 'src/hooks/use-dialog';
import { LocationAddDrawer } from 'src/sections/dashboard/project/location/location-add-drawer';
import { Stack } from '@mui/system';

interface InvoiceFilters {
  customers?: string[];
  endDate?: Date;
  query?: string;
  startDate?: Date;
  status?: InvoiceStatus;
}

interface InvoicesSearchState {
  filters: InvoiceFilters;
  page: number;
  rowsPerPage: number;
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

const useInvoicesSearch = () => {
  const [state, setState] = useState<InvoicesSearchState>({
    filters: {
      customers: [],
      endDate: undefined,
      query: '',
      startDate: undefined,
    },
    page: 0,
    rowsPerPage: 5,
  });

  const handleFiltersChange = useCallback((filters: Filters): void => {
    setState((prevState) => ({
      ...prevState,
      filters,
      page: 0,
    }));
  }, []);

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
    handlePageChange,
    handleRowsPerPageChange,
    state,
  };
};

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
interface InvoicesStoreState {
  invoices: Invoice[];
  invoicesCount: number;
}

const useInvoicesStore = (searchState: InvoicesSearchState) => {
  const isMounted = useMounted();
  const [state, setState] = useState<InvoicesStoreState>({
    invoices: [],
    invoicesCount: 0,
  });

  const handleInvoicesGet = useCallback(async () => {
    try {
      const response = await invoicesApi.getInvoices(searchState);

      if (isMounted()) {
        setState({
          invoices: response.data,
          invoicesCount: response.count,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, [searchState, isMounted]);

  useEffect(
    () => {
      handleInvoicesGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchState]
  );

  return {
    ...state,
  };
};

const Locations = () => {
  const mdUp = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const customersSearch = useCustomersSearch();
  const customersStore = useProjectsStore(customersSearch.state);
  const customersIds = useCustomersIds(customersStore.projects);
  const customersSelection = useSelection<number>(customersIds);
  const detailsDialog = useDialog();
  const locationAddDialog = useDialog();

  usePageView();

  return (
    <>
      <Seo title="Project Locations" />
      <Stack minHeight={'calc(100vh - 162px)'}>
        <LocationListSearch
          onFiltersChange={customersSearch.handleFiltersChange}
          onSortChange={customersSearch.handleSortChange}
          sortBy={customersSearch.state.sortBy}
          sortDir={customersSearch.state.sortDir}
          onOpen={detailsDialog.handleOpen}
          LocDraweronOpen={locationAddDialog.handleOpen}
        />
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
      <FilterDrawer
        onClose={detailsDialog.handleClose}
        open={detailsDialog.open}
      />
      <LocationAddDrawer
        LocDrawerClose={locationAddDialog.handleClose}
        LocDrawerOpen={locationAddDialog.open}
      />
    </>
  );
};

export default Locations;
