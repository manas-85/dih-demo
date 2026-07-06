'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Autocomplete, Box, Button, Grid, Link, Stack, TextField, Typography, useTheme, type TextFieldProps } from '@mui/material';
import { getConfidenceTone, getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileArrowDown } from '@fortawesome/pro-light-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { dashboardSidebarSectionTitleSx } from 'src/components/dashboard/page-layout';
import {
  executiveDrawerActionButtonSx,
  executiveDrawerAutocompleteListboxProps,
  executiveDrawerAutocompleteSx,
  executiveDrawerSectionLabelSx,
  executiveDrawerTextFieldSx,
  executiveDrawerValueSx,
  getExecutiveDashboardColors,
  getExecutiveDrawerPanelSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { atlasContactsCaptionSx } from '../../atlas/atlas-proposals-ui';

export type TriageDrawerRecord = {
  id: number;
  filename: string;
  suggestedPath: string;
  source: string;
  confidencePercent: number;
  confidenceLevel: 'Low' | 'Mid' | 'High';
  reason: string;
};

function useConfidenceColor(level: TriageDrawerRecord['confidenceLevel']) {
  const theme = useTheme();
  return getSemanticToneColor(theme, getConfidenceTone(level));
}

const FILE_PREVIEW_MIN_HEIGHT = 520;

const RESOLUTION_OPTIONS = [
  'Accept the suggested path',
  'Pick from the alternative candidates',
  'Type a destination path',
  'Flag for merge',
  'Dismiss (file nowhere)',
] as const;

function DrawerSection({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={executiveDrawerSectionLabelSx}>{title}</Typography>
      {subtitle ? (
        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mb: 1 }}>
          {subtitle}
        </Typography>
      ) : null}
      {children}
    </Box>
  );
}

function DrawerDetailItem({
  label,
  value,
  valueColor,
  monospace = false,
}: {
  label: string;
  value: string;
  valueColor?: string;
  monospace?: boolean;
}) {
  return (
    <Box>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block' }}>
        {label}
      </Typography>
      <Typography
        sx={{
          ...executiveDrawerValueSx,
          mt: 0.25,
          ...(valueColor && { color: valueColor }),
          ...(monospace && { fontFamily: 'monospace', fontSize: '13px', wordBreak: 'break-all' }),
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

const detailGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
  gap: 1.5,
} as const;

function DrawerFormTextField({ fieldSx, ...props }: Omit<TextFieldProps, 'sx'> & { fieldSx?: TextFieldProps['sx'] }) {
  return <TextField {...props} sx={{ ...executiveDrawerTextFieldSx, ...fieldSx }} />;
}

function DrawerDropdownField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Autocomplete
      fullWidth
      options={[...options]}
      value={value}
      onChange={(_event, option) => {
        if (option) onChange(option);
      }}
      disableClearable
      ListboxProps={executiveDrawerAutocompleteListboxProps}
      sx={executiveDrawerAutocompleteSx}
      renderInput={params => (
        <TextField
          {...params}
          fullWidth
          label={label}
          sx={executiveDrawerTextFieldSx}
        />
      )}
    />
  );
}

function getSourceMeta(record: TriageDrawerRecord) {
  const isSpreadsheet = /\.xlsx?$/i.test(record.filename);

  return {
    channel: 'Email',
    sender: isSpreadsheet ? 'Ghalia@digitalinfra.com' : 'noreply@digitalinfra.com',
    subject: isSpreadsheet ? 'Tracker' : record.filename || 'Document',
    owner: 'Basit Malik',
    suggestedPath: record.suggestedPath || (isSpreadsheet ? '/DIH/Functions/HR/Employment' : '/DIH/Unclassified'),
  };
}

function SpreadsheetPreview({ filename }: { filename: string }) {
  const rows = [
    ['', 'A', 'B'],
    ['1', 'Philippe - Power Vertical', ''],
    ['2', '#', 'Workstream'],
    ['3', '1', 'Corporate governance'],
    ['4', '2', 'Commercial diligence'],
    ['5', '3', 'Legal structure'],
    ['6', '4', 'Tax planning'],
    ['7', '5', 'HR / Employment'],
    ['8', '6', 'IT systems'],
    ['9', '7', 'Regulatory'],
    ['10', '8', 'Integration'],
  ];

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px',
        overflow: 'hidden',
        bgcolor: 'background.paper',
      }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 0.75,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.default',
        }}
      >
        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', fontWeight: 600 }}>
          {filename}
        </Typography>
      </Box>
      <Box sx={{ overflow: 'auto', minHeight: FILE_PREVIEW_MIN_HEIGHT }}>
        <Box component='table' sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.join('-')}>
                {row.map((cell, cellIndex) => (
                  <Box
                    key={`${rowIndex}-${cellIndex}`}
                    component='td'
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      px: 1,
                      py: 0.75,
                      minWidth: cellIndex === 0 ? 28 : 120,
                      bgcolor: rowIndex === 0 || cellIndex === 0 ? 'neutral.100' : 'background.paper',
                      fontWeight: rowIndex <= 2 ? 600 : 400,
                      color: rowIndex === 0 ? 'text.secondary' : 'text.primary',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {cell}
                  </Box>
                ))}
              </tr>
            ))}
          </tbody>
        </Box>
      </Box>
      <Stack
        direction='row'
        spacing={1}
        alignItems='center'
        sx={{
          px: 1.5,
          py: 0.75,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.default',
        }}
      >
        {['Overview', 'Tareq - Corp'].map(tab => (
          <Typography
            key={tab}
            sx={{
              ...atlasContactsCaptionSx,
              px: 1,
              py: 0.25,
              borderRadius: '6px',
              bgcolor: tab === 'Overview' ? 'background.paper' : 'transparent',
              border: tab === 'Overview' ? '1px solid' : 'none',
              borderColor: 'divider',
              fontWeight: tab === 'Overview' ? 600 : 400,
            }}
          >
            {tab}
          </Typography>
        ))}
      </Stack>
    </Box>
  );
}

