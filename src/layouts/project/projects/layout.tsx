import React, {
  ChangeEvent,
  FC,
  MouseEvent,
  ReactNode,
  useCallback,
  useRef,
  useState,
} from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';

import { ProjectListSidebar } from 'src/sections/dashboard/project/projects/project-list-sidebar';
import { InvoiceStatus } from 'src/types/invoice';
import { Card, Stack } from '@mui/material';

interface ProjectsLayoutProps {
  children: ReactNode;
}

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

export const ProjectsLayout: FC<ProjectsLayoutProps> = (props) => {
  const { children } = props;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const invoicesSearch = useInvoicesSearch();
  const [group, setGroup] = useState<boolean>(true);
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const [openSidebar, setOpenSidebar] = useState<boolean>(lgUp);

  const handleGroupChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setGroup(event.target.checked);
  }, []);

  const handleFiltersClose = useCallback((): void => {
    setOpenSidebar(false);
  }, []);
  return (
    <Stack direction="row">
      <ProjectListSidebar
        container={rootRef.current}
        filters={invoicesSearch.state.filters}
        group={group}
        onFiltersChange={invoicesSearch.handleFiltersChange}
        onClose={handleFiltersClose}
        onGroupChange={handleGroupChange}
        open={openSidebar}
      />
      <Box sx={{ py: 3, flex: 1 }}>
        <Card>{children}</Card>
      </Box>
    </Stack>
  );
};
