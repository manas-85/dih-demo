'use client';

import React, { FC, useState } from 'react';
import { Box, Button, Divider, Menu, Stack, TextField, Typography } from '@mui/material';

export interface AddTemplateMenuProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  onAdd: (name: string) => void;
}

export const AddTemplateMenu: FC<AddTemplateMenuProps> = ({ anchorEl, onClose, onAdd }) => {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName('');
    onClose();
  };

  const handleClose = () => {
    setName('');
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={handleClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'center',
      }}
      sx={{
        '& .MuiMenu-paper .MuiList-root': {
          paddingTop: 0.5,
          paddingBottom: 0,
        },
      }}
    >
      <Box
        sx={{
          py: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          minWidth: 400,
        }}
      >
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 600, px: 2 }}
        >
          Add New Template
        </Typography>
        <Divider sx={{ borderColor: 'neutral.200' }} />
        <Box sx={{ px: 2 }}>
        <TextField
          autoFocus
          size="small"
          fullWidth
          variant="outlined"
          label="Template name"
          placeholder="Enter template name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            // Prevent the parent Menu / grid from intercepting key events (e.g. 'a' / 'A')
            e.stopPropagation();
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSubmit();
            }
            }}
          />
        </Box>
        <Stack
          direction="row"
          justifyContent="flex-end"
          gap={1}
          sx={{ px: 2 }}
        >
          <Button
            size="small"
            variant="contained"
            color="success"
            disabled={!name.trim()}
            onClick={handleSubmit}
          >
            Add
          </Button>
        </Stack>
      </Box>
    </Menu>
  );
};

