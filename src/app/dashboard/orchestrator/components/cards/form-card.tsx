'use client';

import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Stack,
  Chip,
  InputBase,
  Select,
  MenuItem,
  CircularProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot,
  faTicket,
  faCube,
  faArrowLeft,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp, IconDefinition } from '@fortawesome/fontawesome-svg-core';

// API imports
import { assetTypesApi } from '@/app/api/assets/asset-types';
import { assetsCreationAPI } from '@/app/api/assets/creation-editing';
import { fetchTicketTypes, fetchTicketTypeConfiguration } from '@/app/api/tickets/createTicket';
import { locationsApi } from '@/app/api/locations';
import { LocationTypeAPI } from '@/app/api/locations/types';
import { DataTypeEnum } from '@/types/dataTypeEnum';

// Type imports
import type { AssetType } from '@/types/asset-types';
import type { ConfiguredField } from '@/types/assets';
import type { TicketType } from '@/types/tickets';
import type { LocationType, Field as LocationField } from '@/types/location-types';
import type { FormEventData } from '../types/orchestrator';

// ---------------------------------------------------------------------------
// Module definitions
// ---------------------------------------------------------------------------

type ModuleKey = 'locations' | 'tickets' | 'assets';

interface ModuleOption {
  key: ModuleKey;
  label: string;
  icon: IconDefinition;
  color: string;
}

const MODULES: ModuleOption[] = [
  { key: 'locations', label: 'Locations', icon: faLocationDot, color: '#10b981' },
  { key: 'tickets', label: 'Tickets', icon: faTicket, color: '#3b82f6' },
  { key: 'assets', label: 'Assets', icon: faCube, color: '#8b5cf6' },
];

// ---------------------------------------------------------------------------
// Unified field shape (normalized from all 3 APIs)
// ---------------------------------------------------------------------------

interface NormalizedField {
  id: string;
  name: string;
  label: string;
  dataTypeId: number;
  dataTypeName: string;
  isRequired: boolean;
  options?: { id: string; text: string }[] | null;
  sortOrder: number;
  /** true = hardcoded general field, false/undefined = API-configured field */
  isGeneral?: boolean;
}

// ---------------------------------------------------------------------------
// Helpers — normalize API responses into a common field shape
// ---------------------------------------------------------------------------

/** General fields always present on asset forms (rendered outside configuredFields). Options populated at runtime. */
function buildAssetGeneralFields(locationOptions: { id: string; text: string }[]): NormalizedField[] {
  return [
    { id: '_location', name: 'location', label: 'Location', dataTypeId: DataTypeEnum.Dropdown, dataTypeName: 'Dropdown', isRequired: false, options: locationOptions, sortOrder: -1, isGeneral: true },
  ];
}

function normalizeAssetFields(fields: ConfiguredField[], locationOptions: { id: string; text: string }[]): NormalizedField[] {
  // Include ALL fields — both system-defined (core) and custom
  const mapped = fields
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((f) => ({
      id: f.id,
      name: f.fieldName,
      label: f.displayName || f.fieldAlias || f.fieldName,
      dataTypeId: f.dataTypeId,
      dataTypeName: f.dataTypeName,
      isRequired: f.isRequired,
      options: f.initialOptions?.map((o: any) => ({ id: o.id || o.value || '', text: o.displayText || o.label || o.value || '' })) ?? null,
      sortOrder: f.sortOrder,
    }));

  return [...buildAssetGeneralFields(locationOptions), ...mapped];
}

function normalizeTicketFields(fields: any[]): NormalizedField[] {
  // Include ALL fields — both system-defined and custom
  return fields
    .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((f: any) => ({
      id: f.id,
      name: f.fieldName,
      label: f.displayName || f.fieldAlias || f.fieldName,
      dataTypeId: f.dataTypeId ?? DataTypeEnum.Text,
      dataTypeName: f.dataTypeName || 'Text',
      isRequired: f.isRequired ?? false,
      options: (f.initialOptions || f.InitialOptions)?.map((o: any) => ({ id: o.id || o.value || '', text: o.displayText || o.label || o.value || '' })) ?? null,
      sortOrder: f.sortOrder ?? 0,
    }));
}

