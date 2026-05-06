import { useMutation } from '@tanstack/react-query';
import { locationsApi } from '@/app/api/locations';
import { useLocationsGridCache } from './use-locations-grid';
import { ExportLocationsRequest, ExportLocationsResponse, ExportJobStatusResponse } from '@/types/location-types';

/**
 * Result type for bulk operations
 */
export interface BulkOperationResult {
  successCount: number;
  errorCount: number;
  errors: string[];
}

/**
 * Hook for deleting a single location
 *
 * @example
 * const deleteLocation = useDeleteLocation();
 * await deleteLocation.mutateAsync('location-id');
 */
export function useDeleteLocation() {
  const { invalidateLocationsGrid } = useLocationsGridCache();

  return useMutation({
    mutationFn: async (locationId: string): Promise<void> => {
      await locationsApi.deleteLocation(locationId);
    },
    onSuccess: () => {
      invalidateLocationsGrid();
    },
  });
}

/**
 * Hook for deleting multiple locations
 * Performs sequential deletion with progress tracking
 *
 * @example
 * const deleteLocations = useDeleteLocations();
 * const result = await deleteLocations.mutateAsync({
 *   locationIds: ['id1', 'id2'],
 *   onProgress: (progress) => setProgress(progress)
 * });
 */
export function useDeleteLocations() {
  const { invalidateLocationsGrid } = useLocationsGridCache();

  return useMutation({
    mutationFn: async ({
      locationIds,
      onProgress,
    }: {
      locationIds: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < locationIds.length; i++) {
        try {
          await locationsApi.deleteLocation(locationIds[i]);
          successCount++;
        } catch (error: unknown) {
          errorCount++;
          const err = error as { message?: string; error?: string };
          const errorMessage = err?.message || err?.error || 'Unknown error occurred';
          errors.push(`Location ID ${locationIds[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: locationIds.length,
          percent: ((i + 1) / locationIds.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidateLocationsGrid();
    },
  });
}

/**
 * Hook for starting a locations export job
 *
 * @example
 * const exportLocations = useExportLocations();
 * const { jobId } = await exportLocations.mutateAsync({
 *   format: 'xlsx',
 *   filters: filterQuery
 * });
 */
export function useExportLocations() {
  return useMutation({
    mutationFn: async (request: ExportLocationsRequest): Promise<ExportLocationsResponse> => {
      return locationsApi.exportLocationsToExcel(request);
    },
  });
}

/**
 * Hook for getting export job status
 * Used for polling export progress
 *
 * @example
 * const getJobStatus = useGetExportJobStatus();
 * const status = await getJobStatus.mutateAsync(jobId);
 */
export function useGetExportJobStatus() {
  return useMutation({
    mutationFn: async (jobId: string): Promise<ExportJobStatusResponse> => {
      return locationsApi.getExportJobStatus(jobId);
    },
  });
}

/**
 * Hook for downloading an export file
 *
 * @example
 * const downloadExport = useDownloadExportFile();
 * const blob = await downloadExport.mutateAsync(jobId);
 */
export function useDownloadExportFile() {
  return useMutation({
    mutationFn: async (jobId: string): Promise<Blob> => {
      return locationsApi.downloadExportFile(jobId);
    },
  });
}
