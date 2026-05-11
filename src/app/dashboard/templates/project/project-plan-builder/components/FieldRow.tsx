'use client';

import React from 'react';
import { Chip } from '@mui/material';

interface FieldRowProps {
  option: string;
  onDelete: (option: string) => void;
}

function FieldRowComponent({ option, onDelete }: FieldRowProps) {
  return <Chip label={option} onDelete={() => onDelete(option)} />;
}

export const FieldRow = React.memo(FieldRowComponent);
