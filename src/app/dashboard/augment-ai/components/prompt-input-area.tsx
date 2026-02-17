'use client';

import React, { useRef } from 'react';
import { Box, Stack, OutlinedInput, IconButton, Typography, Collapse, Divider, Button, CircularProgress } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp, faMagnifyingGlass, faFileArrowUp, faPlus } from '@fortawesome/pro-regular-svg-icons';
import { faTrash } from '@fortawesome/pro-light-svg-icons';
import { FileDropzone, type File } from './file-dropzone';

interface PromptInputAreaProps {
  toggleOption: string;
  isMobileScreen: boolean;
  searchInput: string;
  setSearchInput: (value: string) => void;
  showSuggestions: boolean;
  setShowSuggestions: (show: boolean) => void;
  allSuggestions: string[];
  suggestions: string[];
  filteredSuggestions: string[];
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  onSubmit: (query: string) => void;
  onFileUpload: (files: File[]) => void;
  inputContainerRef: React.RefObject<HTMLDivElement>;
  /** CSV upload for Insight - same design as Drag Image or PDF + input below */
  isCsvAnalyzerUser?: boolean;
  uploadedCsvFile?: Array<{ filename: string }> | null;
  csvUploadLabel?: string | null;
  isUploadingCsv?: boolean;
  onCsvUpload?: (files: File[]) => void;
  onClearCsv?: () => void;
}

