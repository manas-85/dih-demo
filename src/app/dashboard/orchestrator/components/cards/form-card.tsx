'use client';

import React, { useState, useCallback } from 'react';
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
import { faArrowLeft } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import type { FormEventData } from '../../types/orchestrator';
import type { NormalizedField } from '../../domains/types';
import { useDomainConfig } from '../../domains/context';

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
  const { modules } = useDomainConfig();
  const [step, setStep] = useState<Step>('module');
  const [selectedModuleIdx, setSelectedModuleIdx] = useState<number | null>(null);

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

  const selectedModule = selectedModuleIdx !== null ? modules[selectedModuleIdx] : null;

  // ---- Step 1: Module selection → fetch types ----------------------------

  const handleModuleSelect = useCallback(async (idx: number) => {
    setSelectedModuleIdx(idx);
    setStep('type');
    setTypesLoading(true);
    setTypesError(null);
    setTypes([]);

    try {
      const fetched = await modules[idx].adapter.fetchTypes();
      setTypes(fetched);
    } catch (err: unknown) {
      setTypesError(err instanceof Error ? err.message : 'Failed to load types');
    } finally {
      setTypesLoading(false);
    }
  }, [modules]);

  // ---- Step 2: Type selection → fetch form config ------------------------

  const handleTypeSelect = useCallback(
    async (typeId: string, typeName: string) => {
      if (!selectedModule) return;
      setSelectedTypeId(typeId);
      setSelectedTypeName(typeName);
      setStep('form');
      setFieldsLoading(true);
      setFieldsError(null);
      setFields([]);
      setValues({});

      try {
        const normalized = await selectedModule.adapter.fetchFormFields(typeId);
        setFields(normalized);
      } catch (err: unknown) {
        setFieldsError(err instanceof Error ? err.message : 'Failed to load form configuration');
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
      setSelectedModuleIdx(null);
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

  const moduleInfo = selectedModule?.meta ?? null;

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
            {modules.map((mod, idx) => (
              <Box
                key={mod.meta.key}
                onClick={() => handleModuleSelect(idx)}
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
                    borderColor: mod.meta.color,
                    background: alpha(mod.meta.color, 0.06),
                    boxShadow: `0 0 0 1px ${alpha(mod.meta.color, 0.1)}`,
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
                    background: alpha(mod.meta.color, 0.12),
                    color: mod.meta.color,
                  }}
                >
                  <FontAwesomeIcon icon={mod.meta.icon as IconProp} style={{ fontSize: 18 }} />
                </Box>
                <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary' }}>
                  {mod.meta.label}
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
              <Button size="small" onClick={() => selectedModuleIdx !== null && handleModuleSelect(selectedModuleIdx)}>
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
