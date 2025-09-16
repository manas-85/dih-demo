'use client';

import type { ChangeEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { Card, Stack } from '@mui/material';

import { Seo } from 'src/components/seo';
import { useMounted } from 'src/hooks/use-mounted';
import { usePageView } from 'src/hooks/use-page-view';
import { useSelection } from 'src/hooks/use-selection';
import { WorkorderListSearch } from 'src/sections/dashboard/project/workorder/workorder-list-search';
import { WorkorderListTable } from 'src/sections/dashboard/project/workorder/workorder-list-table';
import { FilterDrawer } from 'src/sections/dashboard/project/filters/filter-drawer';
import { useDialog } from 'src/hooks/use-dialog';
import { workOrdersApi } from 'src/api/work-orders';
import { WorkOrder } from 'src/types/work-order';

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

const useWorkOrdersSearch = () => {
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

interface WorkOrdersStoreState {
  workOrders: WorkOrder[];
  workOrdersCount: number;
}

const useWorkOrdersStore = (searchState: ProjectSearchState) => {
  const isMounted = useMounted();
  const [state, setState] = useState<WorkOrdersStoreState>({
    workOrders: [],
    workOrdersCount: 0,
  });

  const handleCustomersGet = useCallback(async () => {
    try {
      const response = await workOrdersApi.getWorkOrders(searchState);

      if (isMounted()) {
        setState({
          workOrders: response.data,
          workOrdersCount: response.count,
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

const useWorkOrdersIds = (workOrders: WorkOrder[] = []) => {
  return useMemo(() => {
    return workOrders.map((customer) => customer.id);
  }, [workOrders]);
};

const WorkOrders = () => {
  const workOrdersSearch = useWorkOrdersSearch();
  const workOrdersStore = useWorkOrdersStore(workOrdersSearch.state);
  const workOrdersIds = useWorkOrdersIds(workOrdersStore.workOrders);
  const workOrdersSelection = useSelection<string>(workOrdersIds);
  const detailsDialog = useDialog();

  usePageView();

  return (
    <>
      <Seo title="Dashboard: Invoice List" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
        }}
      >
        <Card>
          <WorkorderListSearch
            onFiltersChange={workOrdersSearch.handleFiltersChange}
            onSortChange={workOrdersSearch.handleSortChange}
            sortBy={workOrdersSearch.state.sortBy}
            sortDir={workOrdersSearch.state.sortDir}
            onOpen={detailsDialog.handleOpen}
          />
          <WorkorderListTable
            count={workOrdersStore.workOrdersCount}
            items={workOrdersStore.workOrders}
            onDeselectAll={workOrdersSelection.handleDeselectAll}
            onDeselectOne={workOrdersSelection.handleDeselectOne}
            onPageChange={workOrdersSearch.handlePageChange}
            onRowsPerPageChange={workOrdersSearch.handleRowsPerPageChange}
            onSelectAll={workOrdersSelection.handleSelectAll}
            onSelectOne={workOrdersSelection.handleSelectOne}
            page={workOrdersSearch.state.page}
            rowsPerPage={workOrdersSearch.state.rowsPerPage}
            selected={workOrdersSelection.selected}
          />
          <FilterDrawer
            onClose={detailsDialog.handleClose}
            open={detailsDialog.open}
          />
        </Card>
      </Box>
    </>
  );
};

export default WorkOrders;
