'use client';
import React, { ChangeEvent, MouseEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Stack from '@mui/material/Stack';

import { Seo } from 'src/components/seo';
import { DocumentSearch } from 'src/sections/dashboard/project/documents/document-search';
import { Item } from 'src/types/file-manager';
import { useMounted } from 'src/hooks/use-mounted';
import { fileManagerApi } from 'src/api/file-manager';
import { useDialog } from 'src/hooks/use-dialog';
import { DocumentList } from 'src/sections/dashboard/project/documents/document-list';

type View = 'grid' | 'list';

interface Filters {
  query?: string;
}

type SortDir = 'asc' | 'desc';

interface ItemsSearchState {
  filters: Filters;
  page: number;
  rowsPerPage: number;
  sortBy?: string;
  sortDir?: SortDir;
}

const useItemsSearch = () => {
  const [state, setState] = useState<ItemsSearchState>({
    filters: {
      query: undefined,
    },
    page: 0,
    rowsPerPage: 9,
    sortBy: 'createdAt',
    sortDir: 'desc',
  });

  const handleFiltersChange = useCallback((filters: Filters): void => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));
  }, []);

  const handleSortChange = useCallback((sortDir: SortDir): void => {
    setState((prevState) => ({
      ...prevState,
      sortDir,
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
    handleSortChange,
    handlePageChange,
    handleRowsPerPageChange,
    state,
  };
};

interface ItemsStoreState {
  items: Item[];
  itemsCount: number;
}

const useItemsStore = (searchState: ItemsSearchState) => {
  const isMounted = useMounted();
  const [state, setState] = useState<ItemsStoreState>({
    items: [],
    itemsCount: 0,
  });

  const handleItemsGet = useCallback(async () => {
    try {
      const response = await fileManagerApi.getItems(searchState);

      if (isMounted()) {
        setState({
          items: response.data,
          itemsCount: response.count,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, [searchState, isMounted]);

  useEffect(
    () => {
      handleItemsGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchState]
  );

  const handleDelete = useCallback((itemId: string): void => {
    // api call should be made here, then get the list again
    setState((prevState) => {
      return {
        ...prevState,
        items: prevState.items.filter((item) => item.id !== itemId),
      };
    });
  }, []);

  const handleFavorite = useCallback((itemId: string, value: boolean): void => {
    setState((prevState) => {
      return {
        ...prevState,
        items: prevState.items.map((item) => {
          if (item.id === itemId) {
            return {
              ...item,
              isFavorite: value,
            };
          }

          return item;
        }),
      };
    });
  }, []);

  return {
    handleDelete,
    handleFavorite,
    ...state,
  };
};
const useCurrentItem = (items: Item[], itemId?: string): Item | undefined => {
  return useMemo((): Item | undefined => {
    if (!itemId) {
      return undefined;
    }

    return items.find((item) => item.id === itemId);
  }, [items, itemId]);
};

const Documents = () => {
  const itemsSearch = useItemsSearch();
  const itemsStore = useItemsStore(itemsSearch.state);
  const [view, setView] = useState<View>('list');
  const detailsDialog = useDialog<string>();

  const handleDelete = useCallback(
    (itemId: string): void => {
      // This can be triggered from multiple places, ensure drawer is closed.
      detailsDialog.handleClose();
      itemsStore.handleDelete(itemId);
    },
    [detailsDialog, itemsStore]
  );
  return (
    <>
      <Seo title="Dashboard: File Manager" />
      <Stack
        spacing={3}
        minHeight={'calc(100vh - 162px)'}
      >
        <DocumentSearch
          onFiltersChange={itemsSearch.handleFiltersChange}
          onSortChange={itemsSearch.handleSortChange}
          onViewChange={setView}
          sortBy={itemsSearch.state.sortBy}
          sortDir={itemsSearch.state.sortDir}
          view={view}
        />
        <DocumentList
          count={itemsStore.itemsCount}
          items={itemsStore.items}
          onDelete={handleDelete}
          onFavorite={itemsStore.handleFavorite}
          onOpen={detailsDialog.handleOpen}
          onPageChange={itemsSearch.handlePageChange}
          onRowsPerPageChange={itemsSearch.handleRowsPerPageChange}
          page={itemsSearch.state.page}
          rowsPerPage={itemsSearch.state.rowsPerPage}
          view={view}
        />
      </Stack>
    </>
  );
};

export default Documents;
