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
  alpha,
  type Theme,
} from '@mui/material';
import type { FormEventData } from '../types/orchestrator';

interface FormCardProps {
  formData: FormEventData;
  theme: Theme;
  onSubmit: (text: string) => void;
}

const FormCard: React.FC<FormCardProps> = ({ formData, theme, onSubmit }) => {
  const [values, setValues] = useState<Record<string, string>>({});

  const handleChange = useCallback((name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const requiredFields = formData.fields.filter((f) => f.required);
  const allRequiredFilled = requiredFields.every((f) => values[f.name]?.trim());

  const handleSubmit = useCallback(() => {
    const parts = formData.fields
      .filter((f) => values[f.name]?.trim())
      .map((f) => `${f.label}: ${values[f.name]}`);
    onSubmit(`Create a digital media asset with ${parts.join(', ')}`);
  }, [formData.fields, values, onSubmit]);

  const isDark = theme.palette.mode === 'dark';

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
        <Typography sx={{ fontSize: 15, fontWeight: 600, color: 'text.primary' }}>
          {formData.title}
        </Typography>
        {formData.badge && (
          <Chip
            label={formData.badge}
            size="small"
            sx={{
              height: 24,
              fontSize: 12,
              fontWeight: 700,
              background: alpha(theme.palette.primary.main, 0.12),
              color: theme.palette.primary.main,
              borderRadius: 1,
            }}
          />
        )}
      </Stack>

      {/* Fields */}
      <Box sx={{ px: 2.5, py: 2.5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2.5,
          }}
        >
          {formData.fields.map((field) => {
            // Description spans full width
            const isFullWidth = field.type === 'textarea';

            return (
              <Box
                key={field.name}
                sx={{ gridColumn: isFullWidth ? '1 / -1' : undefined }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'text.secondary',
                    mb: 0.75,
                    display: 'block',
                  }}
                >
                  {field.label}
                  {field.required && (
                    <Box component="span" sx={{ color: 'error.main', ml: 0.5 }}>*</Box>
                  )}
                </Typography>

                {field.type === 'select' && field.options ? (
                  <Select
                    fullWidth
                    size="small"
                    displayEmpty
                    value={values[field.name] || ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    sx={selectSx}
                    renderValue={(selected) =>
                      selected || (
                        <Typography sx={{ color: 'text.disabled', fontSize: 14 }}>
                          Select...
                        </Typography>
                      )
                    }
                  >
                    {field.options.map((opt) => (
                      <MenuItem key={opt} value={opt} sx={{ fontSize: 14 }}>
                        {opt}
                      </MenuItem>
                    ))}
                  </Select>
                ) : field.type === 'textarea' ? (
                  <InputBase
                    fullWidth
                    multiline
                    minRows={3}
                    maxRows={5}
                    placeholder=""
                    value={values[field.name] || ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    sx={inputSx}
                  />
                ) : (
                  <InputBase
                    fullWidth
                    placeholder=""
                    value={values[field.name] || ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    sx={inputSx}
                  />
                )}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Footer */}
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
        <Typography variant="caption" sx={{ fontSize: 12, color: 'text.disabled', fontStyle: 'italic' }}>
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
            fontSize: 13,
            px: 2.5,
            borderRadius: 1.5,
          }}
        >
          {formData.submitLabel}
        </Button>
      </Stack>
    </Box>
  );
};

export default React.memo(FormCard);
