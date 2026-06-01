/**
 * Module adapters for Field Force — locations, tickets, and assets.
 *
 * Each module provides three async adapters consumed by the orchestrator UI:
 *  - `fetchTypes` — lists available entity types (e.g. location types, ticket types).
 *  - `fetchFormFields` — returns the normalized field schema for a given type,
 *    used by the schema-aware form card.
 *  - `fetchFieldInfoRows` — returns a summary table of fields for the
 *    field-info card (first available type is sampled).
 *
 * Field normalization converts each domain's API-specific field shapes
 * (ConfiguredField, LocationField, etc.) into a uniform NormalizedField[]
 * so downstream components don't need domain awareness.
 */

import { faLocationDot, faTicket, faCube } from '@fortawesome/pro-regular-svg-icons';
import { assetTypesApi } from '@/app/api/assets/asset-types';
import { assetsCreationAPI } from '@/app/api/assets/creation-editing';
import { fetchTicketTypes, fetchTicketTypeConfiguration } from '@/app/api/tickets/createTicket';
import { locationsApi } from '@/app/api/locations';
import { LocationTypeAPI } from '@/app/api/locations/types';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import type { ConfiguredField } from '@/types/assets';
import type { ConfiguredField as TicketConfiguredField } from '@/types/tickets';
import type { Field as LocationField, LocationLiteResponse } from '@/types/location-types';
import type { ModuleConfig, NormalizedField, FieldInfoRow } from '../types';

// ---------------------------------------------------------------------------
// Data-type label map (shared across adapters)
// ---------------------------------------------------------------------------

const DATA_TYPE_LABELS: Record<number, string> = {
  [DataTypeEnum.Text]: 'Text',
  [DataTypeEnum.Date]: 'Date',
  [DataTypeEnum.DateTime]: 'Date & Time',
  [DataTypeEnum.Dropdown]: 'Dropdown',
  [DataTypeEnum.Image]: 'Image',
  [DataTypeEnum.Document]: 'Document',
  [DataTypeEnum.Decimal]: 'Decimal',
  [DataTypeEnum.PhoneNumber]: 'Phone',
  [DataTypeEnum.WholeNumber]: 'Number',
  [DataTypeEnum.Media]: 'Media',
  [DataTypeEnum.Notes]: 'Notes',
  [DataTypeEnum.Longitude]: 'Longitude',
  [DataTypeEnum.Latitude]: 'Latitude',
  [DataTypeEnum.Email]: 'Email',
  [DataTypeEnum.BarCode]: 'Barcode',
};

// ---------------------------------------------------------------------------
// Normalization helpers
// ---------------------------------------------------------------------------

function buildAssetGeneralFields(
  locationOptions: { id: string; text: string }[],
): NormalizedField[] {
  return [
    {
      id: '_location',
      name: 'location',
      label: 'Location',
      dataTypeId: DataTypeEnum.Dropdown,
      dataTypeName: 'Dropdown',
      isRequired: false,
      options: locationOptions,
      sortOrder: -1,
      isGeneral: true,
    },
  ];
}

function normalizeAssetFields(
  fields: ConfiguredField[],
  locationOptions: { id: string; text: string }[],
): NormalizedField[] {
  const mapped = fields
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((f) => ({
      id: f.id,
      name: f.fieldName,
      label: f.displayName || f.fieldAlias || f.fieldName,
      dataTypeId: f.dataTypeId,
      dataTypeName: f.dataTypeName,
      isRequired: f.isRequired,
      options:
        f.initialOptions?.map((o) => ({
          id: o.value || '',
          text: o.label || o.value || '',
        })) ?? null,
      sortOrder: f.sortOrder,
    }));
  return [...buildAssetGeneralFields(locationOptions), ...mapped];
}

function normalizeTicketFields(fields: TicketConfiguredField[]): NormalizedField[] {
  return fields
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((f) => ({
      id: f.id,
      name: f.fieldName,
      label: f.displayName || f.fieldAlias || f.fieldName,
      dataTypeId: f.dataTypeId ?? DataTypeEnum.Text,
      dataTypeName: f.dataTypeName || 'Text',
      isRequired: f.isRequired ?? false,
      options:
        (f.initialOptions || f.InitialOptions)?.map((o) => ({
          id: o.value || '',
          text: o.label || o.value || '',
        })) ?? null,
      sortOrder: f.sortOrder ?? 0,
    }));
}

const LOCATION_GENERAL_FIELDS: NormalizedField[] = [
  {
    id: '_loc_name',
    name: 'name',
    label: 'Location Name',
    dataTypeId: DataTypeEnum.Text,
    dataTypeName: 'Text',
    isRequired: true,
    options: null,
    sortOrder: -2,
    isGeneral: true,
  },
  {
    id: '_loc_address',
    name: 'address',
    label: 'Address',
    dataTypeId: DataTypeEnum.Text,
    dataTypeName: 'Text',
    isRequired: false,
    options: null,
    sortOrder: -1,
    isGeneral: true,
  },
];

