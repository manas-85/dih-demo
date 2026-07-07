'use client';

import { type ReactNode } from 'react';
import { Autocomplete, Box, Button, Collapse, Stack, TextField, Typography, type TextFieldProps } from '@mui/material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import {
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import {
  executiveDrawerActionButtonSx,
  executiveDrawerAutocompleteListboxProps,
  executiveDrawerAutocompleteSx,
  executiveDrawerTextFieldSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import type { DealFormState, LifecycleStatus } from './deal-data';
import { drawerPanelSx } from '../drawer-styles';

const drawerSectionLabelSx = {
  variant: 'subtitle2' as const,
  color: 'primary.main',
  fontWeight: 700,
  fontSize: '16px',
  display: 'block',
  mb: 0.5,
};

function DealDrawerSection({
  title,
  subtitle,
  tier,
  expanded,
  children,
}: {
  title: string;
  subtitle?: string;
  tier?: number;
  expanded: boolean;
  children: ReactNode;
}) {
  const tierColors = useChartColors(6);
  const tierColor = tier != null ? tierColors[tier - 1] : undefined;

  return (
    <Box>
      <Stack direction='row' alignItems='center' spacing={1} sx={{ mb: subtitle ? 0.5 : 1 }}>
        {tier != null && (
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              bgcolor: tierColor,
              color: 'common.white',
              fontSize: '12px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {tier}
          </Box>
        )}
        <Typography {...drawerSectionLabelSx} sx={{ mb: 0, textTransform: tier != null ? 'uppercase' : 'capitalize' }}>
          {title}
        </Typography>
      </Stack>
      {subtitle && (
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1, ml: tier != null ? 4 : 0 }}>
          {subtitle}
        </Typography>
      )}
      <Collapse in={expanded}>
        <Box sx={{ ...drawerPanelSx, ...(tierColor ? { borderLeft: `3px solid ${tierColor}` } : {}) }}>{children}</Box>
      </Collapse>
    </Box>
  );
}

function DealFormTextField(props: Omit<TextFieldProps, 'sx'>) {
  return <TextField {...props} sx={executiveDrawerTextFieldSx} />;
}

function DealDropdownField<T extends string>({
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

function FieldRow({ children }: { children: ReactNode }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      {children}
    </Stack>
  );
}

function FieldCell({ children }: { children: ReactNode }) {
  return <Box sx={{ width: { xs: '100%', sm: '33.333%' } }}>{children}</Box>;
}

const LIFECYCLE_OPTIONS: { label: string; value: LifecycleStatus }[] = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Killed', value: 'KILLED' },
];

const STAGE_OPTIONS = ['Sourcing', 'Due Diligence', 'Execution', 'Closing'].map(value => ({ label: value, value }));
const DIH_PHASE_OPTIONS = ['Deal Origination & Appraisal', 'Execution', 'Post-Close'].map(value => ({ label: value, value }));
const DEAL_TYPE_OPTIONS = ['M&A', 'Acquisition', 'Minority', 'Growth'].map(value => ({ label: value, value }));
const PIPELINE_STATUS_OPTIONS = ['Active', 'Cancelled', 'Closed', 'On Hold'].map(value => ({ label: value, value }));

interface DealDrawerProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  editingCodename?: string;
  form: DealFormState;
  onClose: () => void;
  onSave: () => void;
  onFormChange: (updater: (prev: DealFormState) => DealFormState) => void;
  isSaveDisabled: boolean;
}