export default function PromptInputArea({
  toggleOption,
  isMobileScreen,
  searchInput,
  setSearchInput,
  showSuggestions,
  setShowSuggestions,
  allSuggestions,
  suggestions,
  filteredSuggestions,
  files,
  setFiles,
  onSubmit,
  onFileUpload,
  inputContainerRef,
  isCsvAnalyzerUser = false,
  uploadedCsvFile = null,
  csvUploadLabel = null,
  isUploadingCsv = false,
  onCsvUpload,
  onClearCsv,
}: PromptInputAreaProps) {
  const theme = useTheme();
  const showCsvDropzone = toggleOption === 'Insight' && isCsvAnalyzerUser;
  const csvFileInputRef = useRef<HTMLInputElement | null>(null);
  // For analyzer: disable "Ask anything" until at least one CSV is uploaded
  const isInputDisabledForAnalyzer =
    showCsvDropzone && (!uploadedCsvFile || uploadedCsvFile.length === 0);

  const handleCsvUploadMore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.length) return;
    onCsvUpload?.(Array.from(fileList));
    e.target.value = '';
  };

  const handleTextInputSubmit = () => {
    const q = searchInput.trim();
    
    // For Lease option: allow submission with files even if no text
    if (toggleOption === 'Lease') {
      if (files.length > 0) {
        // Submit files first, then text query if available
        onFileUpload(files);
        if (q) {
          onSubmit(q);
        }
        return;
      } else if (q) {
        // Only text, no files
        onSubmit(q);
        return;
      }
      // Neither files nor text - don't submit
      return;
    }
    
    // For other options: require text
    if (!q) return;
    onSubmit(q);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // For Lease: allow Enter submission if we have files or text
      if (toggleOption === 'Lease' && (files.length > 0 || searchInput.trim())) {
        handleTextInputSubmit();
      } else if (toggleOption !== 'Lease' && searchInput.trim()) {
        // For other options: require text
        handleTextInputSubmit();
      }
    }
  };

  const handleFileRemove = (fileToRemove: File) => {
    setFiles(prevFiles => {
      return prevFiles.filter(file => {
        if (file.path && fileToRemove.path) {
          return file.path !== fileToRemove.path;
        }
        return file.name !== fileToRemove.name || file.size !== fileToRemove.size || file.lastModified !== fileToRemove.lastModified;
      });
    });
  };

  const isFileUploadMode = toggleOption === 'Safety' || toggleOption === 'Asset' || toggleOption === 'Lease';
  const showTextInput = toggleOption === 'Hub' || toggleOption === 'Insight' || toggleOption === 'Lease';

  // One unified container: when Insight+CSV use white (light) / neutral.800 (dark) so dropzone + input are one box
  const containerBg =
    theme.palette.mode === 'dark'
      ? isFileUploadMode
        ? 'neutral.900'
        : showCsvDropzone
          ? 'neutral.800'
          : 'neutral.800'
      : showCsvDropzone || isFileUploadMode
        ? 'common.white'
        : 'neutral.100';

  return (
    <Box
      ref={inputContainerRef}
      sx={{
        width: '100%',
        maxWidth: '800px',
        position: 'relative',
        px: isMobileScreen ? 2 : 0,
      }}
    >
      <Box
        sx={{
          zIndex: 1001,
          width: '100%',
          backgroundColor: containerBg,
          borderRadius: isFileUploadMode ? '18px' : showSuggestions ? '18px 18px 0px 0px' : '18px',
          border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'}`,
          overflow: showSuggestions ? 'visible' : 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: theme.shadows[2],
        }}
      >
        {/* FileDropzone - only for Safety, Asset, and Lease */}
        {isFileUploadMode && (
          <Box
            sx={{
              minHeight: 
                toggleOption === 'Lease' 
                  ? (isMobileScreen ? '100px' : '80px')
                  : (isMobileScreen ? '140px' : '120px'),
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'transparent',
              '& > *': {
                width: '100%',
              },
            }}
          >
            <FileDropzone
              files={files}
              onDrop={(accepted: File[]) => {
                setFiles(accepted);
                // Auto-submit for Safety and Asset, manual submit for Lease
                if (isFileUploadMode && accepted.length > 0 && toggleOption !== 'Lease') {
                  onFileUpload(accepted);
                }
              }}
              onRemove={handleFileRemove}
              maxFiles={isFileUploadMode ? 1 : 10}
              width='100%'
              uploaderText={
                toggleOption === 'Safety'
                  ? 'Upload an Image to Detect Safety with Augment'
                  : toggleOption === 'Asset'
                  ? 'Upload an Image to Detect Assets with Augment'
                  : 'Upload a document to analyze with Augment'
              }
              accept={{
                'image/*': [],
                'application/pdf': ['.pdf'],
              }}
            />
          </Box>
        )}

        {/* CSV dropzone for Insight - top of single container; divider then Ask anything below */}
        {showCsvDropzone && (
          <Box
            sx={{
              minHeight: isMobileScreen ? '100px' : '88px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              position: 'relative',
              '& > *': { width: '100%' },
            }}
          >
            {isUploadingCsv && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.6)',
                  zIndex: 2,
                  borderRadius: 'inherit',
                }}
              >
                <CircularProgress size={32} />
              </Box>
            )}
            {uploadedCsvFile && uploadedCsvFile.length > 0 ? (
              <Stack
                direction='row'
                alignItems='center'
                justifyContent='space-between'
                spacing={2}
                sx={{ px: 3, py: 2, width: '100%', flexWrap: 'wrap', gap: 1 }}
              >
                <Stack direction='row' alignItems='center' spacing={1.5}>
                  <FontAwesomeIcon
                    icon={faFileArrowUp}
                    style={{
                      fontSize: '20px',
                      color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.7)' : '#666',
                    }}
                  />
                  <Typography
                    variant='body2'
                    sx={{
                      color: theme.palette.mode === 'dark' ? 'text.primary' : 'grey.800',
                      fontSize: '16px',
                    }}
                  >
                    {csvUploadLabel ?? `${uploadedCsvFile.length} file(s) uploaded`}
                  </Typography>
                </Stack>
                <Stack direction='row' alignItems='center' spacing={1}>
                  <input
                    type='file'
                    ref={csvFileInputRef}
                    accept='.csv'
                    multiple
                    style={{ display: 'none' }}
                    onChange={handleCsvUploadMore}
                  />
                  <Button
                    size='small'
                    disabled={isUploadingCsv}
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={() => csvFileInputRef.current?.click()}
                    sx={{
                      textTransform: 'none',
                      color: theme.palette.primary.main,
                      '&:hover': { backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' },
                    }}
                  >
                    Upload more
                  </Button>
                  <Button
                    size='small'
                    startIcon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={onClearCsv}
                    sx={{
                      textTransform: 'none',
                      color: theme.palette.error.main,
                      '&:hover': { backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' },
                    }}
                  >
                    Clear CSV
                  </Button>
                </Stack>
              </Stack>
            ) : (
              <FileDropzone
                files={[]}
                onDrop={(accepted: File[]) => onCsvUpload?.(accepted)}
                onRemove={() => {}}
                maxFiles={10}
                width='100%'
                uploaderText='Drag CSV or Upload CSV here'
                accept={{
                  'text/csv': ['.csv'],
                  'application/csv': ['.csv'],
                  'text/plain': ['.csv'],
                }}
              />
            )}
          </Box>
        )}

        {/* Subtle divider between CSV dropzone and Ask anything (single container design) */}
        {showCsvDropzone && (
          <Divider
            sx={{
              borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
              mx: 2,
            }}
          />
        )}

        {/* Text Input - for Hub and Insight; same container, no extra box when CSV shown */}
        {!isFileUploadMode && (
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              minHeight: isMobileScreen ? '120px' : '100px',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'transparent',
              borderRadius: showCsvDropzone ? 0 : '18px 18px 0 0',
            }}
          >
            <OutlinedInput
              autoFocus={!isInputDisabledForAnalyzer}
              disabled={isInputDisabledForAnalyzer}
              placeholder={isInputDisabledForAnalyzer ? 'Upload a CSV file to continue' : 'Ask anything'}
              value={searchInput}
              onChange={e => {
                const value = e.target.value;
                setSearchInput(value);

                const query = value.toLowerCase().trim();
                const hasMatches = query.length > 0 && allSuggestions.some(suggestion => suggestion.toLowerCase().includes(query));
                setShowSuggestions(hasMatches);
              }}
              onFocus={() => {
                const query = searchInput.toLowerCase().trim();
                const hasMatches = query.length > 0 && allSuggestions.some(suggestion => suggestion.toLowerCase().includes(query));
                setShowSuggestions(hasMatches);
              }}
              onKeyDown={handleKeyDown}
              fullWidth
              multiline
              minRows={1}
              maxRows={9}
              sx={{
                fontSize: '16px',
                backgroundColor: showCsvDropzone ? 'transparent' : (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white'),
                borderRadius: showCsvDropzone ? 0 : '18px 18px 0 0',
                py: 2,
                pb: 8,
                px: 3,
                pr: searchInput.trim() ? '50px' : '50px',
                alignItems: 'flex-start',
                '& .MuiOutlinedInput-input': {
                  padding: 0,
                  alignSelf: 'flex-start',
                  fontSize: '16px',
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  border: 'none',
                },
                '&:hover': {
                  backgroundColor: showCsvDropzone ? 'transparent' : (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white'),
                },
                '&.Mui-focused': {
                  backgroundColor: showCsvDropzone ? 'transparent' : (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white'),
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  border: 'none',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  border: 'none',
                },
              }}
            />
            {(searchInput.trim() || (toggleOption === 'Lease' && files.length > 0)) && (
              <IconButton
                size='small'
                onClick={handleTextInputSubmit}
                sx={{
                  position: 'absolute',
                  bottom: 16,
                  right: 16,
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.common.white,
                  borderRadius: '8px',
                  width: 36,
                  height: 36,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark,
                  },
                }}
              >
                <FontAwesomeIcon
                  icon={faArrowUp}
                  style={{
                    fontSize: '16px',
                  }}
                />
              </IconButton>
            )}
          </Box>
        )}

        {/* Suggestions Dropdown */}
        {showTextInput && (
          <Box
            sx={{
              position: 'absolute',
              top: '100%',
              left: -1,
              right: -1,
              width: 'calc(100% + 2px)',
              zIndex: 1002,
              overflow: 'hidden',
            }}
          >
            <Collapse in={showSuggestions && filteredSuggestions.length > 0} timeout={300}>
              <Box
                sx={{
                  fontSize: '16px',
                  width: '100%',
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                  borderRadius: '0 0 18px 18px',
                  border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'}`,
                  borderTop: 'none',
                  boxShadow: theme.shadows[2],
                  overflow: 'hidden',
                  transform: showSuggestions ? 'translateY(0)' : 'translateY(-10px)',
                  opacity: showSuggestions ? 1 : 0,
                  transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                {/* Divider */}
                <Divider
                  sx={{
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0',
                  }}
                />

                {/* Suggestions */}
                <Box
                  sx={{
                    px: 1,
                    py: 1,
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                  }}
                >
                  <Stack spacing={1}>
                    {suggestions.map((suggestion, index) => (
                      <Box
                        key={index}
                        onClick={() => {
                          setSearchInput(suggestion);
                          setShowSuggestions(false);
                        }}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          p: 1,
                          cursor: 'pointer',
                          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                          '&:hover': {
                            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                          },
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faMagnifyingGlass}
                          style={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#9E9E9E',
                          }}
                        />

                        <Typography
                          variant='body1'
                          sx={{
                            color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
                            fontSize: '16px',
                            flex: 1,
                            lineHeight: 1,
                          }}
                        >
                          {suggestion}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Box>
            </Collapse>
          </Box>
        )}
      </Box>
    </Box>
  );
}

