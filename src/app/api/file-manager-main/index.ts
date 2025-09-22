import type { ItemMain } from 'src/types/file-manager-main';
import { applyPagination } from 'src/lib/utils/apply-pagination';
import { applySort } from 'src/lib/utils/apply-sort';
import { deepCopy } from 'src/lib/utils/deep-copy';

import { itemsMain } from './data';

type GetItemsRequest = {
  filters?: {
    query?: string;
  };
  page?: number;
  rowsPerPage?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
};

type GetItemsResponse = Promise<{
  data: ItemMain[];
  count: number;
}>;

class FileManagerApiMain {
  getItems(request: GetItemsRequest = {}): GetItemsResponse {
    const { filters, page, rowsPerPage, sortBy, sortDir } = request;

    let data = deepCopy(itemsMain) as ItemMain[];
    let count = data.length;

    if (typeof filters !== 'undefined') {
      data = data.filter((file) => {
        if (typeof filters.query !== 'undefined' && filters.query !== '') {
          const matched = file.name.toLowerCase().includes(filters.query.toLowerCase());

          if (!matched) {
            return false;
          }
        }

        return true;
      });
      count = data.length;
    }

    if (typeof sortBy !== 'undefined' && typeof sortDir !== 'undefined') {
      data = applySort(data, sortBy, sortDir);
    }

    if (typeof page !== 'undefined' && typeof rowsPerPage !== 'undefined') {
      data = applyPagination(data, page, rowsPerPage);
    }

    return Promise.resolve({
      data,
      count,
    });
  }
}

export const fileManagerApiMain = new FileManagerApiMain();
