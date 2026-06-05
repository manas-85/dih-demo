'use client';

import React, { useState, useMemo, FC } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  SvgIcon,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import LinearProgress from '@mui/material/LinearProgress';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileArrowDown, faFileArrowUp } from '@fortawesome/pro-light-svg-icons';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { useUI } from 'src/lib/hooks/use-ui';
import { TicketType, deploymentType } from '../data/mock-data';
import { getTicketFormOptions } from '../utils';
import { useProgressTimer } from '../hooks/useProgressTimer';

interface StepOneContentProps {
  isMethod: string;
  selectedTicketType: string[];
  setSelectedTicketType: React.Dispatch<React.SetStateAction<string[]>>;
  selectedTicketForm: string[];
  setSelectedTicketForm: React.Dispatch<React.SetStateAction<string[]>>;
  onUpdateStepper?: (type: string, workflow: string) => void;
  files: File[];
  onFilesDrop: (files: File[]) => void;
  onFileRemove: (file: File) => void;
  onFilesRemoveAll: () => void;
  onStartUpload: () => void;
  uploadProgress: number;
  showUploadProgress: boolean;
  isUploadDocumentComplete: boolean;
}

export const StepOneContent: FC<StepOneContentProps> = ({
  isMethod,
  selectedTicketType,
  setSelectedTicketType,
  selectedTicketForm,
  setSelectedTicketForm,
  onUpdateStepper,
  files,
  onFilesDrop,
  onFileRemove,
  onFilesRemoveAll,
  onStartUpload,
  uploadProgress,
  showUploadProgress,
  isUploadDocumentComplete,
}) => {
  const theme = useTheme();
  const { showSnackbar } = useUI();

  const [hover1, setHover1] = useState(false);
  const [hover2, setHover2] = useState(false);
  const [selectedTicketTypeDownload, setSelectedTicketTypeDownload] = useState<string[]>([]);
  const [selectedTicketFormDownload, setSelectedTicketFormDownload] = useState<string[]>([]);
  const [selectedProjectDownload, setSelectedProjectDownload] = useState<string[]>([]);

  const allFieldsSelected = useMemo(() => {
    return !(
      selectedTicketTypeDownload[0] !== '' &&
      selectedTicketTypeDownload.length > 0 &&
      selectedTicketFormDownload[0] !== '' &&
      selectedTicketFormDownload.length > 0
    );
  }, [selectedTicketTypeDownload, selectedTicketFormDownload]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/assets/template-file.xlsx';
    link.download = 'template-file.xlsx';
    link.click();
  };

  const downloadTimer = useProgressTimer({
    onComplete: () => {
      showSnackbar('success', 'Template ready for download');
      handleDownload();
    },
  });
  const { progress: progressDownload, showProgress: showDownloadProgress, start: startDownloadCounter } = downloadTimer;

  const handleTicketTypeChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketType = (newValue ?? '') as string;
    setSelectedTicketType([newTicketType]);
    if (selectedTicketForm[0]) {
      onUpdateStepper?.(newTicketType, selectedTicketForm[0]);
    }
  };

  const handleTicketFormChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketForm = (newValue ?? '') as string;
    setSelectedTicketForm([newTicketForm]);
    if (selectedTicketType[0]) {
      onUpdateStepper?.(selectedTicketType[0], newTicketForm);
    }
  };

  const handleTicketTypeDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    setSelectedTicketTypeDownload([(newValue ?? '') as string]);
  };

  const handleTicketFormDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    setSelectedTicketFormDownload([(newValue ?? '') as string]);
  };

  const handleClearAllChange = () => {
    setSelectedProjectDownload(['']);
    setSelectedTicketTypeDownload(['']);
    setSelectedTicketFormDownload(['']);
  };

  const renderDynamicFields = () => {
    switch (selectedTicketType[0]) {
      case 'Maintenance':
        return (
          <>
            <TableRow>
              <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption='Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB'
                  files={files}
                  onDrop={onFilesDrop}
                  onRemove={onFileRemove}
                  onRemoveAll={onFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder='Add Description'
                  className='no-label-textarea-field'
                  multiline={true}
                  rows={3}
                  sx={{
                    flexGrow: 1,
                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                      borderColor: 'neutral.200',
                    },
                    '& .MuiFormLabel-asterisk': {
                      color: 'error.main',
                    },
                    '& .MuiInputBase-root': {
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography color={'text.primary'}>
                  <strong>Linkages</strong>
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Tickets</TableCell>
              <TableCell>
                <Switch
                  size='medium'
                  sx={{
                    '&.MuiSwitch-root': {
                      width: '60px !important',
                    },
                    '& .MuiSwitch-track': {
                      borderRadius: '12px',
                    },
                    '& .MuiSwitch-thumb': {
                      marginBottom: '4px',
                      height: '20px',
                      width: '20px',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
          </>
        );

      case 'Assets':
        return (
          <>
            <TableRow>
              <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption='Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB'
                  files={files}
                  onDrop={onFilesDrop}
                  onRemove={onFileRemove}
                  onRemoveAll={onFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder='Add Description'
                  className='no-label-textarea-field'
                  multiline={true}
                  rows={3}
                  sx={{
                    flexGrow: 1,
                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                      borderColor: 'neutral.200',
                    },
                    '& .MuiFormLabel-asterisk': {
                      color: 'error.main',
                    },
                    '& .MuiInputBase-root': {
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography color={'text.primary'}>
                  <strong>Linkages</strong>
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Assets</TableCell>
              <TableCell>
                <Switch
                  size='medium'
                  sx={{
                    '&.MuiSwitch-root': {
                      width: '60px !important',
                    },
                    '& .MuiSwitch-track': {
                      borderRadius: '12px',
                    },
                    '& .MuiSwitch-thumb': {
                      marginBottom: '4px',
                      height: '20px',
                      width: '20px',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Move Request</TableCell>
              <TableCell>
                <Switch
                  size='medium'
                  sx={{
                    '&.MuiSwitch-root': {
                      width: '60px !important',
                    },
                    '& .MuiSwitch-track': {
                      borderRadius: '12px',
                    },
                    '& .MuiSwitch-thumb': {
                      marginBottom: '4px',
                      height: '20px',
                      width: '20px',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
          </>
        );

      case 'Travel Expense':
        return (
          <>
            <TableRow>
              <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption='Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB'
                  files={files}
                  onDrop={onFilesDrop}
                  onRemove={onFileRemove}
                  onRemoveAll={onFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder='Add Description'
                  className='no-label-textarea-field'
                  multiline={true}
                  rows={3}
                  sx={{
                    flexGrow: 1,
                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                      borderColor: 'neutral.200',
                    },
                    '& .MuiFormLabel-asterisk': {
                      color: 'error.main',
                    },
                    '& .MuiInputBase-root': {
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
          </>
        );

      default:
        return null;
    }
  };

  if (isMethod === 'Step-by-Step Guide') {
    return (
      <Box
        sx={{
          width: '100%',
          marginBottom: '8px !important',
        }}
      >
        <Grid xl={8} lg={12} sx={{ margin: 'auto' }}>
          <Stack
            display='flex'
            justifyContent='center'
            alignItems='center'
            mt={2}
            sx={{
              maxWidth: '1250px',
              height: '100%',
            }}
          >
            <Table
              className='editable-tasks-drawer noRowBorders standardPadding'
              sx={{
                minWidth: { xs: 'auto', sm: 700 },
                '& .MuiTableCell-body:first-child': {
                  width: { xs: 'auto', sm: '226px' },
                  color: 'text.secondary',
                },
              }}
            >
              <TableBody>
                <TableRow>
                  <TableCell>
                    Type <sup className='required-asterisk'>*</sup>
                  </TableCell>
                  <TableCell>
                    <Autocomplete
                      id='TicketType'
                      className='no-label-autocomplete-field'
                      fullWidth
                      options={TicketType.map(type => type.name).concat(selectedTicketType)}
                      onChange={handleTicketTypeChange}
                      value={selectedTicketType.length > 0 && selectedTicketType[0] !== '' ? selectedTicketType[0] : null}
                      filterSelectedOptions
                      sx={{
                        '& .MuiFilledInput-root': {
                          pt: 1,
                          pb: 0,
                        },
                        '& .MuiInputBase-input': { marginTop: '8px' },
                      }}
                      ChipProps={{
                        size: 'small',
                      }}
                      renderInput={params => <TextField {...params} placeholder='Select Type' />}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    Form <sup className='required-asterisk'>*</sup>
                  </TableCell>
                  <TableCell>
                    <Autocomplete
                      id='ticketform'
                      className='no-label-autocomplete-field'
                      options={getTicketFormOptions(selectedTicketType[0])}
                      onChange={handleTicketFormChange}
                      value={selectedTicketForm.length > 0 && selectedTicketForm[0] !== '' ? selectedTicketForm[0] : null}
                      filterSelectedOptions
                      sx={{
                        '& .MuiFilledInput-root': {
                          pt: 1,
                          pb: 0,
                        },
                        '& .MuiInputBase-input': { marginTop: '8px' },
                      }}
                      ChipProps={{
                        size: 'small',
                      }}
                      renderInput={params => <TextField {...params} placeholder='Select Form' />}
                    />
                  </TableCell>
                </TableRow>
                {selectedTicketForm.length > 0 && selectedTicketForm[0] !== '' && renderDynamicFields()}
              </TableBody>
            </Table>
          </Stack>
        </Grid>
      </Box>
    );
  }

  if (isMethod === 'Bulk Upload') {
    return (
      <Box
        sx={{
          width: '100%',
          height: 'calc(100dvh - 90px)',
          marginBottom: '8px !important',
        }}
      >
        <Stack
          alignItems='center'
          sx={{ width: '100%', height: '100%' }}
        >
          <Grid xl={8} lg={12} sx={{ margin: 'auto' }}>
            <Stack display='flex' justifyContent='center' gap={5.25} direction='row' alignItems='center' sx={{ minWidth: '70%' }}>
              <Box
                sx={{ height: '500px', width: '500px', position: 'relative' }}
                onMouseEnter={() => setHover2(true)}
                onMouseLeave={() => setHover2(false)}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    border: hover2 ? `2px solid ${theme.palette.primary.main}` : 'none',
                    borderRadius: '20px',
                    pointerEvents: 'none',
                  }}
                />
                <Card sx={{ height: '100%', width: '100%' }}>
                  <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                    <Stack
                      sx={
                        {
                        }
                      }
                    >
                      <SvgIcon sx={{ fontSize: '60px', color: 'primary.main' }}>
                        <FontAwesomeIcon icon={faFileArrowDown} />
                      </SvgIcon>
                    </Stack>
                    <Stack my={3} gap={1} sx={{ width: '100%' }}>
                      <Typography variant='h6'>Download Template</Typography>
                      <Typography variant='body2'>
                        Select Ticket Type and Form to generate a template. Fill in the sheet and upload it to create tickets in bulk
                      </Typography>
                    </Stack>
                    <Stack spacing={2}>
                      <Autocomplete
                        fullWidth
                        options={TicketType.map(type => type.name).concat(selectedTicketTypeDownload)}
                        onChange={handleTicketTypeDownloadChange}
                        value={selectedTicketTypeDownload.length > 0 && selectedTicketTypeDownload[0] !== '' ? selectedTicketTypeDownload[0] : null}
                        filterSelectedOptions
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={params => <TextField {...params} label='Ticket Type' required />}
                      />

                      <Autocomplete
                        fullWidth
                        disabled={selectedTicketTypeDownload[0] !== '' && selectedTicketTypeDownload.length > 0 ? false : true}
                        options={deploymentType.map(type => type.name).concat(selectedTicketFormDownload)}
                        onChange={handleTicketFormDownloadChange}
                        value={selectedTicketFormDownload.length > 0 && selectedTicketFormDownload[0] !== '' ? selectedTicketFormDownload[0] : null}
                        filterSelectedOptions
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={params => <TextField {...params} label='Ticket Form' required />}
                      />

                      {showDownloadProgress && <LinearProgress variant='determinate' value={progressDownload} />}

                      <Stack flexDirection='row' gap={2}>
                        <Button onClick={startDownloadCounter} variant='contained' color='primary' disabled={allFieldsSelected}>
                          Download
                        </Button>
                        <Button
                          onClick={handleClearAllChange}
                          variant='contained'
                          color='primary'
                          disabled={selectedTicketTypeDownload[0] !== '' && selectedTicketTypeDownload.length > 0 ? false : true}
                        >
                          Clear
                        </Button>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Box>

              <Box
                sx={{
                  height: '500px',
                  width: '500px',
                  position: 'relative',
                }}
                onMouseEnter={() => setHover1(true)}
                onMouseLeave={() => setHover1(false)}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    border: hover1 ? `2px solid ${theme.palette.primary.main}` : 'none',
                    borderRadius: '20px',
                    pointerEvents: 'none',
                  }}
                />
                <Card sx={{ height: '100%', width: '100%' }}>
                  <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                    <Stack
                      sx={
                        {
                        }
                      }
                    >
                      <SvgIcon sx={{ fontSize: '60px', color: 'success.main' }}>
                        <FontAwesomeIcon icon={faFileArrowUp} />
                      </SvgIcon>
                    </Stack>
                    <Stack my={3} gap={1} sx={{ width: '100%' }}>
                      <Typography variant='h6'>Upload Template</Typography>
                      <Typography variant='body2'>To create tickets in bulk, upload your prepared template</Typography>
                    </Stack>
                    <Stack>
                      <FileDropzone
                        accept={{ 'document/*': ['.csv', '.xlsx'] }}
                        caption='Upload an Excel or CSV file to create tickets in bulk'
                        maxFiles={1}
                        multiple={false}
                        files={files}
                        onDrop={onFilesDrop}
                        onRemove={onFileRemove}
                        onRemoveAll={onFilesRemoveAll}
                        removeAllText='Discard'
                        onUpload={onStartUpload}
                        uploadDone={isUploadDocumentComplete}
                      />
                      {showUploadProgress && (
                        <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
                          <Box sx={{ width: '100%', mr: 1 }}>
                            <LinearProgress variant='determinate' value={uploadProgress} />
                          </Box>
                          <Box sx={{ minWidth: 35 }}>
                            <Typography variant='body2' color='text.secondary'>{`${Math.round(uploadProgress)}%`}</Typography>
                          </Box>
                        </Stack>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Box>
            </Stack>
          </Grid>
        </Stack>
      </Box>
    );
  }

  return null;
};
