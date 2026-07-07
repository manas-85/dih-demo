'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Drawer,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useTheme,
  type TextFieldProps,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faSparkles, faTimes, faUpload } from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import {
  drawerNestedPanelSx,
  executiveDrawerAutocompleteListboxProps,
  executiveDrawerInlineAutocompleteSx,
  executiveDrawerInlineFieldLabelSx,
  executiveDrawerInlineTextFieldSx,
  executiveFilterOutlinedFieldSx,
  executiveFilterSelectMenuProps,
  executiveFilterSelectSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import {
  AI_DIMENSION_LEADS,
  COVERAGE_DIMENSIONS,
  DEAL_TYPE_OPTIONS,
  EMPTY_PROVISION_FORM,
  MNPI_OPTIONS,
  PROVISION_PIPELINE_DEALS,
  PROVISION_STEPS,
  PROVISION_TEAM_OPTIONS,
  REVIEW_CHECKLIST_ITEMS,
  VERTICAL_OPTIONS,
  WALL_TEMPLATE_OPTIONS,
  getCimFileNameForDeal,
  getPipelineDealLabel,
  type ProvisionDealFormState,
  type ProvisionPipelineDeal,
} from './provision-deal-data';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.45,
} as const;

const aiButtonSx = {
  borderRadius: '8px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 600,
  minHeight: 36,
  px: 1.5,
  py: 0.75,
  textTransform: 'none',
} as const;

const footerButtonSx = {
  borderRadius: '8px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 600,
  minHeight: 36,
  minWidth: 88,
  px: 2,
  textTransform: 'none',
} as const;

const fieldRowSx = {
  ...drawerNestedPanelSx,
  alignItems: 'center',
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  gap: { xs: 0.75, sm: 2 },
  justifyContent: 'space-between',
  py: 1,
} as const;

function StepIcon({ index, activeStep, maxCompleted }: { index: number; activeStep: number; maxCompleted: number }) {
  const theme = useTheme();
  const isComplete = index < maxCompleted;
  const isActive = index === activeStep;

  if (isComplete) {
    return (
      <Box
        sx={{
          alignItems: 'center',
          bgcolor: 'success.main',
          borderRadius: '50%',
          color: 'common.white',
          display: 'flex',
          flexShrink: 0,
          height: 28,
          justifyContent: 'center',
          width: 28,
        }}
      >
        <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        alignItems: 'center',
        bgcolor: isActive ? 'warning.main' : alpha(theme.palette.text.secondary, 0.12),
        borderRadius: '50%',
        color: isActive ? 'common.white' : 'text.secondary',
        display: 'flex',
        flexShrink: 0,
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
        fontWeight: 700,
        height: 28,
        justifyContent: 'center',
        width: 28,
      }}
    >
      {index + 1}
    </Box>
  );
}

function InlineField({ label, ...props }: { label: string } & Omit<TextFieldProps, 'label'>) {
  return (
    <Box sx={{ width: '100%' }}>
      <Typography sx={executiveDrawerInlineFieldLabelSx}>{label}</Typography>
      <TextField {...props} placeholder={props.placeholder ?? label} sx={executiveDrawerInlineTextFieldSx} />
    </Box>
  );
}

function InlineSelect({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select...',
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Box sx={{ width: '100%' }}>
      <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 600, mb: 0.5 }}>{label}</Typography>
      <FormControl fullWidth size='small' variant='outlined' sx={executiveFilterOutlinedFieldSx}>
        <Select
          displayEmpty
          value={value}
          onChange={e => onChange(e.target.value)}
          sx={executiveFilterSelectSx}
          MenuProps={executiveFilterSelectMenuProps}
        >
          <MenuItem value='' disabled>
            {placeholder}
          </MenuItem>
          {options.map(option => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

function PersonAutocomplete({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const selected = PROVISION_TEAM_OPTIONS.find(p => p.name === value) ?? null;

  return (
    <Box sx={{ width: '100%' }}>
      <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 600, mb: 0.5 }}>{label}</Typography>
      <Autocomplete
        options={PROVISION_TEAM_OPTIONS}
        groupBy={option => option.group}
        getOptionLabel={option => option.name}
        value={selected}
        onChange={(_e, option) => onChange(option?.name ?? '')}
        isOptionEqualToValue={(a, b) => a.name === b.name}
        ListboxProps={executiveDrawerAutocompleteListboxProps}
        sx={executiveDrawerInlineAutocompleteSx}
        renderInput={params => (
          <TextField {...params} placeholder={placeholder} size='small' sx={executiveDrawerInlineTextFieldSx} />
        )}
        renderOption={(props, option) => (
          <li {...props} key={option.name}>
            <Stack spacing={0}>
              <Typography sx={{ ...captionSx, fontWeight: 600 }}>{option.name}</Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta }}>
                {option.role}
              </Typography>
            </Stack>
          </li>
        )}
      />
    </Box>
  );
}

