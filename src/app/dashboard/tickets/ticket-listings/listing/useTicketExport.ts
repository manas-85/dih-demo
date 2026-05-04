import { useCallback, useRef } from 'react';
import type { GridApi } from '@mui/x-data-grid';
import { GridColDef, GridFilterModel, GridRowSelectionModel, GridSortModel } from '@mui/x-data-grid';
import { ticketsApi } from 'src/app/api/tickets';
import { formatExportTimestamp } from 'src/custom-components/reusable-functions/functions';
import {
  downloadFileFromBase64,
  downloadFileFromBlob,
  createDownloadProgressTracker,
  createPreparingProgressTracker,
} from '@/lib/utils/helpers';
import { createSeparatedFilterModels } from '@/lib/utils/grid-state-persistence-helpers';

interface UseTicketExportOptions {
  showSnackbar: (severity: 'success' | 'info' | 'warning' | 'error', message: string, top?: string | null) => void;
  apiRef: React.RefObject<GridApi>;
  gridFilterModel: GridFilterModel;
  apiTypeFilterSelection: Array<{ field: string; operator: string; value: unknown }>;
  getApiFieldName: (columnField: string) => string;
  getApiValue: (columnField: string, itemValue: unknown) => unknown;
  selectedRows: GridRowSelectionModel;
  sortModel: GridSortModel;
  searchQuery: string;
  totalCount: number;
}

export function useTicketExport({
  showSnackbar,
  apiRef,
  gridFilterModel,
  apiTypeFilterSelection,
  getApiFieldName,
  getApiValue,
  selectedRows,
  sortModel,
  searchQuery,
  totalCount,
}: UseTicketExportOptions) {
  const exportPollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const pollExportJobStatus = useCallback(
    async (jobId: string, fileName: string) => {
      const maxAttempts = 60;
      let attempts = 0;

      const preparingTracker = createPreparingProgressTracker(showSnackbar);
      preparingTracker.start();

      const poll = async () => {
        try {
          attempts++;
          const statusResponse = await ticketsApi.pollExportStatus(jobId);

          if (statusResponse.status === 'completed') {
            preparingTracker.stop();

            const progressTracker = createDownloadProgressTracker(showSnackbar);
            progressTracker.start();

            try {
              const fileBlob = await ticketsApi.downloadExportFile(jobId);
              progressTracker.stop();

              try {
                downloadFileFromBlob(fileBlob, fileName);
                showSnackbar('success', 'Your export is ready and has been downloaded.');
              } catch (error) {
                console.error('Error downloading file:', error);
                showSnackbar('error', "We couldn't complete the export. Please try again.");
              }
            } catch (error) {
              progressTracker.stop();
              console.error('Error downloading file:', error);
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          } else if (statusResponse.status === 'failed') {
            preparingTracker.stop();
            showSnackbar('error', "We couldn't complete the export. Please try again.");
          } else if (
            (statusResponse.status === 'queued' || statusResponse.status === 'processing') &&
            attempts < maxAttempts
          ) {
            exportPollTimeoutRef.current = setTimeout(poll, 2000);
          } else if (attempts >= maxAttempts) {
            preparingTracker.stop();
            showSnackbar('error', "We couldn't complete the export. Please try again.");
          }
        } catch (error) {
          preparingTracker.stop();
          console.error('Error polling export status:', error);
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        }
      };

      poll();
    },
    [showSnackbar]
  );

  const exportTickets = useCallback(
    async (format: 'Export' | 'Print' = 'Export') => {
      try {
        const timestamp = formatExportTimestamp();
        const fileName = `Tickets List Export - ${timestamp}`;

        if (format === 'Export') {
          if (totalCount === 0) {
            showSnackbar('info', 'No tickets available to export.');
            return;
          }

          const visibleColumns = (apiRef.current?.getVisibleColumns() || [])
            .filter((col: GridColDef) => col.field !== '__check__' && col.field !== 'Actions' && col.field !== 'icons')
            .map((col: GridColDef) => col.field)
            .filter(Boolean);

          const { filterModel: baseFilterModel, globalFilterModel } = createSeparatedFilterModels(
            gridFilterModel,
            apiTypeFilterSelection,
            getApiFieldName,
            getApiValue
          );
          const finalFilterModel = {
            items: [...(baseFilterModel.items || [])],
            linkOperator: baseFilterModel.linkOperator || 'And',
          };

          if (selectedRows && selectedRows.length > 0) {
            finalFilterModel.items.push({
              field: 'Id',
              operator: 'isAnyOf',
              value: selectedRows as string[],
            });
          }

          const exportRequest = {
            gridRequest: {
              sortModel:
                sortModel.length > 0
                  ? sortModel.map(sort => ({ field: sort.field, sort: sort.sort }))
                  : [{ field: 'createdAt', sort: 'desc' as const }],
              filterModel: finalFilterModel,
              globalFilterModel,
              globalSearch: searchQuery || undefined,
            },
            options: {
              selectedColumns: visibleColumns.length > 0 ? visibleColumns : undefined,
            },
          };

          const exportResponse = await ticketsApi.exportTicketsGrid(exportRequest);

          if (exportResponse.jobId) {
            await pollExportJobStatus(exportResponse.jobId, fileName);
          } else if (exportResponse.fileContents) {
            try {
              downloadFileFromBase64(
                exportResponse.fileContents,
                exportResponse.fileName || fileName,
                exportResponse.contentType || 'application/octet-stream'
              );
              showSnackbar('success', 'Your export is ready and has been downloaded.');
            } catch (error) {
              console.error('Error downloading file:', error);
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          }
        } else if (format === 'Print') {
          apiRef.current.exportDataAsPrint({ fileName, allColumns: false });
          showSnackbar('success', 'Print preview opened successfully');
        }
      } catch (error) {
        console.error(`Error exporting ${format} file:`, error);
        showSnackbar('error', "We couldn't complete the export. Please try again.");
      }
    },
    [
      showSnackbar,
      apiRef,
      gridFilterModel,
      apiTypeFilterSelection,
      getApiFieldName,
      getApiValue,
      selectedRows,
      sortModel,
      searchQuery,
      totalCount,
      pollExportJobStatus,
    ]
  );

  const cleanupExportPolling = useCallback(() => {
    if (exportPollTimeoutRef.current) {
      clearTimeout(exportPollTimeoutRef.current);
    }
  }, []);

  return { exportTickets, cleanupExportPolling };
}