function normalizeLocationFields(fields: LocationField[]): NormalizedField[] {
  const mapped = fields
    .filter((f) => f.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((f) => ({
      id: f.id ?? f.locationFieldTemplateId ?? '',
      name: f.fieldName ?? '',
      label: f.displayName || f.fieldAlias || f.fieldName || '',
      dataTypeId: f.dataType?.id ? parseInt(f.dataType.id, 10) : DataTypeEnum.Text,
      dataTypeName: f.dataTypeName || f.dataType?.typeName || 'Text',
      isRequired: f.isRequired ?? false,
      options:
        f.dropdownSelections?.map((o) => ({
          id: o.id || o.value,
          text: o.displayText || o.value,
        })) ?? null,
      sortOrder: f.sortOrder ?? 0,
    }));
  return [...LOCATION_GENERAL_FIELDS, ...mapped];
}

// ---------------------------------------------------------------------------
// Field-info row builders (for field-info-card)
// ---------------------------------------------------------------------------

function toFieldInfoRow(
  name: string,
  dataTypeId: number,
  dataTypeName: string,
  required: boolean,
  options: string,
): FieldInfoRow {
  return {
    name,
    dataType: DATA_TYPE_LABELS[dataTypeId] || dataTypeName || 'Text',
    required,
    options,
  };
}

// ---------------------------------------------------------------------------
// Module adapter definitions
// ---------------------------------------------------------------------------

export const fieldforceModules: ModuleConfig[] = [
  {
    meta: { key: 'locations', label: 'Locations', icon: faLocationDot, color: '#10b981' },
    adapter: {
      fetchTypes: async () => {
        const types = await locationsApi.getAllLocationTypes();
        const cats = types.flatMap((lt) =>
          (lt.categories || []).map((cat) => ({
            id: cat.id ?? '',
            name: `${lt.name} — ${cat.name || cat.label || 'Default'}`,
          })),
        );
        if (cats.length > 0) return cats;
        return types.map((lt) => ({ id: lt.id, name: lt.name }));
      },
      fetchFormFields: async (typeId: string) => {
        const config = await LocationTypeAPI.FetchCategoryConfigurationData(typeId, true);
        const allFields: LocationField[] = [
          ...(config.standaloneFields ?? []),
          ...(config.sections?.flatMap((s) => s.fields ?? []) ?? []),
        ];
        return normalizeLocationFields(allFields);
      },
      fetchFieldInfoRows: async () => {
        const types = await locationsApi.getAllLocationTypes();
        if (types.length === 0) throw new Error('No location types found');
        const firstType = types[0];
        const category = firstType.categories?.[0];
        if (!category?.id) throw new Error('No category configuration found');
        const typeName = `${firstType.name} — ${category.name || category.label || 'Default'}`;
        const config = await LocationTypeAPI.FetchCategoryConfigurationData(category.id, true);
        const allFields: LocationField[] = [
          ...(config.standaloneFields ?? []),
          ...(config.sections?.flatMap((s) => s.fields ?? []) ?? []),
        ];
        const rows = allFields
          .filter((f) => f.isActive !== false)
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          .map((f) =>
            toFieldInfoRow(
              f.displayName || f.fieldName || '',
              f.dataType?.id ? parseInt(f.dataType.id, 10) : DataTypeEnum.Text,
              f.dataTypeName || f.dataType?.typeName || 'Text',
              f.isRequired ?? false,
              f.dropdownSelections?.map((o) => o.displayText || o.value).join(', ') || '—',
            ),
          );
        return { typeName, rows };
      },
    },
  },
  {
    meta: { key: 'tickets', label: 'Tickets', icon: faTicket, color: '#3b82f6' },
    adapter: {
      fetchTypes: async () => {
        const types = await fetchTicketTypes();
        return types.map((t) => ({ id: t.id, name: t.name }));
      },
      fetchFormFields: async (typeId: string) => {
        const config = await fetchTicketTypeConfiguration(typeId);
        return normalizeTicketFields(config.configuredFields);
      },
      fetchFieldInfoRows: async () => {
        const types = await fetchTicketTypes();
        if (types.length === 0) throw new Error('No ticket types found');
        const firstType = types[0];
        const config = await fetchTicketTypeConfiguration(firstType.id);
        const rows = config.configuredFields
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          .map((f) =>
            toFieldInfoRow(
              f.displayName || f.fieldName,
              f.dataTypeId ?? DataTypeEnum.Text,
              f.dataTypeName || 'Text',
              f.isRequired ?? false,
              (f.initialOptions || f.InitialOptions)?.map((o) => o.label || o.value).join(', ') || '—',
            ),
          );
        return { typeName: firstType.name, rows };
      },
    },
  },
  {
    meta: { key: 'assets', label: 'Assets', icon: faCube, color: '#8b5cf6' },
    adapter: {
      fetchTypes: async () => {
        const types = await assetTypesApi.getAllAssetTypes();
        return types.map((t) => ({ id: t.id, name: t.typeName }));
      },
      fetchFormFields: async (typeId: string) => {
        const [config, locations] = await Promise.all([
          assetsCreationAPI.getAssetTypeFormConfiguration(typeId),
          locationsApi.FetchLocationBySearch().catch((): LocationLiteResponse[] => {
            console.warn('[modules] Location fetch failed — falling back to empty list');
            return [];
          }),
        ]);
        const locationOpts = locations.map((l) => ({
          id: l.locationId || '',
          text: l.name || '',
        }));
        return normalizeAssetFields(config.configuredFields, locationOpts);
      },
      fetchFieldInfoRows: async () => {
        const types = await assetTypesApi.getAllAssetTypes();
        if (types.length === 0) throw new Error('No asset types found');
        const firstType = types[0];
        const config = await assetsCreationAPI.getAssetTypeFormConfiguration(firstType.id);
        const rows = config.configuredFields
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((f) =>
            toFieldInfoRow(
              f.displayName || f.fieldName,
              f.dataTypeId,
              f.dataTypeName || 'Text',
              f.isRequired,
              f.initialOptions?.map((o) => o.label || o.value).join(', ') || '—',
            ),
          );
        return { typeName: firstType.typeName, rows };
      },
    },
  },
];
