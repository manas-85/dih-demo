'use client';

import { type ReactNode, useMemo } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Collapse,
  FormControlLabel,
  Grid,
  IconButton,
  Radio,
  Stack,
  TextField,
  Typography,
  type TextFieldProps,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTimes } from '@fortawesome/pro-light-svg-icons';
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
  executiveDrawerInlineAutocompleteSx,
  executiveDrawerInlineFieldLabelSx,
  executiveDrawerInlineTextFieldSx,
  executiveDrawerSectionLabelSx,
  executiveDrawerTagsAutocompleteSx,
  executiveDrawerTextFieldSx,
  drawerNestedPanelSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { atlasContactsCaptionSx } from '../../atlas/contacts/atlas-contacts-theme';
import type { GroupStructureRow } from './group-structure-data';
import {
  BUCKET_OPTIONS,
  KYC_DOC_STATUS_OPTIONS,
  KYC_REVIEW_OPTIONS,
  KIND_OPTIONS,
  LAYER_OPTIONS,
  LIFECYCLE_OPTIONS,
  VERTICAL_OPTIONS,
  createEmptyBlockerRow,
  createEmptyKycDocRow,
  createEmptyParentRow,
  getEntitySelectOptions,
  type GroupStructureEditFormState,
} from './group-structure-edit-form-data';
import { drawerPanelSx } from '../drawer-styles';

const BLOCKER_PRIORITY_OPTIONS = ['P1', 'P2', 'P3'].map(value => ({ label: value, value }));
const BLOCKER_STATUS_OPTIONS = ['OPEN', 'IN PROGRESS', 'RESOLVED'].map(value => ({ label: value, value }));

const kycTableHeaderSx = {
  px: 1,
  py: 0.75,
  bgcolor: 'primary.main',
  color: 'common.white',
  borderRadius: '6px',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
} as const;

function EditDrawerSection({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={executiveDrawerSectionLabelSx}>{title}</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mb: 1 }}>
        {subtitle}
      </Typography>
      <Collapse in>
        <Box sx={drawerPanelSx}>{children}</Box>
      </Collapse>
    </Box>
  );
}

type FormTextFieldProps = Omit<TextFieldProps, 'sx'> & {
  maxLength?: number;
  showCharacterCount?: boolean;
};

function FormTextField({ maxLength, showCharacterCount, value, helperText, inputProps, rows, ...props }: FormTextFieldProps) {
  const stringValue = typeof value === 'string' ? value : String(value ?? '');
  const displayCount = showCharacterCount && maxLength != null;

  return (
    <Box>
      <TextField
        {...props}
        value={value}
        helperText={helperText}
        rows={displayCount ? 2 : rows}
        inputProps={{ ...inputProps, ...(maxLength != null ? { maxLength } : {}) }}
        sx={executiveDrawerTextFieldSx}
      />
      {displayCount ? (
        <Typography sx={{ ...atlasContactsCaptionSx, display: 'block', textAlign: 'right', mt: 0.5, mr: 1.25, fontWeight: 300, color: 'text.secondary' }}>
          {`${stringValue.length}/${maxLength}`}
        </Typography>
      ) : null}
    </Box>
  );
}

function InlineFormTextField({ label, ...props }: FormTextFieldProps & { label: string }) {
  return (
    <Box>
      <Typography sx={executiveDrawerInlineFieldLabelSx}>{label}</Typography>
      <TextField {...props} placeholder={props.placeholder ?? label} sx={executiveDrawerInlineTextFieldSx} />
    </Box>
  );
}

function InlineDropdownField<T extends string>({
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
    <Box>
      <Typography sx={executiveDrawerInlineFieldLabelSx}>{label}</Typography>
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
        sx={executiveDrawerInlineAutocompleteSx}
        renderInput={params => <TextField {...params} placeholder={`Select ${label.toLowerCase()}`} sx={executiveDrawerInlineTextFieldSx} />}
      />
    </Box>
  );
}

