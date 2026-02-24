'use client';

import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
} from '@mui/material';
import { GridColDef, GridValidRowModel } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/pro-regular-svg-icons';
import StarsRoundedIcon from '@mui/icons-material/StarsRounded';
import { SvgIcon } from '@mui/material';
import { faBrainCircuit } from '@fortawesome/pro-light-svg-icons';
import { TYPE_OPTIONS, TYPE_ICONS } from '../ai-agent/details/dataset/header-menu';

export interface AddColumnFeatureResult<RowT extends GridValidRowModel> {
  allColumns: GridColDef<RowT>[];
  rowsWithCustomFields: RowT[];
  addColumnMenu: React.ReactNode;
  openAddColumnMenu: (anchorEl: HTMLElement) => void;
  lastAddedColumnField: string | null;
}

export const useAddColumnFeature = <RowT extends GridValidRowModel>(
  baseColumns: GridColDef<RowT>[],
  rows: RowT[],
  addColumnHeader = 'Add Column'
): AddColumnFeatureResult<RowT> => {
  interface CustomColumn {
    id: string;
    field: string;
    headerName: string;
  }

  const [customColumns, setCustomColumns] = useState<CustomColumn[]>([]);
  const [addColumnMenuAnchor, setAddColumnMenuAnchor] = useState<HTMLElement | null>(null);
  const [newColumnName, setNewColumnName] = useState('');
  const [reasoningEffort, setReasoningEffort] = useState<'min' | 'low' | 'mid' | 'high'>('min');
  const [selectedType, setSelectedType] = useState(TYPE_OPTIONS[0]?.value || 'Text');
  const [typeMenuAnchorEl, setTypeMenuAnchorEl] = useState<HTMLElement | null>(null);
  const [lastAddedColumnField, setLastAddedColumnField] = useState<string | null>(null);

  const rowsWithCustomFields = useMemo(
    () =>
      rows.map((row) => {
        const extraFields: Record<string, string> = {};
        customColumns.forEach((col) => {
          if (!(col.field in row)) {
            extraFields[col.field] = '';
          }
        });
        return { ...row, ...extraFields };
      }),
    [rows, customColumns]
  );

  const customColumnsDefs: GridColDef<RowT>[] = useMemo(
    () =>
      customColumns.map((customCol) => ({
        field: customCol.field,
        headerName: customCol.headerName,
        minWidth: 200,
        flex: 0.25,
        editable: true,
        renderHeader: () => (
          <Typography
            variant="subtitle2"
            fontWeight={600}
          >
            {customCol.headerName.toUpperCase()}
          </Typography>
        ),
      })),
    [customColumns]
  );

  const openAddColumnMenu = (el: HTMLElement) => setAddColumnMenuAnchor(el);
  const closeAddColumnMenu = () => {
    setAddColumnMenuAnchor(null);
    setNewColumnName('');
  };

  const handleAddColumn = () => {
    if (!newColumnName.trim()) return;

    const columnId = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const fieldName = newColumnName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    const newColumn: CustomColumn = {
      id: columnId,
      field: fieldName || columnId,
      headerName: newColumnName.trim(),
    };

    setCustomColumns((prev) => [...prev, newColumn]);
    setLastAddedColumnField(fieldName || columnId);
    setNewColumnName('');
    closeAddColumnMenu();
  };

  const addColumnDef: GridColDef<RowT> = useMemo(
    () => ({
      field: '__add_column__',
      headerName: addColumnHeader,
      width: 200,
      sortable: true,
      filterable: true,
      editable: true,
      disableColumnMenu: true,
      renderHeader: () => (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="center"
          gap={1}
          sx={{ width: '100%' }}
        >
          <Typography
            variant="subtitle2"
            fontWeight={600}
            sx={{ color: 'text.secondary' }}
          >
            {addColumnHeader}
          </Typography>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              openAddColumnMenu(e.currentTarget);
            }}
            sx={{
              color: 'primary.main',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <FontAwesomeIcon
              icon={faPlus}
              fontSize="14px"
            />
          </IconButton>
        </Stack>
      ),
      renderCell: () => (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        />
      ),
    }),
    [addColumnHeader]
  );

  const allColumns: GridColDef<RowT>[] = useMemo(
    () => [...baseColumns, ...customColumnsDefs, addColumnDef],
    [baseColumns, customColumnsDefs, addColumnDef]
  );

  const addColumnMenu = (
    <Menu
      anchorEl={addColumnMenuAnchor}
      open={Boolean(addColumnMenuAnchor)}
      onClose={closeAddColumnMenu}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      PaperProps={{
        sx: {
          minWidth: '400px !important',
          maxWidth: '600px !important',
        },
      }}
      sx={{
        '& .MuiMenu-paper .MuiList-root': {
          paddingTop: 0.5,
          paddingBottom: 0,
        },
      }}
    >
      <Stack
        gap={1}
        py={1}
      >
        <Typography
          variant="h6"
          sx={{ px: 2, textTransform: 'uppercase' }}
        >
          Add New Column
        </Typography>
        <Divider sx={{ borderColor: 'neutral.200' }} />
        <Box sx={{ px: 2 }}>
          <TextField
            autoFocus
            fullWidth
            variant="outlined"
            label="Column Name"
            placeholder="Enter column name"
            value={newColumnName}
            onChange={(e) => setNewColumnName(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation(); // Prevent Menu from capturing keyboard events
              if (e.key === 'Enter' && newColumnName.trim()) {
                e.preventDefault();
                handleAddColumn();
              }
            }}
            size="small"
          />
        </Box>
        <Divider sx={{ borderColor: 'neutral.200' }} />
        <Stack>
          <Box
            sx={{
              px: 2,
              py: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <Typography variant="body1">Type</Typography>
            <Button
              variant="text"
              size="small"
              sx={{
                color: 'text.primary',
                fontSize: '14px',
                px: 0.5,
                py: 0.5,
                borderRadius: '8px',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
                '& .MuiButton-startIcon': {
                  marginRight: 0.5,
                },
              }}
              startIcon={TYPE_ICONS[selectedType] ?? <StarsRoundedIcon fontSize="small" />}
              onClick={(event) => {
                event.stopPropagation();
                setTypeMenuAnchorEl(event.currentTarget);
              }}
            >
              {selectedType}
            </Button>
          </Box>
          <Menu
            anchorEl={typeMenuAnchorEl}
            open={Boolean(typeMenuAnchorEl)}
            onClose={() => setTypeMenuAnchorEl(null)}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            PaperProps={{
              sx: { minWidth: 200 },
            }}
          >
            {TYPE_OPTIONS.map((opt) => (
              <MenuItem
                key={opt.value}
                onClick={() => {
                  setSelectedType(opt.value);
                  setTypeMenuAnchorEl(null);
                }}
                sx={{ display: 'flex', gap: 1, alignItems: 'center' }}
              >
                {TYPE_ICONS[opt.value] ?? <StarsRoundedIcon fontSize="small" />}
                <Typography variant="body2">{opt.value}</Typography>
                {opt.badge ? (
                  <Typography
                    variant="caption"
                    color="primary"
                    sx={{ ml: 'auto', fontWeight: 600 }}
                  >
                    {opt.badge}
                  </Typography>
                ) : null}
              </MenuItem>
            ))}
          </Menu>
          <Box
            sx={{
              px: 2,
              py: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <Typography variant="body1">Tool</Typography>
            <Button
              variant="text"
              size="small"
              sx={{
                color: 'text.primary',
                fontSize: '14px',
                px: 0.5,
                py: 0.5,
                borderRadius: '8px',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
                '& .MuiButton-startIcon': {
                  marginRight: 0.5,
                },
              }}
              startIcon={
                <SvgIcon
                  sx={{ fontSize: '14px' }}
                  color="action"
                >
                  <FontAwesomeIcon icon={faBrainCircuit} />
                </SvgIcon>
              }
            >
              GPT-4o
            </Button>
          </Box>
          <Box
            sx={{
              px: 2,
              py: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <Typography variant="body1">Reasoning Effort</Typography>
            <ToggleButtonGroup
              size="small"
              value={reasoningEffort}
              exclusive
              onChange={(_event, value) => {
                if (value) setReasoningEffort(value);
              }}
              aria-label="Reasoning Effort"
              sx={{
                '& .MuiButtonBase-root': {
                  color: 'text.primary',
                  fontSize: '14px',
                  px: 0.5,
                  py: 0.5,
                  lineHeight: 1,
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                },
              }}
            >
              <ToggleButton value="min">Min</ToggleButton>
              <ToggleButton value="low">Low</ToggleButton>
              <ToggleButton value="mid">Mid</ToggleButton>
              <ToggleButton value="high">High</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Stack>
        <Divider sx={{ borderColor: 'neutral.200' }} />
        <Stack
          direction="row"
          justifyContent="flex-end"
          gap={1}
          sx={{ px: 2 }}
        >
          {/* <Button
            onClick={closeAddColumnMenu}
            color="inherit"
          >
            Cancel
          </Button> */}
          <Button
            onClick={handleAddColumn}
            variant="contained"
            size="small"
            color="success"
            disabled={!newColumnName.trim()}
            // startIcon={<FontAwesomeIcon icon={faPlus} />}
          >
            Save
          </Button>
        </Stack>
      </Stack>
    </Menu>
  );

  return {
    allColumns,
    rowsWithCustomFields,
    addColumnMenu,
    openAddColumnMenu,
    lastAddedColumnField,
  };
};
