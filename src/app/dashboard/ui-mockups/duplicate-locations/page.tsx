'use client';

import LocationsPage from 'src/app/dashboard/locations/page';
import { locationsApi } from '@/app/api/locations';
import { locationRowsV2 } from 'src/app/dashboard/locations/table-data/locations_v2';
import type { GridFilterOptionsResponse, LocationGridRequest, LocationType } from '@/types/location-types';

type MockLocationRow = {
  id: string;
  locationCode: string;
  latitude: number;
  longitude: number;
  address: string;
  stateName: string;
  cityName: string;
  regionName: string;
  ownerName: string;
  locationTypeId: string;
  locationTypeName: string;
  statusName: string;
  status: string;
  createdAt: string;
};

const MOCK_TYPES: LocationType[] = [
  { id: 'type-ran', name: 'RAN' } as LocationType,
  { id: 'type-das', name: 'DAS' } as LocationType,
  { id: 'type-macro', name: 'Macro' } as LocationType,
];

const TYPE_LOOKUP = new Map(MOCK_TYPES.map((type) => [type.name, type.id]));

const normalizeStatus = (status: string): string => {
  const normalized = status.toLowerCase().replace(/\s+/g, '-');
  if (normalized.includes('on-air')) return 'onair';
  if (normalized.includes('integrated')) return 'integrated';
  if (normalized.includes('buildout')) return 'buildout';
  return normalized;
};

const toMockRow = (row: (typeof locationRowsV2)[number], index: number): MockLocationRow => ({
  id: String(row.id),
  locationCode: row.locationId,
  latitude: row.latitude,
  longitude: row.longitude,
  address: row.address,
  stateName: row.state,
  cityName: row.city,
  regionName: row.region,
  ownerName: row.locationManager?.[0] || row.fieldEngineer?.[0] || 'Unassigned',
  locationTypeId: TYPE_LOOKUP.get(row.locationType) ?? 'type-ran',
  locationTypeName: row.locationType,
  statusName: row.siteStatus,
  status: normalizeStatus(row.siteStatus),
  createdAt: new Date(Date.now() - index * 86400000).toISOString(),
});

let mockRows: MockLocationRow[] = locationRowsV2.map(toMockRow);

const toLower = (value: unknown) => String(value ?? '').toLowerCase();

const applyFilterItem = (row: MockLocationRow, item: any) => {
  const field = item?.field;
  const operator = item?.operator ?? 'contains';
  const value = item?.value;
  const rowValue = (row as Record<string, unknown>)[field];

  if (operator === 'isAnyOf' && Array.isArray(value)) {
    return value.some((candidate) => String(candidate) === String(rowValue));
  }
  if (operator === 'equals' || operator === 'is') {
    return String(rowValue) === String(value);
  }
  return toLower(rowValue).includes(toLower(value));
};

const applyFilterModel = (rows: MockLocationRow[], filterModel?: any, linkOperator?: string) => {
  const items = filterModel?.items ?? [];
  if (!items.length) return rows;
  const useAnd = String(linkOperator ?? filterModel?.linkOperator ?? 'And').toLowerCase() === 'and';
  return rows.filter((row) => {
    const checks = items
      .filter((item: any) => item?.value !== undefined && item?.value !== null && item?.value !== '')
      .map((item: any) => applyFilterItem(row, item));
    if (!checks.length) return true;
    return useAnd ? checks.every(Boolean) : checks.some(Boolean);
  });
};

const applySorting = (rows: MockLocationRow[], sortModel?: Array<{ field: string; sort: 'asc' | 'desc' }>) => {
  if (!sortModel?.length) return rows;
  const [{ field, sort }] = sortModel;
  return [...rows].sort((a, b) => {
    const aValue = (a as Record<string, unknown>)[field];
    const bValue = (b as Record<string, unknown>)[field];
    if (aValue === bValue) return 0;
    const result = String(aValue ?? '').localeCompare(String(bValue ?? ''), undefined, { numeric: true });
    return sort === 'desc' ? -result : result;
  });
};

const MOCK_FILTER_OPTIONS = {
  columns: [
    { field: 'locationCode', filterField: 'locationCode', filterOptions: [] },
    { field: 'stateName', filterField: 'stateName', filterOptions: [] },
    { field: 'regionName', filterField: 'regionName', filterOptions: [] },
    { field: 'ownerName', filterField: 'ownerName', filterOptions: [] },
    { field: 'locationTypeId', filterField: 'locationTypeId', filterOptions: MOCK_TYPES.map((type) => type.id) },
    { field: 'locationTypeName', filterField: 'locationTypeName', filterOptions: MOCK_TYPES.map((type) => type.name) },
    { field: 'statusName', filterField: 'statusName', filterOptions: [] },
    { field: 'createdAt', filterField: 'createdAt', filterOptions: [] },
  ],
  timestamp: new Date().toISOString(),
} as unknown as GridFilterOptionsResponse;

let mockPatched = false;

if (!mockPatched) {
  mockPatched = true;

  locationsApi.getLocationsGrid = async (request: LocationGridRequest) => {
    const page = Math.max(1, Number((request as any)?.page ?? 1));
    const pageSize = Math.max(1, Number((request as any)?.pageSize ?? 100));
    const globalSearch = String((request as any)?.globalSearch ?? '').trim().toLowerCase();

    let rows = [...mockRows];

    if (globalSearch) {
      rows = rows.filter((row) =>
        [row.locationCode, row.address, row.cityName, row.stateName, row.regionName, row.ownerName, row.locationTypeName, row.statusName]
          .join(' ')
          .toLowerCase()
          .includes(globalSearch)
      );
    }

    rows = applyFilterModel(rows, (request as any)?.filterModel, (request as any)?.filterModel?.linkOperator);
    rows = applyFilterModel(rows, (request as any)?.globalFilterModel, (request as any)?.globalFilterModel?.linkOperator);
    rows = applySorting(rows, (request as any)?.sortModel);

    const start = (page - 1) * pageSize;
    const data = rows.slice(start, start + pageSize);

    return {
      data,
      totalCount: rows.length,
      totalPages: Math.max(1, Math.ceil(rows.length / pageSize)),
    } as any;
  };

  locationsApi.getGridFilterOptions = async () => MOCK_FILTER_OPTIONS;
  locationsApi.getAllLocationTypes = async () => MOCK_TYPES;
  locationsApi.deleteLocation = async (id: string) => {
    mockRows = mockRows.filter((row) => row.id !== String(id));
  };

  locationsApi.exportLocationsToExcel = async () => ({
    jobId: 'mock-locations-export-job',
    estimatedSeconds: 1,
  } as any);

  locationsApi.getExportJobStatus = async () => ({
    status: 'completed',
  } as any);

  locationsApi.downloadExportFile = async () => {
    const csvHeader = 'Location ID,Type,Status,City,State,Region,Owner';
    const csvRows = mockRows.map((row) =>
      [row.locationCode, row.locationTypeName, row.statusName, row.cityName, row.stateName, row.regionName, row.ownerName].join(',')
    );
    const csv = [csvHeader, ...csvRows].join('\n');
    return new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  };
}

export default function DuplicateLocationsMockPage() {
  return <LocationsPage />;
}