function ParentEntityField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string }[];
  value: { id: string; label: string } | null;
  onChange: (option: { id: string; label: string } | null) => void;
}) {
  return (
    <Box>
      <Typography sx={executiveDrawerInlineFieldLabelSx}>{label}</Typography>
      <Autocomplete
        fullWidth
        options={options}
        getOptionLabel={option => option.label}
        value={value}
        onChange={(_event, option) => onChange(option)}
        isOptionEqualToValue={(option, current) => option.id === current.id}
        ListboxProps={executiveDrawerAutocompleteListboxProps}
        sx={executiveDrawerInlineAutocompleteSx}
        renderInput={params => <TextField {...params} placeholder='Select parent entity' sx={executiveDrawerInlineTextFieldSx} />}
      />
    </Box>
  );
}

function DropdownField<T extends string>({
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

function JurisdictionsField({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <Box>
      <Typography sx={{ ...executiveDrawerSectionLabelSx, mb: 1, px: 0.5, textTransform: 'none' }}>Jurisdictions</Typography>
      <Autocomplete
        multiple
        freeSolo
        fullWidth
        options={['AE', 'GB', 'KY', 'US', 'IT', 'FR', 'ES', 'PL', 'RS', 'NL', 'JE', 'LU', 'JO', 'SA', 'GR']}
        value={value}
        onChange={(_event, newValue) => {
          const normalized = newValue.map(item => (typeof item === 'string' ? item.trim().toUpperCase() : String(item).trim().toUpperCase())).filter(Boolean);
          onChange(Array.from(new Set(normalized)));
        }}
        filterSelectedOptions
        disableCloseOnSelect
        ListboxProps={executiveDrawerAutocompleteListboxProps}
        sx={executiveDrawerTagsAutocompleteSx}
        ChipProps={{ size: 'small' }}
        renderInput={params => <TextField {...params} placeholder='e.g. AE, KY...' />}
      />
    </Box>
  );
}

interface GroupStructureEditDrawerProps {
  row: GroupStructureRow | null;
  rows: GroupStructureRow[];
  form: GroupStructureEditFormState;
  onClose: () => void;
  onSave: () => void;
  onFormChange: (updater: (prev: GroupStructureEditFormState) => GroupStructureEditFormState) => void;
  isSaveDisabled?: boolean;
}

export function GroupStructureEditDrawer({
  row,
  rows,
  form,
  onClose,
  onSave,
  onFormChange,
  isSaveDisabled = false,
}: GroupStructureEditDrawerProps) {
  const entityOptions = useMemo(() => getEntitySelectOptions(rows), [rows]);

  const parentTotal = useMemo(() => {
    return form.parents.reduce((total, parent) => {
      const value = Number.parseFloat(parent.ownershipPercent);
      return total + (Number.isNaN(value) ? 0 : value);
    }, 0);
  }, [form.parents]);

  if (!row) return null;

  return (
    <CustomDrawer
      isOpen={Boolean(row)}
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
            Entities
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
            {`Edit · ${form.canonicalName || row.canonicalName}`}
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
            Close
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
            Save changes
          </Button>
        </Stack>
      }
      content={
        <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
          <Stack spacing={2.5} sx={{ px: 3, py: 2.5 }}>
            <EditDrawerSection title='Identity' subtitle='Core naming, layer and entity description'>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <FormTextField
                      fullWidth
                      required
                      label='Canonical name'
                      value={form.canonicalName}
                      onChange={event => onFormChange(prev => ({ ...prev, canonicalName: event.target.value }))}
                      maxLength={120}
                      showCharacterCount
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <FormTextField
                      fullWidth
                      label='Short code'
                      value={form.shortCode}
                      onChange={event => onFormChange(prev => ({ ...prev, shortCode: event.target.value }))}
                      maxLength={40}
                      showCharacterCount
                    />
                  </Box>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <DropdownField label='Kind' options={KIND_OPTIONS} value={form.kind} onChange={kind => onFormChange(prev => ({ ...prev, kind }))} />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <DropdownField
                      label='Layer'
                      options={LAYER_OPTIONS}
                      value={form.layer}
                      onChange={layer => onFormChange(prev => ({ ...prev, layer }))}
                    />
                  </Box>
                </Stack>

                <FormTextField
                  fullWidth
                  multiline
                  minRows={2}
                  label='Description'
                  value={form.description}
                  onChange={event => onFormChange(prev => ({ ...prev, description: event.target.value }))}
                />
              </Stack>
            </EditDrawerSection>

            <EditDrawerSection title='Classification' subtitle='Routing bucket, lifecycle and KYC review status'>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <DropdownField
                      label='Bucket (routing)'
                      options={BUCKET_OPTIONS}
                      value={form.bucket}
                      onChange={bucket => onFormChange(prev => ({ ...prev, bucket }))}
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <DropdownField
                      label='Lifecycle status'
                      options={LIFECYCLE_OPTIONS}
                      value={form.lifecycle}
                      onChange={lifecycle => onFormChange(prev => ({ ...prev, lifecycle }))}
                    />
                  </Box>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <DropdownField
                      label='KYC review status'
                      options={KYC_REVIEW_OPTIONS}
                      value={form.kycReview}
                      onChange={kycReview => onFormChange(prev => ({ ...prev, kycReview }))}
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <FormTextField
                      fullWidth
                      label='Match keywords (routing)'
                      value={form.matchKeywords}
                      onChange={event => onFormChange(prev => ({ ...prev, matchKeywords: event.target.value }))}
                      helperText='Comma-separated keywords used by the routing engine'
                    />
                  </Box>
                </Stack>
              </Stack>
            </EditDrawerSection>

            <EditDrawerSection title='Registration' subtitle='Incorporation, tax residency and registered office'>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <FormTextField
                      fullWidth
                      label='Registration no.'
                      value={form.registrationNo}
                      onChange={event => onFormChange(prev => ({ ...prev, registrationNo: event.target.value }))}
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <FormTextField
                      fullWidth
                      type='date'
                      label='Incorporation date'
                      value={form.incorporationDate}
                      onChange={event => onFormChange(prev => ({ ...prev, incorporationDate: event.target.value }))}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Box>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <FormTextField
                      fullWidth
                      label='Tax residency'
                      value={form.taxResidency}
                      onChange={event => onFormChange(prev => ({ ...prev, taxResidency: event.target.value }))}
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                    <FormTextField
                      fullWidth
                      label='Governing law'
                      value={form.governingLaw}
                      onChange={event => onFormChange(prev => ({ ...prev, governingLaw: event.target.value }))}
                    />
                  </Box>
                </Stack>

                <FormTextField
                  fullWidth
                  multiline
                  minRows={2}
                  label='Registered office'
                  value={form.registeredOffice}
                  onChange={event => onFormChange(prev => ({ ...prev, registeredOffice: event.target.value }))}
                />
              </Stack>
            </EditDrawerSection>

            <EditDrawerSection title='Jurisdictions' subtitle='ISO-3166 alpha-2 codes where the entity is registered'>
              <JurisdictionsField
                value={form.jurisdictions}
                onChange={jurisdictions => onFormChange(prev => ({ ...prev, jurisdictions }))}
              />
            </EditDrawerSection>

            <EditDrawerSection title='Ownership — parents' subtitle='Parent entities and ownership percentages'>
              <Stack spacing={1.25}>
                {form.parents.map(parent => {
                  const selectedEntity = entityOptions.find(option => option.id === parent.entityId) ?? null;

                  return (
                    <Box key={parent.id} sx={drawerNestedPanelSx}>
                      <Stack direction='row' spacing={1} alignItems='flex-start'>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Grid container spacing={1.25}>
                            <Grid item xs={12} md={8}>
                              <Stack spacing={1.25}>
                                <ParentEntityField
                                  label='Parent entity'
                                  options={entityOptions}
                                  value={selectedEntity}
                                  onChange={option => {
                                    onFormChange(prev => ({
                                      ...prev,
                                      parents: prev.parents.map(item =>
                                        item.id === parent.id ? { ...item, entityId: option?.id ?? '' } : item
                                      ),
                                    }));
                                  }}
                                />
                                <InlineFormTextField
                                  fullWidth
                                  label='Notes'
                                  placeholder='Notes'
                                  value={parent.notes}
                                  onChange={event => {
                                    onFormChange(prev => ({
                                      ...prev,
                                      parents: prev.parents.map(item => (item.id === parent.id ? { ...item, notes: event.target.value } : item)),
                                    }));
                                  }}
                                />
                              </Stack>
                            </Grid>
                            <Grid item xs={6} md={2}>
                              <InlineFormTextField
                                fullWidth
                                label='Ownership %'
                                placeholder='0'
                                value={parent.ownershipPercent}
                                onChange={event => {
                                  onFormChange(prev => ({
                                    ...prev,
                                    parents: prev.parents.map(item =>
                                      item.id === parent.id ? { ...item, ownershipPercent: event.target.value } : item
                                    ),
                                  }));
                                }}
                              />
                            </Grid>
                            <Grid item xs={6} md={2}>
                              <Box sx={{ pt: { xs: 0, md: 2.75 } }}>
                                <Stack direction='row' alignItems='center' spacing={0.5} sx={{ minHeight: 40 }}>
                                  <Radio
                                    size='small'
                                    checked={parent.isPrimary}
                                    onChange={() => {
                                      onFormChange(prev => ({
                                        ...prev,
                                        parents: prev.parents.map(item => ({ ...item, isPrimary: item.id === parent.id })),
                                      }));
                                    }}
                                  />
                                  <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>Primary</Typography>
                                </Stack>
                              </Box>
                            </Grid>
                          </Grid>
                        </Box>
                        <IconButton
                          size='small'
                          aria-label='Remove parent'
                          onClick={() => onFormChange(prev => ({ ...prev, parents: prev.parents.filter(item => item.id !== parent.id) }))}
                          sx={{ color: 'text.secondary', flexShrink: 0, mt: 2.75 }}
                        >
                          <FontAwesomeIcon icon={faTimes} style={{ fontSize: 14 }} />
                        </IconButton>
                      </Stack>
                    </Box>
                  );
                })}

                <Stack direction='row' alignItems='center' justifyContent='space-between'>
                  <Button
                    variant='outlined'
                    size='small'
                    startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
                    onClick={() => onFormChange(prev => ({ ...prev, parents: [...prev.parents, createEmptyParentRow()] }))}
                    sx={executiveDrawerActionButtonSx}
                  >
                    Add parent
                  </Button>
                  <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', fontWeight: 700 }}>
                    Total: {parentTotal % 1 === 0 ? parentTotal : parentTotal.toFixed(1)}%
                  </Typography>
                </Stack>
              </Stack>
            </EditDrawerSection>

            <EditDrawerSection title='Verticals' subtitle='Business verticals this entity operates in'>
              <Grid container spacing={1}>
                {VERTICAL_OPTIONS.map(vertical => (
                  <Grid item xs={12} sm={6} md={4} key={vertical}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          size='small'
                          checked={form.verticals.includes(vertical)}
                          onChange={(_event, checked) => {
                            onFormChange(prev => ({
                              ...prev,
                              verticals: checked ? [...prev.verticals, vertical] : prev.verticals.filter(item => item !== vertical),
                            }));
                          }}
                        />
                      }
                      label={<Typography sx={atlasContactsCaptionSx}>{vertical.replace(/\b\w/g, char => char.toUpperCase()).replace(/ /g, ' ')}</Typography>}
                    />
                  </Grid>
                ))}
              </Grid>
            </EditDrawerSection>

            <EditDrawerSection title='Directors / managers' subtitle='Named directors or managers for this entity'>
              <FormTextField
                fullWidth
                multiline
                minRows={3}
                label='Directors / managers'
                value={form.directors}
                onChange={event => onFormChange(prev => ({ ...prev, directors: event.target.value }))}
                placeholder='To confirm via DIFC incumbency refresh'
              />
            </EditDrawerSection>

            <EditDrawerSection title='Branches' subtitle='Operating branches or regional offices'>
              <FormTextField
                fullWidth
                label='Branches'
                value={form.branches}
                onChange={event => onFormChange(prev => ({ ...prev, branches: event.target.value }))}
                placeholder='Comma-separated (e.g. Baghdad, Erbil)'
              />
            </EditDrawerSection>

            <EditDrawerSection title='KYC documents' subtitle='Required documents and obtainment status'>
              <Stack spacing={1.5}>
                <Grid container spacing={1} sx={{ display: { xs: 'none', md: 'flex' } }}>
                  <Grid item xs={3.5}>
                    <Typography sx={kycTableHeaderSx}>Document type</Typography>
                  </Grid>
                  <Grid item xs={2.5}>
                    <Typography sx={kycTableHeaderSx}>Status</Typography>
                  </Grid>
                  <Grid item xs={2.5}>
                    <Typography sx={kycTableHeaderSx}>Obtained</Typography>
                  </Grid>
                  <Grid item xs={3}>
                    <Typography sx={kycTableHeaderSx}>Notes</Typography>
                  </Grid>
                </Grid>

                {form.kycDocuments.map(document => (
                  <Grid container spacing={1} key={document.id} alignItems='center'>
                    <Grid item xs={12} md={3.5}>
                      <FormTextField
                        fullWidth
                        label='Document type'
                        value={document.documentType}
                        onChange={event => {
                          onFormChange(prev => ({
                            ...prev,
                            kycDocuments: prev.kycDocuments.map(item =>
                              item.id === document.id ? { ...item, documentType: event.target.value } : item
                            ),
                          }));
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={2.5}>
                      <DropdownField
                        label='Status'
                        options={KYC_DOC_STATUS_OPTIONS}
                        value={document.status}
                        onChange={status => {
                          onFormChange(prev => ({
                            ...prev,
                            kycDocuments: prev.kycDocuments.map(item => (item.id === document.id ? { ...item, status } : item)),
                          }));
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={2.5}>
                      <FormTextField
                        fullWidth
                        type='date'
                        label='Obtained'
                        value={document.obtained}
                        onChange={event => {
                          onFormChange(prev => ({
                            ...prev,
                            kycDocuments: prev.kycDocuments.map(item =>
                              item.id === document.id ? { ...item, obtained: event.target.value } : item
                            ),
                          }));
                        }}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <FormTextField
                        fullWidth
                        label='Notes'
                        placeholder='Notes...'
                        value={document.notes}
                        onChange={event => {
                          onFormChange(prev => ({
                            ...prev,
                            kycDocuments: prev.kycDocuments.map(item =>
                              item.id === document.id ? { ...item, notes: event.target.value } : item
                            ),
                          }));
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={0.5} sx={{ display: 'flex', justifyContent: { xs: 'flex-end', md: 'center' } }}>
                      <IconButton
                        size='small'
                        aria-label='Remove document'
                        onClick={() => onFormChange(prev => ({ ...prev, kycDocuments: prev.kycDocuments.filter(item => item.id !== document.id) }))}
                      >
                        <FontAwesomeIcon icon={faTimes} style={{ fontSize: 14 }} />
                      </IconButton>
                    </Grid>
                  </Grid>
                ))}

                <Button
                  variant='outlined'
                  size='small'
                  startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
                  onClick={() => onFormChange(prev => ({ ...prev, kycDocuments: [...prev.kycDocuments, createEmptyKycDocRow()] }))}
                  sx={executiveDrawerActionButtonSx}
                >
                  Add document
                </Button>
              </Stack>
            </EditDrawerSection>

            <EditDrawerSection title='Blockers' subtitle='Open compliance and structural blockers'>
              <Stack spacing={1.25}>
                {form.blockers.map(blocker => (
                  <Box key={blocker.id} sx={drawerNestedPanelSx}>
                    <Stack direction='row' spacing={1} alignItems='flex-start'>
                      <Checkbox
                        size='small'
                        checked={blocker.resolved}
                        onChange={(_event, resolved) => {
                          onFormChange(prev => ({
                            ...prev,
                            blockers: prev.blockers.map(item => (item.id === blocker.id ? { ...item, resolved } : item)),
                          }));
                        }}
                        sx={{ mt: 2.75 }}
                      />
                      <Stack spacing={1.25} sx={{ flex: 1, minWidth: 0 }}>
                        <Grid container spacing={1.25} alignItems='flex-start'>
                          <Grid item xs={12} sm={6}>
                            <InlineFormTextField
                              fullWidth
                              label='Title'
                              placeholder='Blocker title'
                              value={blocker.title}
                              onChange={event => {
                                onFormChange(prev => ({
                                  ...prev,
                                  blockers: prev.blockers.map(item => (item.id === blocker.id ? { ...item, title: event.target.value } : item)),
                                }));
                              }}
                            />
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <InlineDropdownField
                              label='Priority'
                              options={BLOCKER_PRIORITY_OPTIONS}
                              value={blocker.priority}
                              onChange={priority => {
                                onFormChange(prev => ({
                                  ...prev,
                                  blockers: prev.blockers.map(item => (item.id === blocker.id ? { ...item, priority } : item)),
                                }));
                              }}
                            />
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <InlineDropdownField
                              label='Status'
                              options={BLOCKER_STATUS_OPTIONS}
                              value={blocker.status}
                              onChange={status => {
                                onFormChange(prev => ({
                                  ...prev,
                                  blockers: prev.blockers.map(item => (item.id === blocker.id ? { ...item, status } : item)),
                                }));
                              }}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <InlineFormTextField
                              fullWidth
                              multiline
                              minRows={2}
                              label='Description'
                              placeholder='Description'
                              value={blocker.description}
                              onChange={event => {
                                onFormChange(prev => ({
                                  ...prev,
                                  blockers: prev.blockers.map(item =>
                                    item.id === blocker.id ? { ...item, description: event.target.value } : item
                                  ),
                                }));
                              }}
                            />
                          </Grid>
                        </Grid>
                      </Stack>
                      <IconButton
                        size='small'
                        aria-label='Remove blocker'
                        onClick={() => onFormChange(prev => ({ ...prev, blockers: prev.blockers.filter(item => item.id !== blocker.id) }))}
                        sx={{ color: 'text.secondary', mt: 2.25 }}
                      >
                        <FontAwesomeIcon icon={faTimes} style={{ fontSize: 14 }} />
                      </IconButton>
                    </Stack>
                  </Box>
                ))}

                <Button
                  variant='outlined'
                  size='small'
                  startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
                  onClick={() => onFormChange(prev => ({ ...prev, blockers: [...prev.blockers, createEmptyBlockerRow()] }))}
                  sx={executiveDrawerActionButtonSx}
                >
                  New blocker
                </Button>
              </Stack>
            </EditDrawerSection>

            <EditDrawerSection title='Source & notes' subtitle='Chart source reference and free-form notes'>
              <Stack spacing={2}>
                <FormTextField
                  fullWidth
                  label='Source reference'
                  value={form.sourceReference}
                  onChange={event => onFormChange(prev => ({ ...prev, sourceReference: event.target.value }))}
                  placeholder='Ikigai chart 19-May-2026'
                />
                <FormTextField
                  fullWidth
                  multiline
                  minRows={3}
                  label='Notes'
                  value={form.notes}
                  onChange={event => onFormChange(prev => ({ ...prev, notes: event.target.value }))}
                />
              </Stack>
            </EditDrawerSection>
          </Stack>
        </Scrollbar>
      }
    />
  );
}
