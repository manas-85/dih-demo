'use client';

import { type ReactNode } from 'react';
import { Box, Button, Collapse, Stack, TextField, Typography, type TextFieldProps } from '@mui/material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';

export type FunctionRuleFormState = {
  functionName: string;
  subFolder: string;
  keywords: string;
};

export const EMPTY_FUNCTION_RULE_FORM: FunctionRuleFormState = {
  functionName: '',
  subFolder: '',
  keywords: '',
};

const drawerSectionLabelSx = {
  variant: 'subtitle2' as const,
  color: 'primary.main',
  fontWeight: 700,
  fontSize: '16px',
  textTransform: 'capitalize',
  display: 'block',
  mb: 0.5,
};

const drawerPanelSx = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
};

const createLocationInputSx = {
  flexGrow: 1,
  '& .MuiFilledInput-root': {
    pb: 0,
  },
  '& .MuiInputBase-input': { marginTop: '0' },
  '& .MuiOutlinedInput-notchedOutline': {
    borderStyle: 'solid',
  },
  '&.MuiTextField-root .MuiInputBase-root:hover': {
    borderColor: 'neutral.200',
  },
  '& .MuiFormLabel-asterisk': {
    color: 'error.main',
  },
  '& .MuiInputBase-root': {
    overflow: 'hidden',
  },
};

function FunctionRuleDrawerSection({
  title,
  subtitle,
  expanded,
  children,
}: {
  title: string;
  subtitle: string;
  expanded: boolean;
  children: ReactNode;
}) {
  return (
    <Box>
      <Typography {...drawerSectionLabelSx}>{title}</Typography>
      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
        {subtitle}
      </Typography>
      <Collapse in={expanded}>
        <Box sx={drawerPanelSx}>{children}</Box>
      </Collapse>
    </Box>
  );
}

function FunctionRuleTextField(props: Omit<TextFieldProps, 'sx'>) {
  return <TextField {...props} sx={createLocationInputSx} />;
}

interface FunctionRuleDrawerProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  editingLabel?: string;
  form: FunctionRuleFormState;
  onClose: () => void;
  onSave: () => void;
  onFormChange: (updater: (prev: FunctionRuleFormState) => FunctionRuleFormState) => void;
  isSaveDisabled: boolean;
}

export function FunctionRuleDrawer({
  isOpen,
  mode,
  editingLabel,
  form,
  onClose,
  onSave,
  onFormChange,
  isSaveDisabled,
}: FunctionRuleDrawerProps) {
  return (
    <CustomDrawer
      isOpen={isOpen}
      onClose={onClose}
      title='Functions'
      subTitle={mode === 'create' ? 'New function rule' : (editingLabel ?? 'Edit function rule')}
      drawerWidth={1000}
      contentPadding={0}
      actionButton={
        <Stack direction='row' alignItems='center' spacing={1}>
          <Button onClick={onClose} variant='text' sx={{ color: 'inherit' }}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={isSaveDisabled} color='primary' variant='contained'>
            Save
          </Button>
        </Stack>
      }
      content={
        <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
          <Stack spacing={2.5} sx={{ px: 3, py: 2.5 }}>
            <FunctionRuleDrawerSection
              title='Routing target'
              subtitle='Function and sub-folder destination for matched documents'
              expanded
            >
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <FunctionRuleTextField
                    fullWidth
                    required
                    label='Function'
                    placeholder='Finance'
                    value={form.functionName}
                    onChange={event => onFormChange(prev => ({ ...prev, functionName: event.target.value }))}
                  />
                </Box>
                <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <FunctionRuleTextField
                    fullWidth
                    required
                    label='Sub-folder'
                    placeholder='Tax'
                    value={form.subFolder}
                    onChange={event => onFormChange(prev => ({ ...prev, subFolder: event.target.value }))}
                  />
                </Box>
              </Stack>
            </FunctionRuleDrawerSection>

            <FunctionRuleDrawerSection
              title='Match keywords'
              subtitle='Subject keywords that trigger this routing rule'
              expanded
            >
              <FunctionRuleTextField
                fullWidth
                label='Keywords'
                placeholder='finance, tax, payroll'
                value={form.keywords}
                onChange={event => onFormChange(prev => ({ ...prev, keywords: event.target.value }))}
                helperText='Comma-separated. A match on any keyword routes the document here.'
              />
            </FunctionRuleDrawerSection>
          </Stack>
        </Scrollbar>
      }
    />
  );
}
