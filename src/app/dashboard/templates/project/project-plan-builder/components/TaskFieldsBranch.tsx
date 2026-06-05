'use client';

/* eslint-disable no-unused-vars, @typescript-eslint/no-explicit-any */
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faRectangleList, faTrash, faGear, faPlusCircle, faChevronDown, faChevronUp, faGripDotsVertical, faWindow, faInputNumeric, faCheckDouble, faLink, faHashtag, faParagraph, faPhone, faCircleDollar, faCalendar, faBinary, faFileArrowUp, faListDropdown, faEnvelope } from '@fortawesome/pro-light-svg-icons';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import { Accordion, AccordionDetails, AccordionSummary, Switch, Table, TableBody, TableCell, TableRow, Autocomplete, Menu, MenuItem, Button, IconButton, Chip, Box, Stack, Card, TextField, Typography, Divider, SvgIcon, OutlinedInput, InputAdornment, FormControlLabel, Tooltip, Checkbox, Tabs, Tab, ToggleButton, ToggleButtonGroup, FormControl, RadioGroup, Radio, FormGroup, Alert } from '@mui/material';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { faPersonWalkingLuggage } from '@fortawesome/pro-regular-svg-icons';
import { faAsterisk } from '@fortawesome/pro-solid-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { FileDropzone } from 'src/components/file-dropzone';
import { SectionTree } from './SectionTree';
import { FieldRow } from './FieldRow';
import { RightSettingsPanel } from './RightSettingsPanel';
import { CustomTabPanel, a11yProps } from './BlankPlanTabs';
import type { BlankPlanContext } from './BlankPlanTypes';

interface TaskFieldsBranchProps {
  context: BlankPlanContext;
  accordionId: string;
  accordionChildId: string;
}

