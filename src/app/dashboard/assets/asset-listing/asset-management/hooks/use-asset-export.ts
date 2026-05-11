import { useCallback, useRef, useEffect } from 'react';
import type { GridFilterModel, GridSortModel, GridRowSelectionModel } from '@mui/x-data-grid-pro';
import { assetsMainApi } from 'src/app/api/assets';
import type { FilterModel as AssetFilterModel } from '@/types/assets';
import { formatExportTimestamp } from 'src/custom-components/reusable-functions/functions';
import {
  downloadFileFromBase64,
  downloadFileFromBlob,
  createDownloadProgressTracker,
  createPreparingProgressTracker,
} from '@/lib/utils/helpers';
import { createSeparatedFilterModels } from '@/lib/utils/grid-state-persistence-helpers';

interface GridApiRef {
  current: {
    getVisibleColumns: () => Array<{ field: string }>;
    exportDataAsPrint: (options: { fileName: string; allColumns: boolean }) => void;
  };
}

interface TypeFilterItem {
  field: string;
  operator: string;
  value: string;
}

interface UseAssetExportParams {
  apiRef: GridApiRef;
  totalCount: number;
  sortModel: GridSortModel;
  gridFilterModel: GridFilterModel;
  typeFilterSelection: TypeFilterItem[];
  getApiFieldName: (field: string) => string;
  getApiValue: (field: string, value: string) => string;
  searchQuery: string;
  mainGridSelectedRows: GridRowSelectionModel;
  showSnackbar: (severity: 'success' | 'info' | 'warning' | 'error', message: string) => void;
}

interface UseAssetExportReturn {
  handleExport: (format?: 'Export' | 'Print') => Promise<void>;
  exportPollTimeoutRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>;
  isPageAliveRef: React.MutableRefObject<boolean>;
}

const GRID_TO_API_COLUMN_MAP: Record<string, string> = {
  partName: 'partName',
  partNumber: 'partNumber',
  location: 'locationCode',
  serialNo: 'serialNumber',
  category: 'assetTypeName',
  status: 'currentStatusName',
  manufacturer: 'manufacturerName',
  serialized: 'serializedTypeName',
  assetId: 'assetId',
  quantity: 'quantity',
  description: 'description',
};

const EXCLUDED_EXPORT_FIELDS = new Set([
  '__check__',
  'Actions',
  'icons',
  'Asset Image',
  'ticket',
]);

