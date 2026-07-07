'use client';

import { type ReactNode } from 'react';
import { Autocomplete, Box, Button, Collapse, Stack, TextField, Typography, type TextFieldProps } from '@mui/material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import {
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import {
  executiveDrawerActionButtonSx,
  executiveDrawerAutocompleteListboxProps,
  executiveDrawerAutocompleteSx,
  executiveDrawerSectionLabelSx,
  executiveDrawerTextFieldSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { atlasContactsCaptionSx } from '../../atlas/contacts/atlas-contacts-theme';
import type { InvestorStatus, InvestorType } from './investor-data';
import { drawerPanelSx } from '../drawer-styles';

export type InvestorFormState = {
  canonicalName: string;
  type: InvestorType;
  status: InvestorStatus;
  domains: string;
};

export const EMPTY_INVESTOR_FORM: InvestorFormState = {
  canonicalName: '',
  type: 'LP',
  status: 'ACTIVE',
  domains: '',
};

const TYPE_FORM_OPTIONS: { label: string; value: InvestorType }[] = [
  { label: 'LP', value: 'LP' },
  { label: 'Co-investor', value: 'CoInvestor' },
  { label: 'GP', value: 'GP' },
  { label: 'Family office', value: 'FamilyOffice' },
];

const STATUS_FORM_OPTIONS: { label: string; value: InvestorStatus }[] = [{ label: 'Active', value: 'ACTIVE' }];

function InvestorDrawerSection({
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

type InvestorFormTextFieldProps = Omit<TextFieldProps, 'sx'> & {
  maxLength?: number;
  showCharacterCount?: boolean;
};

function InvestorFormTextField({
  maxLength,
  showCharacterCount,
  value,
  helperText,
  inputProps,
  rows,
  ...props
}: InvestorFormTextFieldProps) {
  const stringValue = typeof value === 'string' ? value : String(value ?? '');
  const displayCount = showCharacterCount && maxLength != null;

  return (
    <Box>
      <TextField
        {...props}
        value={value}
        helperText={helperText}
        rows={displayCount ? 2 : rows}
        inputProps={{
          ...inputProps,
          ...(maxLength != null ? { maxLength } : {}),
        }}
        sx={executiveDrawerTextFieldSx}
      />
      {displayCount && (
        <Typography sx={{ ...atlasContactsCaptionSx, display: 'block', textAlign: 'right', mt: 0.5, mr: 1.25, fontWeight: 300, color: 'text.secondary' }}>
          {`${stringValue.length}/${maxLength}`}
        </Typography>
      )}
    </Box>
  );
}

function InvestorDropdownField<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const selectedOption = options.find(option => option.value === value);

  return (
    <Autocomplete
      fullWidth
      options={options}
      getOptionLabel={option => option.label}
      value={selectedOption ?? undefined}
      onChange={(_event, option) => {
        if (option) onChange(option.value);
      }}
      isOptionEqualToValue={(option, current) => option.value === current.value}
      disableClearable
      ListboxProps={executiveDrawerAutocompleteListboxProps}
      sx={executiveDrawerAutocompleteSx}
      renderInput={params => <TextField {...params} fullWidth label={label} sx={executiveDrawerTextFieldSx} />}
    />
  );
}

interface InvestorDrawerProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  editingName?: string;
  form: InvestorFormState;
  onClose: () => void;
  onSave: () => void;
  onFormChange: (updater: (prev: InvestorFormState) => InvestorFormState) => void;
  isSaveDisabled: boolean;
}

export function InvestorDrawer({
  isOpen,
  mode,
  editingName,
  form,
  onClose,
  onSave,
  onFormChange,
  isSaveDisabled,
}: InvestorDrawerProps) {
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
            Investors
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
            {mode === 'create' ? 'New Investor' : (editingName ?? 'Edit Investor')}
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
            <InvestorDrawerSection title='Identity' subtitle='Core naming and investor classification' expanded>
              <Stack spacing={2}>
                <InvestorFormTextField
                  fullWidth
                  required
                  label='Canonical name'
                  placeholder='Acme Capital'
                  value={form.canonicalName}
                  onChange={event => onFormChange(prev => ({ ...prev, canonicalName: event.target.value }))}
                  maxLength={100}
                  showCharacterCount
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <InvestorDropdownField
                      label='Investor type'
                      options={TYPE_FORM_OPTIONS}
                      value={form.type}
                      onChange={type => onFormChange(prev => ({ ...prev, type }))}
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <InvestorDropdownField
                      label='Status'
                      options={STATUS_FORM_OPTIONS}
                      value={form.status}
                      onChange={status => onFormChange(prev => ({ ...prev, status }))}
                    />
                  </Box>
                </Stack>
              </Stack>
            </InvestorDrawerSection>

            <InvestorDrawerSection title='Email domains' subtitle='Sender domains used for investor routing' expanded>
              <InvestorFormTextField
                fullWidth
                label='Domains'
                placeholder='acme.com, acmecapital.co'
                value={form.domains}
                onChange={event => onFormChange(prev => ({ ...prev, domains: event.target.value }))}
                helperText='Comma-separated. Used by the routing engine to match sender domains.'
              />
            </InvestorDrawerSection>
          </Stack>
        </Scrollbar>
      }
    />
  );
}
