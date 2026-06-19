'use client';

import { useState } from 'react';
import { Box, Button, Checkbox, FormControlLabel, Popover, Stack, Typography } from '@mui/material';
import type { GridColumnVisibilityModel } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTableColumns } from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { DEAL_COLUMN_COUNT, DEAL_COLUMN_GROUPS, type DealColumnField } from './deal-column-config';

interface DealColumnPanelProps {
  columnVisibilityModel: GridColumnVisibilityModel;
  onColumnVisibilityModelChange: (model: GridColumnVisibilityModel) => void;
}

export function DealColumnPanelButton({ columnVisibilityModel, onColumnVisibilityModelChange }: DealColumnPanelProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const handleToggle = (field: DealColumnField, locked?: boolean) => {
    if (locked) return;

    const isVisible = columnVisibilityModel[field] !== false;
    onColumnVisibilityModelChange({
      ...columnVisibilityModel,
      [field]: !isVisible,
    });
  };

  return (
    <>
      <Button
        className='toolbar-column-button'
        variant='text'
        onClick={event => setAnchorEl(event.currentTarget)}
        startIcon={<FontAwesomeIcon icon={faTableColumns} />}
        sx={{ fontSize: '14px', color: 'text.primary', whiteSpace: 'nowrap' }}
      >
        {/* {`Columns (${visibleCount})`} */}
        Columns
      </Button>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              width: { xs: 'min(92vw, 560px)', sm: 560 },
              maxHeight: 'min(70vh, 640px)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: theme => theme.shadows[8],
            },
          },
        }}
      >
        <Scrollbar sx={{ maxHeight: 'min(70vh, 640px)', flex: 1, minHeight: 0 }}>
          <Stack spacing={2} sx={{ p: 2 }}>
            {DEAL_COLUMN_GROUPS.map(group => (
              <Box key={group.id}>
                <Typography
                  variant='caption'
                  sx={{
                    display: 'block',
                    mb: 1,
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: 0.6,
                    textTransform: 'uppercase',
                  }}
                >
                  {group.title}
                </Typography>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    columnGap: 2,
                    rowGap: 0.25,
                  }}
                >
                  {group.columns.map(column => {
                    const checked = columnVisibilityModel[column.field] !== false;

                    return (
                      <FormControlLabel
                        key={column.field}
                        sx={{
                          m: 0,
                          alignItems: 'center',
                          '& .MuiFormControlLabel-label': {
                            fontSize: '0.875rem',
                            color: column.locked ? 'text.disabled' : 'text.primary',
                          },
                        }}
                        control={
                          <Checkbox
                            size='small'
                            checked={checked}
                            disabled={column.locked}
                            onChange={() => handleToggle(column.field, column.locked)}
                            sx={{ py: 0.5 }}
                          />
                        }
                        label={column.label}
                      />
                    );
                  })}
                </Box>
              </Box>
            ))}
          </Stack>
        </Scrollbar>
      </Popover>
    </>
  );
}

export { DEAL_COLUMN_COUNT };