function FilePreview({ filename }: { filename: string }) {
  const isSpreadsheet = /\.xlsx?$/i.test(filename);
  const isPdf = /\.pdf$/i.test(filename);
  const isImage = /\.(png|jpe?g|gif|webp)$/i.test(filename);

  if (isSpreadsheet) {
    return <SpreadsheetPreview filename={filename} />;
  }

  return (
    <Stack
      alignItems='center'
      justifyContent='center'
      spacing={1.5}
      sx={{
        minHeight: FILE_PREVIEW_MIN_HEIGHT,
        p: 4,
        bgcolor: 'background.default',
        borderRadius: '8px',
        border: '1px dashed',
        borderColor: 'divider',
      }}
    >
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', textAlign: 'center' }}>
        {isPdf ? 'PDF preview' : isImage ? 'Image preview' : 'File preview'} for
      </Typography>
      <Typography sx={{ ...executiveDrawerValueSx, textAlign: 'center' }}>
        {filename}
      </Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', textAlign: 'center' }}>
        Office Online preview is not available in this environment.
      </Typography>
    </Stack>
  );
}

interface TriageDetailDrawerProps {
  record: TriageDrawerRecord | null;
  onClose: () => void;
  onApply?: (record: TriageDrawerRecord, resolution: string, notes: string) => void;
}

