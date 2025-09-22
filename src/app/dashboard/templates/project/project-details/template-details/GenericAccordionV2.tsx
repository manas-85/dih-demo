import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
  Table,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  SvgIcon,
  Avatar,
  Tooltip,
  Autocomplete,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import {
  faBinary,
  faCalendar,
  faCircleDollar,
  faDiagramSubtask,
  faEnvelope,
  faHashtag,
  faInputNumeric,
  faLink,
  faListDropdown,
  faParagraph,
  faPhone,
  faPlus,
} from '@fortawesome/pro-light-svg-icons';
import { stringAvatar } from 'src/custom-components/reusable-functions/functions';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { AccordionData } from '../../project-plan-builder/accordionViewData';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';

interface GenericAccordionV2Props {
  data: AccordionData[];
}

const GenericAccordionV2: React.FC<GenericAccordionV2Props> = ({ data }) => {
  const renderAccordion = (data: AccordionData[], level = 0) => {
    const [expandedState, setExpandedState] = useState<{ [key: string]: boolean }>({});
    const handleAccordionToggle = (id: string) => {
      setExpandedState((prev) => ({
        ...prev,
        [id]: !prev[id],
      }));
    };

    return data.map((item, index) => {
      const accordionId = `${level}-${index}`;
      const isExpanded = expandedState[accordionId] || false;
      const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
        AvatarBackgroundColor[]
      >([]);
      const [files, setFiles] = React.useState<File[]>([]);

      const handleFilesDrop = React.useCallback((newFiles: File[]): void => {
        setFiles((prevFiles) => [...prevFiles, ...newFiles]);
      }, []);

      const handleFileRemove = React.useCallback((file: File): void => {
        setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
      }, []);

      const handleFilesRemoveAll = React.useCallback((): void => {
        setFiles([]);
      }, []);

      const renderIcon = (type: string) => {
        switch (type) {
          case 'Alphanumeric':
          case 'alphanumeric':
            return <FontAwesomeIcon icon={faInputNumeric} />;
          case 'currency':
          case 'Currency':
            return <FontAwesomeIcon icon={faCircleDollar} />;
          case 'date':
          case 'Date':
            return <FontAwesomeIcon icon={faCalendar} />;
          case 'decimal':
          case 'Decimal':
            return <FontAwesomeIcon icon={faBinary} />;
          case 'dropdown':
          case 'Dropdown':
            return <FontAwesomeIcon icon={faChevronDown} />;
          case 'email':
          case 'Email':
            return <FontAwesomeIcon icon={faEnvelope} />;
          case 'link':
          case 'Link':
            return <FontAwesomeIcon icon={faLink} />;
          case 'number':
          case 'Number':
            return <FontAwesomeIcon icon={faHashtag} />;
          case 'paragraph':
          case 'Paragraph':
            return <FontAwesomeIcon icon={faParagraph} />;
          case 'phone':
          case 'Phone':
            return <FontAwesomeIcon icon={faPhone} />;
          default:
            return <FontAwesomeIcon icon={faPlus} />;
        }
      };

      useEffect(() => {
        const initialColors = data.map((row, index) => ({
          id: row.id,
          color: getColorByIndex(index),
          lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);
      }, []);

      return (
        <Accordion
          key={accordionId}
          expanded={isExpanded}
          sx={{
            border: 'none',
            boxShadow: 'none',
            '&.Mui-expanded': {
              margin: '0px',
            },
          }}
        >
          <AccordionSummary
            aria-controls={`${accordionId}-content`}
            id={`${accordionId}-header`}
            sx={{
              cursor: 'default !important',
              minHeight: '40px',
              maxHeight: '48px',
              '&.Mui-expanded': {
                minHeight: '40px',
                maxHeight: '48px',
              },
            }}
            onClick={() => handleAccordionToggle(accordionId)}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ width: '100%' }}
            >
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
              >
                <SvgIcon
                  fontSize="small"
                  sx={{
                    color:
                      level === 0
                        ? 'primary.main'
                        : level === 1
                        ? 'text.primary'
                        : 'text.secondary',
                    cursor: 'pointer',
                    width: '18px',
                  }}
                >
                  <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} />
                </SvgIcon>
                <Typography
                  sx={{
                    color:
                      level === 0
                        ? 'primary.main'
                        : level === 1
                        ? 'text.primary'
                        : 'text.secondary',
                  }}
                  variant={level === 0 ? 'subtitle1' : level === 1 ? 'body2' : 'body1'}
                >
                  {item.title}
                </Typography>
                {level === 0 && item.children && (
                  <Typography
                    component="span"
                    sx={{ marginLeft: 1, color: 'text.secondary', fontSize: '0.85em' }}
                  >
                    {item.children.length}
                  </Typography>
                )}
                {level === 1 && (item.dependencies?.length || 0) > 0 && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                    ml={3}
                  >
                    <SvgIcon sx={{ fontSize: '16px', color: 'success.main' }}>
                      <FontAwesomeIcon icon={faDiagramSubtask} />
                    </SvgIcon>
                    {item.dependencies && item.dependencies.length === 1 ? (
                      <Typography
                        variant="body2"
                        color={'success.main'}
                      >
                        {item.dependencies[0]}
                      </Typography>
                    ) : item.dependencies && item.dependencies.length > 1 ? (
                      <Tooltip
                        arrow
                        placement="right"
                        title={
                          <Stack spacing={1}>
                            {item.dependencies.map((dependency, index) => (
                              <Typography
                                key={index}
                                variant="body2"
                                color="text.primary"
                              >
                                {dependency}
                              </Typography>
                            ))}
                          </Stack>
                        }
                      >
                        <Typography
                          variant="body2"
                          color={'success.main'}
                          sx={{ cursor: 'pointer' }}
                        >
                          {item.dependencies.length} Dependencies
                        </Typography>
                      </Tooltip>
                    ) : null}
                  </Stack>
                )}
              </Stack>
              {level === 1 && (
                <>
                  <Stack>
                    <Tooltip
                      arrow
                      placement="right"
                      title={item.owner}
                    >
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                        {...stringAvatar(item.owner || 'Unknown')}
                      />
                    </Tooltip>
                  </Stack>
                </>
              )}
            </Stack>
          </AccordionSummary>
          <AccordionDetails>
            {item.type === 'table' ? (
              <Stack px={1.5}>
                <Table
                  className="editable-tasks-drawer noRowBorders standardPadding"
                  sx={{
                    minWidth: 700,
                    '& .MuiTableCell-body:first-child': {
                      width: '350px !important',
                      color: 'text.secondary',
                    },
                  }}
                >
                  <TableBody>
                    {item.content?.map((row, rowIndex) => (
                      <TableRow key={rowIndex}>
                        <TableCell>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <Typography
                              variant="body2"
                              sx={{ color: 'text.primary' }}
                            >
                              {row.label}
                            </Typography>
                            {row.mandatory === true && (
                              <sup
                                className="required-asterisk"
                                style={{ color: 'red' }}
                              >
                                *
                              </sup>
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          {row.type === 'paragraph' || row.type === 'Paragraph' ? (
                            <>
                              <TextField
                                multiline
                                rows={2}
                                variant="filled"
                                placeholder="Enter Description"
                                size="small"
                                type={row.type || 'text'}
                                sx={{
                                  width: '400px',
                                  flexGrow: 1,
                                  '&.MuiTextField-root .MuiInputBase-root:hover': {
                                    borderColor: 'transparent',
                                  },
                                  '& .MuiFormLabel-asterisk': {
                                    color: 'error.main',
                                  },
                                  '& .MuiInputBase-root': {
                                    overflow: 'hidden',
                                  },
                                  '& .MuiFilledInput-input': {
                                    paddingTop: '0px !important',
                                    paddingBottom: '0px !important',
                                    padding: '0px !important',
                                  },
                                  '& .MuiFilledInput-root': {
                                    padding: '8px 8px !important',
                                  },
                                  '& .MuiInputBase-input::placeholder': {
                                    color: 'text.secondary',
                                    opacity: 1,
                                  },
                                }}
                                InputProps={{
                                  endAdornment: (
                                    <SvgIcon
                                      sx={{
                                        fontSize: '16px',
                                        cursor: 'pointer',
                                        color: 'text.secondary',
                                      }}
                                    >
                                      {renderIcon(row.type || 'default')}
                                    </SvgIcon>
                                  ),
                                }}
                              />
                            </>
                          ) : row.type === 'dropdown' || row.type === 'Dropdown' ? (
                            <>
                              <Autocomplete
                                options={[
                                  'Option 1',
                                  'Option 2',
                                  'Option 3',
                                  'Option 4',
                                  'Option 5',
                                ]}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    variant="filled"
                                    size="small"
                                    placeholder="Select Option"
                                    type={row.type || 'text'}
                                    sx={{
                                      width: '400px',
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'transparent',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden',
                                      },
                                      '& .MuiFilledInput-input': {
                                        paddingTop: '0px !important',
                                        paddingBottom: '0px !important',
                                        padding: '0px !important',
                                      },
                                      '& .MuiFilledInput-root': {
                                        padding: '8px 8px !important',
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: 'text.secondary',
                                        opacity: 1,
                                      },
                                    }}
                                    InputProps={{
                                      ...params.InputProps,
                                      endAdornment: (
                                        <SvgIcon
                                          sx={{
                                            fontSize: '16px',
                                            cursor: 'pointer',
                                            color: 'text.secondary',
                                          }}
                                        >
                                          {renderIcon(row.type || 'default')}
                                        </SvgIcon>
                                      ),
                                    }}
                                  />
                                )}
                              />
                            </>
                          ) : row.type === 'document' || row.type === 'Document' ? (
                            <>
                              <FileDropzone
                                accept={{ 'image/*, document/*': [] }}
                                caption="(Maximum 10MB)"
                                width={400}
                                uploaderText="Choose a file or drag here"
                                files={files}
                                onDrop={handleFilesDrop}
                                onRemove={handleFileRemove}
                                onRemoveAll={handleFilesRemoveAll}
                              />
                            </>
                          ) : (
                            <>
                              <TextField
                                type={row.type || 'text'}
                                variant="filled"
                                placeholder="Enter Value"
                                size="small"
                                sx={{
                                  width: '400px',
                                  flexGrow: 1,
                                  '&.MuiTextField-root .MuiInputBase-root:hover': {
                                    borderColor: 'transparent',
                                  },
                                  '& .MuiFormLabel-asterisk': {
                                    color: 'error.main',
                                  },
                                  '& .MuiInputBase-root': {
                                    overflow: 'hidden',
                                  },
                                  '& .MuiFilledInput-input': {
                                    paddingTop: '0px !important',
                                    paddingBottom: '0px !important',
                                    padding: '0px !important',
                                  },
                                  '& .MuiFilledInput-root': {
                                    padding: '8px 8px !important',
                                  },
                                  '& .MuiInputBase-input::placeholder': {
                                    color: 'text.secondary',
                                    opacity: 1,
                                  },
                                }}
                                InputProps={{
                                  endAdornment:
                                    row.type !== 'date' && row.type !== 'Date' ? (
                                      <SvgIcon
                                        sx={{
                                          fontSize: '16px',
                                          cursor: 'pointer',
                                          color: 'text.secondary',
                                        }}
                                      >
                                        {renderIcon(row.type || 'default')}
                                      </SvgIcon>
                                    ) : null,
                                }}
                              />
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Stack>
            ) : item.children ? (
              <Stack px={1.5}>{renderAccordion(item.children, level + 1)}</Stack>
            ) : null}
          </AccordionDetails>
        </Accordion>
      );
    });
  };

  return <div>{renderAccordion(data)}</div>;
};

export default GenericAccordionV2;
