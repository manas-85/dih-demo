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
  '& .MuiFilledInput-root': { pb: 0 },
  '& .MuiInputBase-input': { marginTop: '0' },
  '& .MuiOutlinedInput-notchedOutline': { borderStyle: 'solid' },
  '&.MuiTextField-root .MuiInputBase-root:hover': { borderColor: 'neutral.200' },
  '& .MuiFormLabel-asterisk': { color: 'error.main' },
  '& .MuiInputBase-root': { overflow: 'hidden' },
};

const createLocationAutocompleteSx = {
  '& .MuiFilledInput-root': { pt: 1, pb: 0 },
  '& .MuiInputBase-input': { marginTop: '11px' },
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': { color: 'primary.main' },
    },
  },
};

const keywordsAutocompleteSx = {
  '& .MuiFilledInput-root': {
    paddingBottom: '9px !important',
    paddingTop: '9px !important',
  },
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': { color: 'primary.main' },
    },
  },
};

const kycTableHeaderSx = {
  px: 1,
  py: 1,
  bgcolor: 'primary.main',
  color: 'common.white',
  borderRadius: 1,
  fontSize: '11px',
  fontWeight: 700,
  letterSpacing: 0.4,
  textTransform: 'uppercase',
};

function EditDrawerSection({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <Box>
      <Typography {...drawerSectionLabelSx}>{title}</Typography>
      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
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
        sx={createLocationInputSx}
      />
      {displayCount ? (
        <Typography variant='caption' sx={{ display: 'block', textAlign: 'right', mt: 0.5, mr: 1.25, fontWeight: 300, color: 'text.secondary' }}>
          {`${stringValue.length}/${maxLength}`}
        </Typography>
      ) : null}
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
      sx={createLocationAutocompleteSx}
      renderInput={params => <TextField {...params} fullWidth label={label} sx={createLocationInputSx} />}
    />
  );
}