export function useAssetExport({
  apiRef,
  totalCount,
  sortModel,
  gridFilterModel,
  typeFilterSelection,
  getApiFieldName,
  getApiValue,
  searchQuery,
  mainGridSelectedRows,
  showSnackbar,
}: UseAssetExportParams): UseAssetExportReturn {
  const exportPollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPageAliveRef = useRef(true);

  useEffect(() => {
    return () => {
      isPageAliveRef.current = false;
      if (exportPollTimeoutRef.current) {
        clearTimeout(exportPollTimeoutRef.current);
      }
    };
  }, []);

  const pollExportJobStatus = useCallback(
    async (jobId: string, fileName: string) => {
      const maxAttempts = 60;
      let attempts = 0;

      if (exportPollTimeoutRef.current) {
        clearTimeout(exportPollTimeoutRef.current);
        exportPollTimeoutRef.current = null;
      }

      const preparingTracker = createPreparingProgressTracker(
        showSnackbar,
        'Preparing your export… this may take a few seconds.'
      );
      preparingTracker.start();

      const poll = async () => {
        if (!isPageAliveRef.current) {
          preparingTracker.stop();
          return;
        }

        try {
          attempts++;
          const statusResponse = await assetsMainApi.pollExportStatus(jobId);

          if (statusResponse.status === 'completed') {
            if (exportPollTimeoutRef.current) {
              clearTimeout(exportPollTimeoutRef.current);
              exportPollTimeoutRef.current = null;
            }
            preparingTracker.stop();

            const progressTracker = createDownloadProgressTracker(showSnackbar);
            progressTracker.start();

            try {
              const fileBlob = await assetsMainApi.downloadExportFile(jobId);
              progressTracker.stop();

              try {
                downloadFileFromBlob(fileBlob, fileName);
                showSnackbar('success', 'Asset register exported successfully.');
              } catch {
                showSnackbar('error', "We couldn't complete the export. Please try again.");
              }
            } catch {
              progressTracker.stop();
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          } else if (statusResponse.status === 'failed') {
            if (exportPollTimeoutRef.current) {
              clearTimeout(exportPollTimeoutRef.current);
              exportPollTimeoutRef.current = null;
            }
            preparingTracker.stop();
            showSnackbar('error', "We couldn't complete the export. Please try again.");
          } else if (
            (statusResponse.status === 'queued' || statusResponse.status === 'processing') &&
            attempts < maxAttempts
          ) {
            exportPollTimeoutRef.current = setTimeout(poll, 2000);
          } else if (attempts >= maxAttempts) {
            if (exportPollTimeoutRef.current) {
              clearTimeout(exportPollTimeoutRef.current);
              exportPollTimeoutRef.current = null;
            }
            preparingTracker.stop();
            showSnackbar('error', "We couldn't complete the export. Please try again.");
          }
        } catch {
          if (exportPollTimeoutRef.current) {
            clearTimeout(exportPollTimeoutRef.current);
            exportPollTimeoutRef.current = null;
          }
          preparingTracker.stop();
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        }
      };

      poll();
    },
    [showSnackbar]
  );

  const handleExport = useCallback(
    async (format: 'Export' | 'Print' = 'Export') => {
      try {
        const timestamp = formatExportTimestamp();
        const fileName = `Asset Register Export - ${timestamp}`;

        if (format === 'Export') {
          if (totalCount === 0) {
            showSnackbar('info', 'No assets available to export.');
            return;
          }

          const visibleColumns = (apiRef.current?.getVisibleColumns() ?? [])
            .filter(col => !EXCLUDED_EXPORT_FIELDS.has(col.field))
            .map(col => GRID_TO_API_COLUMN_MAP[col.field] ?? col.field)
            .filter(Boolean);

          const { filterModel: baseFilterModel, globalFilterModel } = createSeparatedFilterModels(
            gridFilterModel,
            typeFilterSelection,
            getApiFieldName,
            getApiValue
          );

          const finalFilterModel: AssetFilterModel = {
            items: [...(baseFilterModel.items ?? [])],
            linkOperator: baseFilterModel.linkOperator ?? 'And',
          };

          if (mainGridSelectedRows && mainGridSelectedRows.length > 0) {
            finalFilterModel.items.push({
              field: 'Id',
              operator: 'isAnyOf',
              value: mainGridSelectedRows as string[],
            });
          }

          const exportRequest = {
            gridRequest: {
              sortModel:
                sortModel.length > 0
                  ? sortModel.map(sort => ({
                      field: sort.field,
                      sort: sort.sort,
                    }))
                  : [{ field: 'createdAt', sort: 'desc' }],
              filterModel: finalFilterModel,
              globalFilterModel,
              globalSearch: searchQuery || undefined,
            },
            options: {
              selectedColumns: visibleColumns.length > 0 ? visibleColumns : undefined,
            },
          };

          const exportResponse = await assetsMainApi.exportAssetsGrid(exportRequest);

          if (exportResponse.jobId) {
            await pollExportJobStatus(exportResponse.jobId, fileName);
          } else if (exportResponse.fileContents) {
            try {
              downloadFileFromBase64(
                exportResponse.fileContents,
                exportResponse.fileName ?? fileName,
                exportResponse.contentType ?? 'application/octet-stream'
              );
              showSnackbar('success', 'Asset register exported successfully.');
            } catch {
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          }
        } else if (format === 'Print') {
          apiRef.current.exportDataAsPrint({
            fileName,
            allColumns: false,
          });
          showSnackbar('success', 'Print preview opened successfully');
        }
      } catch {
        showSnackbar('error', "We couldn't complete the export. Please try again.");
      }
    },
    [
      totalCount,
      apiRef,
      sortModel,
      gridFilterModel,
      typeFilterSelection,
      getApiFieldName,
      getApiValue,
      searchQuery,
      mainGridSelectedRows,
      showSnackbar,
      pollExportJobStatus,
    ]
  );

  return {
    handleExport,
    exportPollTimeoutRef,
    isPageAliveRef,
  };
}