export function TaskFieldsBranch({
  context,
  accordionId,
  accordionChildId,
}: TaskFieldsBranchProps) {
  const { projectsList, menuOptions, freeEmailDomains, fileTypes, fileTypeMap, countryCodes, currencies, accordionData, resetForm, isStep, setStep, isStepMethod, setStepMethod, templateTitle, templateDescription, viewRightPanel, setViewRightPanel, showPlusIcon, setViewModeOnly, isViewModeOnly, setEditMode, isEditMode, showSnackbar, loading, router, theme, laptopSmallSize, tabletSize, laptopSize, macSize, queryRef, accordionFieldWidth, accordionX_Padding, selectedProject, setSelectedProject, selectedDescription, setSelectedDescription, projectPlanName, setProjectPlanName, Description, setDescription, isEditingTitle, setIsEditingTitle, isEditingDescription, setIsEditingDescription, data, setData, selectedAccordionId, setSelectedAccordionId, sectionTitles, setSectionTitles, taskTitles, setTaskTitles, fieldTitles, setFieldTitles, fieldHelperText, setFieldHelperText, fieldHoverText, setFieldHoverText, fieldPlaceHolder, setFieldPlaceHolder, confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder, confirmationEmailFieldValues, setConfirmationEmailFieldValues, modifiedHelperTextFields, setModifiedHelperTextFields, modifiedPlaceHolderFields, setModifiedPlaceHolderFields, isReadOnly, setIsReadOnly, isHideField, setIsHideField, timeField, setTimeField, isFreeAddresses, setIsFreeAddresses, emailError, setEmailError, confirmationEmailField, setConfirmationEmailField, specialCharacterField, setSpecialCharacterField, isNegativeValues, setIsNegativeValues, maxFieldLength, setMaxFieldLength, maxDecimalLength, setMaxDecimalLength, maxPhoneLength, setMaxPhoneLength, fileType, setFileType, countryCode, setCountryCode, selectedCurrency, setSelectedCurrency, editableLabel, setEditableLabel, currentLabel, setCurrentLabel, isEditing, setIsEditing, expandedAccordion, setExpandedAccordion, accordionsLevel0, setAccordionsLevel0, accordionsLevel1, setAccordionsLevel1, textValues, setTextValues, editableText, setEditableText, fieldValues, setFieldValues, requiredField, setRequiredField, hoveredId, setHoveredId, selectedField, setSelectedField, titlePropertiesOpen, setTitlePropertiesOpen, sectionPropertiesOpen, setSectionPropertiesOpen, taskPropertiesOpen, setTaskPropertiesOpen, fieldPropertiesOpen, setFieldPropertiesOpen, hoverBlock, setHoverBlock, durationType, setDurationType, PD_Task, setPD_Task, UG_Approvals, setUG_Approvals, isFieldType, setFieldType, showMenu, setShowMenu, menuAnchor, setMenuAnchor, accordionID, setAccordionID, activeParent, setActiveParent, value, setValue, defaultDateToggle, setDefaultDateToggle, dropdownSourceToggle, setDropdownSourceToggle, defaultTimeToggle, setDefaultTimeToggle, systemOptions, selectedSystemValue, setSelectedSystemValue, userDefinedOptions, setUserDefinedOptions, inputValue, setInputValue, selectedUserValue, setSelectedUserValue, getAccordionFieldWidth, getAccordionX_Padding, getFieldLabel, getFieldIcon, handleBlurTitle, handleBlurDescription, handleKeyPress, reorder, handleDragEnd, handleSaveLabel, handleEditLabel, handleRequiredToggle, handleReadOnlyToggle, handleHideFieldToggle, handleConfirmationEmailToggle, handleTimeFieldToggle, handleSpecialCharacterToggle, handleNegativeValuesToggle, getDirectChildCount, getChildCount, handleFreeAddressesToggle, handleKeyDown, handleMenuSelect, handleAccordionToggle, addNewAccordion, addNewAccordionChild, deleteAccordion, handleDoubleClick, handleBlur, handleChange, handleChangeFieldValue, handleChangeSectionTitle, handleChangeTaskTitle, handleChangeFieldTitle, handleChangeCountryCode, handleChangeCurrencySymbol, handleChangeFieldHelperText, handleChangeFieldHoverText, handleChangeFieldPlaceHolder, handleChangeConfirmationEmailPlaceHolder, handleChangeMaxFieldLength, handleChangeMaxDecimalLength, handleChangeMaxPhoneLength, handleChangeFileType, handleProjectPlanChange, handleDescriptionChange, handleAddUserDefinedOption, validateEmail, handleTabChange, handleDateToggleChange, handleDropdownSourceToggleChange, handleTimeToggleChange } = context;

  return (
    <>
                                                                          {accordionsLevel1[
                                                                            accordionChildId
                                                                          ] &&
                                                                          accordionsLevel1[
                                                                            accordionChildId
                                                                          ].length > 0 ? (
                                                                            <>
                                                                              <Droppable
                                                                                droppableId={`FIELD-${accordionChildId}`}
                                                                                type={`FIELD-${accordionChildId}`}
                                                                              >
                                                                                {(provided) => (
                                                                                  <div
                                                                                    ref={
                                                                                      provided.innerRef
                                                                                    }
                                                                                    {...provided.droppableProps}
                                                                                  >
                                                                                    {accordionsLevel1[
                                                                                      accordionChildId
                                                                                    ]?.map(
                                                                                      (
                                                                                        fieldId,
                                                                                        fieldIndex
                                                                                      ) => (
                                                                                        <div
                                                                                          key={
                                                                                            fieldId
                                                                                          }
                                                                                        >
                                                                                          <Stack
                                                                                            ml={2}
                                                                                            pl={4.5}
                                                                                          >
                                                                                            <Table
                                                                                              className=" noRowBorders "
                                                                                              sx={{
                                                                                                minWidth: { xs: 'auto', sm: 700 },
                                                                                                '& .MuiTableCell-body:first-child':
                                                                                                  {
                                                                                                    width:
                                                                                                      '200px !important',
                                                                                                    color:
                                                                                                      'text.secondary',
                                                                                                  },
                                                                                              }}
                                                                                            >
                                                                                              <TableBody>
                                                                                                <Draggable
                                                                                                  key={
                                                                                                    fieldId
                                                                                                  }
                                                                                                  draggableId={
                                                                                                    fieldId
                                                                                                  }
                                                                                                  index={
                                                                                                    fieldIndex
                                                                                                  }
                                                                                                >
                                                                                                  {(
                                                                                                    provided
                                                                                                  ) => (
                                                                                                    <Tooltip
                                                                                                      title={
                                                                                                        fieldHoverText[
                                                                                                          fieldId
                                                                                                        ] ||
                                                                                                        ''
                                                                                                        // getFieldLabel(
                                                                                                        //   fieldId
                                                                                                        // )
                                                                                                      }
                                                                                                      arrow
                                                                                                      placement="left"
                                                                                                    >
                                                                                                      <TableRow
                                                                                                        ref={
                                                                                                          provided.innerRef
                                                                                                        }
                                                                                                        {...provided.draggableProps}
                                                                                                        {...provided.dragHandleProps}
                                                                                                        onMouseEnter={() =>
                                                                                                          setHoveredId(
                                                                                                            fieldId
                                                                                                          )
                                                                                                        }
                                                                                                        onMouseLeave={() =>
                                                                                                          setHoveredId(
                                                                                                            null
                                                                                                          )
                                                                                                        }
                                                                                                        onMouseDown={() => {
                                                                                                          // Trigger selection on touch/click/hold
                                                                                                          setSelectedField(
                                                                                                            fieldId
                                                                                                          );
                                                                                                          setFieldType(
                                                                                                            fieldId
                                                                                                          );
                                                                                                          setTitlePropertiesOpen(
                                                                                                            false
                                                                                                          );
                                                                                                          setSectionPropertiesOpen(
                                                                                                            false
                                                                                                          );
                                                                                                          setTaskPropertiesOpen(
                                                                                                            false
                                                                                                          );
                                                                                                          if (
                                                                                                            fieldPropertiesOpen ===
                                                                                                            false
                                                                                                          ) {
                                                                                                            setFieldPropertiesOpen(
                                                                                                              true
                                                                                                            );
                                                                                                          }
                                                                                                          setSelectedAccordionId(
                                                                                                            fieldId
                                                                                                          );
                                                                                                        }}
                                                                                                        sx={{
                                                                                                          border:
                                                                                                            selectedField ===
                                                                                                            fieldId
                                                                                                              ? '1px solid'
                                                                                                              : '1px solid',
                                                                                                          borderColor:
                                                                                                            selectedField ===
                                                                                                            fieldId
                                                                                                              ? 'primary.main'
                                                                                                              : 'transparent',
                                                                                                          height:
                                                                                                            'auto',
                                                                                                          borderRadius:
                                                                                                            '12px',
                                                                                                          cursor:
                                                                                                            'pointer',
                                                                                                        }}
                                                                                                      >
                                                                                                        <TableCell>
                                                                                                          <Stack
                                                                                                            direction="row"
                                                                                                            alignItems="center"
                                                                                                            ml={
                                                                                                              0.5
                                                                                                            }
                                                                                                            gap={
                                                                                                              1.5
                                                                                                            }
                                                                                                          >
                                                                                                            <IconButton
                                                                                                              sx={{
                                                                                                                opacity:
                                                                                                                  hoveredId ===
                                                                                                                  fieldId
                                                                                                                    ? 1
                                                                                                                    : 0,
                                                                                                                transition:
                                                                                                                  'opacity 0.01s ease',
                                                                                                              }}
                                                                                                              onClick={(
                                                                                                                e
                                                                                                              ) => {
                                                                                                                setMenuAnchor(
                                                                                                                  e.currentTarget
                                                                                                                );
                                                                                                                setShowMenu(
                                                                                                                  55
                                                                                                                );
                                                                                                                setActiveParent(
                                                                                                                  accordionChildId
                                                                                                                );
                                                                                                              }}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faPlus
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                            <Stack
                                                                                                              direction="row"
                                                                                                              alignItems="center"
                                                                                                              gap={
                                                                                                                0.5
                                                                                                              }
                                                                                                            >
                                                                                                              {editableText[
                                                                                                                fieldId
                                                                                                              ] ? (
                                                                                                                <TextField
                                                                                                                  fullWidth
                                                                                                                  autoFocus
                                                                                                                  variant="outlined"
                                                                                                                  size="small"
                                                                                                                  value={
                                                                                                                    fieldTitles[
                                                                                                                      fieldId
                                                                                                                    ] ||
                                                                                                                    textValues[
                                                                                                                      fieldId
                                                                                                                    ] ||
                                                                                                                    ''
                                                                                                                  }
                                                                                                                  onChange={(
                                                                                                                    e
                                                                                                                  ) =>
                                                                                                                    handleChangeFieldTitle(
                                                                                                                      e,
                                                                                                                      fieldId
                                                                                                                    )
                                                                                                                  }
                                                                                                                  onBlur={() =>
                                                                                                                    handleBlur(
                                                                                                                      fieldId
                                                                                                                    )
                                                                                                                  }
                                                                                                                  InputProps={{
                                                                                                                    style:
                                                                                                                      {
                                                                                                                        fontSize:
                                                                                                                          '1rem',
                                                                                                                        color:
                                                                                                                          '#000',
                                                                                                                      },
                                                                                                                  }}
                                                                                                                  sx={{
                                                                                                                    flexGrow: 1,
                                                                                                                    '&.MuiTextField-root .MuiInputBase-root':
                                                                                                                      {
                                                                                                                        borderColor:
                                                                                                                          'transparent',
                                                                                                                      },
                                                                                                                    '&.MuiTextField-root .MuiInputBase-root:hover':
                                                                                                                      {
                                                                                                                        borderColor:
                                                                                                                          'transparent',
                                                                                                                      },
                                                                                                                    '& .MuiFormLabel-asterisk':
                                                                                                                      {
                                                                                                                        color:
                                                                                                                          'error.main',
                                                                                                                      },
                                                                                                                    '& .MuiInputBase-root':
                                                                                                                      {
                                                                                                                        overflow:
                                                                                                                          'hidden',
                                                                                                                      },
                                                                                                                    '& .MuiFilledInput-input':
                                                                                                                      {
                                                                                                                        paddingTop:
                                                                                                                          '14px !important',
                                                                                                                        paddingBottom:
                                                                                                                          '14px !important',
                                                                                                                      },
                                                                                                                    '& .MuiInputBase-input::placeholder':
                                                                                                                      {
                                                                                                                        color:
                                                                                                                          'success.main',
                                                                                                                        opacity: 1,
                                                                                                                      },
                                                                                                                  }}
                                                                                                                />
                                                                                                              ) : (
                                                                                                                <Typography
                                                                                                                  color={
                                                                                                                    'text.secondary'
                                                                                                                  }
                                                                                                                  variant="body2"
                                                                                                                  onDoubleClick={() =>
                                                                                                                    handleDoubleClick(
                                                                                                                      fieldId
                                                                                                                    )
                                                                                                                  }
                                                                                                                >
                                                                                                                  {fieldTitles[
                                                                                                                    fieldId
                                                                                                                  ] ||
                                                                                                                    textValues[
                                                                                                                      fieldId
                                                                                                                    ] ||
                                                                                                                    getFieldLabel(
                                                                                                                      fieldId
                                                                                                                    )}
                                                                                                                </Typography>
                                                                                                              )}
                                                                                                              {requiredField[
                                                                                                                fieldId
                                                                                                              ] && (
                                                                                                                <sup
                                                                                                                  className="required-asterisk"
                                                                                                                  style={{
                                                                                                                    color:
                                                                                                                      'red',
                                                                                                                  }}
                                                                                                                >
                                                                                                                  *
                                                                                                                </sup>
                                                                                                              )}
                                                                                                            </Stack>
                                                                                                          </Stack>
                                                                                                        </TableCell>

                                                                                                        <TableCell
                                                                                                          sx={{
                                                                                                            width: accordionFieldWidth,
                                                                                                          }}
                                                                                                        >
                                                                                                          <Stack
                                                                                                            direction="row"
                                                                                                            alignItems="center"
                                                                                                            gap={
                                                                                                              1
                                                                                                            }
                                                                                                          >
                                                                                                            <Box
                                                                                                              sx={{
                                                                                                                position:
                                                                                                                  'relative',
                                                                                                                width:
                                                                                                                  '100%',
                                                                                                              }}
                                                                                                            >
                                                                                                              {fieldId.includes(
                                                                                                                '_document'
                                                                                                              ) ? (
                                                                                                                <>
                                                                                                                  <FileDropzone
                                                                                                                    accept={fileType[
                                                                                                                      fieldId
                                                                                                                    ]?.reduce(
                                                                                                                      (
                                                                                                                        acc,
                                                                                                                        type
                                                                                                                      ) => {
                                                                                                                        // Ensure that `type` is always a valid key in `fileTypeMap`
                                                                                                                        const mimeType =
                                                                                                                          fileTypeMap[
                                                                                                                            type
                                                                                                                          ];
                                                                                                                        if (
                                                                                                                          mimeType
                                                                                                                        ) {
                                                                                                                          acc[
                                                                                                                            mimeType
                                                                                                                          ] =
                                                                                                                            [];
                                                                                                                        }
                                                                                                                        return acc;
                                                                                                                      },
                                                                                                                      {} as Record<
                                                                                                                        string,
                                                                                                                        []
                                                                                                                      >
                                                                                                                    )} // Type the accumulator to ensure it's a Record<string, []>
                                                                                                                    caption={
                                                                                                                      'Max size: 10MB'
                                                                                                                    }
                                                                                                                    width={
                                                                                                                      434
                                                                                                                    }
                                                                                                                    uploaderText="Choose a file or drag here"
                                                                                                                  />
                                                                                                                  <Typography
                                                                                                                    color="text.secondary"
                                                                                                                    // variant="body2"
                                                                                                                    sx={{
                                                                                                                      marginTop:
                                                                                                                        '8px',
                                                                                                                      fontSize:
                                                                                                                        '0.75rem',
                                                                                                                      fontWeight: 500,
                                                                                                                    }}
                                                                                                                  >
                                                                                                                    {modifiedHelperTextFields[
                                                                                                                      fieldId
                                                                                                                    ]
                                                                                                                      ? fieldHelperText[
                                                                                                                          fieldId
                                                                                                                        ] // Show modified helper text if it exists
                                                                                                                      : getFieldLabel(
                                                                                                                          fieldId
                                                                                                                        )}
                                                                                                                  </Typography>
                                                                                                                </>
                                                                                                              ) : (
                                                                                                                <>
                                                                                                                  <TextField
                                                                                                                    fullWidth
                                                                                                                    placeholder={
                                                                                                                      modifiedPlaceHolderFields[
                                                                                                                        fieldId
                                                                                                                      ]
                                                                                                                        ? fieldPlaceHolder[
                                                                                                                            fieldId
                                                                                                                          ] // Show modified placeholder text if it exists
                                                                                                                        : getFieldLabel(
                                                                                                                            fieldId
                                                                                                                          ) // Show the default placeholder text otherwise
                                                                                                                    }
                                                                                                                    value={
                                                                                                                      fieldValues[
                                                                                                                        fieldId
                                                                                                                      ] ||
                                                                                                                      ''
                                                                                                                    }
                                                                                                                    helperText={
                                                                                                                      fieldId &&
                                                                                                                      confirmationEmailField[
                                                                                                                        fieldId
                                                                                                                      ]
                                                                                                                        ? '' // Hide helper text for the email field when confirmationEmailField is checked
                                                                                                                        : fieldId.includes(
                                                                                                                            '_email'
                                                                                                                          )
                                                                                                                        ? modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                          ? fieldHelperText[
                                                                                                                              fieldId
                                                                                                                            ] // Show modified helper text if it exists
                                                                                                                          : 'example@sample.com' // Show initial default helper text for email fields
                                                                                                                        : modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                        ? fieldHelperText[
                                                                                                                            fieldId
                                                                                                                          ] // Show modified helper text if it exists
                                                                                                                        : getFieldLabel(
                                                                                                                            fieldId
                                                                                                                          ) // Show the default helper text otherwise
                                                                                                                    }
                                                                                                                    disabled={
                                                                                                                      isReadOnly[
                                                                                                                        fieldId
                                                                                                                      ]
                                                                                                                    }
                                                                                                                    onChange={(
                                                                                                                      e
                                                                                                                    ) =>
                                                                                                                      handleChangeFieldValue(
                                                                                                                        e,
                                                                                                                        fieldId
                                                                                                                      )
                                                                                                                    }
                                                                                                                    type={
                                                                                                                      fieldId.includes(
                                                                                                                        '_phone'
                                                                                                                      )
                                                                                                                        ? 'tel'
                                                                                                                        : fieldId.includes(
                                                                                                                            '_number'
                                                                                                                          ) ||
                                                                                                                          fieldId.includes(
                                                                                                                            '_currency'
                                                                                                                          ) ||
                                                                                                                          fieldId.includes(
                                                                                                                            '_decimal'
                                                                                                                          )
                                                                                                                        ? 'number'
                                                                                                                        : fieldId.includes(
                                                                                                                            '_date'
                                                                                                                          )
                                                                                                                        ? 'date'
                                                                                                                        : fieldId.includes(
                                                                                                                            '_email'
                                                                                                                          )
                                                                                                                        ? 'email'
                                                                                                                        : 'text'
                                                                                                                    }
                                                                                                                    inputProps={{
                                                                                                                      pattern:
                                                                                                                        fieldId.includes(
                                                                                                                          '_phone'
                                                                                                                        )
                                                                                                                          ? '^+?(1|44|92|91|61)[s-()]?[0-9]{1,4}[s-()]?[0-9]{3}[s-()]?[0-9]{3}[s-()]?[0-9]{3}$' // phone number pattern
                                                                                                                          : undefined,
                                                                                                                      maxLength:
                                                                                                                        fieldId.includes(
                                                                                                                          '_phone'
                                                                                                                        )
                                                                                                                          ? 15
                                                                                                                          : undefined, // Max length for phone numbers
                                                                                                                    }}
                                                                                                                    InputProps={{
                                                                                                                      endAdornment:
                                                                                                                        getFieldIcon(
                                                                                                                          fieldId
                                                                                                                        ) ? (
                                                                                                                          <InputAdornment position="end">
                                                                                                                            <FontAwesomeIcon
                                                                                                                              icon={
                                                                                                                                getFieldIcon(
                                                                                                                                  fieldId
                                                                                                                                ) as IconProp
                                                                                                                              } // Type assertion to ensure compatibility
                                                                                                                              style={{
                                                                                                                                color:
                                                                                                                                  '#555',
                                                                                                                                marginRight:
                                                                                                                                  '8px',
                                                                                                                              }}
                                                                                                                            />
                                                                                                                          </InputAdornment>
                                                                                                                        ) : null,
                                                                                                                      style:
                                                                                                                        {
                                                                                                                          fontSize:
                                                                                                                            '1rem',
                                                                                                                          color:
                                                                                                                            '#000',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                    sx={{
                                                                                                                      width:
                                                                                                                        '100%',
                                                                                                                      flexGrow: 1,
                                                                                                                      '& .MuiFormLabel-asterisk':
                                                                                                                        {
                                                                                                                          color:
                                                                                                                            'error.main',
                                                                                                                        },
                                                                                                                      '& .MuiInputBase-root':
                                                                                                                        {
                                                                                                                          overflow:
                                                                                                                            'hidden',
                                                                                                                        },
                                                                                                                      '& .MuiFilledInput-input':
                                                                                                                        {
                                                                                                                          paddingTop:
                                                                                                                            '14px !important',
                                                                                                                          paddingBottom:
                                                                                                                            '14px !important',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                  />
                                                                                                                </>
                                                                                                              )}
                                                                                                              {/* Conditionally render a second TextField if confirmationEmailField is true */}
                                                                                                              {fieldId &&
                                                                                                                confirmationEmailField[
                                                                                                                  fieldId
                                                                                                                ] && (
                                                                                                                  <TextField
                                                                                                                    fullWidth
                                                                                                                    placeholder={
                                                                                                                      confirmationEmailPlaceHolder[
                                                                                                                        fieldId
                                                                                                                      ] ||
                                                                                                                      'Confirmation Email'
                                                                                                                    }
                                                                                                                    value={
                                                                                                                      confirmationEmailFieldValues[
                                                                                                                        fieldId
                                                                                                                      ] ||
                                                                                                                      ''
                                                                                                                    }
                                                                                                                    helperText={
                                                                                                                      fieldId.includes(
                                                                                                                        '_email'
                                                                                                                      )
                                                                                                                        ? modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                          ? fieldHelperText[
                                                                                                                              fieldId
                                                                                                                            ] // Show modified helper text if it exists
                                                                                                                          : 'example@sample.com'
                                                                                                                        : ''
                                                                                                                    }
                                                                                                                    onChange={(
                                                                                                                      e
                                                                                                                    ) => {
                                                                                                                      const {
                                                                                                                        value,
                                                                                                                      } =
                                                                                                                        e.target;
                                                                                                                      setConfirmationEmailFieldValues(
                                                                                                                        (
                                                                                                                          prev
                                                                                                                        ) => ({
                                                                                                                          ...prev,
                                                                                                                          [fieldId]:
                                                                                                                            value,
                                                                                                                        })
                                                                                                                      );
                                                                                                                    }}
                                                                                                                    onBlur={() =>
                                                                                                                      fieldId &&
                                                                                                                      handleBlur(
                                                                                                                        fieldId
                                                                                                                      )
                                                                                                                    }
                                                                                                                    InputProps={{
                                                                                                                      style:
                                                                                                                        {
                                                                                                                          fontSize:
                                                                                                                            '1rem',
                                                                                                                          color:
                                                                                                                            '#000',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                    sx={{
                                                                                                                      width:
                                                                                                                        '100%',
                                                                                                                      marginTop:
                                                                                                                        '10px', // Add margin top to the confirmation email field
                                                                                                                      flexGrow: 1,
                                                                                                                      '& .MuiFormLabel-asterisk':
                                                                                                                        {
                                                                                                                          color:
                                                                                                                            'error.main',
                                                                                                                        },
                                                                                                                      '& .MuiInputBase-root':
                                                                                                                        {
                                                                                                                          overflow:
                                                                                                                            'hidden',
                                                                                                                        },
                                                                                                                      '& .MuiFilledInput-input':
                                                                                                                        {
                                                                                                                          paddingTop:
                                                                                                                            '14px !important',
                                                                                                                          paddingBottom:
                                                                                                                            '14px !important',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                  />
                                                                                                                )}
                                                                                                              {/*  Conditionally render the time input field  */}
                                                                                                              {timeField[
                                                                                                                fieldId
                                                                                                              ] &&
                                                                                                                fieldId.includes(
                                                                                                                  '_date'
                                                                                                                ) && (
                                                                                                                  <TextField
                                                                                                                    fullWidth
                                                                                                                    type="time"
                                                                                                                    value={
                                                                                                                      fieldValues[
                                                                                                                        `${fieldId}_time`
                                                                                                                      ] ||
                                                                                                                      ''
                                                                                                                    }
                                                                                                                    helperText={
                                                                                                                      fieldId.includes(
                                                                                                                        '_email'
                                                                                                                      )
                                                                                                                        ? modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                          ? fieldHelperText[
                                                                                                                              fieldId
                                                                                                                            ] // Show modified helper text if it exists
                                                                                                                          : 'example@sample.com'
                                                                                                                        : ''
                                                                                                                    }
                                                                                                                    onChange={(
                                                                                                                      e
                                                                                                                    ) =>
                                                                                                                      handleChangeFieldValue(
                                                                                                                        e,
                                                                                                                        `${fieldId}_time`
                                                                                                                      )
                                                                                                                    }
                                                                                                                    InputProps={{
                                                                                                                      style:
                                                                                                                        {
                                                                                                                          fontSize:
                                                                                                                            '1rem',
                                                                                                                          color:
                                                                                                                            '#000',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                    sx={{
                                                                                                                      width:
                                                                                                                        '100%',
                                                                                                                      marginTop:
                                                                                                                        '10px', // Add margin top to the confirmation email field
                                                                                                                      flexGrow: 1,
                                                                                                                      '& .MuiFormLabel-asterisk':
                                                                                                                        {
                                                                                                                          color:
                                                                                                                            'error.main',
                                                                                                                        },
                                                                                                                      '& .MuiInputBase-root':
                                                                                                                        {
                                                                                                                          overflow:
                                                                                                                            'hidden',
                                                                                                                        },
                                                                                                                      '& .MuiFilledInput-input':
                                                                                                                        {
                                                                                                                          paddingTop:
                                                                                                                            '14px !important',
                                                                                                                          paddingBottom:
                                                                                                                            '14px !important',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                  />
                                                                                                                )}
                                                                                                              {emailError[
                                                                                                                fieldId
                                                                                                              ] && (
                                                                                                                <Alert
                                                                                                                  severity="error"
                                                                                                                  sx={{
                                                                                                                    mt: 1,
                                                                                                                    backgroundColor:
                                                                                                                      '#FDECEA',
                                                                                                                    border:
                                                                                                                      '1px solid #F44336',
                                                                                                                    color:
                                                                                                                      '#D32F2F',
                                                                                                                    fontSize:
                                                                                                                      '12px',
                                                                                                                    borderRadius:
                                                                                                                      '8px',
                                                                                                                    padding:
                                                                                                                      '8px',
                                                                                                                    display:
                                                                                                                      'flex',
                                                                                                                    alignItems:
                                                                                                                      'center',
                                                                                                                  }}
                                                                                                                >
                                                                                                                  Free
                                                                                                                  email
                                                                                                                  accounts
                                                                                                                  are
                                                                                                                  not
                                                                                                                  allowed.
                                                                                                                </Alert>
                                                                                                              )}
                                                                                                              {isHideField[
                                                                                                                fieldId
                                                                                                              ] && (
                                                                                                                <Alert
                                                                                                                  severity="warning"
                                                                                                                  sx={{
                                                                                                                    mt: 1,
                                                                                                                    backgroundColor:
                                                                                                                      '#FFF9E6',
                                                                                                                    border:
                                                                                                                      '1px solid #F5C518',
                                                                                                                    color:
                                                                                                                      '#5C3B00',
                                                                                                                    fontSize:
                                                                                                                      '12px',
                                                                                                                    borderRadius:
                                                                                                                      '8px',
                                                                                                                    padding:
                                                                                                                      '8px',
                                                                                                                    display:
                                                                                                                      'flex',
                                                                                                                    alignItems:
                                                                                                                      'center',
                                                                                                                  }}
                                                                                                                >
                                                                                                                  This
                                                                                                                  field
                                                                                                                  is
                                                                                                                  hidden
                                                                                                                  and
                                                                                                                  will
                                                                                                                  not
                                                                                                                  be
                                                                                                                  seen
                                                                                                                  on
                                                                                                                  the
                                                                                                                  form
                                                                                                                </Alert>
                                                                                                              )}
                                                                                                            </Box>
                                                                                                            <Checkbox
                                                                                                              sx={{
                                                                                                                opacity:
                                                                                                                  hoveredId ===
                                                                                                                  fieldId
                                                                                                                    ? 1
                                                                                                                    : 0,
                                                                                                                transition:
                                                                                                                  'opacity 0.01s ease',
                                                                                                                color:
                                                                                                                  'text.secondary',
                                                                                                                '&.Mui-checked':
                                                                                                                  {
                                                                                                                    color:
                                                                                                                      'error.main',
                                                                                                                  },
                                                                                                              }}
                                                                                                              icon={
                                                                                                                <FontAwesomeIcon
                                                                                                                  icon={
                                                                                                                    faAsterisk
                                                                                                                  }
                                                                                                                />
                                                                                                              }
                                                                                                              checkedIcon={
                                                                                                                <FontAwesomeIcon
                                                                                                                  icon={
                                                                                                                    faAsterisk
                                                                                                                  }
                                                                                                                />
                                                                                                              }
                                                                                                              checked={
                                                                                                                !!requiredField[
                                                                                                                  fieldId
                                                                                                                ]
                                                                                                              }
                                                                                                              onChange={() =>
                                                                                                                handleRequiredToggle(
                                                                                                                  fieldId
                                                                                                                )
                                                                                                              }
                                                                                                            />
                                                                                                          </Stack>
                                                                                                        </TableCell>
                                                                                                        <TableCell>
                                                                                                          <Stack
                                                                                                            direction="row"
                                                                                                            justifyContent="flex-end"
                                                                                                            gap={
                                                                                                              1
                                                                                                            }
                                                                                                            sx={{
                                                                                                              display:
                                                                                                                hoveredId ===
                                                                                                                fieldId
                                                                                                                  ? 'flex'
                                                                                                                  : 'none',
                                                                                                            }}
                                                                                                          >
                                                                                                            <IconButton
                                                                                                              onClick={() => {
                                                                                                                deleteAccordion(
                                                                                                                  fieldId,
                                                                                                                  1
                                                                                                                );
                                                                                                                // Remove the corresponding section title
                                                                                                                setFieldTitles(
                                                                                                                  (
                                                                                                                    prevTitles
                                                                                                                  ) => {
                                                                                                                    const updatedTitles =
                                                                                                                      {
                                                                                                                        ...prevTitles,
                                                                                                                      };
                                                                                                                    delete updatedTitles[
                                                                                                                      fieldId
                                                                                                                    ]; // Remove the title for the deleted accordion
                                                                                                                    return updatedTitles;
                                                                                                                  }
                                                                                                                );
                                                                                                              }}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faTrash
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                            <IconButton
                                                                                                              onClick={() => {
                                                                                                                setSelectedField(
                                                                                                                  fieldId
                                                                                                                );
                                                                                                                setTitlePropertiesOpen(
                                                                                                                  false
                                                                                                                );
                                                                                                                setSectionPropertiesOpen(
                                                                                                                  false
                                                                                                                );
                                                                                                                setTaskPropertiesOpen(
                                                                                                                  false
                                                                                                                );
                                                                                                                if (
                                                                                                                  fieldPropertiesOpen ===
                                                                                                                  false
                                                                                                                ) {
                                                                                                                  setFieldPropertiesOpen(
                                                                                                                    true
                                                                                                                  );
                                                                                                                }
                                                                                                                setSelectedAccordionId(
                                                                                                                  fieldId
                                                                                                                );
                                                                                                              }}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faGear
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                            <IconButton
                                                                                                              {...provided.dragHandleProps}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faGripDotsVertical
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                          </Stack>
                                                                                                        </TableCell>
                                                                                                      </TableRow>
                                                                                                    </Tooltip>
                                                                                                  )}
                                                                                                </Draggable>
                                                                                              </TableBody>
                                                                                            </Table>
                                                                                          </Stack>
                                                                                        </div>
                                                                                      )
                                                                                    )}
                                                                                    {
                                                                                      provided.placeholder
                                                                                    }
                                                                                  </div>
                                                                                )}
                                                                              </Droppable>
                                                                            </>
                                                                          ) : (
                                                                            <>
                                                                              <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                justifyContent="center"
                                                                                gap={0.5}
                                                                                my={1}
                                                                                mx={2}
                                                                                pl={7}
                                                                              >
                                                                                <IconButton
                                                                                  onClick={(e) => {
                                                                                    setMenuAnchor(
                                                                                      e.currentTarget
                                                                                    );
                                                                                    setShowMenu(5);
                                                                                    setActiveParent(
                                                                                      accordionChildId
                                                                                    );
                                                                                  }}
                                                                                >
                                                                                  <FontAwesomeIcon
                                                                                    icon={faPlus}
                                                                                    fontSize="20px"
                                                                                  />
                                                                                </IconButton>
                                                                                {/* Field Blocks 5 */}
                                                                                <TextField
                                                                                  fullWidth
                                                                                  onKeyDown={(
                                                                                    e
                                                                                  ) => {
                                                                                    handleKeyDown(
                                                                                      e,
                                                                                      accordionChildId
                                                                                    );
                                                                                    setShowMenu(5);
                                                                                  }}
                                                                                  placeholder='Type "/" to insert Add Section'
                                                                                  autoFocus
                                                                                  variant="outlined"
                                                                                  size="small"
                                                                                  sx={{
                                                                                    flexGrow: 1,
                                                                                    '& .MuiOutlinedInput-root':
                                                                                      {
                                                                                        '& fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&:hover fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&.Mui-focused fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                      },
                                                                                    '& .MuiOutlinedInput-input':
                                                                                      {
                                                                                        padding:
                                                                                          '8px !important',
                                                                                      },
                                                                                    '& .MuiInputBase-root':
                                                                                      {
                                                                                        overflow:
                                                                                          'hidden',
                                                                                        backgroundColor:
                                                                                          'transparent',
                                                                                      },
                                                                                    '& .MuiInputBase-input::placeholder':
                                                                                      {
                                                                                        color:
                                                                                          'text.secondary',
                                                                                        opacity: 1,
                                                                                      },
                                                                                  }}
                                                                                />
                                                                                {showMenu === 5 && (
                                                                                  <Menu
                                                                                    anchorEl={
                                                                                      menuAnchor
                                                                                    }
                                                                                    open={
                                                                                      showMenu === 5
                                                                                    }
                                                                                    onClose={() =>
                                                                                      setShowMenu(0)
                                                                                    }
                                                                                    sx={{
                                                                                      '& .MuiList-root':
                                                                                        {
                                                                                          py: 0,
                                                                                        },
                                                                                    }}
                                                                                  >
                                                                                    <Typography
                                                                                      sx={{
                                                                                        pl: 1,
                                                                                        fontSize:
                                                                                          '14px',
                                                                                        fontWeight: 600,
                                                                                        color:
                                                                                          'text.primary',
                                                                                      }}
                                                                                    >
                                                                                      FIELDS
                                                                                    </Typography>
                                                                                    {menuOptions
                                                                                      .filter(
                                                                                        (option) =>
                                                                                          option.type !==
                                                                                          'HEADER'
                                                                                      )
                                                                                      .map(
                                                                                        (
                                                                                          option
                                                                                        ) => (
                                                                                          <MenuItem
                                                                                            key={
                                                                                              option.label
                                                                                            }
                                                                                            onClick={() => {
                                                                                              handleMenuSelect(
                                                                                                option.label,
                                                                                                option.type
                                                                                              );
                                                                                              setShowMenu(
                                                                                                0
                                                                                              );
                                                                                            }}
                                                                                            sx={{
                                                                                              '&.MuiMenuItem-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                  paddingLeft:
                                                                                                    '12px !important',
                                                                                                },
                                                                                              color:
                                                                                                'text.primary',
                                                                                              cursor:
                                                                                                'pointer',
                                                                                              '&.MuiList-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                },
                                                                                            }}
                                                                                          >
                                                                                            <Stack
                                                                                              direction="row"
                                                                                              spacing={
                                                                                                2
                                                                                              }
                                                                                              display="flex"
                                                                                              justifyContent="center"
                                                                                              alignContent="center"
                                                                                              alignItems="center"
                                                                                            >
                                                                                              <SvgIcon
                                                                                                sx={{
                                                                                                  fontSize: 14,
                                                                                                }}
                                                                                                color={
                                                                                                  'action'
                                                                                                }
                                                                                              >
                                                                                                <FontAwesomeIcon
                                                                                                  icon={
                                                                                                    option.icon
                                                                                                  }
                                                                                                />
                                                                                              </SvgIcon>
                                                                                              <Stack>
                                                                                                <Typography
                                                                                                  variant="body2"
                                                                                                  sx={{
                                                                                                    fontWeight: 500,
                                                                                                    fontSize:
                                                                                                      {
                                                                                                        xs: 14,
                                                                                                        lg: 16,
                                                                                                      },
                                                                                                  }}
                                                                                                >
                                                                                                  {
                                                                                                    option.label
                                                                                                  }
                                                                                                </Typography>
                                                                                              </Stack>
                                                                                            </Stack>
                                                                                          </MenuItem>
                                                                                        )
                                                                                      )}
                                                                                  </Menu>
                                                                                )}
                                                                              </Stack>
                                                                            </>
                                                                          )}
                                                                          {accordionsLevel1[
                                                                            accordionChildId
                                                                          ] &&
                                                                            accordionsLevel1[
                                                                              accordionChildId
                                                                            ].length > 0 && (
                                                                              <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                justifyContent="center"
                                                                                gap={0.5}
                                                                                mx={2}
                                                                                my={1}
                                                                                ml={9}
                                                                                onMouseEnter={() =>
                                                                                  setHoveredId(
                                                                                    `Block 5 - 3 ${accordionChildId}`
                                                                                  )
                                                                                }
                                                                                onMouseLeave={() =>
                                                                                  setHoveredId(null)
                                                                                }
                                                                                sx={{
                                                                                  opacity:
                                                                                    hoveredId ===
                                                                                    `Block 5 - 3 ${accordionChildId}`
                                                                                      ? 1
                                                                                      : 0,
                                                                                  transition:
                                                                                    'opacity 0.1s',
                                                                                }}
                                                                              >
                                                                                <IconButton
                                                                                  onClick={(e) => {
                                                                                    setMenuAnchor(
                                                                                      e.currentTarget
                                                                                    );
                                                                                    setShowMenu(55);
                                                                                    setActiveParent(
                                                                                      accordionChildId
                                                                                    );
                                                                                  }}
                                                                                >
                                                                                  <FontAwesomeIcon
                                                                                    icon={faPlus}
                                                                                    fontSize="20px"
                                                                                  />
                                                                                </IconButton>
                                                                                {/* Field Blocks 6 */}
                                                                                <TextField
                                                                                  fullWidth
                                                                                  onKeyDown={(
                                                                                    e
                                                                                  ) => {
                                                                                    handleKeyDown(
                                                                                      e,
                                                                                      accordionChildId
                                                                                    );
                                                                                    setShowMenu(55);
                                                                                  }}
                                                                                  placeholder='Type "/" to insert Add Section'
                                                                                  autoFocus
                                                                                  variant="outlined"
                                                                                  size="small"
                                                                                  sx={{
                                                                                    flexGrow: 1,
                                                                                    '& .MuiOutlinedInput-root':
                                                                                      {
                                                                                        '& fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&:hover fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&.Mui-focused fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                      },
                                                                                    '& .MuiOutlinedInput-input':
                                                                                      {
                                                                                        padding:
                                                                                          '8px !important',
                                                                                      },
                                                                                    '& .MuiInputBase-root':
                                                                                      {
                                                                                        overflow:
                                                                                          'hidden',
                                                                                        backgroundColor:
                                                                                          'transparent',
                                                                                      },
                                                                                    '& .MuiInputBase-input::placeholder':
                                                                                      {
                                                                                        color:
                                                                                          'text.secondary',
                                                                                        opacity: 0.5,
                                                                                      },
                                                                                  }}
                                                                                />
                                                                                {showMenu ===
                                                                                  55 && (
                                                                                  <Menu
                                                                                    anchorEl={
                                                                                      menuAnchor
                                                                                    }
                                                                                    open={
                                                                                      showMenu ===
                                                                                      55
                                                                                    }
                                                                                    onClose={() =>
                                                                                      setShowMenu(0)
                                                                                    }
                                                                                    sx={{
                                                                                      '& .MuiList-root':
                                                                                        {
                                                                                          py: 0,
                                                                                        },
                                                                                    }}
                                                                                  >
                                                                                    <Typography
                                                                                      sx={{
                                                                                        pl: 1,
                                                                                        fontSize:
                                                                                          '14px',
                                                                                        fontWeight: 600,
                                                                                        color:
                                                                                          'text.primary',
                                                                                      }}
                                                                                    >
                                                                                      FIELDS
                                                                                    </Typography>
                                                                                    {menuOptions
                                                                                      .filter(
                                                                                        (option) =>
                                                                                          option.type !==
                                                                                          'HEADER'
                                                                                      )
                                                                                      .map(
                                                                                        (
                                                                                          option
                                                                                        ) => (
                                                                                          <MenuItem
                                                                                            key={
                                                                                              option.label
                                                                                            }
                                                                                            onClick={() => {
                                                                                              handleMenuSelect(
                                                                                                option.label,
                                                                                                option.type
                                                                                              );
                                                                                              setActiveParent(
                                                                                                accordionChildId
                                                                                              );
                                                                                              setShowMenu(
                                                                                                0
                                                                                              );
                                                                                            }}
                                                                                            sx={{
                                                                                              '&.MuiMenuItem-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                  paddingLeft:
                                                                                                    '12px !important',
                                                                                                },
                                                                                              color:
                                                                                                'text.primary',
                                                                                              cursor:
                                                                                                'pointer',
                                                                                              '&.MuiList-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                },
                                                                                            }}
                                                                                          >
                                                                                            <Stack
                                                                                              direction="row"
                                                                                              spacing={
                                                                                                2
                                                                                              }
                                                                                              display="flex"
                                                                                              justifyContent="center"
                                                                                              alignContent="center"
                                                                                              alignItems="center"
                                                                                            >
                                                                                              <SvgIcon
                                                                                                sx={{
                                                                                                  fontSize: 14,
                                                                                                }}
                                                                                                color={
                                                                                                  'action'
                                                                                                }
                                                                                              >
                                                                                                <FontAwesomeIcon
                                                                                                  icon={
                                                                                                    option.icon
                                                                                                  }
                                                                                                />
                                                                                              </SvgIcon>
                                                                                              <Stack>
                                                                                                <Typography
                                                                                                  variant="body2"
                                                                                                  sx={{
                                                                                                    fontWeight: 500,
                                                                                                    fontSize:
                                                                                                      {
                                                                                                        xs: 14,
                                                                                                        lg: 16,
                                                                                                      },
                                                                                                  }}
                                                                                                >
                                                                                                  {
                                                                                                    option.label
                                                                                                  }
                                                                                                </Typography>
                                                                                              </Stack>
                                                                                            </Stack>
                                                                                          </MenuItem>
                                                                                        )
                                                                                      )}
                                                                                  </Menu>
                                                                                )}
                                                                              </Stack>
                                                                            )}
    </>
  );
}