export function TriageDetailDrawer({ record, onClose, onApply }: TriageDetailDrawerProps) {
  const theme = useTheme();
  const executiveColors = getExecutiveDashboardColors(theme);
  const panelSx = getExecutiveDrawerPanelSx(executiveColors);
  const [resolution, setResolution] = useState<string>(RESOLUTION_OPTIONS[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (record) {
      setResolution(RESOLUTION_OPTIONS[0]);
      setNotes('');
    }
  }, [record]);

  const sourceMeta = useMemo(() => (record ? getSourceMeta(record) : null), [record]);
  const confidenceColor = useConfidenceColor(record?.confidenceLevel ?? 'Mid');

  return (
    <CustomDrawer
      compactTypography
      content={
        record && sourceMeta ? (
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Box sx={{ px: 2, py: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={5}>
                  <Stack spacing={1.5}>
                    <DrawerSection title='Routing decision' subtitle='Suggested destination and confidence from the routing engine'>
                      <Box sx={panelSx}>
                        <Box sx={detailGridSx}>
                          <DrawerDetailItem label='Suggested' value={sourceMeta.suggestedPath} monospace />
                          <DrawerDetailItem label='Source' value={record.source} />
                          <DrawerDetailItem
                            label='Confidence'
                            value={`${record.confidencePercent}% ${record.confidenceLevel}`}
                            valueColor={confidenceColor}
                          />
                          <DrawerDetailItem label='Reason' value={record.reason} />
                        </Box>
                      </Box>
                    </DrawerSection>

                    <DrawerSection title='Source' subtitle='Inbound channel and ownership metadata'>
                      <Box sx={panelSx}>
                        <Box sx={detailGridSx}>
                          <DrawerDetailItem label='Channel' value={sourceMeta.channel} />
                          <DrawerDetailItem label='Sender' value={sourceMeta.sender} />
                        </Box>
                        <Box sx={{ mt: 1.5 }}>
                          <DrawerDetailItem label='Subject' value={sourceMeta.subject} />
                        </Box>
                        <Box sx={{ mt: 1.5 }}>
                          <DrawerDetailItem label='Owner' value={sourceMeta.owner} />
                        </Box>
                      </Box>
                    </DrawerSection>

                    <DrawerSection title='Resolution' subtitle='Choose how this file should be routed'>
                      <Box sx={panelSx}>
                        <DrawerDropdownField label='Resolution' options={RESOLUTION_OPTIONS} value={resolution} onChange={setResolution} />
                      </Box>
                    </DrawerSection>

                    <DrawerSection title='Notes' subtitle='Optional context for this routing decision'>
                      <Box sx={panelSx}>
                        <DrawerFormTextField
                          fullWidth
                          multiline
                          minRows={4}
                          label='Notes (optional)'
                          placeholder='Add context for this routing decision...'
                          value={notes}
                          onChange={event => setNotes(event.target.value)}
                        />
                      </Box>
                    </DrawerSection>
                  </Stack>
                </Grid>

                <Grid item xs={12} md={7}>
                  <DrawerSection title='File preview' subtitle='Embedded document preview'>
                    <Stack spacing={1}>
                      <FilePreview filename={record.filename} />
                      <Stack direction='row' alignItems='center' spacing={1}>
                        <FontAwesomeIcon icon={faFileArrowDown} style={{ fontSize: 14 }} />
                        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
                          Rendered via Office Online.{' '}
                          <Link href='#' underline='hover' sx={{ fontWeight: 600 }}>
                            Download original
                          </Link>{' '}
                          if embed fails.
                        </Typography>
                      </Stack>
                    </Stack>
                  </DrawerSection>
                </Grid>
              </Grid>
            </Box>
          </Scrollbar>
        ) : null
      }
      contentPadding={0}
      drawerWidth={1180}
      headerContent={
        <Stack spacing={0.25} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...dashboardSidebarSectionTitleSx,
              color: 'text.secondary',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Triage
          </Typography>
          <Typography noWrap sx={{ ...atlasContactsCaptionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1.35 }}>
            {record?.filename ?? 'Document'}
          </Typography>
        </Stack>
      }
      hideHeader
      isOpen={Boolean(record)}
      onClose={onClose}
      actionButton={
        <Stack direction='row' spacing={0.75} useFlexGap>
          <Button
            onClick={onClose}
            size='small'
            sx={{
              ...executiveDrawerActionButtonSx,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              color: 'text.secondary',
              '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main', color: 'primary.main', boxShadow: 'none' },
            }}
            variant='outlined'
          >
            Cancel
          </Button>
          <Button
            color='primary'
            disabled={!record}
            onClick={() => {
              if (!record) return;
              onApply?.(record, resolution, notes);
              onClose();
            }}
            size='small'
            sx={{
              ...executiveDrawerActionButtonSx,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
            }}
            variant='contained'
          >
            Apply resolution
          </Button>
        </Stack>
      }
    />
  );
}