/** General fields always present on location forms. */
const LOCATION_GENERAL_FIELDS: NormalizedField[] = [
  { id: '_loc_name', name: 'name', label: 'Location Name', dataTypeId: DataTypeEnum.Text, dataTypeName: 'Text', isRequired: true, options: null, sortOrder: -2, isGeneral: true },
  { id: '_loc_address', name: 'address', label: 'Address', dataTypeId: DataTypeEnum.Text, dataTypeName: 'Text', isRequired: false, options: null, sortOrder: -1, isGeneral: true },
];

function normalizeLocationFields(fields: LocationField[]): NormalizedField[] {
  const mapped = fields
    .filter((f) => f.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((f) => ({
      id: f.id ?? f.locationFieldTemplateId ?? '',
      name: f.fieldName ?? '',
      label: f.displayName || f.fieldAlias || f.fieldName || '',
      dataTypeId: f.dataType?.id ? parseInt(f.dataType.id) : DataTypeEnum.Text,
      dataTypeName: f.dataTypeName || f.dataType?.typeName || 'Text',
      isRequired: f.isRequired ?? false,
      options:
        f.dropdownSelections?.map((o: any) => ({ id: o.id || o.value || '', text: o.displayText || o.label || o.value || '' })) ?? null,
      sortOrder: f.sortOrder ?? 0,
    }));

  return [...LOCATION_GENERAL_FIELDS, ...mapped];
}

// ---------------------------------------------------------------------------
// Step type
// ---------------------------------------------------------------------------

type Step = 'module' | 'type' | 'form';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface FormCardProps {
  formData: FormEventData;
  theme: Theme;
  onSubmit: (text: string) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const FormCard: React.FC<FormCardProps> = ({ formData, theme, onSubmit }) => {
  const [step, setStep] = useState<Step>('module');
  const [selectedModule, setSelectedModule] = useState<ModuleKey | null>(null);

  // Type selection
  const [types, setTypes] = useState<{ id: string; name: string }[]>([]);
  const [typesLoading, setTypesLoading] = useState(false);
  const [typesError, setTypesError] = useState<string | null>(null);
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [selectedTypeName, setSelectedTypeName] = useState('');

  // Form fields
  const [fields, setFields] = useState<NormalizedField[]>([]);
  const [fieldsLoading, setFieldsLoading] = useState(false);
  const [fieldsError, setFieldsError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});

  const isDark = theme.palette.mode === 'dark';

  // ---- Step 1: Module selection → fetch types ----------------------------

  const handleModuleSelect = useCallback(async (moduleKey: ModuleKey) => {
    setSelectedModule(moduleKey);
    setStep('type');
    setTypesLoading(true);
    setTypesError(null);
    setTypes([]);

    try {
      let fetched: { id: string; name: string }[] = [];

      switch (moduleKey) {
        case 'assets': {
          const assetTypes: AssetType[] = await assetTypesApi.getAllAssetTypes();
          fetched = assetTypes.map((t) => ({ id: t.id, name: t.typeName }));
          break;
        }
        case 'tickets': {
          const ticketTypes: TicketType[] = await fetchTicketTypes();
          fetched = ticketTypes.map((t) => ({ id: t.id, name: t.name }));
          break;
        }
        case 'locations': {
          const locationTypes: LocationType[] = await locationsApi.getAllLocationTypes();
          fetched = locationTypes.flatMap((lt) =>
            (lt.categories || []).map((cat) => ({
              id: cat.id ?? '',
              name: `${lt.name} — ${cat.name || cat.label || 'Default'}`,
            })),
          );
          // If no categories, use type itself
          if (fetched.length === 0) {
            fetched = locationTypes.map((lt) => ({ id: lt.id, name: lt.name }));
          }
          break;
        }
      }

      setTypes(fetched);
    } catch (err: any) {
      setTypesError(err?.message || 'Failed to load types');
    } finally {
      setTypesLoading(false);
    }
  }, []);

  // ---- Step 2: Type selection → fetch form config ------------------------

  const handleTypeSelect = useCallback(
    async (typeId: string, typeName: string) => {
      setSelectedTypeId(typeId);
      setSelectedTypeName(typeName);
      setStep('form');
      setFieldsLoading(true);
      setFieldsError(null);
      setFields([]);
      setValues({});

      try {
        let normalized: NormalizedField[] = [];

        switch (selectedModule) {
          case 'assets': {
            const [config, locations] = await Promise.all([
              assetsCreationAPI.getAssetTypeFormConfiguration(typeId),
              locationsApi.FetchLocationBySearch().catch((): any[] => []),
            ]);
            const locationOpts = (locations as any[]).map((l: any) => ({
              id: l.id || l.locationId || '',
              text: l.name || l.locationName || '',
            }));
            normalized = normalizeAssetFields(config.configuredFields, locationOpts);
            break;
          }
          case 'tickets': {
            const config = await fetchTicketTypeConfiguration(typeId);
            normalized = normalizeTicketFields(config.configuredFields as any[]);
            break;
          }
          case 'locations': {
            const config = await LocationTypeAPI.FetchCategoryConfigurationData(typeId, true);
            const allFields: LocationField[] = [
              ...(config.standaloneFields ?? []),
              ...(config.sections?.flatMap((s) => s.fields ?? []) ?? []),
            ];
            normalized = normalizeLocationFields(allFields);
            break;
          }
        }

        setFields(normalized);
      } catch (err: any) {
        setFieldsError(err?.message || 'Failed to load form configuration');
      } finally {
        setFieldsLoading(false);
      }
    },
    [selectedModule],
  );

  // ---- Navigation --------------------------------------------------------

  const handleBack = useCallback(() => {
    if (step === 'form') {
      setStep('type');
      setFields([]);
      setValues({});
      setFieldsError(null);
    } else if (step === 'type') {
      setStep('module');
      setSelectedModule(null);
      setTypes([]);
      setTypesError(null);
    }
  }, [step]);

  // ---- Field value handling ----------------------------------------------

  const handleChange = useCallback((fieldId: string, value: string) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
  }, []);

  const requiredFields = fields.filter((f) => f.isRequired);
  const allRequiredFilled = requiredFields.every((f) => values[f.id]?.trim());

  const handleSubmit = useCallback(() => {
    const parts = fields
      .filter((f) => values[f.id]?.trim())
      .map((f) => `${f.label}: ${values[f.id]}`);
    onSubmit(`Create ${selectedTypeName} with ${parts.join(', ')}`);
  }, [fields, values, onSubmit, selectedTypeName]);

  // ---- Shared styles -----------------------------------------------------

  const inputSx = {
    fontSize: 14,
    px: 1.5,
    py: 1,
    borderRadius: 1.5,
    border: `1px solid ${theme.palette.divider}`,
    background: isDark
      ? alpha(theme.palette.background.default, 0.5)
      : alpha(theme.palette.background.default, 0.8),
    transition: 'border-color 0.2s, box-shadow 0.2s',
    '&:focus-within': {
      borderColor: theme.palette.primary.main,
      boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.12)}`,
    },
  };

  const selectSx = {
    fontSize: 14,
    borderRadius: 1.5,
    border: `1px solid ${theme.palette.divider}`,
    background: isDark
      ? alpha(theme.palette.background.default, 0.5)
      : alpha(theme.palette.background.default, 0.8),
    '& .MuiSelect-select': { px: 1.5, py: 1 },
    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
    '&:hover': { borderColor: theme.palette.text.secondary },
    '&.Mui-focused': {
      borderColor: theme.palette.primary.main,
      boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.12)}`,
    },
  };

  // ---- Render a single field by DataTypeEnum -----------------------------

  const renderField = (field: NormalizedField) => {
    const val = values[field.id] || '';

    switch (field.dataTypeId) {
      case DataTypeEnum.Dropdown:
        return (
          <Select
            fullWidth
            size="small"
            displayEmpty
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={selectSx}
            renderValue={(selected) =>
              selected || (
                <Typography sx={{ color: 'text.disabled', fontSize: 14 }}>Select...</Typography>
              )
            }
          >
            {(field.options ?? []).map((opt) => (
              <MenuItem key={opt.id} value={opt.text} sx={{ fontSize: 14 }}>
                {opt.text}
              </MenuItem>
            ))}
          </Select>
        );

      case DataTypeEnum.Notes:
        return (
          <InputBase
            fullWidth
            multiline
            minRows={3}
            maxRows={5}
            placeholder=""
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );

      case DataTypeEnum.Date:
        return (
          <InputBase
            fullWidth
            type="date"
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );

      case DataTypeEnum.DateTime:
        return (
          <InputBase
            fullWidth
            type="datetime-local"
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );

      case DataTypeEnum.WholeNumber:
        return (
          <InputBase
            fullWidth
            type="number"
            inputProps={{ step: 1 }}
            placeholder=""
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );

      case DataTypeEnum.Decimal:
        return (
          <InputBase
            fullWidth
            type="number"
            inputProps={{ step: 0.01 }}
            placeholder=""
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );

      case DataTypeEnum.Email:
        return (
          <InputBase
            fullWidth
            type="email"
            placeholder=""
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );

      case DataTypeEnum.PhoneNumber:
        return (
          <InputBase
            fullWidth
            type="tel"
            placeholder="+1..."
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );

      case DataTypeEnum.Image:
      case DataTypeEnum.Document:
      case DataTypeEnum.Media:
        return (
          <Box
            sx={{
              ...inputSx,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              py: 2,
              color: 'text.disabled',
              fontSize: 14,
              cursor: 'default',
            }}
          >
            File upload ({field.dataTypeName})
          </Box>
        );

      // Text, BarCode, Latitude, Longitude — all text inputs
      default:
        return (
          <InputBase
            fullWidth
            placeholder=""
            value={val}
            onChange={(e) => handleChange(field.id, e.target.value)}
            sx={inputSx}
          />
        );
    }
  };

  // ---- Module badge for header -------------------------------------------

  const moduleInfo = MODULES.find((m) => m.key === selectedModule);

  // ========================================================================
  // Render
  // ========================================================================

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        background: theme.palette.background.paper,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2.5, py: 2, borderBottom: `1px solid ${theme.palette.divider}` }}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          {step !== 'module' && (
            <Button
              size="small"
              onClick={handleBack}
              sx={{
                minWidth: 0,
                p: 0.5,
                color: 'text.secondary',
                '&:hover': { color: 'primary.main' },
              }}
            >
              <FontAwesomeIcon icon={faArrowLeft as IconProp} style={{ fontSize: 14 }} />
            </Button>
          )}
          <Typography sx={{ fontSize: 16, fontWeight: 600, color: 'text.primary' }}>
            {step === 'module' && 'Select Module'}
            {step === 'type' && `Select ${moduleInfo?.label} Type`}
            {step === 'form' && selectedTypeName}
          </Typography>
        </Stack>
        {moduleInfo && step !== 'module' && (
          <Chip
            label={moduleInfo.label}
            size="small"
            sx={{
              height: 24,
              fontSize: 12,
              fontWeight: 700,
              background: alpha(moduleInfo.color, 0.12),
              color: moduleInfo.color,
              borderRadius: 1,
            }}
          />
        )}
      </Stack>

      {/* ---- Step: Module picker ---- */}
      {step === 'module' && (
        <Box sx={{ px: 2.5, py: 3 }}>
          <Typography variant="body2" sx={{ fontSize: 14, color: 'text.secondary', mb: 2.5, textAlign: 'center' }}>
            Choose a module to load its schema-aware form
          </Typography>
          <Stack direction="row" gap={2} justifyContent="center">
            {MODULES.map((mod) => (
              <Box
                key={mod.key}
                onClick={() => handleModuleSelect(mod.key)}
                sx={{
                  flex: 1,
                  maxWidth: 160,
                  py: 2.5,
                  px: 2,
                  borderRadius: 2.5,
                  border: `1px solid ${theme.palette.divider}`,
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: mod.color,
                    background: alpha(mod.color, 0.06),
                    boxShadow: `0 0 0 1px ${alpha(mod.color, 0.1)}`,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    mx: 'auto',
                    mb: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: alpha(mod.color, 0.12),
                    color: mod.color,
                  }}
                >
                  <FontAwesomeIcon icon={mod.icon as IconProp} style={{ fontSize: 18 }} />
                </Box>
                <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary' }}>
                  {mod.label}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {/* ---- Step: Type picker ---- */}
      {step === 'type' && (
        <Box sx={{ px: 2.5, py: 2.5 }}>
          {typesLoading && (
            <Stack alignItems="center" gap={1.5} py={4}>
              <CircularProgress size={24} />
              <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
                Loading {moduleInfo?.label?.toLowerCase()} types...
              </Typography>
            </Stack>
          )}

          {typesError && (
            <Stack alignItems="center" gap={1} py={3}>
              <Typography sx={{ fontSize: 14, color: 'error.main' }}>{typesError}</Typography>
              <Button size="small" onClick={() => selectedModule && handleModuleSelect(selectedModule)}>
                Retry
              </Button>
            </Stack>
          )}

          {!typesLoading && !typesError && types.length === 0 && (
            <Typography sx={{ fontSize: 14, color: 'text.disabled', textAlign: 'center', py: 3 }}>
              No types found for this module
            </Typography>
          )}

          {!typesLoading && !typesError && types.length > 0 && (
            <Stack gap={0.75}>
              {types.map((t) => (
                <Box
                  key={t.id}
                  onClick={() => handleTypeSelect(t.id, t.name)}
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderRadius: 2,
                    border: `1px solid ${theme.palette.divider}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      background: alpha(theme.palette.primary.main, 0.04),
                    },
                  }}
                >
                  <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary' }}>
                    {t.name}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      )}

      {/* ---- Step: Dynamic form ---- */}
      {step === 'form' && (
        <>
          <Box sx={{ px: 2.5, py: 2.5 }}>
            {fieldsLoading && (
              <Stack alignItems="center" gap={1.5} py={4}>
                <CircularProgress size={24} />
                <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
                  Loading form configuration...
                </Typography>
              </Stack>
            )}

            {fieldsError && (
              <Stack alignItems="center" gap={1} py={3}>
                <Typography sx={{ fontSize: 14, color: 'error.main' }}>{fieldsError}</Typography>
                <Button
                  size="small"
                  onClick={() => selectedTypeId && handleTypeSelect(selectedTypeId, selectedTypeName)}
                >
                  Retry
                </Button>
              </Stack>
            )}

            {!fieldsLoading && !fieldsError && fields.length === 0 && (
              <Typography sx={{ fontSize: 14, color: 'text.disabled', textAlign: 'center', py: 3 }}>
                No fields configured for this type
              </Typography>
            )}

            {!fieldsLoading && !fieldsError && fields.length > 0 && (() => {
              const generalFields = fields.filter((f) => f.isGeneral);
              const configuredFields = fields.filter((f) => !f.isGeneral);

              const renderFieldGrid = (list: NormalizedField[]) => (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 2.5,
                  }}
                >
                  {list.map((field) => {
                    const isFullWidth =
                      field.dataTypeId === DataTypeEnum.Notes ||
                      field.dataTypeId === DataTypeEnum.Image ||
                      field.dataTypeId === DataTypeEnum.Document ||
                      field.dataTypeId === DataTypeEnum.Media;

                    return (
                      <Box
                        key={field.id}
                        sx={{ gridColumn: isFullWidth ? '1 / -1' : undefined }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: 'text.secondary',
                            mb: 0.75,
                            display: 'block',
                          }}
                        >
                          {field.label}
                          {field.isRequired && (
                            <Box component="span" sx={{ color: 'error.main', ml: 0.5 }}>*</Box>
                          )}
                        </Typography>
                        {renderField(field)}
                      </Box>
                    );
                  })}
                </Box>
              );

              return (
                <Stack gap={3}>
                  {/* General fields section */}
                  {generalFields.length > 0 && (
                    <Box>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: 0.8,
                          color: 'text.disabled',
                          mb: 2,
                        }}
                      >
                        General
                      </Typography>
                      {renderFieldGrid(generalFields)}
                    </Box>
                  )}

                  {/* Configured fields section */}
                  {configuredFields.length > 0 && (
                    <Box>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: 0.8,
                          color: 'text.disabled',
                          mb: 2,
                          pt: generalFields.length > 0 ? 1 : 0,
                          borderTop: generalFields.length > 0
                            ? `1px solid ${theme.palette.divider}`
                            : 'none',
                        }}
                      >
                        Configured Fields
                      </Typography>
                      {renderFieldGrid(configuredFields)}
                    </Box>
                  )}
                </Stack>
              );
            })()}
          </Box>

          {/* Footer */}
          {!fieldsLoading && !fieldsError && fields.length > 0 && (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                px: 2.5,
                py: 2,
                borderTop: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Typography variant="caption" sx={{ fontSize: 14, color: 'text.disabled', fontStyle: 'italic' }}>
                {allRequiredFilled ? 'Ready to submit' : 'Fill required fields to submit'}
              </Typography>
              <Button
                variant="contained"
                size="small"
                disabled={!allRequiredFilled}
                onClick={handleSubmit}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: 14,
                  px: 2.5,
                  borderRadius: 1.5,
                }}
              >
                {formData.submitLabel}
              </Button>
            </Stack>
          )}
        </>
      )}
    </Box>
  );
};

export default React.memo(FormCard);