interface ProvisionDealDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ProvisionDealDrawer({ open, onClose }: ProvisionDealDrawerProps) {
  const theme = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [completedThrough, setCompletedThrough] = useState(-1);
  const [kickedOff, setKickedOff] = useState(false);
  const [form, setForm] = useState<ProvisionDealFormState>(EMPTY_PROVISION_FORM);

  const selectedDeal = useMemo(
    () => PROVISION_PIPELINE_DEALS.find(d => d.id === form.dealId) ?? null,
    [form.dealId]
  );

  const resetDrawer = useCallback(() => {
    setActiveStep(0);
    setCompletedThrough(-1);
    setKickedOff(false);
    setForm(EMPTY_PROVISION_FORM);
  }, []);

  const handleClose = useCallback(() => {
    onClose();
    resetDrawer();
  }, [onClose, resetDrawer]);

  const updateForm = useCallback((patch: Partial<ProvisionDealFormState>) => {
    setForm(prev => ({ ...prev, ...patch }));
  }, []);

  const handleDealChange = useCallback((deal: ProvisionPipelineDeal | null) => {
    if (!deal) {
      updateForm({ dealId: '', cimFileName: null, recordDrafted: false });
      return;
    }
    updateForm({
      dealId: deal.id,
      cimFileName: null,
      recordDrafted: false,
      target: deal.target ?? '',
      vertical: deal.vertical ?? (deal.sector === 'proprietary' ? '' : deal.sector),
      region: deal.region,
    });
  }, [updateForm]);