function StatusBadge({ label, color = '#C2410C' }: { label: string; color?: string }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 20,
        px: 0.75,
        borderRadius: 1,
        border: '1px solid',
        borderColor: color,
        color,
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: 0.3,
      }}
    >
      {label}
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
      title='Entities'
      subTitle={`Edit · ${form.canonicalName || row.canonicalName}`}
      drawerWidth={1000}
      contentPadding={0}
      actionButton={
        <Stack direction='row' alignItems='center' spacing={1}>
          <Button onClick={onClose} variant='text' sx={{ color: 'inherit' }}>
            Close
          </Button>
          <Button onClick={onSave} disabled={isSaveDisabled} color='primary' variant='contained'>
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
              <Autocomplete
                multiple
                freeSolo
                fullWidth
                options={['AE', 'GB', 'KY', 'US', 'IT', 'FR', 'ES', 'PL', 'RS', 'NL', 'JE', 'LU', 'JO', 'SA', 'GR']}
                value={form.jurisdictions}
                onChange={(_event, newValue) => {
                  const normalized = newValue.map(item => (typeof item === 'string' ? item.trim().toUpperCase() : String(item).trim().toUpperCase())).filter(Boolean);
                  onFormChange(prev => ({ ...prev, jurisdictions: Array.from(new Set(normalized)) }));
                }}
                filterSelectedOptions
                disableCloseOnSelect
                sx={keywordsAutocompleteSx}
                ChipProps={{ size: 'small' }}
                renderInput={params => <TextField {...params} label='Jurisdictions' placeholder='e.g. AE, KY...' sx={createLocationInputSx} />}
              />
            </EditDrawerSection>

            <EditDrawerSection title='Ownership — parents' subtitle='Parent entities and ownership percentages'>
              <Stack spacing={2}>
                {form.parents.map(parent => {
                  const selectedEntity = entityOptions.find(option => option.id === parent.entityId);

                  return (
                    <Box
                      key={parent.id}
                      sx={{
                        p: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1.5,
                      }}
                    >
                      <Stack spacing={1.5}>
                        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Autocomplete
                              fullWidth
                              options={entityOptions}
                              getOptionLabel={option => option.label}
                              value={selectedEntity ?? null}
                              onChange={(_event, option) => {
                                onFormChange(prev => ({
                                  ...prev,
                                  parents: prev.parents.map(item =>
                                    item.id === parent.id ? { ...item, entityId: option?.id ?? '' } : item
                                  ),
                                }));
                              }}
                              sx={createLocationAutocompleteSx}
                              renderInput={params => <TextField {...params} label='Parent entity' sx={createLocationInputSx} />}
                            />
                          </Box>
                          <Box sx={{ width: { xs: '100%', md: 120 } }}>
                            <FormTextField
                              fullWidth
                              label='Ownership %'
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
                          </Box>
                          <Stack direction='row' alignItems='center' spacing={0.5} sx={{ flexShrink: 0 }}>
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
                            <Typography variant='caption' color='text.secondary'>
                              Primary
                            </Typography>
                          </Stack>
                          <IconButton
                            size='small'
                            aria-label='Remove parent'
                            onClick={() => onFormChange(prev => ({ ...prev, parents: prev.parents.filter(item => item.id !== parent.id) }))}
                          >
                            <FontAwesomeIcon icon={faTimes} style={{ fontSize: 14 }} />
                          </IconButton>
                        </Stack>
                        <FormTextField
                          fullWidth
                          label='Notes'
                          value={parent.notes}
                          onChange={event => {
                            onFormChange(prev => ({
                              ...prev,
                              parents: prev.parents.map(item => (item.id === parent.id ? { ...item, notes: event.target.value } : item)),
                            }));
                          }}
                        />
                      </Stack>
                    </Box>
                  );
                })}

                <Stack direction='row' alignItems='center' justifyContent='space-between'>
                  <Button
                    variant='outlined'
                    size='small'
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={() => onFormChange(prev => ({ ...prev, parents: [...prev.parents, createEmptyParentRow()] }))}
                  >
                    Add parent
                  </Button>
                  <Typography variant='caption' color='text.secondary' fontWeight={700}>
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
                      label={<Typography variant='body2'>{vertical.replace(/\b\w/g, char => char.toUpperCase()).replace(/ /g, ' ')}</Typography>}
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
                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                  onClick={() => onFormChange(prev => ({ ...prev, kycDocuments: [...prev.kycDocuments, createEmptyKycDocRow()] }))}
                >
                  Add document
                </Button>
              </Stack>
            </EditDrawerSection>

            <EditDrawerSection title='Blockers' subtitle='Open compliance and structural blockers'>
              <Stack spacing={2}>
                {form.blockers.map(blocker => (
                  <Box
                    key={blocker.id}
                    sx={{
                      p: 1.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1.5,
                    }}
                  >
                    <Stack direction='row' spacing={1.5} alignItems='flex-start'>
                      <Checkbox
                        size='small'
                        checked={blocker.resolved}
                        onChange={(_event, resolved) => {
                          onFormChange(prev => ({
                            ...prev,
                            blockers: prev.blockers.map(item => (item.id === blocker.id ? { ...item, resolved } : item)),
                          }));
                        }}
                        sx={{ mt: 0.25 }}
                      />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Stack direction='row' spacing={0.75} alignItems='center' flexWrap='wrap' useFlexGap sx={{ mb: 0.5 }}>
                          <Typography variant='body2' fontWeight={700} color='primary.main'>
                            {blocker.title || 'Untitled blocker'}
                          </Typography>
                          <StatusBadge label={blocker.priority} />
                          <StatusBadge label={blocker.status} />
                        </Stack>
                        <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                          {blocker.description}
                        </Typography>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                          <FormTextField
                            fullWidth
                            label='Title'
                            value={blocker.title}
                            onChange={event => {
                              onFormChange(prev => ({
                                ...prev,
                                blockers: prev.blockers.map(item => (item.id === blocker.id ? { ...item, title: event.target.value } : item)),
                              }));
                            }}
                          />
                          <FormTextField
                            fullWidth
                            multiline
                            minRows={2}
                            label='Description'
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
                        </Stack>
                      </Box>
                      <IconButton
                        size='small'
                        aria-label='Remove blocker'
                        onClick={() => onFormChange(prev => ({ ...prev, blockers: prev.blockers.filter(item => item.id !== blocker.id) }))}
                      >
                        <FontAwesomeIcon icon={faTimes} style={{ fontSize: 14 }} />
                      </IconButton>
                    </Stack>
                  </Box>
                ))}

                <Button
                  variant='outlined'
                  size='small'
                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                  onClick={() => onFormChange(prev => ({ ...prev, blockers: [...prev.blockers, createEmptyBlockerRow()] }))}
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
