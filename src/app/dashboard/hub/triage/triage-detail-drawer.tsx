'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Autocomplete, Box, Button, Grid, Link, Stack, TextField, Typography, useTheme, type TextFieldProps } from '@mui/material';
import { getConfidenceTone, getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileArrowDown } from '@fortawesome/pro-light-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';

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
  bgcolor: 'grey.100',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
};

const drawerFieldInputSx = {
  backgroundColor: 'background.paper',
  '&:hover': {
    backgroundColor: 'background.paper',
  },
  '&.Mui-focused': {
    backgroundColor: 'background.paper',
  },
};

const createLocationInputSx = {
  flexGrow: 1,
  '& .MuiFilledInput-root': {
    pb: 0,
    ...drawerFieldInputSx,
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

const drawerDropdownAutocompleteSx = {
  '& .MuiFilledInput-root': {
    pt: 1,
    pb: 0,
    ...drawerFieldInputSx,
  },
  '& .MuiInputBase-input': {
    marginTop: '11px',
  },
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
};

function DrawerSection({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Box>
      <Typography {...drawerSectionLabelSx}>{title}</Typography>
      {subtitle ? (
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
          {subtitle}
        </Typography>
      ) : null}
      <Box sx={drawerPanelSx}>{children}</Box>
    </Box>
  );
}

function DrawerDetailItem({ label, value, valueColor, monospace = false }: { label: string; value: string; valueColor?: string; monospace?: boolean }) {
  return (
    <Box>
      <Typography variant='caption' color='text.secondary' display='block'>
        {label}
      </Typography>
      <Typography
        variant='body2'
        fontWeight={600}
        sx={{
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
  gridTemplateColumns: { xs: '1fr', sm: '1fr' },
  gap: 2,
} as const;

function DrawerFormTextField({ fieldSx, ...props }: Omit<TextFieldProps, 'sx'> & { fieldSx?: TextFieldProps['sx'] }) {
  return <TextField {...props} sx={{ ...createLocationInputSx, ...fieldSx }} />;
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
      sx={drawerDropdownAutocompleteSx}
      renderInput={params => (
        <TextField
          {...params}
          fullWidth
          label={label}
          sx={createLocationInputSx}
          InputLabelProps={{
            ...params.InputLabelProps,
            shrink: true,
          }}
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
    <Box>
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          overflow: 'hidden',
          bgcolor: 'background.default',
        }}
      >
        <Box
          sx={{
            px: 1.5,
            py: 0.75,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'neutral.50',
          }}
        >
          <Typography variant='caption' color='text.secondary' fontWeight={600}>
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
            bgcolor: 'neutral.50',
          }}
        >
          {['Overview', 'Tareq - Corp'].map(tab => (
            <Typography
              key={tab}
              variant='caption'
              sx={{
                px: 1,
                py: 0.25,
                borderRadius: 0.5,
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
        bgcolor: 'neutral.50',
        borderRadius: 1,
        border: '1px dashed',
        borderColor: 'divider',
      }}
    >
      <Typography variant='body2' color='text.secondary' textAlign='center'>
        {isPdf ? 'PDF preview' : isImage ? 'Image preview' : 'File preview'} for
      </Typography>
      <Typography variant='subtitle2' color='text.primary' fontWeight={600} textAlign='center'>
        {filename}
      </Typography>
      <Typography variant='caption' color='text.secondary' textAlign='center'>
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
      isOpen={Boolean(record)}
      onClose={onClose}
      title='Triage'
      subTitle={record?.filename ?? ''}
      drawerWidth={1180}
      contentPadding={0}
      actionButton={
        <Stack direction='row' alignItems='center' spacing={1}>
          <Button onClick={onClose} variant='text' sx={{ color: 'inherit' }}>
            Cancel
          </Button>
          <Button
            variant='contained'
            color='primary'
            disabled={!record}
            onClick={() => {
              if (!record) return;
              onApply?.(record, resolution, notes);
              onClose();
            }}
          >
            Apply resolution
          </Button>
        </Stack>
      }
      content={
        record && sourceMeta ? (
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Box sx={{ px: 3, py: 2.5 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={5}>
                  <Stack spacing={2.5}>
                    <DrawerSection title='Routing decision' subtitle='Suggested destination and confidence from the routing engine'>
                      <Box sx={detailGridSx}>
                        <DrawerDetailItem label='Suggested' value={sourceMeta.suggestedPath} monospace />
                        <DrawerDetailItem label='Source' value={record.source} />
                        <DrawerDetailItem label='Confidence' value={`${record.confidencePercent}% ${record.confidenceLevel}`} valueColor={confidenceColor} />
                        <DrawerDetailItem label='Reason' value={record.reason} />
                      </Box>
                    </DrawerSection>

                    <DrawerSection title='Source' subtitle='Inbound channel and ownership metadata'>
                      <Box sx={detailGridSx}>
                        <DrawerDetailItem label='Channel' value={sourceMeta.channel} />
                        <DrawerDetailItem label='Sender' value={sourceMeta.sender} />
                      </Box>
                      <Box sx={{ mt: 2 }}>
                        <DrawerDetailItem label='Subject' value={sourceMeta.subject} />
                      </Box>
                      <Box sx={{ mt: 2 }}>
                        <DrawerDetailItem label='Owner' value={sourceMeta.owner} />
                      </Box>
                    </DrawerSection>

                    <Box>
                      <Typography {...drawerSectionLabelSx}>Resolution</Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
                        Choose how this file should be routed
                      </Typography>
                      <Box sx={drawerPanelSx}>
                        <DrawerDropdownField label='Resolution' options={RESOLUTION_OPTIONS} value={resolution} onChange={setResolution} />
                      </Box>
                    </Box>

                    <Box>
                      <Typography {...drawerSectionLabelSx}>Notes</Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
                        Optional context for this routing decision
                      </Typography>
                      <Box sx={drawerPanelSx}>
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
                    </Box>
                  </Stack>
                </Grid>

                <Grid item xs={12} md={7}>
                  <DrawerSection title='File preview' subtitle='Embedded document preview'>
                    <Stack spacing={0}>
                      <FilePreview filename={record.filename} />
                      <Stack
                        direction='row'
                        alignItems='center'
                        spacing={1}
                        sx={{
                          px: 0.5,
                          pt: 1.5,
                        }}
                      >
                        <FontAwesomeIcon icon={faFileArrowDown} style={{ fontSize: 14 }} />
                        <Typography variant='caption' color='text.secondary'>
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
    />
  );
}