export function DealDrawer({ isOpen, mode, editingCodename, form, onClose, onSave, onFormChange, isSaveDisabled }: DealDrawerProps) {
  const setField = <K extends keyof DealFormState>(key: K, value: DealFormState[K]) => {
    onFormChange(prev => ({ ...prev, [key]: value }));
  };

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
            Deals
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
            {mode === 'create' ? 'New Deal' : (editingCodename ?? 'Edit Deal')}
          </Typography>
        </Stack>
      }
      drawerWidth={1100}
      contentPadding={0}
      actionButton={
        <Stack direction='row' alignItems='center' spacing={1}>
          <Button
            onClick={onClose}
            size='small'
            sx={{
              ...executiveDrawerActionButtonSx,
              color: 'text.primary',
              fontWeight: 700,
            }}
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
            <DealDrawerSection title='Identity' subtitle='Core deal naming and lifecycle status' expanded>
              <Stack spacing={2}>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField
                      fullWidth
                      required
                      label='Codename'
                      value={form.codename}
                      onChange={event => setField('codename', event.target.value)}
                    />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField
                      fullWidth
                      label='Aliases'
                      value={form.aliases}
                      onChange={event => setField('aliases', event.target.value)}
                    />
                  </FieldCell>
                  <FieldCell>
                    <DealDropdownField
                      label='Lifecycle status'
                      options={LIFECYCLE_OPTIONS}
                      value={form.lifecycleStatus}
                      onChange={lifecycleStatus => setField('lifecycleStatus', lifecycleStatus)}
                    />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField
                      fullWidth
                      label='Kill reason'
                      value={form.killReason}
                      onChange={event => setField('killReason', event.target.value)}
                    />
                  </FieldCell>
                </FieldRow>
              </Stack>
            </DealDrawerSection>

            <DealDrawerSection tier={1} title='Tier 1 — Identification' expanded>
              <Stack spacing={2}>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Deal ID' value={form.dealId} onChange={e => setField('dealId', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Target name' value={form.targetName} onChange={e => setField('targetName', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Vertical' value={form.vertical} onChange={e => setField('vertical', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Asset class' value={form.assetClass} onChange={e => setField('assetClass', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Strategy' value={form.strategy} onChange={e => setField('strategy', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Sub-vertical' value={form.subVertical} onChange={e => setField('subVertical', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Country' value={form.country} onChange={e => setField('country', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='ISO code' value={form.isoCode} onChange={e => setField('isoCode', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='WB region' value={form.wbRegion} onChange={e => setField('wbRegion', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='DIH region' value={form.dihRegion} onChange={e => setField('dihRegion', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='DIH sub-region' value={form.dihSubRegion} onChange={e => setField('dihSubRegion', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Asset type' value={form.assetType} onChange={e => setField('assetType', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealDropdownField label='Deal type' options={DEAL_TYPE_OPTIONS} value={form.dealType} onChange={v => setField('dealType', v)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Source channel' value={form.sourceChannel} onChange={e => setField('sourceChannel', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Sourced by' value={form.sourcedBy} onChange={e => setField('sourcedBy', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField
                      fullWidth
                      type='date'
                      label='Date sourced'
                      value={form.dateSourced}
                      onChange={e => setField('dateSourced', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField
                      fullWidth
                      type='date'
                      label='Last touch date'
                      value={form.lastTouchDate === '—' ? '' : form.lastTouchDate}
                      onChange={e => setField('lastTouchDate', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </FieldCell>
                </FieldRow>
              </Stack>
            </DealDrawerSection>

            <DealDrawerSection tier={2} title='Tier 2 — Sizing & strategic fit' expanded>
              <Stack spacing={2}>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Estimated EV ($MM)' value={form.estimatedEv} onChange={e => setField('estimatedEv', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='DIH equity check ($MM)' value={form.dihEquityCheck} onChange={e => setField('dihEquityCheck', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='DIH equity %' value={form.dihEquityPct} onChange={e => setField('dihEquityPct', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Co-invest avail ($MM)' value={form.coInvestAvail} onChange={e => setField('coInvestAvail', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Vertical fit (1-5)' value={form.verticalFit} onChange={e => setField('verticalFit', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Geographic pri (1-5)' value={form.geographicPri} onChange={e => setField('geographicPri', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <DealFormTextField fullWidth label='One-line thesis' value={form.oneLineThesis} onChange={e => setField('oneLineThesis', e.target.value)} multiline rows={2} />
              </Stack>
            </DealDrawerSection>

            <DealDrawerSection tier={3} title='Tier 3 — Underwriting' expanded>
              <Stack spacing={2}>
                <FieldRow>
                  <FieldCell>
                    <DealDropdownField label='Stage' options={STAGE_OPTIONS} value={form.stage} onChange={v => setField('stage', v)} />
                  </FieldCell>
                  <FieldCell>
                    <DealDropdownField label='DIH phase' options={DIH_PHASE_OPTIONS} value={form.dihPhase} onChange={v => setField('dihPhase', v)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Stage weight' value={form.stageWeight} onChange={e => setField('stageWeight', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Prob. of close %' value={form.probOfClosePct} onChange={e => setField('probOfClosePct', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Prob-wtd EV ($MM)' value={form.probWtdEv} onChange={e => setField('probWtdEv', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Entry EV/EBITDA' value={form.entryEvEbitda} onChange={e => setField('entryEvEbitda', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Entry yield' value={form.entryYield} onChange={e => setField('entryYield', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Target gross IRR' value={form.targetGrossIrr} onChange={e => setField('targetGrossIrr', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Target MOIC' value={form.targetMoic} onChange={e => setField('targetMoic', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Hold period (yrs)' value={form.holdPeriodYrs} onChange={e => setField('holdPeriodYrs', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Counterparty type' value={form.counterpartyType} onChange={e => setField('counterpartyType', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Currency mix' value={form.currencyMix} onChange={e => setField('currencyMix', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Acquiring entity' value={form.acquiringEntity} onChange={e => setField('acquiringEntity', e.target.value)} />
                  </FieldCell>
                </FieldRow>
              </Stack>
            </DealDrawerSection>

            <DealDrawerSection tier={4} title='Tier 4 — Process & risk' expanded>
              <Stack spacing={2}>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Process type' value={form.processType} onChange={e => setField('processType', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Competing bidders' value={form.competingBidders} onChange={e => setField('competingBidders', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Country risk' value={form.countryRisk} onChange={e => setField('countryRisk', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Regulatory risk' value={form.regulatoryRisk} onChange={e => setField('regulatoryRisk', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='FX risk' value={form.fxRisk} onChange={e => setField('fxRisk', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='ESG flag' value={form.esgFlag} onChange={e => setField('esgFlag', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Source of numbers' value={form.sourceOfNumbers} onChange={e => setField('sourceOfNumbers', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Lead advisor' value={form.leadAdvisor} onChange={e => setField('leadAdvisor', e.target.value)} />
                  </FieldCell>
                </FieldRow>
              </Stack>
            </DealDrawerSection>

            <DealDrawerSection tier={5} title='Tier 5 — Closing' expanded>
              <Stack spacing={2}>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField
                      fullWidth
                      type='date'
                      label='Expected sign date'
                      value={form.expectedSignDate === '—' ? '' : form.expectedSignDate}
                      onChange={e => setField('expectedSignDate', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Expected close qtr' value={form.expectedCloseQtr} onChange={e => setField('expectedCloseQtr', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField
                      fullWidth
                      type='date'
                      label='Target closing date'
                      value={form.targetClosingDate === '—' ? '' : form.targetClosingDate}
                      onChange={e => setField('targetClosingDate', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </FieldCell>
                </FieldRow>
                <FieldRow>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Final EV ($MM)' value={form.finalEv} onChange={e => setField('finalEv', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Debt committed ($MM)' value={form.debtCommitted} onChange={e => setField('debtCommitted', e.target.value)} />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Board seats' value={form.boardSeats} onChange={e => setField('boardSeats', e.target.value)} />
                  </FieldCell>
                </FieldRow>
              </Stack>
            </DealDrawerSection>

            <DealDrawerSection tier={6} title='Tier 6 — Status & workflow' expanded>
              <Stack spacing={2}>
                <FieldRow>
                  <FieldCell>
                    <DealDropdownField
                      label='Pipeline status'
                      options={PIPELINE_STATUS_OPTIONS}
                      value={form.pipelineStatus}
                      onChange={v => setField('pipelineStatus', v)}
                    />
                  </FieldCell>
                  <FieldCell>
                    <DealFormTextField fullWidth label='Owner / lead' value={form.ownerLead} onChange={e => setField('ownerLead', e.target.value)} />
                  </FieldCell>
                </FieldRow>
                <DealFormTextField fullWidth label='Next step' value={form.nextStep} onChange={e => setField('nextStep', e.target.value)} multiline rows={2} />
                <DealFormTextField fullWidth label='Notes' value={form.notes} onChange={e => setField('notes', e.target.value)} multiline rows={3} />
              </Stack>
            </DealDrawerSection>
          </Stack>
        </Scrollbar>
      }
    />
  );
}
