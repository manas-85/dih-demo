'use client';

import type { ChangeEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { Card } from '@mui/material';

import { Seo } from 'src/components/seo';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useSelection } from 'src/lib/hooks/use-selection';
import { FilterDrawer } from 'src/sections/dashboard/project/filters/filter-drawer';
import { ProjectListSearch } from 'src/sections/dashboard/project/projects/project-list-search';
import { ProjectListTable } from 'src/sections/dashboard/project/projects/project-list-table';
import { projectsApi } from 'src/app/api/projects';
import { Project } from 'src/types/project';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/project/nav-info';
import { CreateProjectDialog } from 'src/sections/dashboard/project/create-project-dialog';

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

interface ProjectsStoreState {
  projects: Project[];
  projectsCount: number;
}

const useProjectsSearch = () => {
  const [state, setState] = useState<ProjectSearchState>({
    filters: {
      query: undefined,
      hasAcceptedMarketing: undefined,
      isProspect: undefined,
      isReturning: undefined,
    },
    page: 0,
    rowsPerPage: 50,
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

const useProjectsStore = (searchState: ProjectSearchState) => {
  const isMounted = useMounted();
  const [state, setState] = useState<ProjectsStoreState>({
    projects: [],
    projectsCount: 0,
  });

  const handleProjectsGet = useCallback(async () => {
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
      handleProjectsGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchState]
  );

  return {
    ...state,
  };
};

const useProjectsIds = (projects: Project[] = []) => {
  return useMemo(() => {
    return projects.map((customer) => customer.id);
  }, [projects]);
};

const Page = () => {
  const projectsSearch = useProjectsSearch();
  const projectsStore = useProjectsStore(projectsSearch.state);
  const projectsIds = useProjectsIds(projectsStore.projects);
  const projectsSelection = useSelection<number>(projectsIds);
  const isMounted = useMounted();
  const filterDialog = useDialog();
  const createDialog = useDialog();
  const { setComponent } = useUI<UiContextType>();

  usePageView();

  useEffect(() => {
    if (isMounted()) {
      setComponent(<NavInfo onCreate={createDialog.handleOpen} />);
    }
  }, [isMounted, setComponent, createDialog.handleOpen]);

  return (
    <>
      <Seo title="Dashboard: Invoice List" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          mt: 2,
        }}
      >
        <Card sx={{ mt: 3 }}>
          <ProjectListSearch
            onFiltersChange={projectsSearch.handleFiltersChange}
            onSortChange={projectsSearch.handleSortChange}
            sortBy={projectsSearch.state.sortBy}
            sortDir={projectsSearch.state.sortDir}
            onOpen={filterDialog.handleOpen}
          />
          <ProjectListTable
            count={projectsStore.projectsCount}
            items={projectsStore.projects}
            onDeselectAll={projectsSelection.handleDeselectAll}
            onDeselectOne={projectsSelection.handleDeselectOne}
            onPageChange={projectsSearch.handlePageChange}
            onRowsPerPageChange={projectsSearch.handleRowsPerPageChange}
            onSelectAll={projectsSelection.handleSelectAll}
            onSelectOne={projectsSelection.handleSelectOne}
            page={projectsSearch.state.page}
            rowsPerPage={projectsSearch.state.rowsPerPage}
            selected={projectsSelection.selected}
          />
          <FilterDrawer
            onClose={filterDialog.handleClose}
            open={filterDialog.open}
          />
          <CreateProjectDialog
            onClose={createDialog.handleClose}
            open={createDialog.open}
          />
        </Card>
      </Box>
    </>
  );
};

export default Page;
