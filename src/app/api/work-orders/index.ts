import { WorkOrder } from 'src/types/work-order';
import { deepCopy } from 'src/utils/deep-copy';
import { workOrders } from './data';
import { applyPagination } from 'src/utils/apply-pagination';

type GetWorkOrdersRequest = {
  page?: number;
  rowsPerPage?: number;
};

type GetWorkOrdersResponse = Promise<{
  data: WorkOrder[];
}>;

class WorkOrdersApi {
  getWorkOrders(request: GetWorkOrdersRequest = {}) {
    const { page, rowsPerPage } = request;
    let data = deepCopy(workOrders) as WorkOrder[];
    let count = data.length;

    if (typeof page !== 'undefined' && typeof rowsPerPage !== 'undefined') {
      data = applyPagination(data, page, rowsPerPage);
    }

    return Promise.resolve({
      data,
      count,
    });
  }
}

export const workOrdersApi = new WorkOrdersApi();
