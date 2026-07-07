'use client';

import { type ReactNode } from 'react';
import { Box, Button, Collapse, Stack, TextField, Typography, type TextFieldProps } from '@mui/material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import {
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import {
  executiveDrawerActionButtonSx,
  executiveDrawerSectionLabelSx,
  executiveDrawerTextFieldSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { atlasContactsCaptionSx } from '../../atlas/contacts/atlas-contacts-theme';
import { drawerPanelSx } from '../drawer-styles';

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
      <Typography sx={executiveDrawerSectionLabelSx}>{title}</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mb: 1 }}>
        {subtitle}
      </Typography>
      <Collapse in={expanded}>
        <Box sx={drawerPanelSx}>{children}</Box>
      </Collapse>
    </Box>
  );
}

function FunctionRuleTextField(props: Omit<TextFieldProps, 'sx'>) {
  return <TextField {...props} sx={executiveDrawerTextFieldSx} />;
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
      hideHeader
      compactTypography
      headerContent={
        <Stack spacing={0.15} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...dashboardSidebarSectionTitleSx,
              color: 'text.secondary',
              fontFamily: DIH_FONT_FAMILY,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Functions
          </Typography>
          <Typography
            sx={{
              color: 'text.primary',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
              fontStyle: 'italic',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
            noWrap
          >
            {mode === 'create' ? 'New Function Rule' : (editingLabel ?? 'Edit Function Rule')}
          </Typography>
        </Stack>
      }
      drawerWidth={1000}
      contentPadding={0}
      actionButton={
        <Stack direction='row' alignItems='center' spacing={1}>
          <Button
            onClick={onClose}
            size='small'
            sx={{ ...executiveDrawerActionButtonSx, color: 'text.primary', fontWeight: 700 }}
            variant='text'
          >
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={isSaveDisabled}
            size='small'
            sx={{
              ...executiveDrawerActionButtonSx,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
            }}
            color='primary'
            variant='contained'
          >
            Save
          </Button>
        </Stack>
      }
      content={
        <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
          <Stack spacing={2.5} sx={{ px: 3, py: 2.5 }}>
            <FunctionRuleDrawerSection title='Routing target' subtitle='Function and sub-folder destination for matched documents' expanded>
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

            <FunctionRuleDrawerSection title='Match keywords' subtitle='Subject keywords that trigger this routing rule' expanded>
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
