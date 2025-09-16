import type { Customer, CustomerEmail, CustomerInvoice, CustomerLog } from 'src/types/customer';
import { applyPagination } from 'src/lib/utils/apply-pagination';
import { applySort } from 'src/lib/utils/apply-sort';
import { deepCopy } from 'src/lib/utils/deep-copy';

import { customer, customers, emails, invoices, logs } from './data';
import { ProjectArchive } from 'src/types/project-archive';

type GetProjectsRequest = {
  filters?: {
    query?: string;
    hasAcceptedMarketing?: boolean;
    isProspect?: boolean;
    isReturning?: boolean;
  };
  page?: number;
  rowsPerPage?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
};

type GetProjectsResponse = Promise<{
  data: ProjectArchive[];
  count: number;
}>;

type GetProjectRequest = object;

type GetProjectResponse = Promise<ProjectArchive>;

type GetProjectEmailsRequest = object;

type GetProjectEmailsResponse = Promise<CustomerEmail[]>;

type GetProjectInvoicesRequest = object;

type GetProjectInvoicesResponse = Promise<CustomerInvoice[]>;

type GetProjectLogsRequest = object;

type GetProjectLogsResponse = Promise<CustomerLog[]>;

class ProjectsApiArchive {
  getProjects(request: GetProjectsRequest = {}): GetProjectsResponse {
    const { filters, page, rowsPerPage, sortBy, sortDir } = request;

    let data = deepCopy(customers) as ProjectArchive[];
    let count = data.length;

    if (typeof filters !== 'undefined') {
      data = data.filter((customer) => {
        if (typeof filters.query !== 'undefined' && filters.query !== '') {
          let queryMatched = false;
          const properties: ('name' | 'type' | 'owner')[] = ['name', 'type', 'owner'];

          properties.forEach((property) => {
            if (customer[property].toLowerCase().includes(filters.query!.toLowerCase())) {
              queryMatched = true;
            }
          });

          if (!queryMatched) {
            return false;
          }
        }

        return true;
      });
      count = data.length;
    }

    // if (typeof sortBy !== 'undefined' && typeof sortDir !== 'undefined') {
    //   data = applySort(data, sortBy, sortDir);
    // }

    if (typeof page !== 'undefined' && typeof rowsPerPage !== 'undefined') {
      data = applyPagination(data, page, rowsPerPage);
    }

    return Promise.resolve({
      data,
      count,
    });
  }

  getProject(request?: GetProjectRequest): GetProjectResponse {
    return Promise.resolve(deepCopy(customer));
  }

  getEmails(request?: GetProjectEmailsRequest): GetProjectEmailsResponse {
    return Promise.resolve(deepCopy(emails));
  }

  getInvoices(request?: GetProjectInvoicesRequest): GetProjectInvoicesResponse {
    return Promise.resolve(deepCopy(invoices));
  }

  getLogs(request?: GetProjectLogsRequest): GetProjectLogsResponse {
    return Promise.resolve(deepCopy(logs));
  }
}

export const projectsApiArchive = new ProjectsApiArchive();