  const handleUploadCim = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileSelected = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        updateForm({ cimFileName: file.name, recordDrafted: false });
      }
      event.target.value = '';
    },
    [updateForm]
  );

  const handleDraftRecord = useCallback(() => {
    if (selectedDeal) {
      updateForm({
        recordDrafted: true,
        target: selectedDeal.target ?? `${selectedDeal.label} HoldCo`,
        vertical: selectedDeal.vertical ?? 'Towers',
        region: selectedDeal.region || 'United Kingdom',
        dealType: 'Acquisition',
        counterparty: 'Seller / anchor tenant',
        recordPopulatedByAi: true,
      });
    } else {
      updateForm({ recordDrafted: true });
    }
  }, [selectedDeal, updateForm]);

  const handlePopulateRecordAi = useCallback(() => {
    updateForm({
      recordPopulatedByAi: true,
      target: form.target || selectedDeal?.target || 'Cobalt HoldCo',
      vertical: form.vertical || 'Towers',
      region: form.region || 'United Kingdom',
      dealType: form.dealType || 'Acquisition',
      counterparty: form.counterparty || 'Seller / anchor tenant',
    });
  }, [form.counterparty, form.dealType, form.region, form.target, form.vertical, selectedDeal]);

  const handlePopulateClassifyAi = useCallback(() => {
    updateForm({
      mnpiClassification: 'Confidential — MNPI',
      wallTemplate: 'Towers · acquisition (pre-approved)',
      dataResidencyZone: 'UK',
    });
  }, [updateForm]);

  const handleInitiateKyc = useCallback(() => {
    updateForm({ kycStatus: 'initiated' });
  }, [updateForm]);

  const handleRequestGc = useCallback(() => {
    updateForm({ gcSignoffStatus: 'requested' });
    window.setTimeout(() => updateForm({ gcSignoffStatus: 'signed' }), 1200);
  }, [updateForm]);

  const handleSuggestTeamAi = useCallback(() => {
    updateForm({
      teamSuggestedByAi: true,
      dealLead: 'Yusuf Rahman',
      kycOwner: 'Compliance desk',
      dimensionLeads: { ...AI_DIMENSION_LEADS },
    });
  }, [updateForm]);

  const handleDraftScopeAi = useCallback(() => {
    updateForm({
      scopeDraftedByAi: true,
      dealThesis:
        'Acquire contracted, inflation-linked cash flows; verify the rent roll and ground-lease assignability.',
      sitePopulation: '1,240 sites',
      materialityThreshold: '$250k / 2% of EV',
      coverageDimensions: [...COVERAGE_DIMENSIONS],
    });
  }, [updateForm]);

  const canProceed = useMemo(() => {
    if (kickedOff) return false;
    switch (activeStep) {
      case 0:
        return Boolean(form.dealId && form.cimFileName && form.recordDrafted);
      case 1:
        return Boolean(form.target && form.vertical && form.region && form.dealType);
      case 2:
        return form.gcSignoffStatus === 'signed';
      case 3:
        return Boolean(form.dealLead && form.kycOwner);
      case 4:
        return Boolean(form.dealThesis && form.sitePopulation && form.coverageDimensions.length > 0);
      case 5:
        return true;
      default:
        return false;
    }
  }, [activeStep, form, kickedOff]);

  const footerHint = useMemo(() => {
    if (kickedOff) return '';
    switch (activeStep) {
      case 0:
        return 'Select a deal, upload the CIM, and draft the record.';
      case 1:
        return 'Confirm the deal record fields before continuing.';
      case 2:
        return 'GC sign-off required before continuing.';
      case 3:
        return 'Assign the deal lead and the KYC owner.';
      case 4:
        return 'Confirm scope population, thesis, and coverage dimensions.';
      case 5:
        return 'This starts the confirmatory engine.';
      default:
        return '';
    }
  }, [activeStep, kickedOff]);

  const handleNext = useCallback(() => {
    if (!canProceed) return;
    setCompletedThrough(prev => Math.max(prev, activeStep));
    if (activeStep === 5) {
      setKickedOff(true);
      setCompletedThrough(5);
      return;
    }
    setActiveStep(prev => prev + 1);
  }, [activeStep, canProceed]);

  const handleBack = useCallback(() => {
    if (kickedOff) {
      setKickedOff(false);
      setActiveStep(5);
      return;
    }
    setActiveStep(prev => Math.max(0, prev - 1));
  }, [kickedOff]);

  const cimDisplayName = form.cimFileName ?? (form.dealId ? getCimFileNameForDeal(form.dealId) : null);

  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: { xs: '100vw', md: 'min(1120px, calc(100vw - 48px))' },
          maxWidth: '100vw',
        },
      }}
    >
      <Stack sx={{ height: '100dvh', minHeight: 0 }}>
        {/* Header */}
        <Stack
          direction='row'
          alignItems='flex-start'
          justifyContent='space-between'
          sx={{
            bgcolor: theme.palette.mode === 'dark' ? 'grey.900' : '#1a2332',
            color: 'common.white',
            flexShrink: 0,
            px: { xs: 2, md: 3 },
            py: 2,
          }}
        >
          <Box sx={{ minWidth: 0, pr: 2 }}>
            <Typography
              sx={{
                color: 'common.white',
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
                fontWeight: 700,
                lineHeight: 1.25,
              }}
            >
              Provision new deal
            </Typography>
            <Typography
              sx={{
                ...captionSx,
                color: alpha(theme.palette.common.white, 0.72),
                mt: 0.5,
                maxWidth: 640,
              }}
            >
              Six-step on-ramp · each step is filled by you or the AI · nothing analytical runs until the wall is
              GC-signed
            </Typography>
          </Box>
          <IconButton onClick={handleClose} sx={{ color: 'common.white', flexShrink: 0, mt: -0.5 }}>
            <FontAwesomeIcon icon={faTimes} />
          </IconButton>
        </Stack>

        <Stack direction='row' sx={{ flex: 1, minHeight: 0 }}>
          {/* Sidebar */}
          <Box
            sx={{
              bgcolor: theme.palette.mode === 'dark' ? 'background.default' : '#f5f3ef',
              borderRight: '1px solid',
              borderColor: 'divider',
              display: { xs: 'none', md: 'block' },
              flexShrink: 0,
              py: 2,
              width: 240,
            }}
          >
            <Stack spacing={0.5} sx={{ px: 1.5 }}>
              {PROVISION_STEPS.map((step, index) => {
                const isActive = !kickedOff && activeStep === index;
                return (
                  <Stack
                    key={step.title}
                    direction='row'
                    spacing={1.25}
                    sx={{
                      alignItems: 'flex-start',
                      bgcolor: isActive ? 'background.paper' : 'transparent',
                      borderRadius: '10px',
                      px: 1.25,
                      py: 1,
                    }}
                  >
                    <StepIcon index={index} activeStep={activeStep} maxCompleted={kickedOff ? 6 : completedThrough + 1} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ ...captionSx, fontWeight: isActive ? 700 : 600, color: 'text.primary' }}>
                        {step.title}
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta }}>
                        {step.subtitle}
                      </Typography>
                    </Box>
                  </Stack>
                );
              })}
            </Stack>
          </Box>

          {/* Main */}
          <Stack sx={{ flex: 1, minHeight: 0, minWidth: 0 }}>
            <Scrollbar sx={{ flex: 1 }}>
              <Box sx={{ px: { xs: 2, md: 3 }, py: 2.5 }}>
                {kickedOff ? (
                  <Stack alignItems='center' justifyContent='center' spacing={2} sx={{ minHeight: 360, textAlign: 'center' }}>
                    <Box
                      sx={{
                        alignItems: 'center',
                        bgcolor: alpha(theme.palette.success.main, 0.12),
                        borderRadius: '50%',
                        color: 'success.main',
                        display: 'flex',
                        height: 72,
                        justifyContent: 'center',
                        width: 72,
                      }}
                    >
                      <FontAwesomeIcon icon={faCheck} style={{ fontSize: 28 }} />
                    </Box>
                    <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: '1.25rem', fontWeight: 700 }}>
                      Diligence has begun
                    </Typography>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', maxWidth: 480 }}>
                      Workspace bound & walled · KYC running · scope signed · data room ingesting · first extracted
                      facts awaiting your review.
                    </Typography>
                  </Stack>
                ) : activeStep === 0 ? (
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: '1rem', fontWeight: 700 }}>
                        Intake (thin)
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.75, maxWidth: 640 }}>
                        Bring the deal in minimally — pick it from the pipeline and read the CIM/teaser under a
                        provisional two-party wall. Nothing is written beyond the drafted record.
                      </Typography>
                    </Box>
                    <Box>
                      <Typography sx={{ ...captionSx, fontWeight: 600, mb: 0.75 }}>Deal</Typography>
                      <Autocomplete
                        options={PROVISION_PIPELINE_DEALS}
                        getOptionLabel={getPipelineDealLabel}
                        value={selectedDeal}
                        onChange={(_e, deal) => handleDealChange(deal)}
                        isOptionEqualToValue={(a, b) => a.id === b.id}
                        ListboxProps={executiveDrawerAutocompleteListboxProps}
                        sx={executiveDrawerInlineAutocompleteSx}
                        renderInput={params => (
                          <TextField
                            {...params}
                            placeholder='Select a deal from the pipeline...'
                            size='small'
                            sx={executiveDrawerInlineTextFieldSx}
                          />
                        )}
                      />
                    </Box>
                    <Box sx={fieldRowSx}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ ...captionSx, fontWeight: 600 }}>CIM / teaser</Typography>
                        {cimDisplayName ? (
                          <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600, mt: 0.25 }}>
                            {cimDisplayName}
                          </Typography>
                        ) : null}
                      </Box>
                      <Stack alignItems='center' direction='row' spacing={1}>
                        {cimDisplayName ? (
                          <SeverityPill
                            sx={{
                              bgcolor: 'action.hover',
                              border: '1px solid',
                              borderColor: 'divider',
                              color: 'text.secondary',
                              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                              fontWeight: 600,
                            }}
                          >
                            read · you only
                          </SeverityPill>
                        ) : null}
                        <Button
                          variant='outlined'
                          startIcon={<FontAwesomeIcon icon={faUpload} />}
                          onClick={handleUploadCim}
                          sx={aiButtonSx}
                        >
                          Upload CIM / teaser
                        </Button>
                        <input ref={fileInputRef} type='file' hidden accept='.pdf,.doc,.docx' onChange={handleFileSelected} />
                      </Stack>
                    </Box>
                    {cimDisplayName ? (
                      <Box sx={{ ...drawerNestedPanelSx, borderColor: 'warning.main', borderWidth: 1 }}>
                        <Typography sx={{ ...captionSx, fontWeight: 700, mb: 0.5 }}>Draft the record</Typography>
                        <Typography sx={{ ...captionSx, color: 'text.secondary', mb: 1.5 }}>
                          Let the AI read the CIM and draft the deal record for you to confirm.
                        </Typography>
                        {!form.recordDrafted ? (
                          <Button
                            variant='contained'
                            startIcon={<FontAwesomeIcon icon={faSparkles} />}
                            onClick={handleDraftRecord}
                            sx={{ ...aiButtonSx, bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                          >
                            AI: read CIM & draft record
                          </Button>
                        ) : (
                          <Box sx={{ bgcolor: alpha(theme.palette.success.main, 0.08), borderRadius: '8px', p: 1.5 }}>
                            <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={1}>
                              <Box>
                                <Typography sx={{ ...captionSx, fontWeight: 700 }}>Record drafted</Typography>
                                <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.25 }}>
                                  The AI classified the CIM and drafted the deal record — no findings, no fact-base
                                  writes yet. Confirm it next.
                                </Typography>
                              </Box>
                              <SeverityPill sx={{ bgcolor: alpha(theme.palette.success.main, 0.12), color: 'success.dark', fontWeight: 700 }}>
                                ✓ Drafted
                              </SeverityPill>
                            </Stack>
                          </Box>
                        )}
                      </Box>
                    ) : null}
                  </Stack>
                ) : activeStep === 1 ? (
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: '1rem', fontWeight: 700 }}>
                        Deal record — reconcile, don&apos;t re-key
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.75, maxWidth: 680 }}>
                        Type each field, or let the AI draft from the CIM. Identity is tracker-locked; financials enter
                        the fact base unverified — never blessed here.
                      </Typography>
                    </Box>
                    <Button
                      variant='contained'
                      startIcon={<FontAwesomeIcon icon={faSparkles} />}
                      onClick={handlePopulateRecordAi}
                      sx={{ ...aiButtonSx, alignSelf: 'flex-start', bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                      Populate with AI (from CIM)
                    </Button>
                    <Stack spacing={1.25}>
                      {[
                        { label: 'Target', key: 'target' as const, type: 'text' },
                        { label: 'Region', key: 'region' as const, type: 'text' },
                        { label: 'Counterparty', key: 'counterparty' as const, type: 'text', placeholder: 'Seller / anchor tenant' },
                      ].map(field => (
                        <Box key={field.key} sx={fieldRowSx}>
                          <Typography sx={{ ...captionSx, fontWeight: 600, minWidth: { sm: 120 } }}>{field.label}</Typography>
                          <TextField
                            fullWidth
                            size='small'
                            value={form[field.key]}
                            placeholder={field.placeholder}
                            onChange={e => updateForm({ [field.key]: e.target.value })}
                            sx={executiveDrawerInlineTextFieldSx}
                          />
                        </Box>
                      ))}
                      <Box sx={fieldRowSx}>
                        <Typography sx={{ ...captionSx, fontWeight: 600, minWidth: { sm: 120 } }}>Vertical</Typography>
                        <Box sx={{ width: '100%' }}>
                          <FormControl fullWidth size='small' variant='outlined' sx={executiveFilterOutlinedFieldSx}>
                            <Select
                              displayEmpty
                              value={form.vertical}
                              onChange={e => updateForm({ vertical: e.target.value })}
                              sx={executiveFilterSelectSx}
                              MenuProps={executiveFilterSelectMenuProps}
                            >
                              <MenuItem value='' disabled>
                                Select...
                              </MenuItem>
                              {VERTICAL_OPTIONS.map(option => (
                                <MenuItem key={option} value={option}>
                                  {option}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Box>
                      </Box>
                      <Box sx={fieldRowSx}>
                        <Typography sx={{ ...captionSx, fontWeight: 600, minWidth: { sm: 120 } }}>Deal type</Typography>
                        <Box sx={{ width: '100%' }}>
                          <FormControl fullWidth size='small' variant='outlined' sx={executiveFilterOutlinedFieldSx}>
                            <Select
                              displayEmpty
                              value={form.dealType}
                              onChange={e => updateForm({ dealType: e.target.value })}
                              sx={executiveFilterSelectSx}
                              MenuProps={executiveFilterSelectMenuProps}
                            >
                              <MenuItem value='' disabled>
                                Select...
                              </MenuItem>
                              {DEAL_TYPE_OPTIONS.map(option => (
                                <MenuItem key={option} value={option}>
                                  {option}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Box>
                      </Box>
                    </Stack>
                  </Stack>
                ) : activeStep === 2 ? (
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: '1rem', fontWeight: 700 }}>
                        Classify & wall — the compliance checkpoint
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.75, maxWidth: 680 }}>
                        Formalise the MNPI wall, residency zone, and KYC screening. GC must sign before diligence
                        analytics run.
                      </Typography>
                    </Box>
                    <Button
                      variant='contained'
                      startIcon={<FontAwesomeIcon icon={faSparkles} />}
                      onClick={handlePopulateClassifyAi}
                      sx={{ ...aiButtonSx, alignSelf: 'flex-start', bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                      Populate with AI
                    </Button>
                    <Stack spacing={1.5}>
                      <InlineSelect label='MNPI classification' value={form.mnpiClassification} options={MNPI_OPTIONS} onChange={v => updateForm({ mnpiClassification: v })} />
                      <InlineSelect label='Wall template' value={form.wallTemplate} options={WALL_TEMPLATE_OPTIONS} onChange={v => updateForm({ wallTemplate: v })} />
                      <Box sx={fieldRowSx}>
                        <Typography sx={{ ...captionSx, fontWeight: 600 }}>Data-residency zone</Typography>
                        {form.dataResidencyZone ? (
                          <Stack alignItems='center' direction='row' spacing={1}>
                            <Typography sx={{ ...captionSx, fontWeight: 600 }}>{form.dataResidencyZone}</Typography>
                            <SeverityPill sx={{ bgcolor: 'action.hover', color: 'text.secondary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta }}>
                              pre-derived
                            </SeverityPill>
                          </Stack>
                        ) : (
                          <Button variant='outlined' onClick={() => updateForm({ dataResidencyZone: 'UK' })} sx={aiButtonSx}>
                            Derive from jurisdiction
                          </Button>
                        )}
                      </Box>
                      <Box sx={fieldRowSx}>
                        <Typography sx={{ ...captionSx, fontWeight: 600 }}>Integrity / KYC</Typography>
                        {form.kycStatus === 'initiated' ? (
                          <SeverityPill sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.dark', fontWeight: 600 }}>
                            screening initiated · firewalled
                          </SeverityPill>
                        ) : (
                          <Button variant='outlined' onClick={handleInitiateKyc} sx={aiButtonSx}>
                            Initiate KYC screening
                          </Button>
                        )}
                      </Box>
                    </Stack>
                    <Box
                      sx={{
                        ...drawerNestedPanelSx,
                        bgcolor: alpha(theme.palette.warning.main, 0.06),
                        borderColor: alpha(theme.palette.warning.main, 0.35),
                      }}
                    >
                      <Typography sx={{ ...captionSx, fontWeight: 700, mb: 0.5 }}>
                        GC sign-off — required (blocking)
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mb: 1.5 }}>
                        GC must confirm the wall template, residency zone, and KYC initiation before the run
                        continues.
                      </Typography>
                      {form.gcSignoffStatus === 'signed' ? (
                        <Box sx={{ bgcolor: alpha(theme.palette.success.main, 0.08), borderRadius: '8px', p: 1.25 }}>
                          <Typography sx={{ ...captionSx, fontWeight: 700 }}>GC sign-off — signed</Typography>
                          <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.25 }}>
                            Wall formalised and enforced; exposure log imported as seed membership.
                          </Typography>
                          <SeverityPill sx={{ bgcolor: alpha(theme.palette.success.main, 0.12), color: 'success.dark', fontWeight: 700, mt: 1 }}>
                            ✓ Signed
                          </SeverityPill>
                        </Box>
                      ) : (
                        <Stack alignItems='center' direction='row' spacing={1}>
                          <SeverityPill sx={{ bgcolor: alpha(theme.palette.warning.main, 0.12), color: 'warning.dark', fontWeight: 700 }}>
                            {form.gcSignoffStatus === 'requested' ? 'Pending GC' : 'Awaiting GC'}
                          </SeverityPill>
                          <Button
                            variant='contained'
                            disabled={form.gcSignoffStatus === 'requested'}
                            onClick={handleRequestGc}
                            sx={{ ...aiButtonSx, bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                          >
                            Request GC sign-off
                          </Button>
                        </Stack>
                      )}
                    </Box>
                  </Stack>
                ) : activeStep === 3 ? (
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: '1rem', fontWeight: 700 }}>
                        Team & access
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.75, maxWidth: 680 }}>
                        Assign the deal lead, KYC owner, and dimension leads. Many-to-one is allowed — one person can
                        cover multiple dimensions.
                      </Typography>
                    </Box>
                    <Button
                      variant='contained'
                      startIcon={<FontAwesomeIcon icon={faSparkles} />}
                      onClick={handleSuggestTeamAi}
                      sx={{ ...aiButtonSx, alignSelf: 'flex-start', bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                      Suggest team (AI)
                    </Button>
                    <PersonAutocomplete
                      label='Deal lead'
                      value={form.dealLead}
                      onChange={v => updateForm({ dealLead: v })}
                      placeholder='Search the deal team...'
                    />
                    <PersonAutocomplete
                      label='Integrity / KYC owner'
                      value={form.kycOwner}
                      onChange={v => updateForm({ kycOwner: v })}
                      placeholder='Search compliance — or type an outside owner'
                    />
                    <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 600, mt: 1 }}>
                      Dimension leads · {Object.keys(form.dimensionLeads).length} named ·{' '}
                      {Object.values(form.dimensionLeads).filter(v => ['Kroll', 'Control Risks'].includes(v)).length}{' '}
                      advisor-led · many-to-one
                    </Typography>
                    {form.teamSuggestedByAi ? (
                      <Stack spacing={1}>
                        {COVERAGE_DIMENSIONS.map(dim => (
                          <Box key={dim} sx={fieldRowSx}>
                            <Typography sx={{ ...captionSx, fontWeight: 600, minWidth: { sm: 160 } }}>{dim}</Typography>
                            <Stack alignItems='center' direction='row' spacing={1} sx={{ width: '100%' }}>
                              <Typography sx={{ ...captionSx, fontWeight: 600 }}>{form.dimensionLeads[dim] ?? '—'}</Typography>
                              {dim === 'Integrity / KYC' && form.kycOwner ? (
                                <SeverityPill sx={{ bgcolor: 'action.hover', color: 'text.secondary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta }}>
                                  from KYC owner · locked
                                </SeverityPill>
                              ) : null}
                            </Stack>
                          </Box>
                        ))}
                      </Stack>
                    ) : (
                      <Stack spacing={1.5}>
                        {COVERAGE_DIMENSIONS.map(dim => (
                          <PersonAutocomplete
                            key={dim}
                            label={dim}
                            value={form.dimensionLeads[dim] ?? ''}
                            onChange={v =>
                              updateForm({
                                dimensionLeads: { ...form.dimensionLeads, [dim]: v },
                              })
                            }
                            placeholder='Search people...'
                          />
                        ))}
                      </Stack>
                    )}
                  </Stack>
                ) : activeStep === 4 ? (
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: '1rem', fontWeight: 700 }}>
                        Scope
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.75, maxWidth: 680 }}>
                        Define the in-scope population, deal thesis, and the nine diligence dimensions that gate the
                        first agent wave.
                      </Typography>
                    </Box>
                    <Button
                      variant='contained'
                      startIcon={<FontAwesomeIcon icon={faSparkles} />}
                      onClick={handleDraftScopeAi}
                      sx={{ ...aiButtonSx, alignSelf: 'flex-start', bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                      Draft scope (AI)
                    </Button>
                    <InlineField
                      fullWidth
                      multiline
                      minRows={3}
                      label='Deal thesis'
                      value={form.dealThesis}
                      onChange={e => updateForm({ dealThesis: e.target.value })}
                    />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <InlineField
                        fullWidth
                        label='In-scope site population'
                        value={form.sitePopulation}
                        onChange={e => updateForm({ sitePopulation: e.target.value })}
                      />
                      <InlineField
                        fullWidth
                        label='Materiality threshold'
                        value={form.materialityThreshold}
                        onChange={e => updateForm({ materialityThreshold: e.target.value })}
                      />
                    </Stack>
                    <Box>
                      <Typography sx={{ ...captionSx, fontWeight: 700, mb: 1 }}>Coverage — 9 dimensions</Typography>
                      <Box
                        sx={{
                          display: 'grid',
                          gap: 1,
                          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
                        }}
                      >
                        {COVERAGE_DIMENSIONS.map(dim => {
                          const checked = form.coverageDimensions.includes(dim);
                          return (
                            <Box
                              key={dim}
                              onClick={() =>
                                updateForm({
                                  coverageDimensions: checked
                                    ? form.coverageDimensions.filter(d => d !== dim)
                                    : [...form.coverageDimensions, dim],
                                })
                              }
                              sx={{
                                ...drawerNestedPanelSx,
                                alignItems: 'center',
                                cursor: 'pointer',
                                display: 'flex',
                                gap: 1,
                                py: 1,
                                ...(checked && {
                                  borderColor: 'primary.main',
                                  bgcolor: alpha(theme.palette.primary.main, 0.04),
                                }),
                              }}
                            >
                              <Checkbox checked={checked} size='small' sx={{ p: 0.25 }} />
                              <Typography sx={{ ...captionSx, fontWeight: 600 }}>{dim}</Typography>
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  </Stack>
                ) : (
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: '1rem', fontWeight: 700 }}>
                        Review & run — the minuted kickoff gate
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.75, maxWidth: 680 }}>
                        Kickoff is recorded as a multi-party gate event: who attested entry, who signed the wall, who
                        approved scope. Only the blocking set below gates the run.
                      </Typography>
                    </Box>
                    <Stack spacing={0} sx={{ ...drawerNestedPanelSx, p: 0, overflow: 'hidden' }}>
                      {REVIEW_CHECKLIST_ITEMS.map((item, index) => (
                        <Stack
                          key={item}
                          direction='row'
                          spacing={1.25}
                          sx={{
                            alignItems: 'center',
                            borderTop: index > 0 ? '1px solid' : 'none',
                            borderColor: 'divider',
                            px: 1.5,
                            py: 1.25,
                          }}
                        >
                          <Box sx={{ color: 'success.main', flexShrink: 0 }}>
                            <FontAwesomeIcon icon={faCheck} />
                          </Box>
                          <Typography sx={{ ...captionSx, fontWeight: 500 }}>{item}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                    <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
                      Kickoff runs the first agent wave — <strong>Ingest & Extract only</strong>. Flag & Assess waits per
                      dimension on its lead&apos;s ratification.
                    </Typography>
                  </Stack>
                )}
              </Box>
            </Scrollbar>

            {/* Footer */}
            <Stack
              direction='row'
              alignItems='center'
              justifyContent='space-between'
              sx={{
                borderTop: '1px solid',
                borderColor: 'divider',
                flexShrink: 0,
                gap: 2,
                px: { xs: 2, md: 3 },
                py: 1.5,
              }}
            >
              <Typography sx={{ ...captionSx, color: 'text.secondary', fontStyle: 'italic', minWidth: 0 }}>
                {footerHint}
              </Typography>
              <Stack direction='row' spacing={1}>
                {(activeStep > 0 || kickedOff) && (
                  <Button variant='outlined' onClick={handleBack} sx={footerButtonSx}>
                    Back
                  </Button>
                )}
                {kickedOff ? (
                  <Button
                    variant='contained'
                    onClick={handleClose}
                    sx={{ ...footerButtonSx, bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                  >
                    Close
                  </Button>
                ) : (
                  <Button
                    variant='contained'
                    disabled={!canProceed}
                    onClick={handleNext}
                    sx={{
                      ...footerButtonSx,
                      bgcolor: canProceed ? 'primary.main' : 'action.disabledBackground',
                      color: canProceed ? 'primary.contrastText' : 'text.disabled',
                      '&:hover': canProceed ? { bgcolor: 'primary.dark' } : {},
                    }}
                  >
                    {activeStep === 5 ? 'Kick off' : 'Next'}
                  </Button>
                )}
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </Drawer>
  );
}
